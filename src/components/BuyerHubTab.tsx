import React, { useMemo, useState } from "react";
import {
  BadgeCheck,
  Bell,
  Clock,
  MapPin,
  MessageCircle,
  Phone,
  Plus,
  Send,
  ShieldAlert,
  Store,
  Trash2,
} from "lucide-react";
import type { User } from "firebase/auth";
import type { LanguageCode } from "../types/bee";
import {
  BUYER_CATEGORY_OPTIONS,
  type BuyerAccountProfile,
  type BuyRequest,
  type MatchNotification,
  type PublicHarvestListing,
} from "../types/buyer";
import {
  buildSmsHref,
  buildTelHref,
  buildWhatsAppHref,
  closeOrDeleteBuyRequest,
  createBuyRequest,
  markNotificationRead,
  matchListingsForBuyer,
  maybeSendBrowserNotification,
  requestNotificationPermission,
  saveBuyerProfile,
  sendMatchNotification,
} from "../utils/buyerMatching";

interface BuyerHubTabProps {
  language: LanguageCode;
  user: User | null;
  buyerProfile: BuyerAccountProfile | null;
  allBuyRequests: BuyRequest[];
  publicListings: PublicHarvestListing[];
  notifications: MatchNotification[];
  onRefreshBuyerData: () => Promise<void>;
  onOpenAuthScreen: () => void;
}

const COMMON_CROPS = [
  "Maize",
  "Cassava",
  "Tomato",
  "Pepper",
  "Yam",
  "Rice",
  "Cocoa",
  "Plantain",
  "Beans",
  "Soya",
];

