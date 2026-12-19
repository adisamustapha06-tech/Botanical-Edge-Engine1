import React, { useState } from "react";
import {
  Check,
  CreditCard,
  Map as MapIcon,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { UI_COPY } from "../data/i18n";
import {
  PRO_PRICING_TIERS,
  SAMPLE_FARM_PREVIEW_SECTORS,
  type SamplePreviewSector,
} from "../utils/farmHelpers";
import { PLAN_SUMMARY_COPY } from "../utils/appLimits";
import type {
  LanguageCode,
  PlanTier,
  SectorMapStatus,
  SubscriptionCycle,
} from "../types/bee";

interface UpgradePanelProps {
  language: LanguageCode;
  planTier: PlanTier;
  reasonMessage?: string | null;
  onActivateProPreview: () => void;
  onSwitchToFree: () => void;
  onClose?: () => void;
  isModal?: boolean;
}

const STATUS_STYLE: Record<
  SectorMapStatus,
  { cell: string; dot: string; labelColor: string }
> = {
  green: {
    cell: "border-emerald-400/70 bg-emerald-500/20 text-emerald-100 hover:bg-emerald-500/30",
    dot: "bg-emerald-400",
    labelColor: "text-emerald-300",
  },
  amber: {
    cell: "border-amber-400/70 bg-amber-500/20 text-amber-100 hover:bg-amber-500/30",
    dot: "bg-amber-400",
    labelColor: "text-amber-300",
  },
  red: {
    cell: "border-red-400/70 bg-red-500/20 text-red-100 hover:bg-red-500/30",
    dot: "bg-red-400",
    labelColor: "text-red-300",
  },
  grey: {
    cell: "border-slate-600/70 bg-slate-800/60 text-slate-200 hover:bg-slate-700/60",
    dot: "bg-slate-400",
    labelColor: "text-slate-300",
  },
};

export function UpgradePanel({
  language,
  planTier,
  reasonMessage,
  onActivateProPreview,
  onSwitchToFree,
  onClose,
  isModal = false,
}: UpgradePanelProps) {
  const t = UI_COPY[language];
  const [selectedCycle, setSelectedCycle] =
    useState<SubscriptionCycle>("seasonal");
  const [previewSector, setPreviewSector] = useState<SamplePreviewSector>(
    SAMPLE_FARM_PREVIEW_SECTORS[1]
  );
  const [gatewayNotice, setGatewayNotice] = useState<string | null>(null);

  const cycleTitleMap: Record<SubscriptionCycle, string> = {
    monthly: t.billingMonthlyTitle,
    seasonal: t.billingSeasonalTitle,
    group: t.billingGroupTitle,
  };

  const getSampleSectorAt = (row: number, col: number): SamplePreviewSector | undefined =>
    SAMPLE_FARM_PREVIEW_SECTORS.find((sec) =>
      sec.cells.some(([r, c]) => r === row && c === col)
    );

  return (
    <div
      className={`space-y-6 ${
        isModal
          ? "rounded-2xl border border-emerald-800/80 bg-[#0b1510] p-5 sm:p-6"
          : "rounded-xl border border-emerald-900/60 bg-[#0d1712] p-5 sm:p-6"
      }`}
    >
      <div className="flex items-start justify-between gap-4 border-b border-emerald-900/60 pb-4">
        <div>
          <div className="flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-wider text-emerald-400">
            <Sparkles className="h-3.5 w-3.5" />
            <span>{t.planProLabel}</span>
          </div>
          <h2 className="mt-1 text-xl font-bold text-emerald-50">
            {t.upgradeTitle}
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-emerald-200/85">
            {reasonMessage || PLAN_SUMMARY_COPY[language]}
          </p>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeBtn}
            className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-emerald-900 bg-[#070d0a] px-3 py-1.5 text-xs font-medium text-emerald-200 hover:bg-emerald-950 whitespace-nowrap shrink-0"
          >
            <X className="h-4 w-4" />
            <span>{t.closeBtn}</span>
          </button>
        )}
      </div>

      {/* Permanent Free Subsistence Farmer Guarantee */}
      <div className="flex items-start gap-3 rounded-xl border border-emerald-500/40 bg-emerald-950/40 p-4">
        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
        <div>
          <h3 className="text-sm font-bold text-emerald-100">
            {t.freeForSubsistenceTitle}
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-emerald-200/85">
            {t.freeForSubsistenceDesc}
          </p>
        </div>
      </div>

      {/* Sample Farm Map Preview + Comparison */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="space-y-3 rounded-xl border border-emerald-900/60 bg-[#070d0a] p-4 lg:col-span-6">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-100">
              <MapIcon className="h-4 w-4 text-emerald-400" />
              <span>{t.sampleMapPreviewTitle}</span>
            </div>
            <span className="rounded bg-amber-500 px-2 py-0.5 font-mono text-[10px] font-bold text-slate-950 whitespace-nowrap">
              {t.sampleMapPreviewBadge}
            </span>
          </div>

          <div className="grid grid-cols-4 gap-1.5">
            {[0, 1, 2].map((row) =>
              [0, 1, 2, 3].map((col) => {
                const sec = getSampleSectorAt(row, col);
                if (!sec) return <div key={`${row}-${col}`} />;
                const st = STATUS_STYLE[sec.status];
                const isSelected = previewSector.sectorId === sec.sectorId;
                return (
                  <button
                    key={`${row}-${col}`}
                    type="button"
                    onClick={() => setPreviewSector(sec)}
                    className={`flex min-h-[54px] flex-col items-start justify-between rounded-md border p-2 text-left transition-colors ${
                      st.cell
                    } ${isSelected ? "ring-2 ring-emerald-300" : ""}`}
                  >
                    <span className="font-mono text-[10px] font-bold">
                      {sec.sectorId}
                    </span>
                    <span className="flex items-center gap-1 text-[10px] opacity-90">
                      <span
                        className={`inline-block h-1.5 w-1.5 rounded-xs ${st.dot}`}
                      />
                      {sec.crop}
                    </span>
                  </button>
                );
              })
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3 text-[11px] text-emerald-200/80">
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-2 w-2 rounded-xs bg-emerald-400" />
              {t.statusHealthyLabel}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-2 w-2 rounded-xs bg-amber-400" />
              {t.statusImprovingLabel}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-2 w-2 rounded-xs bg-red-400" />
              {t.statusProblemLabel}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-2 w-2 rounded-xs bg-slate-400" />
              {t.statusUnscannedLabel}
            </span>
          </div>

          <div className="rounded-lg border border-emerald-900/60 bg-[#0d1712] p-3 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono font-bold text-emerald-100">
                {previewSector.sectorId} · {previewSector.crop} (
                {previewSector.areaHa.toFixed(2)} ha)
              </span>
              <span
                className={`font-semibold ${
                  STATUS_STYLE[previewSector.status].labelColor
                }`}
              >
                {previewSector.statusLabel[language]}
              </span>
            </div>
            <p className="mt-1 text-emerald-200/80">
              {previewSector.problem[language]}
            </p>
          </div>
        </div>

        {/* Plan Comparison Table */}
        <div className="space-y-3 rounded-xl border border-emerald-900/60 bg-[#070d0a] p-4 lg:col-span-6">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-lg border border-emerald-900/60 bg-[#0d1712] p-3.5">
              <div className="font-mono text-xs font-bold text-emerald-300">
                {t.planCompareFreeTitle}
              </div>
              <ul className="mt-2.5 space-y-1.5 text-xs text-emerald-100/85">
                <li className="flex items-start gap-2">
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  <span>150 free scans every week</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  <span>150 free crop records</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  <span>150 free farm records</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  <span>Everything else is free (offline Codex, voice, Bio-Log, PDF reports, harvest listings, buyer matching)</span>
                </li>
              </ul>
            </div>

            <div className="rounded-lg border border-emerald-500/60 bg-emerald-950/35 p-3.5">
              <div className="font-mono text-xs font-bold text-emerald-300">
                {t.planCompareProTitle}
              </div>
              <ul className="mt-2.5 space-y-1.5 text-xs text-emerald-100/90">
                <li className="flex items-start gap-2">
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  <span>Unlimited weekly leaf scans</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  <span>Unlimited records, multiple farms and team access</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  <span>Interactive Farm Map & sector worker tracking</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  <span>Season PDF report export</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  <span>Trend charts & weather outbreak alerts</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Pricing Cards in Naira */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {PRO_PRICING_TIERS.map((tier) => {
          const isSelected = selectedCycle === tier.cycle;
          return (
            <button
              key={tier.cycle}
              type="button"
              onClick={() => {
                setSelectedCycle(tier.cycle);
                setGatewayNotice(null);
              }}
              className={`flex flex-col justify-between rounded-xl border p-4 text-left transition-colors ${
                isSelected
                  ? "border-emerald-400 bg-emerald-950/45"
                  : "border-emerald-900/60 bg-[#070d0a] hover:border-emerald-700"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-emerald-200">
                    {cycleTitleMap[tier.cycle]}
                  </span>
                  {tier.cycle === "group" && (
                    <Users className="h-4 w-4 text-emerald-400" />
                  )}
                </div>
                <div className="mt-2 font-mono text-2xl font-bold text-emerald-50 tabular-nums">
                  {tier.priceNgn}
                </div>
                <div className="text-[11px] text-emerald-300/80">
                  {tier.periodLabel[language]}
                </div>
                <p className="mt-2 text-xs text-emerald-200/75">
                  {tier.audience[language]}
                </p>
              </div>
              <ul className="mt-3 space-y-1 border-t border-emerald-900/50 pt-3 text-[11px] text-emerald-100/85">
                {tier.highlights[language].map((item, idx) => (
                  <li key={idx} className="flex items-start gap-1.5">
                    <Check className="mt-0.5 h-3 w-3 shrink-0 text-emerald-400" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </button>
          );
        })}
      </div>

      {/* Payment Gateway Placeholder (Zero card fields, zero keys) */}
      <div className="rounded-xl border border-emerald-900/60 bg-[#070d0a] p-4 space-y-3">
        <div className="flex items-start gap-2.5">
          <CreditCard className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
          <div>
            <div className="text-xs font-bold text-emerald-100">
              {t.paymentPlaceholderTitle} · {cycleTitleMap[selectedCycle]}
            </div>
            <p className="mt-0.5 text-xs leading-relaxed text-emerald-200/75">
              {t.paymentPlaceholderDesc}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() =>
              setGatewayNotice(
                `Paystack (${cycleTitleMap[selectedCycle]}): ${t.paymentSlotNotice}`
              )
            }
            className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg border border-emerald-700 bg-[#0d1712] px-4 py-2 text-xs font-semibold text-emerald-100 hover:bg-emerald-950 whitespace-nowrap"
          >
            {t.paystackBtn}
          </button>
          <button
            type="button"
            onClick={() =>
              setGatewayNotice(
                `Flutterwave (${cycleTitleMap[selectedCycle]}): ${t.paymentSlotNotice}`
              )
            }
            className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg border border-emerald-700 bg-[#0d1712] px-4 py-2 text-xs font-semibold text-emerald-100 hover:bg-emerald-950 whitespace-nowrap"
          >
            {t.flutterwaveBtn}
          </button>

          {planTier === "FREE" ? (
            <button
              type="button"
              onClick={() => {
                onActivateProPreview();
                if (onClose) onClose();
              }}
              className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400 whitespace-nowrap"
            >
              <Sparkles className="h-3.5 w-3.5" />
              {t.previewProBtn}
            </button>
          ) : (
            <button
              type="button"
              onClick={onSwitchToFree}
              className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg border border-amber-500/50 bg-amber-950/30 px-4 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-950/50 whitespace-nowrap"
            >
              {t.switchToFreeBtn}
            </button>
          )}
        </div>

        {gatewayNotice && (
          <div className="rounded-lg border border-amber-500/40 bg-amber-950/30 px-3.5 py-2.5 text-xs text-amber-200">
            {gatewayNotice}
          </div>
        )}
      </div>
    </div>
  );
}
