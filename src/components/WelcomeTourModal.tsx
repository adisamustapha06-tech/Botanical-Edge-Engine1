import React from "react";
import { Compass, Grid2X2, Home, Sparkles, X } from "lucide-react";
import type { LanguageCode } from "../types/bee";
import { NAV_COPY } from "../data/navI18n";

interface WelcomeTourModalProps {
  open: boolean;
  language: LanguageCode;
  onClose: () => void;
}

export function WelcomeTourModal({
  open,
  language,
  onClose,
}: WelcomeTourModalProps) {
  if (!open) return null;
  const c = NAV_COPY[language];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={c.tourTitle}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
    >
      <div className="w-full max-w-md rounded-2xl border border-emerald-600/70 bg-[#0d1712] p-5 sm:p-6 shadow-2xl space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-500/50 bg-emerald-950/70">
              <Sparkles className="h-5 w-5 text-emerald-300" />
            </div>
            <h2 className="font-display text-xl font-bold text-emerald-50">
              {c.tourTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={c.closeBtn}
            className="rounded-lg border border-emerald-800 bg-[#070d0a] p-1.5 text-emerald-200 hover:bg-emerald-950"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-3">
          <div className="rounded-xl border border-emerald-800/80 bg-[#070d0a] p-3.5 flex items-start gap-3">
            <Grid2X2 className="h-6 w-6 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-bold text-emerald-50">
                {c.tourStep1Title}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-emerald-200/85">
                {c.tourStep1Desc}
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-emerald-800/80 bg-[#070d0a] p-3.5 flex items-start gap-3">
            <Compass className="h-6 w-6 text-amber-300 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-bold text-emerald-50">
                {c.tourStep2Title}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-emerald-200/85">
                {c.tourStep2Desc}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-around rounded-xl border border-emerald-900 bg-[#08100c] py-2.5 px-2 text-[11px] font-bold text-emerald-200">
            <span className="inline-flex flex-col items-center gap-0.5 text-emerald-300">
              <Home className="h-4 w-4" />
              {c.bottomHome}
            </span>
            <span>{c.bottomScan}</span>
            <span>{c.bottomRecords}</span>
            <span>{c.bottomSell}</span>
            <span>{c.bottomMore}</span>
          </div>
        </div>

        <div className="flex gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[46px] flex-1 rounded-xl border border-emerald-800 bg-[#070d0a] px-4 text-sm font-semibold text-emerald-200 hover:bg-emerald-950"
          >
            {c.tourSkip}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[46px] flex-1 rounded-xl bg-emerald-500 px-4 text-sm font-bold text-slate-950 hover:bg-emerald-400"
          >
            {c.tourGotIt}
          </button>
        </div>
      </div>
    </div>
  );
}
