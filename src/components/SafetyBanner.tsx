import React from "react";
import { ShieldAlert } from "lucide-react";
import type { LanguageCode } from "../types/bee";
import { UI_COPY } from "../data/i18n";

interface SafetyBannerProps {
  language: LanguageCode;
}

export function SafetyBanner({ language }: SafetyBannerProps) {
  return (
    <div className="flex items-start gap-2.5 rounded-lg border border-amber-500/30 bg-amber-950/35 px-3.5 py-2.5 text-xs leading-relaxed text-amber-200">
      <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
      <span>{UI_COPY[language].safetyWarning}</span>
    </div>
  );
}
