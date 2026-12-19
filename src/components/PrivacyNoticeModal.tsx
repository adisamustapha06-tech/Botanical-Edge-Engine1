import { ShieldCheck, X } from "lucide-react";
import type { LanguageCode } from "../types/bee";
import { AUTH_COPY } from "../data/authI18n";

interface PrivacyNoticeModalProps {
  open: boolean;
  language: LanguageCode;
  onClose: () => void;
}

export function PrivacyNoticeModal({
  open,
  language,
  onClose,
}: PrivacyNoticeModalProps) {
  if (!open) return null;
  const c = AUTH_COPY[language];

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/80 p-4"
    >
      <div className="w-full max-w-lg rounded-2xl border border-emerald-700/70 bg-[#0d1712] p-5 text-emerald-50 shadow-2xl space-y-4 max-h-[85vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-6 w-6 text-emerald-400 shrink-0" />
            <h2 className="font-display text-lg font-bold text-emerald-50">
              {c.privacyModalTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={c.closeBtn}
            className="rounded-lg border border-emerald-800 bg-[#070d0a] p-2 text-emerald-200 hover:bg-emerald-950"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <ul className="space-y-2.5 text-sm leading-relaxed text-emerald-100/90">
          {c.privacyPoints.map((pt, i) => (
            <li
              key={i}
              className="rounded-xl border border-emerald-900/70 bg-[#070d0a] px-3.5 py-2.5"
            >
              {pt}
            </li>
          ))}
        </ul>

        <div className="space-y-2">
          <h3 className="text-sm font-bold text-amber-200">Safety & Terms</h3>
          <ul className="space-y-2 text-sm text-amber-100/90">
            {c.termsPoints.map((pt, i) => (
              <li
                key={i}
                className="rounded-xl border border-amber-500/30 bg-amber-950/25 px-3.5 py-2"
              >
                {pt}
              </li>
            ))}
          </ul>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="min-h-[46px] w-full rounded-xl bg-emerald-500 px-4 text-sm font-bold text-slate-950 hover:bg-emerald-400"
        >
          {c.closeBtn}
        </button>
      </div>
    </div>
  );
}
