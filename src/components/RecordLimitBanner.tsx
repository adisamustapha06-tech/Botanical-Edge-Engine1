import React from "react";
import {
  AlertTriangle,
  BookOpen,
  ClipboardList,
  HeartHandshake,
  Sparkles,
} from "lucide-react";
import type { LanguageCode, PlanTier } from "../types/bee";
import {
  FAMILY_FARM_EXTRA_ALLOWANCE,
  type RecordUsageSnapshot,
} from "../utils/recordLimits";

interface RecordLimitBannerProps {
  language: LanguageCode;
  planTier: PlanTier;
  usage: RecordUsageSnapshot;
  isBusy?: boolean;
  onClaimFamilyAllowance: () => void;
  onOpenUpgrade: (reason?: string) => void;
}

const BANNER_COPY: Record<
  LanguageCode,
  {
    ofPrefix: string;
    unlimitedPro: string;
    gentleReminder: (left: number) => string;
    urgentReminder: (left: number) => string;
    limitTitle: string;
    limitDesc: string;
    alwaysFreeNote: string;
    upgradeBtn: string;
    familyBtn: string;
    familyGrantedNote: string;
  }
> = {
  EN: {
    ofPrefix: "free records left",
    unlimitedPro: "PRO plan · Unlimited records, multiple farms and team access",
    gentleReminder: (left) =>
      `Gentle reminder: ${left} free records left. All saved records, PDF export, and backup remain free.`,
    urgentReminder: (left) =>
      `Only ${left} free records left! Consider upgrading to PRO for unlimited records.`,
    limitTitle: "You have used your free records. New records need PRO.",
    limitDesc:
      "Upgrade to PRO with flexible plans in Naira for unlimited records, multiple farms, and team access. Nothing has been deleted or hidden.",
    alwaysFreeNote:
      "Still free forever: viewing, searching, editing, deleting, PDF export, backup & restore, safety warnings, and Voice/Listen help.",
    upgradeBtn: "See PRO plans (₦)",
    familyBtn: `I farm for my family (+${FAMILY_FARM_EXTRA_ALLOWANCE} free records)`,
    familyGrantedNote: `Family farm allowance active (+${FAMILY_FARM_EXTRA_ALLOWANCE} extra free records).`,
  },
  YO: {
    ofPrefix: "àkọsílẹ̀ ọ̀fẹ́ tó kù",
    unlimitedPro: "Ètò PRO · Àkọsílẹ̀ láìní òpin, oko púpọ̀ àti ẹgbẹ́ òṣìṣẹ́",
    gentleReminder: (left) =>
      `Ìránnilétí: àkọsílẹ̀ ọ̀fẹ́ ${left} ló kù. Gbogbo àkọsílẹ̀ tẹ́lẹ̀ àti PDF ṣì jẹ́ ọ̀fẹ́.`,
    urgentReminder: (left) =>
      `Àkọsílẹ̀ ọ̀fẹ́ ${left} péré ló kù! Ronú láti yí sí PRO fún àkọsílẹ̀ láìní òpin.`,
    limitTitle: "O ti lo àwọn àkọsílẹ̀ ọ̀fẹ́ rẹ tán. Àkọsílẹ̀ tuntun nílò PRO.",
    limitDesc:
      "Yí sí PRO ní Naira fún àkọsílẹ̀ láìní òpin, oko púpọ̀, àti òṣìṣẹ́. A kò pa ohunkóhun rẹ́.",
    alwaysFreeNote:
      "Ọ̀fẹ́ nígbà gbogbo: wíwo, wíwá, àtúnṣe, pípa rẹ́, PDF, backup & restore, ìkìlọ̀ ààbò, àti Gbọ́/Voice.",
    upgradeBtn: "Wo ètò PRO (₦)",
    familyBtn: `Mo ń ṣe àgbẹ̀ fún ìdílé mi (+${FAMILY_FARM_EXTRA_ALLOWANCE} ọ̀fẹ́)`,
    familyGrantedNote: `Àfikún àgbẹ̀ ìdílé ń ṣiṣẹ́ (+${FAMILY_FARM_EXTRA_ALLOWANCE} àkọsílẹ̀ ọ̀fẹ́).`,
  },
  IG: {
    ofPrefix: "ndekọ efu fọdụrụ",
    unlimitedPro: "Atụmatụ PRO · Ndekọ enweghị oke, ọtụtụ ubi na ndị ọrụ",
    gentleReminder: (left) =>
      `Ncheta: ndekọ efu ${left} fọdụrụ. Ndekọ ochie na mbupụ PDF ka bụ n'efu.`,
    urgentReminder: (left) =>
      `Naanị ndekọ efu ${left} fọdụrụ! Gaa na PRO maka ndekọ enweghị oke.`,
    limitTitle: "I jirila ndekọ efu gị niile. Ndekọ ọhụrụ chọrọ PRO.",
    limitDesc:
      "Gaa na PRO na Naịra maka ndekọ enweghị oke, ọtụtụ ubi, na ndị ọrụ. Ehichapụghị ma ọ bụ zoo ihe ọ bụla.",
    alwaysFreeNote:
      "N'efu mgbe niile: ilele, ịchọ, idezi, ihichapụ, PDF, backup & restore, ịdọ aka na ntị nchekwa, na olu.",
    upgradeBtn: "Lee atụmatụ PRO (₦)",
    familyBtn: `Ana m akọ ubi maka ezinụlọ m (+${FAMILY_FARM_EXTRA_ALLOWANCE} efu)`,
    familyGrantedNote: `Enyemaka ubi ezinụlọ na-arụ ọrụ (+${FAMILY_FARM_EXTRA_ALLOWANCE} ndekọ efu).`,
  },
  HA: {
    ofPrefix: "rikodin kyauta da suka rage",
    unlimitedPro: "Tsarin PRO · Rikodin mara iyaka, gonaki da yawa da ma'aikata",
    gentleReminder: (left) =>
      `Tunatarwa: rikodin kyauta ${left} ya rage. Tsofaffin bayanai da PDF kyauta ne har yanzu.`,
    urgentReminder: (left) =>
      `Rikodin kyauta ${left} kawai ya rage! Yi tunanin komawa PRO don mara iyaka.`,
    limitTitle: "Ka gama amfani da rikodin kyauta. Sababbin rikododi na buƙatar PRO.",
    limitDesc:
      "Koma PRO da Naira don rikodin mara iyaka, gonaki da yawa, da ma'aikata. Ba a goge ko ɓoye komai ba.",
    alwaysFreeNote:
      "Kyauta kullum: duba, nema, gyara, gogewa, PDF, backup & restore, gargaɗin tsaro, da Saurara/Voice.",
    upgradeBtn: "Duba tsare-tsaren PRO (₦)",
    familyBtn: `Ina noma don iyalina (+${FAMILY_FARM_EXTRA_ALLOWANCE} kyauta)`,
    familyGrantedNote: `Ƙarin damar noman iyali yana aiki (+${FAMILY_FARM_EXTRA_ALLOWANCE} rikodin kyauta).`,
  },
};

