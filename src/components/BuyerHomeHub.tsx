import React from "react";
import {
  ClipboardList,
  PackageCheck,
  PlusCircle,
  ShoppingBasket,
  UserCircle2,
} from "lucide-react";
import type { LocalUserProfile } from "../utils/localProfile";

interface BuyerHomeHubProps {
  profile: LocalUserProfile | null;
  availableHarvestCount: number;
  requestCount: number;
  orderCount: number;
  onSelectTile: (
    tile: "browseharvests" | "buyrequests" | "orders" | "postrequest" | "profile"
  ) => void;
}

export function BuyerHomeHub({
  profile,
  availableHarvestCount,
  requestCount,
  orderCount,
  onSelectTile,
}: BuyerHomeHubProps) {
  const tiles = [
    {
      key: "browseharvests" as const,
      title: "Browse harvests",
      desc: "Find maize, cassava, tomato, pepper, yam, rice, cocoa, and plantain.",
      badge: `${availableHarvestCount} listed`,
      icon: ShoppingBasket,
      accent: "border-amber-500/60 bg-amber-950/25 hover:bg-amber-950/45",
      iconColor: "text-amber-300",
    },
    {
      key: "buyrequests" as const,
      title: "My buy requests",
      desc: "Track Sent, Seen, Accepted, Declined, and Completed requests.",
      badge: `${requestCount} requests`,
      icon: ClipboardList,
      accent: "border-emerald-800 bg-[#0d1712] hover:border-emerald-600",
      iconColor: "text-emerald-300",
    },
    {
      key: "orders" as const,
      title: "My orders",
      desc: "View agreed prices, Naira totals, and farmer contact details.",
      badge: `${orderCount} orders`,
      icon: PackageCheck,
      accent: "border-emerald-800 bg-[#0d1712] hover:border-emerald-600",
      iconColor: "text-emerald-300",
    },
    {
      key: "postrequest" as const,
      title: "Post a buy request",
      desc: "Tell farmers what crop, quantity, delivery place, and date you need.",
      badge: "Quick form",
      icon: PlusCircle,
      accent: "border-emerald-800 bg-[#0d1712] hover:border-emerald-600",
      iconColor: "text-sky-300",
    },
    {
      key: "profile" as const,
      title: "My profile",
      desc: "Edit business details, backup data, or switch to Farmer mode.",
      badge: "Saved on this phone",
      icon: UserCircle2,
      accent: "border-emerald-800 bg-[#0d1712] hover:border-emerald-600",
      iconColor: "text-emerald-200",
    },
  ];

  return (
    <section aria-label="Buyer Home" className="space-y-4 pb-6">
      <div className="rounded-2xl border border-amber-500/40 bg-[#0d1712] p-4 sm:p-5">
        <span className="font-mono text-xs font-bold uppercase tracking-wider text-amber-300">
          Buyer Mode
        </span>
        <h2 className="font-display text-xl sm:text-2xl font-bold text-emerald-50 mt-1">
          Welcome, {profile?.businessName || profile?.name || "Buyer"}
        </h2>
        <p className="text-sm text-emerald-200/85 mt-1">
          Tap any box below to browse harvests, send buy requests, or manage orders.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        {tiles.map((tile) => {
          const Icon = tile.icon;
          return (
            <button
              key={tile.key}
              type="button"
              onClick={() => onSelectTile(tile.key)}
              className={`flex min-h-[138px] flex-col justify-between rounded-2xl border p-4 text-left transition-all active:scale-[0.98] ${tile.accent}`}
            >
              <div className="space-y-2.5">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-emerald-800/80 bg-[#070d0a]">
                  <Icon className={`h-6 w-6 ${tile.iconColor}`} />
                </div>
                <div>
                  <div className="text-base font-bold text-emerald-50 leading-snug">
                    {tile.title}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-emerald-200/85">
                    {tile.desc}
                  </p>
                </div>
              </div>
              <div className="mt-3 text-xs font-bold text-amber-200">
                {tile.badge}
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
