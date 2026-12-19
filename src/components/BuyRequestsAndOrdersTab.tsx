import React, { useState } from "react";
import {
  CheckCircle2,
  Clock,
  Eye,
  MessageCircle,
  PackageCheck,
  Phone,
  PlusCircle,
  Send,
  XCircle,
} from "lucide-react";
import {
  buildTelHref,
  buildWhatsAppHref,
  formatNaira,
  type BuyRequestItem,
  type BuyRequestStatus,
  type HarvestOrder,
} from "../utils/localMarketplace";
import type { LocalUserProfile } from "../utils/localProfile";

interface BuyRequestsAndOrdersTabProps {
  mode: "requests" | "orders" | "post";
  profile: LocalUserProfile | null;
  requests: BuyRequestItem[];
  orders: HarvestOrder[];
  onCreateRequest: (item: BuyRequestItem) => void;
  onAcceptRequest: (requestId: string) => void;
  onDeclineRequest: (requestId: string) => void;
  onCounterOffer: (
    requestId: string,
    newPriceNgn: number,
    newQty: number,
    note: string
  ) => void;
  onMarkSeen: (requestId: string) => void;
  onMarkOrderCompleted: (orderId: string) => void;
  onSwitchMode: (mode: "requests" | "orders" | "post") => void;
}

const CROP_LIST = [
  "Maize",
  "Cassava",
  "Tomato",
  "Pepper",
  "Yam",
  "Rice",
  "Cocoa",
  "Plantain",
  "Beans",
];

function StatusBadge({ status }: { status: BuyRequestStatus }) {
  switch (status) {
    case "Sent":
      return (
        <span className="inline-flex items-center gap-1 rounded-md border border-sky-400/50 bg-sky-950/50 px-2 py-0.5 text-xs font-bold text-sky-200">
          <Send className="h-3.5 w-3.5" /> Sent
        </span>
      );
    case "Seen":
      return (
        <span className="inline-flex items-center gap-1 rounded-md border border-amber-400/50 bg-amber-950/50 px-2 py-0.5 text-xs font-bold text-amber-200">
          <Eye className="h-3.5 w-3.5" /> Seen
        </span>
      );
    case "Accepted":
      return (
        <span className="inline-flex items-center gap-1 rounded-md border border-emerald-400/60 bg-emerald-500/20 px-2 py-0.5 text-xs font-bold text-emerald-100">
          <CheckCircle2 className="h-3.5 w-3.5" /> Accepted
        </span>
      );
    case "Declined":
      return (
        <span className="inline-flex items-center gap-1 rounded-md border border-red-400/50 bg-red-950/40 px-2 py-0.5 text-xs font-bold text-red-200">
          <XCircle className="h-3.5 w-3.5" /> Declined
        </span>
      );
    case "Completed":
      return (
        <span className="inline-flex items-center gap-1 rounded-md border border-emerald-400 bg-emerald-500 px-2 py-0.5 text-xs font-bold text-slate-950">
          <PackageCheck className="h-3.5 w-3.5" /> Completed
        </span>
      );
  }
}

