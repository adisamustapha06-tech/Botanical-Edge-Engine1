import React, { useState } from "react";
import { BadgeCheck, Clock, ShieldCheck, ShieldOff } from "lucide-react";
import type { User } from "firebase/auth";
import type { BuyerAccountProfile } from "../types/buyer";
import {
  isVerifiedAdmin,
  setBuyerVerificationByAdmin,
} from "../utils/buyerMatching";

interface AdminBuyersTabProps {
  user: User | null;
  buyers: BuyerAccountProfile[];
  onRefresh: () => Promise<void>;
}

export function AdminBuyersTab({
  user,
  buyers,
  onRefresh,
}: AdminBuyersTabProps) {
  const [filter, setFilter] = useState<"all" | "pending" | "verified">("pending");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  if (!isVerifiedAdmin(user)) {
    return (
      <section className="rounded-2xl border border-rose-500/40 bg-[#0d1712] p-6 text-center space-y-2">
        <ShieldOff className="mx-auto h-10 w-10 text-rose-300" />
        <h2 className="font-display text-lg font-bold text-emerald-50">
          Admin only
        </h2>
        <p className="text-sm text-emerald-200/85">
          Sign in with the verified admin account to review and approve buyer accounts.
        </p>
      </section>
    );
  }

  const filtered = buyers.filter((b) => {
    if (filter === "pending") return !b.verified;
    if (filter === "verified") return b.verified;
    return true;
  });

  const handleToggleVerify = async (buyer: BuyerAccountProfile, nextVerified: boolean) => {
    if (!user) return;
    setBusyId(buyer.ownerId);
    setStatusMsg(null);
    try {
      await setBuyerVerificationByAdmin(
        user.uid,
        buyer.ownerId,
        nextVerified,
        notes[buyer.ownerId] || ""
      );
      await onRefresh();
      setStatusMsg(
        nextVerified
          ? `${buyer.businessName} is now Verified.`
          : `Verification removed for ${buyer.businessName}.`
      );
    } catch {
      setStatusMsg("Could not update verification status. Check connection and admin email verification.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section className="space-y-4 pb-6">
      <div className="rounded-2xl border border-emerald-900 bg-[#0d1712] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-6 w-6 text-emerald-400" />
            <div>
              <h2 className="font-display text-lg font-bold text-emerald-50">
                Buyer verification review
              </h2>
              <p className="text-xs text-emerald-200/80">
                Only approved buyers show the Verified badge to farmers.
              </p>
            </div>
          </div>
          <div className="flex gap-1.5">
            {(["pending", "verified", "all"] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`min-h-[36px] rounded-lg border px-3 text-xs font-bold capitalize ${
                  filter === f
                    ? "border-emerald-400 bg-emerald-500 text-slate-950"
                    : "border-emerald-800 bg-[#070d0a] text-emerald-200"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
        {statusMsg && (
          <div className="rounded-xl border border-emerald-500/50 bg-emerald-950/50 px-3 py-2 text-xs font-semibold text-emerald-100">
            {statusMsg}
          </div>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-emerald-900 bg-[#0d1712] p-6 text-center text-sm text-emerald-200/80">
          No buyers in this filter.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((b) => (
            <div
              key={b.ownerId}
              className="rounded-2xl border border-emerald-900 bg-[#0d1712] p-4 space-y-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="text-base font-bold text-emerald-50 flex flex-wrap items-center gap-2">
                    <span>{b.businessName}</span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-bold ${
                        b.verified
                          ? "border-emerald-400/60 bg-emerald-500/20 text-emerald-100"
                          : "border-amber-400/60 bg-amber-500/20 text-amber-100"
                      }`}
                    >
                      {b.verified ? (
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
                  <div className="text-xs text-emerald-200/85 mt-1 space-y-0.5">
                    <div>
                      Contact: {b.name} · {b.phone} · Type: {b.buyerType}
                    </div>
                    <div>
                      Location: {b.lga}, {b.state} · Serves: {b.areasServed}
                    </div>
                    <div>
                      Crops: {b.cropsWanted.join(", ")} · Volume: {b.quantityNeeded} · Quality: {b.qualityWanted}
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <input
                  value={notes[b.ownerId] ?? b.adminNote ?? ""}
                  onChange={(e) =>
                    setNotes((prev) => ({ ...prev, [b.ownerId]: e.target.value }))
                  }
                  placeholder="Optional admin review note"
                  className="min-h-[40px] flex-1 min-w-[200px] rounded-xl border border-emerald-900 bg-[#070d0a] px-3 text-xs text-emerald-50"
                />
                {!b.verified ? (
                  <button
                    type="button"
                    disabled={busyId === b.ownerId}
                    onClick={() => void handleToggleVerify(b, true)}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-emerald-500 px-4 text-xs font-bold text-slate-950 hover:bg-emerald-400 disabled:opacity-60"
                  >
                    <BadgeCheck className="h-4 w-4" /> Approve Verified
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={busyId === b.ownerId}
                    onClick={() => void handleToggleVerify(b, false)}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-rose-500/60 bg-rose-950/40 px-4 text-xs font-bold text-rose-100 hover:bg-rose-950/70 disabled:opacity-60"
                  >
                    <ShieldOff className="h-4 w-4" /> Revoke badge
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
