import React, { useMemo, useState } from "react";
import {
  Calendar,
  CheckCircle2,
  Lock,
  MapPin,
  MessageCircle,
  Phone,
  Search,
  Send,
  ShoppingBasket,
  X,
} from "lucide-react";
import type { HarvestListing } from "../types/bee";
import {
  SAMPLE_HARVEST_LISTINGS,
  type BrowseHarvestCardItem,
} from "../data/sampleHarvests";
import {
  buildTelHref,
  buildWhatsAppHref,
  formatNaira,
  type BuyRequestItem,
} from "../utils/localMarketplace";
import type { LocalUserProfile } from "../utils/localProfile";

interface BrowseHarvestsTabProps {
  profile: LocalUserProfile | null;
  farmerListings: HarvestListing[];
  reservedByListingId: Record<string, number>;
  buyRequests: BuyRequestItem[];
  onSendBuyRequest: (req: BuyRequestItem) => void;
}

export function BrowseHarvestsTab({
  profile,
  farmerListings,
  reservedByListingId,
  buyRequests,
  onSendBuyRequest,
}: BrowseHarvestsTabProps) {
  const [searchText, setSearchText] = useState("");
  const [cropFilter, setCropFilter] = useState("All");
  const [locationFilter, setLocationFilter] = useState("");
  const [minQtyFilter, setMinQtyFilter] = useState("");
  const [requestTarget, setRequestTarget] = useState<BrowseHarvestCardItem | null>(null);
  const [qtyWanted, setQtyWanted] = useState("");
  const [priceOffered, setPriceOffered] = useState("");
  const [deliveryPlace, setDeliveryPlace] = useState(profile?.location || "");
  const [dateNeeded, setDateNeeded] = useState(
    new Date(Date.now() + 5 * 86_400_000).toISOString().slice(0, 10)
  );
  const [notes, setNotes] = useState("");
  const [sentNotice, setSentNotice] = useState<string | null>(null);

  const allCards: BrowseHarvestCardItem[] = useMemo(() => {
    const localCards: BrowseHarvestCardItem[] = farmerListings
      .filter((l) => l.status !== "sold")
      .map((l) => ({
        id: l.id,
        isSample: false,
        crop: l.crop,
        quantity: l.quantity,
        reservedQuantity: reservedByListingId[l.id] || 0,
        unit: l.unit,
        qualityGrade: l.qualityGrade,
        state: l.state,
        lga: l.lga,
        community: l.community,
        harvestDate: l.harvestDate,
        askingPricePerUnitNgn: l.askingPriceNgn || 0,
        farmerFirstName:
          (profile?.name || "Farmer").split(" ")[0] || "Farmer",
        farmerPhone: profile?.phone || "",
        photoDataUrl:
          l.photoDataUrl ||
          SAMPLE_HARVEST_LISTINGS.find(
            (s) => s.crop.toLowerCase() === l.crop.toLowerCase()
          )?.photoDataUrl ||
          SAMPLE_HARVEST_LISTINGS[0].photoDataUrl,
        notes: l.notes,
      }));

    const sampleCards: BrowseHarvestCardItem[] = SAMPLE_HARVEST_LISTINGS.map((s) => ({
      ...s,
      reservedQuantity: reservedByListingId[s.id] || 0,
    }));

    return [...localCards, ...sampleCards];
  }, [farmerListings, reservedByListingId, profile]);

  const cropOptions = useMemo(() => {
    return ["All", ...Array.from(new Set(allCards.map((c) => c.crop)))];
  }, [allCards]);

  const filtered = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    const loc = locationFilter.trim().toLowerCase();
    const minQ = Number(minQtyFilter) || 0;

    return allCards.filter((card) => {
      if (cropFilter !== "All" && card.crop !== cropFilter) return false;
      if (
        loc &&
        !`${card.state} ${card.lga} ${card.community}`.toLowerCase().includes(loc)
      ) {
        return false;
      }
      if (minQ > 0 && card.quantity - card.reservedQuantity < minQ) return false;
      if (
        q &&
        !`${card.crop} ${card.state} ${card.lga} ${card.community} ${card.farmerFirstName} ${card.notes || ""}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [allCards, searchText, cropFilter, locationFilter, minQtyFilter]);

  const isListingAccepted = (listingId: string) =>
    buyRequests.some(
      (r) =>
        r.listingId === listingId &&
        (r.status === "Accepted" || r.status === "Completed")
    );

  const openRequestForm = (card: BrowseHarvestCardItem) => {
    const avail = Math.max(1, card.quantity - card.reservedQuantity);
    setRequestTarget(card);
    setQtyWanted(String(Math.min(10, avail)));
    setPriceOffered(card.askingPricePerUnitNgn ? String(card.askingPricePerUnitNgn) : "");
    setDeliveryPlace(profile?.location || `${card.lga}, ${card.state}`);
    setNotes("");
  };

  const handleSubmitRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!requestTarget) return;
    const now = new Date().toISOString();
    const item: BuyRequestItem = {
      id: `req_${Date.now()}`,
      listingId: requestTarget.id,
      isSampleListing: requestTarget.isSample,
      direction: "outgoing",
      crop: requestTarget.crop,
      quantityWanted: Math.max(1, Number(qtyWanted) || 1),
      unit: requestTarget.unit,
      priceOfferedNgn: Math.max(0, Number(priceOffered) || requestTarget.askingPricePerUnitNgn || 0),
      deliveryPlace: deliveryPlace.trim() || `${requestTarget.lga}, ${requestTarget.state}`,
      dateNeeded,
      notes: notes.trim() || undefined,
      buyerName: profile?.name || "Buyer",
      buyerBusiness: profile?.businessName || "",
      buyerPhone: profile?.phone || "",
      farmerName: requestTarget.farmerFirstName,
      farmerPhone: requestTarget.farmerPhone,
      status: "Sent",
      createdAt: now,
      updatedAt: now,
    };
    onSendBuyRequest(item);
    setSentNotice(`Request sent for ${item.quantityWanted} ${item.unit} of ${item.crop}.`);
    setRequestTarget(null);
  };

  return (
    <section className="space-y-4 pb-6">
      {/* Search & Filters */}
      <div className="rounded-2xl border border-emerald-900 bg-[#0d1712] p-4 space-y-3">
        <div className="relative">
          <Search className="h-4 w-4 text-emerald-400 absolute left-3 top-3.5" />
          <input
            type="text"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder="Search crop, town, state, or farmer name..."
            className="min-h-[44px] w-full rounded-xl border border-emerald-900 bg-[#070d0a] pl-9 pr-3 text-sm text-emerald-50 focus:border-emerald-400 focus:outline-none"
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <select
            value={cropFilter}
            onChange={(e) => setCropFilter(e.target.value)}
            className="min-h-[42px] rounded-xl border border-emerald-900 bg-[#070d0a] px-3 text-sm text-emerald-50"
          >
            {cropOptions.map((c) => (
              <option key={c} value={c}>
                {c === "All" ? "All crops" : c}
              </option>
            ))}
          </select>
          <input
            value={locationFilter}
            onChange={(e) => setLocationFilter(e.target.value)}
            placeholder="Filter by state or LGA"
            className="min-h-[42px] rounded-xl border border-emerald-900 bg-[#070d0a] px-3 text-sm text-emerald-50"
          />
          <input
            type="number"
            min={0}
            value={minQtyFilter}
            onChange={(e) => setMinQtyFilter(e.target.value)}
            placeholder="Min quantity available"
            className="min-h-[42px] rounded-xl border border-emerald-900 bg-[#070d0a] px-3 text-sm text-emerald-50"
          />
        </div>
      </div>

      {sentNotice && (
        <div className="flex items-center justify-between gap-2 rounded-xl border border-emerald-500/50 bg-emerald-950/50 px-4 py-3 text-sm font-semibold text-emerald-100">
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            {sentNotice}
          </span>
          <button
            type="button"
            onClick={() => setSentNotice(null)}
            className="text-emerald-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Harvest Cards */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-emerald-900 bg-[#0d1712] p-8 text-center text-sm text-emerald-200/80">
          <ShoppingBasket className="mx-auto h-8 w-8 text-emerald-500 mb-2" />
          No harvests match your search or filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((card) => {
            const avail = Math.max(0, card.quantity - card.reservedQuantity);
            const accepted = isListingAccepted(card.id);
            const waMsg = `Hello ${card.farmerFirstName}, I am interested in your ${card.crop} harvest (${avail} ${card.unit}) on BEE.`;

            return (
              <div
                key={card.id}
                className="overflow-hidden rounded-2xl border border-emerald-900 bg-[#0d1712] flex flex-col"
              >
                <div className="relative h-44 w-full bg-[#070d0a]">
                  <img
                    src={card.photoDataUrl}
                    alt={`${card.crop} harvest`}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
                    {card.isSample && (
                      <span className="rounded-md bg-amber-400 px-2 py-0.5 text-[11px] font-bold text-slate-950">
                        SAMPLE DATA
                      </span>
                    )}
                    <span className="rounded-md bg-[#070d0a]/90 border border-emerald-500/40 px-2 py-0.5 text-[11px] font-bold text-emerald-100">
                      Grade {card.qualityGrade}
                    </span>
                  </div>
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                  <div className="space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-display text-lg font-bold text-emerald-50">
                        {card.crop}
                      </h3>
                      <div className="text-right">
                        <div className="text-base font-bold text-emerald-300 tabular-nums">
                          {card.askingPricePerUnitNgn > 0
                            ? `${formatNaira(card.askingPricePerUnitNgn)} / ${card.unit.replace(/s$/, "")}`
                            : "Ask price"}
                        </div>
                      </div>
                    </div>

                    <div className="text-sm font-semibold text-emerald-100">
                      {avail} {card.unit} available
                      {card.reservedQuantity > 0 && (
                        <span className="ml-2 text-xs font-bold text-amber-300">
                          ({card.reservedQuantity} reserved)
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-emerald-200/85">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-emerald-400" />
                        {card.community}, {card.lga}, {card.state}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5 text-emerald-400" />
                        {card.harvestDate}
                      </span>
                    </div>

                    <div className="text-xs text-emerald-300/90">
                      Farmer: <strong>{card.farmerFirstName}</strong>
                    </div>
                  </div>

                  <div className="space-y-2 pt-2 border-t border-emerald-900/70">
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => openRequestForm(card)}
                        className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-3 text-xs font-bold text-slate-950 hover:bg-emerald-400"
                      >
                        <Send className="h-3.5 w-3.5" />
                        Request to buy
                      </button>

                      {accepted && card.farmerPhone ? (
                        <>
                          <a
                            href={buildTelHref(card.farmerPhone)}
                            className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-emerald-500/70 bg-emerald-950/60 px-3 text-xs font-bold text-emerald-100"
                          >
                            <Phone className="h-3.5 w-3.5" />
                            Call
                          </a>
                          <a
                            href={buildWhatsAppHref(card.farmerPhone, waMsg)}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-emerald-500/70 bg-emerald-950/60 px-3 text-xs font-bold text-emerald-100"
                          >
                            <MessageCircle className="h-3.5 w-3.5" />
                            WhatsApp
                          </a>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            disabled
                            className="inline-flex min-h-[42px] items-center gap-1 rounded-xl border border-emerald-900 bg-[#070d0a] px-3 text-xs font-semibold text-emerald-300/45 cursor-not-allowed"
                          >
                            <Lock className="h-3 w-3" /> Call
                          </button>
                          <button
                            type="button"
                            disabled
                            className="inline-flex min-h-[42px] items-center gap-1 rounded-xl border border-emerald-900 bg-[#070d0a] px-3 text-xs font-semibold text-emerald-300/45 cursor-not-allowed"
                          >
                            <Lock className="h-3 w-3" /> WhatsApp
                          </button>
                        </>
                      )}
                    </div>
                    {!accepted && (
                      <div className="text-[11px] text-emerald-200/75">
                        Phone number shows after the farmer accepts your request.
                      </div>
                    )}
                    {accepted && card.farmerPhone && (
                      <div className="text-xs font-bold text-emerald-300">
                        Farmer phone: {card.farmerPhone}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Request to Buy Modal */}
      {requestTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Request to buy"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
        >
          <form
            onSubmit={handleSubmitRequest}
            className="w-full max-w-md rounded-2xl border border-emerald-600/70 bg-[#0d1712] p-5 space-y-4 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-display text-lg font-bold text-emerald-50">
                  Request to buy {requestTarget.crop}
                </h3>
                <p className="text-xs text-emerald-200/80">
                  Farmer: {requestTarget.farmerFirstName} · {requestTarget.state}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setRequestTarget(null)}
                className="rounded-lg border border-emerald-800 bg-[#070d0a] p-1.5 text-emerald-200"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-emerald-200 mb-1">
                  Quantity wanted ({requestTarget.unit})
                </label>
                <input
                  type="number"
                  min={1}
                  required
                  value={qtyWanted}
                  onChange={(e) => setQtyWanted(e.target.value)}
                  className="min-h-[44px] w-full rounded-xl border border-emerald-900 bg-[#070d0a] px-3 text-sm text-emerald-50"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-emerald-200 mb-1">
                  Price offered per {requestTarget.unit.replace(/s$/, "")} (₦)
                </label>
                <input
                  type="number"
                  min={0}
                  required
                  value={priceOffered}
                  onChange={(e) => setPriceOffered(e.target.value)}
                  className="min-h-[44px] w-full rounded-xl border border-emerald-900 bg-[#070d0a] px-3 text-sm text-emerald-50"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-emerald-200 mb-1">
                  Delivery place
                </label>
                <input
                  required
                  value={deliveryPlace}
                  onChange={(e) => setDeliveryPlace(e.target.value)}
                  placeholder="Market, town, or warehouse"
                  className="min-h-[44px] w-full rounded-xl border border-emerald-900 bg-[#070d0a] px-3 text-sm text-emerald-50"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-emerald-200 mb-1">
                  Date needed
                </label>
                <input
                  type="date"
                  required
                  value={dateNeeded}
                  onChange={(e) => setDateNeeded(e.target.value)}
                  className="min-h-[44px] w-full rounded-xl border border-emerald-900 bg-[#070d0a] px-3 text-sm text-emerald-50"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-emerald-200 mb-1">
                  Note (optional)
                </label>
                <input
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Dry grains only"
                  className="min-h-[44px] w-full rounded-xl border border-emerald-900 bg-[#070d0a] px-3 text-sm text-emerald-50"
                />
              </div>
            </div>

            <div className="rounded-xl border border-emerald-900 bg-[#070d0a] p-3 text-xs text-emerald-100">
              Estimated total:{" "}
              <strong className="text-emerald-300">
                {formatNaira((Number(qtyWanted) || 0) * (Number(priceOffered) || 0))}
              </strong>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setRequestTarget(null)}
                className="min-h-[46px] flex-1 rounded-xl border border-emerald-800 bg-[#070d0a] text-sm font-semibold text-emerald-200"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-500 text-sm font-bold text-slate-950 hover:bg-emerald-400"
              >
                <Send className="h-4 w-4" />
                Send request
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
}