export function BuyRequestsAndOrdersTab({
  mode,
  profile,
  requests,
  orders,
  onCreateRequest,
  onAcceptRequest,
  onDeclineRequest,
  onCounterOffer,
  onMarkSeen,
  onMarkOrderCompleted,
  onSwitchMode,
}: BuyRequestsAndOrdersTabProps) {
  const isFarmer = profile?.role !== "BUYER";

  // Post a buy request form
  const [crop, setCrop] = useState("Maize");
  const [qty, setQty] = useState("20");
  const [unit, setUnit] = useState("bags");
  const [price, setPrice] = useState("48000");
  const [deliveryPlace, setDeliveryPlace] = useState(profile?.location || "");
  const [dateNeeded, setDateNeeded] = useState(
    new Date(Date.now() + 7 * 86_400_000).toISOString().slice(0, 10)
  );
  const [notes, setNotes] = useState("");
  const [notice, setNotice] = useState<string | null>(null);

  // Counter-offer inline form
  const [counterId, setCounterId] = useState<string | null>(null);
  const [counterPrice, setCounterPrice] = useState("");
  const [counterQty, setCounterQty] = useState("");
  const [counterNote, setCounterNote] = useState("");

  const handlePost = (e: React.FormEvent) => {
    e.preventDefault();
    const now = new Date().toISOString();
    onCreateRequest({
      id: `req_post_${Date.now()}`,
      direction: "outgoing",
      crop,
      quantityWanted: Math.max(1, Number(qty) || 1),
      unit,
      priceOfferedNgn: Math.max(0, Number(price) || 0),
      deliveryPlace: deliveryPlace.trim() || "Nearby market",
      dateNeeded,
      notes: notes.trim() || undefined,
      buyerName: profile?.name || "Buyer",
      buyerBusiness: profile?.businessName || "",
      buyerPhone: profile?.phone || "",
      farmerName: "Open to nearby farmers",
      farmerPhone: "",
      status: "Sent",
      createdAt: now,
      updatedAt: now,
    });
    setNotice("Buy request saved on this phone.");
    setNotes("");
    onSwitchMode("requests");
  };

  return (
    <section className="space-y-4 pb-6">
      {/* Sub-navigation */}
      <div className="grid grid-cols-3 gap-2 rounded-xl border border-emerald-900 bg-[#0d1712] p-1.5">
        <button
          type="button"
          onClick={() => onSwitchMode("requests")}
          className={`min-h-[42px] rounded-lg text-xs sm:text-sm font-bold ${
            mode === "requests"
              ? "bg-emerald-500 text-slate-950"
              : "text-emerald-200"
          }`}
        >
          Requests ({requests.length})
        </button>
        <button
          type="button"
          onClick={() => onSwitchMode("orders")}
          className={`min-h-[42px] rounded-lg text-xs sm:text-sm font-bold ${
            mode === "orders"
              ? "bg-emerald-500 text-slate-950"
              : "text-emerald-200"
          }`}
        >
          Orders ({orders.length})
        </button>
        <button
          type="button"
          onClick={() => onSwitchMode("post")}
          className={`min-h-[42px] rounded-lg text-xs sm:text-sm font-bold ${
            mode === "post"
              ? "bg-emerald-500 text-slate-950"
              : "text-emerald-200"
          }`}
        >
          Post request
        </button>
      </div>

      {notice && (
        <div className="rounded-xl border border-emerald-500/50 bg-emerald-950/50 px-4 py-3 text-xs font-semibold text-emerald-100">
          {notice}
        </div>
      )}

      {/* POST A BUY REQUEST */}
      {mode === "post" && (
        <form
          onSubmit={handlePost}
          className="rounded-2xl border border-emerald-900 bg-[#0d1712] p-4 sm:p-5 space-y-3"
        >
          <h3 className="font-display text-lg font-bold text-emerald-50 flex items-center gap-2">
            <PlusCircle className="h-5 w-5 text-emerald-400" />
            Post a buy request
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-emerald-200 mb-1">Crop</label>
              <select
                value={crop}
                onChange={(e) => setCrop(e.target.value)}
                className="min-h-[44px] w-full rounded-xl border border-emerald-900 bg-[#070d0a] px-3 text-sm text-emerald-50"
              >
                {CROP_LIST.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex gap-2">
              <div className="flex-1">
                <label className="block text-xs font-bold text-emerald-200 mb-1">Quantity</label>
                <input
                  type="number"
                  min={1}
                  required
                  value={qty}
                  onChange={(e) => setQty(e.target.value)}
                  className="min-h-[44px] w-full rounded-xl border border-emerald-900 bg-[#070d0a] px-3 text-sm text-emerald-50"
                />
              </div>
              <div className="w-28">
                <label className="block text-xs font-bold text-emerald-200 mb-1">Unit</label>
                <select
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                  className="min-h-[44px] w-full rounded-xl border border-emerald-900 bg-[#070d0a] px-2 text-sm text-emerald-50"
                >
                  <option value="bags">bags</option>
                  <option value="kg">kg</option>
                  <option value="tonnes">tonnes</option>
                  <option value="baskets">baskets</option>
                  <option value="bunches">bunches</option>
                  <option value="tubers">tubers</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-emerald-200 mb-1">
                Price offered per {unit.replace(/s$/, "")} (₦)
              </label>
              <input
                type="number"
                min={0}
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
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
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-emerald-200 mb-1">
                Delivery place
              </label>
              <input
                required
                value={deliveryPlace}
                onChange={(e) => setDeliveryPlace(e.target.value)}
                placeholder="e.g. Bodija Market, Ibadan"
                className="min-h-[44px] w-full rounded-xl border border-emerald-900 bg-[#070d0a] px-3 text-sm text-emerald-50"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-emerald-200 mb-1">
                Note (optional)
              </label>
              <input
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Clean sorted produce"
                className="min-h-[44px] w-full rounded-xl border border-emerald-900 bg-[#070d0a] px-3 text-sm text-emerald-50"
              />
            </div>
          </div>
          <button
            type="submit"
            className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 text-sm font-bold text-slate-950 hover:bg-emerald-400"
          >
            <Send className="h-4 w-4" /> Send request
          </button>
        </form>
      )}

      {/* BUY REQUESTS LIST */}
      {mode === "requests" && (
        <div className="space-y-3">
          {requests.length === 0 ? (
            <div className="rounded-2xl border border-emerald-900 bg-[#0d1712] p-6 text-center text-sm text-emerald-200/80">
              No buy requests yet.
            </div>
          ) : (
            requests.map((r) => {
              const effectivePrice = r.counterOfferPriceNgn || r.priceOfferedNgn;
              const effectiveQty = r.counterOfferQty || r.quantityWanted;
              const total = effectivePrice * effectiveQty;
              const showContact = r.status === "Accepted" || r.status === "Completed";
              const otherPhone = isFarmer ? r.buyerPhone : r.farmerPhone;
              const otherName = isFarmer
                ? r.buyerBusiness || r.buyerName
                : r.farmerName;

              return (
                <div
                  key={r.id}
                  className="rounded-2xl border border-emerald-900 bg-[#0d1712] p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-display text-base font-bold text-emerald-50">
                          {r.crop} — {r.quantityWanted} {r.unit}
                        </h3>
                        <StatusBadge status={r.status} />
                        {r.isSample && (
                          <span className="rounded bg-amber-400 px-1.5 py-0.5 text-[10px] font-bold text-slate-950">
                            SAMPLE DATA
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-emerald-200/85 mt-1 space-y-0.5">
                        <div>
                          {isFarmer ? "Buyer" : "Farmer"}: <strong>{otherName}</strong> ·{" "}
                          Offered: <strong>{formatNaira(r.priceOfferedNgn)}</strong> /{" "}
                          {r.unit.replace(/s$/, "")} (Total {formatNaira(r.priceOfferedNgn * r.quantityWanted)})
                        </div>
                        <div className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3 text-emerald-400" />
                          Delivery: {r.deliveryPlace} · Needed by {r.dateNeeded}
                        </div>
                        {r.notes && <div className="text-emerald-300/80">{r.notes}</div>}
                      </div>
                    </div>
                  </div>

                  {/* Counter-offer banner */}
                  {r.counterOfferPriceNgn && (
                    <div className="rounded-xl border border-amber-500/50 bg-amber-950/30 p-3 text-xs text-amber-100">
                      <strong>Counter offer:</strong> {effectiveQty} {r.unit} at{" "}
                      {formatNaira(r.counterOfferPriceNgn)} each (Total{" "}
                      <strong>{formatNaira(total)}</strong>)
                      {r.counterOfferNote ? ` — ${r.counterOfferNote}` : ""}
                    </div>
                  )}

                  {/* Revealed contacts once accepted */}
                  {showContact && otherPhone && (
                    <div className="flex flex-wrap items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-950/35 p-3">
                      <span className="text-xs font-bold text-emerald-100 flex-1">
                        {otherName}: {otherPhone}
                      </span>
                      <a
                        href={buildTelHref(otherPhone)}
                        className="inline-flex min-h-[36px] items-center gap-1 rounded-lg bg-emerald-500 px-3 text-xs font-bold text-slate-950"
                      >
                        <Phone className="h-3.5 w-3.5" /> Call
                      </a>
                      <a
                        href={buildWhatsAppHref(
                          otherPhone,
                          `Hello ${otherName}, regarding our agreed ${r.crop} order (${effectiveQty} ${r.unit}) on BEE.`
                        )}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-emerald-500/60 bg-[#070d0a] px-3 text-xs font-bold text-emerald-100"
                      >
                        <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
                      </a>
                    </div>
                  )}

                  {/* Actions */}
                  {r.status !== "Accepted" &&
                    r.status !== "Declined" &&
                    r.status !== "Completed" && (
                      <div className="flex flex-wrap gap-2">
                        {r.status === "Sent" && (
                          <button
                            type="button"
                            onClick={() => onMarkSeen(r.id)}
                            className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-amber-500/50 bg-amber-950/30 px-3 text-xs font-bold text-amber-200"
                          >
                            <Eye className="h-3.5 w-3.5" /> Mark seen
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onAcceptRequest(r.id)}
                          className="inline-flex min-h-[38px] items-center gap-1 rounded-xl bg-emerald-500 px-3.5 text-xs font-bold text-slate-950 hover:bg-emerald-400"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          {r.counterOfferPriceNgn ? "Accept counter offer" : "Accept"}
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeclineRequest(r.id)}
                          className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-red-500/50 bg-red-950/30 px-3.5 text-xs font-bold text-red-200"
                        >
                          <XCircle className="h-3.5 w-3.5" /> Decline
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setCounterId(r.id);
                            setCounterPrice(String(r.priceOfferedNgn));
                            setCounterQty(String(r.quantityWanted));
                            setCounterNote("");
                          }}
                          className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-sky-500/50 bg-sky-950/30 px-3.5 text-xs font-bold text-sky-200"
                        >
                          Counter offer
                        </button>
                      </div>
                    )}

                  {counterId === r.id && (
                    <div className="rounded-xl border border-sky-500/40 bg-[#070d0a] p-3 space-y-2.5 text-xs">
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="number"
                          value={counterQty}
                          onChange={(e) => setCounterQty(e.target.value)}
                          placeholder="Qty"
                          className="min-h-[38px] rounded-lg border border-emerald-900 bg-[#0d1712] px-2.5 text-emerald-50"
                        />
                        <input
                          type="number"
                          value={counterPrice}
                          onChange={(e) => setCounterPrice(e.target.value)}
                          placeholder="Price (₦)"
                          className="min-h-[38px] rounded-lg border border-emerald-900 bg-[#0d1712] px-2.5 text-emerald-50"
                        />
                      </div>
                      <input
                        value={counterNote}
                        onChange={(e) => setCounterNote(e.target.value)}
                        placeholder="Short note (optional)"
                        className="min-h-[38px] w-full rounded-lg border border-emerald-900 bg-[#0d1712] px-2.5 text-emerald-50"
                      />
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => setCounterId(null)}
                          className="min-h-[36px] flex-1 rounded-lg border border-emerald-800 text-emerald-200"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onCounterOffer(
                              r.id,
                              Math.max(0, Number(counterPrice) || r.priceOfferedNgn),
                              Math.max(1, Number(counterQty) || r.quantityWanted),
                              counterNote.trim()
                            );
                            setCounterId(null);
                          }}
                          className="min-h-[36px] flex-1 rounded-lg bg-sky-400 font-bold text-slate-950"
                        >
                          Send counter offer
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {/* ORDERS PAGE */}
      {mode === "orders" && (
        <div className="space-y-3">
          {orders.length === 0 ? (
            <div className="rounded-2xl border border-emerald-900 bg-[#0d1712] p-6 text-center text-sm text-emerald-200/80">
              No orders yet. Accept a buy request to create an order and unlock both contact numbers.
            </div>
          ) : (
            orders.map((order) => {
              const otherPhone = isFarmer ? order.buyerPhone : order.farmerPhone;
              const otherName = isFarmer
                ? order.buyerBusiness || order.buyerName
                : order.farmerName;
              return (
                <div
                  key={order.id}
                  className="rounded-2xl border border-emerald-700/70 bg-[#0d1712] p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h3 className="font-display text-lg font-bold text-emerald-50">
                        {order.crop} — {order.quantity} {order.unit}
                      </h3>
                      <div className="text-xs text-emerald-200/85 mt-0.5">
                        Delivery: {order.deliveryPlace} · Needed by {order.dateNeeded}
                      </div>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-bold ${
                        order.status === "Completed"
                          ? "bg-emerald-500 text-slate-950"
                          : "border border-emerald-400/60 bg-emerald-950/60 text-emerald-200"
                      }`}
                    >
                      {order.status === "Completed" ? (
                        <>
                          <PackageCheck className="h-3.5 w-3.5" /> Completed
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5" /> Active
                        </>
                      )}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 rounded-xl border border-emerald-900 bg-[#070d0a] p-3 text-xs">
                    <div>
                      <div className="text-emerald-300/80">Agreed price</div>
                      <div className="font-bold text-emerald-50 text-sm tabular-nums">
                        {formatNaira(order.agreedPricePerUnitNgn)}
                      </div>
                    </div>
                    <div>
                      <div className="text-emerald-300/80">Quantity</div>
                      <div className="font-bold text-emerald-50 text-sm">
                        {order.quantity} {order.unit}
                      </div>
                    </div>
                    <div className="col-span-2 sm:col-span-1">
                      <div className="text-emerald-300/80">Total in Naira</div>
                      <div className="font-bold text-emerald-300 text-base tabular-nums">
                        {formatNaira(order.totalNgn)}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="text-emerald-100">
                      <strong>{isFarmer ? "Buyer" : "Farmer"}:</strong> {otherName}{" "}
                      {otherPhone ? `(${otherPhone})` : "(no phone saved)"}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {otherPhone && (
                        <>
                          <a
                            href={buildTelHref(otherPhone)}
                            className="inline-flex min-h-[36px] items-center gap-1 rounded-lg bg-emerald-500 px-3 font-bold text-slate-950"
                          >
                            <Phone className="h-3.5 w-3.5" /> Call
                          </a>
                          <a
                            href={buildWhatsAppHref(
                              otherPhone,
                              `Hello ${otherName}, following up on BEE order #${order.id.slice(-6)} (${order.crop}, ${formatNaira(order.totalNgn)}).`
                            )}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-emerald-500/60 bg-[#070d0a] px-3 font-bold text-emerald-100"
                          >
                            <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
                          </a>
                        </>
                      )}
                      {order.status === "Active" && (
                        <button
                          type="button"
                          onClick={() => onMarkOrderCompleted(order.id)}
                          className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-amber-400/60 bg-amber-950/40 px-3 font-bold text-amber-100"
                        >
                          <PackageCheck className="h-3.5 w-3.5" /> Mark completed
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}
    </section>
  );
}
