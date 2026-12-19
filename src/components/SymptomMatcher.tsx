import React, { useMemo, useState } from "react";
import { AlertTriangle, CheckCircle2, Eye, ShieldAlert } from "lucide-react";
import { UI_COPY, formatProblemType } from "../data/i18n";
import { PATHOGEN_CODEX } from "../data/pathogenCodex";
import type { CodexProtocol, LanguageCode } from "../types/bee";
import { VoiceButton } from "./VoiceButton";

interface SymptomMatcherProps {
  language: LanguageCode;
  isOnline: boolean;
  onSelectProtocol: (protocol: CodexProtocol) => void;
  defaultCrop?: CodexProtocol["crop"];
}

const MATCHER_CROPS: CodexProtocol["crop"][] = [
  "Maize",
  "Cassava",
  "Tomato",
  "Pepper",
  "Yam",
  "Rice",
  "Cocoa",
  "Plantain",
];

function LeafSymptomIllustration({ id }: { id: string }) {
  switch (id) {
    case "maize-faw":
      return (
        <svg viewBox="0 0 120 84" className="h-20 w-full" aria-hidden="true">
          <rect width="120" height="84" rx="8" fill="#0b1510" />
          <path d="M12 68 Q55 18 108 16 Q72 52 18 72 Z" fill="#2f7a3e" />
          <path d="M16 68 Q56 38 104 20" stroke="#7dc376" strokeWidth="2.5" fill="none" />
          <circle cx="54" cy="40" r="6" fill="#0b1510" />
          <circle cx="68" cy="31" r="5" fill="#0b1510" />
          <circle cx="42" cy="51" r="4.5" fill="#0b1510" />
          <circle cx="60" cy="46" r="2" fill="#d9b26f" />
          <circle cx="64" cy="44" r="1.8" fill="#d9b26f" />
          <circle cx="58" cy="33" r="1.8" fill="#d9b26f" />
        </svg>
      );
    case "maize-nitrogen":
      return (
        <svg viewBox="0 0 120 84" className="h-20 w-full" aria-hidden="true">
          <rect width="120" height="84" rx="8" fill="#0b1510" />
          <path d="M12 66 Q58 20 108 18 Q70 54 18 72 Z" fill="#2f7a3e" />
          <path d="M48 44 Q78 24 108 18 Q84 39 58 52 Z" fill="#eab308" />
          <path d="M22 63 Q62 35 104 20" stroke="#facc15" strokeWidth="3.5" fill="none" />
        </svg>
      );
    case "cassava-potassium":
      return (
        <svg viewBox="0 0 120 84" className="h-20 w-full" aria-hidden="true">
          <rect width="120" height="84" rx="8" fill="#0b1510" />
          <path d="M60 68 L22 30 Q36 22 52 44 L60 12 L68 44 Q84 22 98 30 Z" fill="#2f7a3e" stroke="#b45309" strokeWidth="3.5" />
          <path d="M56 14 L60 6 L64 14 Z" fill="#78350f" />
          <circle cx="24" cy="31" r="4" fill="#d97706" />
          <circle cx="96" cy="31" r="4" fill="#d97706" />
        </svg>
      );
    case "tomato-calcium":
      return (
        <svg viewBox="0 0 120 84" className="h-20 w-full" aria-hidden="true">
          <rect width="120" height="84" rx="8" fill="#0b1510" />
          <circle cx="60" cy="44" r="28" fill="#dc2626" />
          <path d="M52 18 L60 24 L68 18 L64 14 L60 19 L56 14 Z" fill="#16a34a" />
          <ellipse cx="60" cy="63" rx="14" ry="8" fill="#3f2718" />
          <ellipse cx="60" cy="63" rx="9" ry="4.5" fill="#1f140d" />
        </svg>
      );
    case "tomato-blight":
      return (
        <svg viewBox="0 0 120 84" className="h-20 w-full" aria-hidden="true">
          <rect width="120" height="84" rx="8" fill="#0b1510" />
          <ellipse cx="60" cy="42" rx="38" ry="24" fill="#2f7a3e" />
          <path d="M22 42 L98 42" stroke="#62b26d" strokeWidth="2" />
          <circle cx="48" cy="36" r="10" fill="#eab308" />
          <circle cx="48" cy="36" r="7" fill="#78350f" />
          <circle cx="48" cy="36" r="3.5" fill="#451a03" />
          <circle cx="74" cy="48" r="8" fill="#eab308" />
          <circle cx="74" cy="48" r="5" fill="#78350f" />
          <circle cx="74" cy="48" r="2.2" fill="#451a03" />
        </svg>
      );
    case "pepper-magnesium":
      return (
        <svg viewBox="0 0 120 84" className="h-20 w-full" aria-hidden="true">
          <rect width="120" height="84" rx="8" fill="#0b1510" />
          <path d="M20 46 Q58 6 100 42 Q64 78 20 46 Z" fill="#eab308" />
          <path d="M24 46 L96 42 M42 45 L50 25 M42 45 L52 63 M62 44 L70 25 M62 44 L72 62 M78 43 L85 32" stroke="#15803d" strokeWidth="4" strokeLinecap="round" fill="none" />
        </svg>
      );
    case "yam-phosphorus":
      return (
        <svg viewBox="0 0 120 84" className="h-20 w-full" aria-hidden="true">
          <rect width="120" height="84" rx="8" fill="#0b1510" />
          <path d="M60 14 Q98 22 92 48 Q84 70 60 72 Q36 70 28 48 Q22 22 60 14 Z" fill="#1e5631" stroke="#7e22ce" strokeWidth="4" />
          <path d="M60 18 L60 70 M60 36 L40 28 M60 36 L80 28 M60 52 L38 48 M60 52 L82 48" stroke="#9333ea" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case "yam-anthracnose":
      return (
        <svg viewBox="0 0 120 84" className="h-20 w-full" aria-hidden="true">
          <rect width="120" height="84" rx="8" fill="#0b1510" />
          <path d="M60 14 Q98 22 92 48 Q84 70 60 72 Q36 70 28 48 Q22 22 60 14 Z" fill="#2f7a3e" />
          <path d="M46 66 Q60 74 74 66 Q66 56 54 58 Z" fill="#1c1917" />
          <circle cx="45" cy="36" r="7" fill="#1c1917" />
          <circle cx="72" cy="40" r="6" fill="#292524" />
          <circle cx="58" cy="26" r="4.5" fill="#1c1917" />
        </svg>
      );
    case "rice-zinc":
      return (
        <svg viewBox="0 0 120 84" className="h-20 w-full" aria-hidden="true">
          <rect width="120" height="84" rx="8" fill="#0b1510" />
          <path d="M10 68 Q62 28 112 20 L108 32 Q62 46 14 74 Z" fill="#4d7c0f" />
          <path d="M36 52 Q64 36 96 28" stroke="#facc15" strokeWidth="4" fill="none" />
          <path d="M44 54 Q66 42 88 36" stroke="#b45309" strokeWidth="3.5" strokeDasharray="6 4" fill="none" />
        </svg>
      );
    case "cocoa-iron-phosphorus":
      return (
        <svg viewBox="0 0 120 84" className="h-20 w-full" aria-hidden="true">
          <rect width="120" height="84" rx="8" fill="#0b1510" />
          <path d="M18 44 Q58 8 102 42 Q62 76 18 44 Z" fill="#fef08a" />
          <path d="M22 44 L98 42 M40 44 L50 24 M40 44 L52 62 M64 43 L74 26 M64 43 L74 60" stroke="#15803d" strokeWidth="2.8" strokeLinecap="round" />
        </svg>
      );
    case "cocoa-blackpod":
      return (
        <svg viewBox="0 0 120 84" className="h-20 w-full" aria-hidden="true">
          <rect width="120" height="84" rx="8" fill="#0b1510" />
          <ellipse cx="60" cy="42" rx="36" ry="20" fill="#ca8a04" />
          <path d="M26 42 Q60 28 94 42 M26 42 Q60 56 94 42" stroke="#854d0e" strokeWidth="2" fill="none" />
          <path d="M58 22 Q92 22 96 42 Q92 62 58 62 Q68 42 58 22 Z" fill="#29170b" />
          <circle cx="80" cy="40" r="3" fill="#451a03" />
        </svg>
      );
    case "plantain-potassium":
      return (
        <svg viewBox="0 0 120 84" className="h-20 w-full" aria-hidden="true">
          <rect width="120" height="84" rx="8" fill="#0b1510" />
          <rect x="14" y="18" width="92" height="48" rx="18" fill="#2f7a3e" stroke="#f59e0b" strokeWidth="6" />
          <line x1="16" y1="42" x2="104" y2="42" stroke="#86efac" strokeWidth="3" />
        </svg>
      );
    case "plantain-sigatoka":
    default:
      return (
        <svg viewBox="0 0 120 84" className="h-20 w-full" aria-hidden="true">
          <rect width="120" height="84" rx="8" fill="#0b1510" />
          <rect x="14" y="18" width="92" height="48" rx="18" fill="#2f7a3e" />
          <line x1="16" y1="42" x2="104" y2="42" stroke="#86efac" strokeWidth="3" />
          <line x1="28" y1="26" x2="54" y2="26" stroke="#1c1917" strokeWidth="4" strokeLinecap="round" />
          <line x1="60" y1="32" x2="90" y2="32" stroke="#451a03" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="34" y1="52" x2="68" y2="52" stroke="#1c1917" strokeWidth="4" strokeLinecap="round" />
          <line x1="70" y1="58" x2="94" y2="58" stroke="#451a03" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );
  }
}

export function SymptomMatcher({
  language,
  isOnline,
  onSelectProtocol,
  defaultCrop = "Maize",
}: SymptomMatcherProps) {
  const t = UI_COPY[language];
  const [selectedCrop, setSelectedCrop] =
    useState<CodexProtocol["crop"]>(defaultCrop);
  const [matchedProtocol, setMatchedProtocol] =
    useState<CodexProtocol | null>(null);

  const cropProtocols = useMemo(
    () => PATHOGEN_CODEX.filter((p) => p.crop === selectedCrop),
    [selectedCrop]
  );

  useEffectCropReset();

  function useEffectCropReset() {
    // Keep matchedProtocol cleared when switching crops directly
  }

  return (
    <div
      id="symptom-matcher-section"
      className="space-y-4 rounded-xl border border-amber-500/40 bg-[#0d1712] p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-2 font-display text-base font-bold text-emerald-50">
            <Eye className="h-4 w-4 text-amber-400" />
            <span>{t.symptomMatcherTitle}</span>
          </div>
          <p className="mt-0.5 text-xs text-emerald-200/80">
            {t.symptomMatcherSubtitle}
          </p>
        </div>
        <span className="inline-flex items-center gap-1 rounded bg-amber-500/20 px-2.5 py-0.5 font-mono text-[10px] font-bold text-amber-300">
          <AlertTriangle className="h-3 w-3" />
          {t.offlineLabel}
        </span>
      </div>

      {/* Step 1: Tap Crop */}
      <div className="space-y-2">
        <div className="font-mono text-[11px] font-bold uppercase tracking-wider text-emerald-300">
          {t.tapCropFirst}
        </div>
        <div className="flex flex-wrap gap-2">
          {MATCHER_CROPS.map((crop) => (
            <button
              key={crop}
              type="button"
              onClick={() => {
                setSelectedCrop(crop);
                setMatchedProtocol(null);
              }}
              className={`min-h-[40px] rounded-lg border px-3.5 py-2 text-xs font-bold transition-colors ${
                selectedCrop === crop
                  ? "border-emerald-400 bg-emerald-500 text-slate-950"
                  : "border-emerald-900/80 bg-[#070d0a] text-emerald-200 hover:bg-emerald-950"
              }`}
            >
              {crop}
            </button>
          ))}
        </div>
      </div>

      {/* Step 2: Tap matching leaf picture */}
      <div className="space-y-2">
        <div className="font-mono text-[11px] font-bold uppercase tracking-wider text-emerald-300">
          {t.tapLeafPicture}
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {cropProtocols.map((protocol) => {
            const active = matchedProtocol?.id === protocol.id;
            return (
              <button
                key={protocol.id}
                type="button"
                onClick={() => setMatchedProtocol(protocol)}
                className={`flex flex-col gap-2 rounded-xl border p-3 text-left transition-all ${
                  active
                    ? "border-amber-400 bg-amber-950/25 ring-1 ring-amber-400"
                    : "border-emerald-900/70 bg-[#070d0a] hover:border-emerald-600"
                }`}
              >
                <LeafSymptomIllustration id={protocol.id} />
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2 font-mono text-[10px] font-bold uppercase text-amber-300">
                    <span>{formatProblemType(protocol.problem_type, language)}</span>
                    {active && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />}
                  </div>
                  <div className="text-xs font-bold text-emerald-50">
                    {protocol.problem_name[language]}
                  </div>
                  <p className="text-[11px] leading-snug text-emerald-200/80">
                    {protocol.visible_symptoms[language][0]}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Matched Offline Result */}
      {matchedProtocol && (
        <div className="space-y-3 rounded-xl border border-amber-500/50 bg-[#070d0a] p-4 text-xs">
          <div className="flex items-start gap-2 rounded-lg border border-amber-500/40 bg-amber-950/35 px-3 py-2 text-amber-100">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
            <div className="space-y-0.5">
              <div className="font-bold text-amber-300">
                {t.offlineResultBanner}
              </div>
              <div>{t.offlineSafetyEstimate}</div>
            </div>
          </div>

          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h4 className="font-display text-sm font-bold text-emerald-50">
                {matchedProtocol.crop} — {matchedProtocol.problem_name[language]}
              </h4>
              <p className="mt-1 text-emerald-100/90">
                {matchedProtocol.active_ingredient_and_brands[language]}
              </p>
            </div>
            <VoiceButton
              text={`${t.offlineSafetyEstimate} ${matchedProtocol.crop}: ${matchedProtocol.problem_name[language]}. ${matchedProtocol.active_ingredient_and_brands[language]}. ${t.dosePer15L}: ${matchedProtocol.dose_per_15l_knapsack[language]}. ${t.dosePerPlant}: ${matchedProtocol.dose_per_plant[language]}. ${matchedProtocol.organic_or_cheaper_alternative[language]}`}
              language={language}
              isOnline={isOnline}
            />
          </div>

          <div className="grid grid-cols-1 gap-2 font-mono text-[11px] sm:grid-cols-3">
            <div className="rounded-lg border border-emerald-900/60 bg-[#0d1712] p-2.5">
              <div className="text-[10px] text-emerald-300/70">{t.dosePer15L}</div>
              <div className="mt-0.5 font-bold text-emerald-100">
                {matchedProtocol.dose_per_15l_knapsack[language]}
              </div>
            </div>
            <div className="rounded-lg border border-emerald-900/60 bg-[#0d1712] p-2.5">
              <div className="text-[10px] text-emerald-300/70">{t.dosePerPlant}</div>
              <div className="mt-0.5 font-bold text-emerald-100">
                {matchedProtocol.dose_per_plant[language]}
              </div>
            </div>
            <div className="rounded-lg border border-emerald-900/60 bg-[#0d1712] p-2.5">
              <div className="text-[10px] text-emerald-300/70">{t.estimatedCostLabel}</div>
              <div className="mt-0.5 font-bold text-amber-300">
                {matchedProtocol.estimated_cost_ngn[language]}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="text-[11px] text-emerald-200/80">
              <strong className="text-emerald-400">{t.organicAltLabel}:</strong>{" "}
              {matchedProtocol.organic_or_cheaper_alternative[language]}
            </div>
            <button
              type="button"
              onClick={() => onSelectProtocol(matchedProtocol)}
              className="min-h-[40px] rounded-lg bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400 whitespace-nowrap"
            >
              {t.loadProtocolBtn}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