export function BuyerHubTab({
  user,
  buyerProfile,
  allBuyRequests,
  publicListings,
  notifications,
  onRefreshBuyerData,
  onOpenAuthScreen,
}: BuyerHubTabProps) {
  const [editingProfile, setEditingProfile] = useState(!buyerProfile);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [notifPerm, setNotifPerm] = useState<string>(
    typeof window !== "undefined" && "Notification" in window
      ? Notification.permission
      : "unsupported"
  );

  // Buyer profile form state
  const [name, setName] = useState(buyerProfile?.name || user?.displayName || "");
  const [businessName, setBusinessName] = useState(buyerProfile?.businessName || "");
  const [buyerType, setBuyerType] = useState(buyerProfile?.buyerType || "market_trader");
  const [state, setState] = useState(buyerProfile?.state || "");
  const [lga, setLga] = useState(buyerProfile?.lga || "");
  const [areasServed, setAreasServed] = useState(buyerProfile?.areasServed || "");
  const [phone, setPhone] = useState(buyerProfile?.phone || user?.phoneNumber || "");
  const [cropsWanted, setCropsWanted] = useState<string[]>(
    buyerProfile?.cropsWanted || ["Maize"]
  );
  const [quantityNeeded, setQuantityNeeded] = useState(
    buyerProfile?.quantityNeeded || "50 bags"
  );
  const [qualityWanted, setQualityWanted] = useState(
    buyerProfile?.qualityWanted || "Any"
  );

  // New buy request form state
  const [reqCrop, setReqCrop] = useState("Maize");
  const [reqQty, setReqQty] = useState("20");
  const [reqUnit, setReqUnit] = useState("bags");
  const [reqQuality, setReqQuality] = useState("Any");
  const [reqDelivery, setReqDelivery] = useState(buyerProfile?.areasServed || "");
  const [reqPrice, setReqPrice] = useState("");
  const [reqDate, setReqDate] = useState(
    new Date(Date.now() + 7 * 86_400_000).toISOString().slice(0, 10)
  );
  const [reqNotes, setReqNotes] = useState("");

  const myRequests = useMemo(
    () => allBuyRequests.filter((r) => user && r.ownerId === user.uid),
    [allBuyRequests, user]
  );

  const matchedListings = useMemo(() => {
    if (!buyerProfile) return [];
    return matchListingsForBuyer(buyerProfile, myRequests, publicListings);
  }, [buyerProfile, myRequests, publicListings]);

  const toggleCrop = (crop: string) => {
    setCropsWanted((prev) =>
      prev.includes(crop) ? prev.filter((c) => c !== crop) : [...prev, crop]
    );
  };

  const handleSaveBuyerProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    setFeedback(null);
    try {
      await saveBuyerProfile(user.uid, {
        name: name.trim() || user.displayName || "Buyer",
        businessName: businessName.trim(),
        buyerType,
        state: state.trim(),
        lga: lga.trim(),
        areasServed: areasServed.trim(),
        phone: phone.trim(),
        cropsWanted: cropsWanted.length > 0 ? cropsWanted : ["Maize"],
        quantityNeeded: quantityNeeded.trim() || "Any",
        qualityWanted,
      });
      await onRefreshBuyerData();
      setEditingProfile(false);
      setFeedback("Buyer profile saved. Verification badge appears after admin approval.");
    } catch {
      setFeedback("Could not save buyer profile right now. Check connection and try again.");
    } finally {
      setSaving(false);
    }
  };

  const handlePostBuyRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !buyerProfile) return;
    setSaving(true);
    setFeedback(null);
    try {
      const created = await createBuyRequest({
        ownerId: user.uid,
        businessName: buyerProfile.businessName,
        buyerType: buyerProfile.buyerType,
        buyerVerified: buyerProfile.verified,
        buyerPhone: buyerProfile.phone,
        crop: reqCrop,
        quantity: Math.max(1, Number(reqQty) || 1),
        unit: reqUnit,
        quality: reqQuality,
        state: buyerProfile.state,
        lga: buyerProfile.lga,
        deliveryArea: reqDelivery.trim() || buyerProfile.areasServed || buyerProfile.state,
        priceOfferedNgn: reqPrice ? Number(reqPrice) : undefined,
        neededByDate: reqDate,
        notes: reqNotes.trim() || undefined,
        status: "open",
      });

      // Automatically notify farmers whose open public listings match this request
      const matches = matchListingsForBuyer(buyerProfile, [created], publicListings);
      for (const m of matches.slice(0, 10)) {
        await sendMatchNotification({
          senderId: user.uid,
          recipientId: m.listing.ownerId,
          kind: "BUYER_MATCH",
          title: `Buyer wants ${created.crop}: ${buyerProfile.businessName}`,
          body: `Needs ${created.quantity} ${created.unit} (${created.quality}) in ${created.deliveryArea || created.state}.`,
          crop: created.crop,
          location: created.deliveryArea || created.state,
          contactPhone: buyerProfile.phone,
        });
      }

      if (matches.length > 0) {
        maybeSendBrowserNotification(
          `Found ${matches.length} matching harvest listings`,
          `Matched for ${created.crop} (${created.quantity} ${created.unit}).`
        );
      }

      setReqNotes("");
      setReqPrice("");
      await onRefreshBuyerData();
      setFeedback(
        `Buy request posted. ${matches.length} nearby farmer listing${matches.length === 1 ? "" : "s"} matched automatically.`
      );
    } catch {
      setFeedback("Could not post buy request right now.");
    } finally {
      setSaving(false);
    }
  };

  if (!user) {
    return (
      <section className="rounded-2xl border border-amber-500/40 bg-[#0d1712] p-6 text-center space-y-4">
        <Store className="mx-auto h-10 w-10 text-amber-300" />
        <h2 className="font-display text-xl font-bold text-emerald-50">
          Buyer Hub
        </h2>
        <p className="text-sm text-emerald-200/85 max-w-md mx-auto">
          Sign in or create a Buyer account to post buy requests and get matched automatically with nearby farmers.
        </p>
        <button
          type="button"
          onClick={onOpenAuthScreen}
          className="min-h-[48px] rounded-xl bg-emerald-500 px-6 text-sm font-bold text-slate-950 hover:bg-emerald-400"
        >
          Sign in / Create buyer account
        </button>
      </section>
    );
  }

  return (
    <section className="space-y-4 pb-6">
      {feedback && (
        <div className="rounded-xl border border-emerald-500/50 bg-emerald-950/50 px-4 py-3 text-sm text-emerald-100">
          {feedback}
        </div>
      )}

      {/* Verification Status Banner */}
      {buyerProfile && (
        <div
          className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4 ${
            buyerProfile.verified
              ? "border-emerald-500/60 bg-emerald-950/40"
              : "border-amber-500/50 bg-amber-950/25"
          }`}
        >
          <div className="flex items-start gap-3">
            {buyerProfile.verified ? (
              <BadgeCheck className="h-6 w-6 shrink-0 text-emerald-300 mt-0.5" />
            ) : (
              <ShieldAlert className="h-6 w-6 shrink-0 text-amber-300 mt-0.5" />
            )}
            <div>
              <div className="text-base font-bold text-emerald-50 flex flex-wrap items-center gap-2">
                <span>{buyerProfile.businessName}</span>
                <span
                  className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-bold ${
                    buyerProfile.verified
                      ? "border-emerald-400/60 bg-emerald-500/20 text-emerald-100"
                      : "border-amber-400/60 bg-amber-500/20 text-amber-100"
                  }`}
                >
                  {buyerProfile.verified ? (
                    <>
                      <BadgeCheck className="h-3.5 w-3.5" /> Verified
                    </>
                  ) : (
                    <>
                      <Clock className="h-3.5 w-3.5" /> Not yet verified
                    </>
                  )}
                </span>
              </div>
              <p className="text-xs text-emerald-200/85 mt-0.5">
                {buyerProfile.verified
                  ? "Your business identity has been checked by the BEE admin."
                  : "Farmers see 'Not yet verified' until the BEE admin checks and approves your account."}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {notifPerm !== "granted" && notifPerm !== "unsupported" && (
              <button
                type="button"
                onClick={async () => {
                  const res = await requestNotificationPermission();
                  setNotifPerm(res);
                }}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-emerald-600/70 bg-[#070d0a] px-3 text-xs font-bold text-emerald-100"
              >
                <Bell className="h-4 w-4 text-emerald-400" />
                Enable match alerts
              </button>
            )}
            <button
              type="button"
              onClick={() => setEditingProfile((v) => !v)}
              className="min-h-[40px] rounded-xl border border-emerald-700 bg-[#070d0a] px-3.5 text-xs font-bold text-emerald-100 hover:bg-emerald-950"
            >
              {editingProfile ? "Cancel edit" : "Edit buyer profile"}
            </button>
          </div>
        </div>
      )}

      {/* Buyer Profile Form */}
      {(!buyerProfile || editingProfile) && (
        <form
          onSubmit={(e) => void handleSaveBuyerProfile(e)}
          className="rounded-2xl border border-emerald-900 bg-[#0d1712] p-4 sm:p-5 space-y-4"
        >
          <h3 className="font-display text-lg font-bold text-emerald-50">
            Buyer business profile
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-emerald-200 mb-1">
                Your full name
              </label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="min-h-[44px] w-full rounded-xl border border-emerald-900 bg-[#070d0a] px-3 text-sm text-emerald-50"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-emerald-200 mb-1">
                Business name
              </label>
              <input
                required
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                placeholder="e.g. Kano Grains Agro Ltd"
                className="min-h-[44px] w-full rounded-xl border border-emerald-900 bg-[#070d0a] px-3 text-sm text-emerald-50"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-emerald-200 mb-1">
                Buyer type
              </label>
              <select
                value={buyerType}
                onChange={(e) => setBuyerType(e.target.value)}
                className="min-h-[44px] w-full rounded-xl border border-emerald-900 bg-[#070d0a] px-3 text-sm text-emerald-50"
              >
                {BUYER_CATEGORY_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-emerald-200 mb-1">
                Phone number
              </label>
              <input
                required
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+2348012345678"
                className="min-h-[44px] w-full rounded-xl border border-emerald-900 bg-[#070d0a] px-3 text-sm text-emerald-50"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-emerald-200 mb-1">
                State
              </label>
              <input
                required
                value={state}
                onChange={(e) => setState(e.target.value)}
                placeholder="e.g. Oyo"
                className="min-h-[44px] w-full rounded-xl border border-emerald-900 bg-[#070d0a] px-3 text-sm text-emerald-50"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-emerald-200 mb-1">
                LGA
              </label>
              <input
                required
                value={lga}
                onChange={(e) => setLga(e.target.value)}
                placeholder="e.g. Akinyele"
                className="min-h-[44px] w-full rounded-xl border border-emerald-900 bg-[#070d0a] px-3 text-sm text-emerald-50"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-emerald-200 mb-1">
                Areas served
              </label>
              <input
                required
                value={areasServed}
                onChange={(e) => setAreasServed(e.target.value)}
                placeholder="e.g. Ibadan, Ogbomoso, Lagos"
                className="min-h-[44px] w-full rounded-xl border border-emerald-900 bg-[#070d0a] px-3 text-sm text-emerald-50"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-emerald-200 mb-1">
                Usual quantity needed
              </label>
              <input
                required
                value={quantityNeeded}
                onChange={(e) => setQuantityNeeded(e.target.value)}
                placeholder="e.g. 100 bags"
                className="min-h-[44px] w-full rounded-xl border border-emerald-900 bg-[#070d0a] px-3 text-sm text-emerald-50"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-emerald-200 mb-1">
                Quality wanted
              </label>
              <select
                value={qualityWanted}
                onChange={(e) => setQualityWanted(e.target.value)}
                className="min-h-[44px] w-full rounded-xl border border-emerald-900 bg-[#070d0a] px-3 text-sm text-emerald-50"
              >
                <option value="Any">Any grade</option>
                <option value="Grade A">Grade A</option>
                <option value="Grade B">Grade B or higher</option>
                <option value="Grade C">Grade C or higher</option>
              </select>
            </div>
          </div>

          <div>
            <div className="text-xs font-bold text-emerald-200 mb-2">
              Crops wanted
            </div>
            <div className="flex flex-wrap gap-2">
              {COMMON_CROPS.map((crop) => (
                <button
                  key={crop}
                  type="button"
                  onClick={() => toggleCrop(crop)}
                  className={`min-h-[38px] rounded-xl border px-3 text-xs font-bold ${
                    cropsWanted.includes(crop)
                      ? "border-emerald-400 bg-emerald-500 text-slate-950"
                      : "border-emerald-800 bg-[#070d0a] text-emerald-200"
                  }`}
                >
                  {crop}
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="min-h-[48px] w-full rounded-xl bg-emerald-500 px-4 text-sm font-bold text-slate-950 hover:bg-emerald-400 disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save buyer profile"}
          </button>
        </form>
      )}

      {/* Post a Buy Request */}
      {buyerProfile && (
        <form
          onSubmit={(e) => void handlePostBuyRequest(e)}
          className="rounded-2xl border border-emerald-900 bg-[#0d1712] p-4 sm:p-5 space-y-3"
        >
          <div className="flex items-center gap-2">
            <Plus className="h-5 w-5 text-emerald-400" />
            <h3 className="font-display text-lg font-bold text-emerald-50">
              Post a buy request
            </h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <select
              value={reqCrop}
              onChange={(e) => setReqCrop(e.target.value)}
              className="min-h-[44px] rounded-xl border border-emerald-900 bg-[#070d0a] px-3 text-sm text-emerald-50"
            >
              {COMMON_CROPS.map((crop) => (
                <option key={crop} value={crop}>
                  {crop}
                </option>
              ))}
            </select>
            <div className="flex gap-2">
              <input
                type="number"
                min={1}
                required
                value={reqQty}
                onChange={(e) => setReqQty(e.target.value)}
                placeholder="Qty"
                className="min-h-[44px] w-24 rounded-xl border border-emerald-900 bg-[#070d0a] px-3 text-sm text-emerald-50"
              />
              <select
                value={reqUnit}
                onChange={(e) => setReqUnit(e.target.value)}
                className="min-h-[44px] flex-1 rounded-xl border border-emerald-900 bg-[#070d0a] px-2 text-sm text-emerald-50"
              >
                <option value="bags">bags</option>
                <option value="kg">kg</option>
                <option value="tonnes">tonnes</option>
                <option value="baskets">baskets</option>
              </select>
            </div>
            <select
              value={reqQuality}
              onChange={(e) => setReqQuality(e.target.value)}
              className="min-h-[44px] rounded-xl border border-emerald-900 bg-[#070d0a] px-3 text-sm text-emerald-50"
            >
              <option value="Any">Any quality</option>
              <option value="Grade A">Grade A</option>
              <option value="Grade B">Grade B or higher</option>
              <option value="Grade C">Grade C or higher</option>
            </select>
            <input
              value={reqDelivery}
              onChange={(e) => setReqDelivery(e.target.value)}
              placeholder="Delivery area (e.g. Ibadan)"
              className="min-h-[44px] rounded-xl border border-emerald-900 bg-[#070d0a] px-3 text-sm text-emerald-50"
            />
            <input
              type="number"
              min={0}
              value={reqPrice}
              onChange={(e) => setReqPrice(e.target.value)}
              placeholder="Price offered NGN (optional)"
              className="min-h-[44px] rounded-xl border border-emerald-900 bg-[#070d0a] px-3 text-sm text-emerald-50"
            />
            <input
              type="date"
              required
              value={reqDate}
              onChange={(e) => setReqDate(e.target.value)}
              className="min-h-[44px] rounded-xl border border-emerald-900 bg-[#070d0a] px-3 text-sm text-emerald-50"
            />
          </div>
          <input
            value={reqNotes}
            onChange={(e) => setReqNotes(e.target.value)}
            placeholder="Extra note (optional, e.g. dry grains only)"
            className="min-h-[44px] w-full rounded-xl border border-emerald-900 bg-[#070d0a] px-3 text-sm text-emerald-50"
          />
          <button
            type="submit"
            disabled={saving}
            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 text-sm font-bold text-slate-950 hover:bg-emerald-400 disabled:opacity-60"
          >
            <Send className="h-4 w-4" />
            Post buy request & notify matching farmers
          </button>
        </form>
      )}

      {/* My Open Buy Requests */}
      {myRequests.length > 0 && (
        <div className="rounded-2xl border border-emerald-900 bg-[#0d1712] p-4 space-y-3">
          <h3 className="font-display text-base font-bold text-emerald-50">
            My buy requests ({myRequests.length})
          </h3>
          <div className="space-y-2">
            {myRequests.map((req) => (
              <div
                key={req.requestId}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-900/80 bg-[#070d0a] p-3"
              >
                <div className="text-sm">
                  <div className="font-bold text-emerald-100">
                    {req.crop} — {req.quantity} {req.unit} ({req.quality})
                  </div>
                  <div className="text-xs text-emerald-200/80">
                    {req.deliveryArea} · Needed by {req.neededByDate}
                    {req.priceOfferedNgn ? ` · Offer: ₦${req.priceOfferedNgn.toLocaleString()}` : ""}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await closeOrDeleteBuyRequest(req.requestId);
                    await onRefreshBuyerData();
                  }}
                  className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-red-500/40 bg-red-950/30 px-3 text-xs font-bold text-red-200"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Remove
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Matched Nearby Farmer Listings */}
      {buyerProfile && (
        <div className="rounded-2xl border border-emerald-900 bg-[#0d1712] p-4 space-y-3">
          <h3 className="font-display text-base font-bold text-emerald-50">
            Matched nearby farmer listings ({matchedListings.length})
          </h3>
          {matchedListings.length === 0 ? (
            <p className="text-sm text-emerald-200/80">
              No matching farmer listings posted yet. When a farmer posts a matching harvest, it appears here automatically.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {matchedListings.map(({ listing, score, reasons }) => {
                const msg = `Hello ${listing.farmerLabel}, ${buyerProfile.businessName} saw your ${listing.crop} listing (${listing.quantity} ${listing.unit}) on BEE.`;
                return (
                  <div
                    key={listing.listingId}
                    className="rounded-xl border border-emerald-800/80 bg-[#070d0a] p-3.5 space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-bold text-emerald-50">
                          {listing.crop} · {listing.quantity} {listing.unit}
                        </div>
                        <div className="text-xs text-emerald-200/80 flex items-center gap-1 mt-0.5">
                          <MapPin className="h-3.5 w-3.5 text-emerald-400" />
                          {listing.community}, {listing.lga}, {listing.state}
                        </div>
                      </div>
                      <span className="rounded-md border border-emerald-500/40 bg-emerald-950/60 px-2 py-0.5 text-xs font-bold text-emerald-200">
                        {score}% match
                      </span>
                    </div>
                    <div className="text-xs text-emerald-100/90 space-y-0.5">
                      <div>
                        Quality: <strong>{listing.quality}</strong> · Harvest:{" "}
                        {listing.harvestDate || "TBD"}
                      </div>
                      {listing.askingPriceNgn && (
                        <div>
                          Asking: <strong>₦{listing.askingPriceNgn.toLocaleString()}</strong>
                        </div>
                      )}
                      {listing.healthNote && (
                        <div className="text-amber-200">Note: {listing.healthNote}</div>
                      )}
                      <div className="text-emerald-300/85">
                        {reasons.join(" · ")}
                      </div>
                    </div>
                    {listing.contactShared && listing.contactPhone ? (
                      <div className="flex flex-wrap gap-2 pt-1">
                        <a
                          href={buildTelHref(listing.contactPhone)}
                          className="inline-flex min-h-[38px] items-center gap-1 rounded-lg bg-emerald-500 px-3 text-xs font-bold text-slate-950"
                        >
                          <Phone className="h-3.5 w-3.5" /> Call
                        </a>
                        <a
                          href={buildWhatsAppHref(listing.contactPhone, msg)}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-emerald-500/60 bg-emerald-950/60 px-3 text-xs font-bold text-emerald-100"
                        >
                          <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
                        </a>
                        <a
                          href={buildSmsHref(listing.contactPhone, msg)}
                          className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-amber-500/50 bg-amber-950/40 px-3 text-xs font-bold text-amber-100"
                        >
                          SMS
                        </a>
                      </div>
                    ) : (
                      <div className="text-xs font-semibold text-amber-200 pt-1">
                        Phone hidden until the farmer chooses &ldquo;Share my contact&rdquo;.
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Match Notifications */}
      <div className="rounded-2xl border border-emerald-900 bg-[#0d1712] p-4 space-y-2.5">
        <h3 className="font-display text-base font-bold text-emerald-50 flex items-center gap-2">
          <Bell className="h-4 w-4 text-amber-300" />
          Match alerts ({notifications.filter((n) => !n.read).length} new)
        </h3>
        {notifications.length === 0 ? (
          <p className="text-xs text-emerald-200/80">No alerts yet.</p>
        ) : (
          <div className="space-y-2">
            {notifications.slice(0, 15).map((n) => (
              <div
                key={n.notifId}
                className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border p-3 ${
                  n.read
                    ? "border-emerald-900/70 bg-[#070d0a]"
                    : "border-amber-400/60 bg-amber-950/25"
                }`}
              >
                <div className="text-xs space-y-0.5">
                  <div className="font-bold text-emerald-50">{n.title}</div>
                  <div className="text-emerald-200/85">{n.body}</div>
                </div>
                {!n.read && (
                  <button
                    type="button"
                    onClick={async () => {
                      await markNotificationRead(user.uid, n.notifId);
                      await onRefreshBuyerData();
                    }}
                    className="rounded-lg border border-emerald-600/60 bg-emerald-950/60 px-2.5 py-1 text-xs font-bold text-emerald-100"
                  >
                    Mark read
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