export function RecordLimitBanner({
  language,
  planTier,
  usage,
  isBusy = false,
  onClaimFamilyAllowance,
  onOpenUpgrade,
}: RecordLimitBannerProps) {
  const c = BANNER_COPY[language];
  const Icon = usage.type === "crop" ? ClipboardList : BookOpen;

  if (planTier === "PRO") {
    return (
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-500/40 bg-emerald-950/35 px-4 py-3 text-sm text-emerald-100">
        <span className="inline-flex items-center gap-2 font-semibold">
          <Sparkles className="h-4 w-4 text-emerald-400" />
          {c.unlimitedPro}
        </span>
        <span className="font-mono text-xs font-bold text-emerald-300">PRO</span>
      </div>
    );
  }

  const pct =
    usage.limit > 0
      ? Math.max(0, Math.min(100, Math.round((usage.remaining / usage.limit) * 100)))
      : 0;
  const showUrgent = !isBusy && usage.remaining > 0 && usage.remaining <= 5;
  const showGentle = !isBusy && usage.remaining > 5 && usage.remaining <= 20;

  if (usage.isReached && !isBusy) {
    return (
      <div className="rounded-2xl border border-amber-400/60 bg-amber-950/35 p-4 space-y-3 text-sm">
        <div className="flex items-start gap-3">
          <AlertTriangle className="mt-0.5 h-6 w-6 shrink-0 text-amber-300" />
          <div className="space-y-1">
            <h3 className="text-base font-bold text-amber-100">{c.limitTitle}</h3>
            <p className="text-xs leading-relaxed text-amber-100/90">
              {c.limitDesc}
            </p>
            <p className="text-xs text-emerald-200/90">{c.alwaysFreeNote}</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onOpenUpgrade(c.limitDesc)}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-amber-400 px-4 text-sm font-bold text-slate-950 hover:bg-amber-300"
          >
            <Sparkles className="h-4 w-4" />
            {c.upgradeBtn}
          </button>
          {!usage.familyAllowanceEnabled && (
            <button
              type="button"
              onClick={onClaimFamilyAllowance}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-emerald-500/60 bg-emerald-950/70 px-4 text-sm font-bold text-emerald-100 hover:bg-emerald-900/70"
            >
              <HeartHandshake className="h-4 w-4 text-emerald-300" />
              {c.familyBtn}
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-emerald-900/80 bg-[#070d0a] p-4 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <Icon className="h-5 w-5 shrink-0 text-emerald-400" />
          <span className="text-base font-bold text-emerald-50 tabular-nums">
            {usage.remaining} of {usage.limit} {c.ofPrefix}
          </span>
        </div>
        {usage.familyAllowanceEnabled ? (
          <span className="inline-flex items-center gap-1 rounded-lg border border-emerald-600/50 bg-emerald-950/50 px-2.5 py-1 text-xs font-semibold text-emerald-200">
            <HeartHandshake className="h-3.5 w-3.5 text-emerald-400" />
            {c.familyGrantedNote}
          </span>
        ) : (
          <button
            type="button"
            onClick={() => onOpenUpgrade()}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-950/30 px-3 py-1 text-xs font-semibold text-amber-200 hover:bg-amber-950/60 whitespace-nowrap"
          >
            <Sparkles className="h-3.5 w-3.5 text-amber-400" />
            {c.upgradeBtn}
          </button>
        )}
      </div>

      <div className="h-2.5 w-full overflow-hidden rounded-full border border-emerald-900/70 bg-emerald-950">
        <div
          className={`h-full transition-all duration-300 ${
            usage.remaining <= 5
              ? "bg-amber-400"
              : usage.remaining <= 20
                ? "bg-amber-300"
                : "bg-emerald-400"
          }`}
          style={{ width: `${pct}%` }}
        />
      </div>

      {showUrgent && (
        <div className="rounded-lg border border-amber-400/60 bg-amber-950/45 px-3 py-2 text-xs font-bold text-amber-100">
          {c.urgentReminder(usage.remaining)}
        </div>
      )}
      {showGentle && (
        <div className="rounded-lg border border-amber-500/40 bg-amber-950/25 px-3 py-2 text-xs font-semibold text-amber-100">
          {c.gentleReminder(usage.remaining)}
        </div>
      )}
    </div>
  );
}
