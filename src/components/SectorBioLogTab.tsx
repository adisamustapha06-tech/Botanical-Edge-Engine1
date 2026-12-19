import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  Calculator,
  Camera,
  CheckCircle2,
  ClipboardList,
  Trash2,
} from "lucide-react";
import {
  UI_COPY,
  formatConfidence,
  formatProblemType,
  formatRecoveryOutcome,
} from "../data/i18n";
import type { LanguageCode, ScanRecord } from "../types/bee";
import { SafetyBanner } from "./SafetyBanner";

interface SectorBioLogTabProps {
  language: LanguageCode;
  scans: ScanRecord[];
  totalFarmAreaHa: number;
  defaultSectorAreaHa: number;
  onMarkTreated: (id: string, treatedAreaHa: number) => void;
  onStartRescan: (record: ScanRecord) => void;
  onOpenScan: (record: ScanRecord) => void;
  onClearLog: () => void;
}

export function SectorBioLogTab({
  language,
  scans,
  totalFarmAreaHa,
  defaultSectorAreaHa,
  onMarkTreated,
  onStartRescan,
  onOpenScan,
  onClearLog,
}: SectorBioLogTabProps) {
  const t = UI_COPY[language];
  const [showFormula, setShowFormula] = useState(false);

  const realScans = useMemo(() => scans.filter((s) => !s.isDemo), [scans]);

  const activeThreats = useMemo(
    () =>
      realScans.filter(
        (s) =>
          s.status === "unresolved" &&
          !s.diagnosis.is_unclear &&
          s.diagnosis.problem_type !== "healthy"
      ),
    [realScans]
  );

  const treatedScans = useMemo(
    () => realScans.filter((s) => s.status === "treated"),
    [realScans]
  );

  const recoveryStats = useMemo(() => {
    const rescans = realScans.filter((s) => Boolean(s.recoveryOutcome));
    const recoveredCount = rescans.filter(
      (s) => s.recoveryOutcome === "Recovered"
    ).length;
    const rate =
      rescans.length > 0 ? (recoveredCount / rescans.length) * 100 : null;
    return { total: rescans.length, recoveredCount, rate };
  }, [realScans]);

  const savingsStats = useMemo(() => {
    if (treatedScans.length === 0) {
      return {
        blanketVolumeL: 0,
        actualTreatedVolumeL: 0,
        savedLitres: 0,
        savedPercent: 0,
        actualTreatedHa: 0,
        blanketFarmHa: totalFarmAreaHa,
      };
    }

    let blanketVolumeL = 0;
    let actualTreatedVolumeL = 0;
    let actualTreatedHa = 0;

    for (const item of treatedScans) {
      const volPerHa =
        item.diagnosis.recommended_spray_volume_l_per_ha > 0
          ? item.diagnosis.recommended_spray_volume_l_per_ha
          : 200;
      const areaHa = Math.min(
        totalFarmAreaHa,
        Math.max(0.01, item.treatedAreaHa ?? defaultSectorAreaHa)
      );
      actualTreatedHa += areaHa;
      actualTreatedVolumeL += areaHa * volPerHa;
      blanketVolumeL += totalFarmAreaHa * volPerHa;
    }

    const savedLitres = Math.max(0, blanketVolumeL - actualTreatedVolumeL);
    const savedPercent =
      blanketVolumeL > 0 ? (savedLitres / blanketVolumeL) * 100 : 0;

    return {
      blanketVolumeL,
      actualTreatedVolumeL,
      savedLitres,
      savedPercent,
      actualTreatedHa,
      blanketFarmHa: totalFarmAreaHa * treatedScans.length,
    };
  }, [treatedScans, totalFarmAreaHa, defaultSectorAreaHa]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 rounded-xl border border-emerald-900/60 bg-[#0d1712] p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-lg font-bold text-emerald-50">
            {t.bioLogTitle}
          </h2>
          <p className="mt-0.5 text-xs text-emerald-200/75">
            {t.bioLogSubtitle}
          </p>
        </div>

        {realScans.length > 0 && (
          <button
            type="button"
            onClick={onClearLog}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-emerald-800 bg-[#070d0a] px-3.5 py-2 text-xs font-semibold text-emerald-200 hover:bg-emerald-950 whitespace-nowrap shrink-0"
          >
            <Trash2 className="h-3.5 w-3.5 text-amber-400" />
            <span>{t.clearBioLog}</span>
          </button>
        )}
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-emerald-900/60 bg-[#0d1712] p-4">
          <div className="font-mono text-[11px] uppercase tracking-wider text-emerald-300/75">
            {t.totalRealScans}
          </div>
          <div className="mt-1.5 font-mono text-2xl font-bold text-emerald-50 tabular-nums">
            {realScans.length}
          </div>
        </div>

        <div
          className={`rounded-xl border p-4 ${
            activeThreats.length > 0
              ? "border-red-500/40 bg-red-950/30"
              : "border-emerald-600/40 bg-emerald-950/25"
          }`}
        >
          <div className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-emerald-200/80">
            {activeThreats.length > 0 ? (
              <AlertTriangle className="h-3.5 w-3.5 text-red-400" />
            ) : (
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
            )}
            <span>{t.activeThreats}</span>
          </div>
          <div className="mt-1.5 font-mono text-2xl font-bold text-emerald-50 tabular-nums">
            {activeThreats.length}
          </div>
        </div>

        <div className="rounded-xl border border-emerald-900/60 bg-[#0d1712] p-4">
          <div className="font-mono text-[11px] uppercase tracking-wider text-emerald-300/75">
            {t.recoveryRateLabel}
          </div>
          <div className="mt-1.5 font-mono text-2xl font-bold text-emerald-400 tabular-nums">
            {recoveryStats.rate === null
              ? "—"
              : `${recoveryStats.rate.toFixed(0)}%`}
          </div>
          <div className="mt-0.5 font-mono text-[11px] text-emerald-200/70 tabular-nums">
            {recoveryStats.recoveredCount} / {recoveryStats.total} rescans
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowFormula((prev) => !prev)}
          className="flex flex-col items-start justify-between rounded-xl border border-emerald-800/70 bg-[#0d1712] p-4 text-left transition-colors hover:border-emerald-600"
        >
          <div className="flex w-full items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-wider text-emerald-300/80">
            <span>{t.estChemicalSaved}</span>
            <Calculator className="h-3.5 w-3.5 text-amber-400" />
          </div>
          <div className="mt-1.5 font-mono text-xl font-bold text-amber-300 tabular-nums">
            {savingsStats.savedLitres.toFixed(1)} L (
            {savingsStats.savedPercent.toFixed(0)}%)
          </div>
          <div className="mt-0.5 text-[11px] text-emerald-300/70">
            {t.tapFormulaHint}
          </div>
        </button>
      </div>

      {showFormula && (
        <div className="space-y-1.5 rounded-xl border border-emerald-800/70 bg-[#0d1712] p-4 text-xs text-emerald-100">
          <div className="font-mono font-bold text-emerald-300">
            {t.formulaTitle}
          </div>
          <div className="text-emerald-200/85">
            Saved volume (L) = Blanket spray volume (L) − Spot-treated sector
            volume (L)
          </div>
          <div className="font-mono text-amber-300 tabular-nums">
            = ({savingsStats.blanketVolumeL.toFixed(1)} L across{" "}
            {savingsStats.blanketFarmHa.toFixed(2)} ha) − (
            {savingsStats.actualTreatedVolumeL.toFixed(1)} L across{" "}
            {savingsStats.actualTreatedHa.toFixed(2)} ha) ={" "}
            {savingsStats.savedLitres.toFixed(1)} L (
            {savingsStats.savedPercent.toFixed(1)}%)
          </div>
        </div>
      )}

      {realScans.length === 0 ? (
        <div className="rounded-xl border border-emerald-900/60 bg-[#0d1712] p-10 text-center">
          <ClipboardList className="mx-auto h-9 w-9 text-emerald-600" />
          <p className="mt-3 font-display text-sm font-bold text-emerald-100">
            {t.noRealScansTitle}
          </p>
          <p className="mx-auto mt-1 max-w-md text-xs text-emerald-200/75">
            {t.noRealScansDesc}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-emerald-900/60 bg-[#0d1712]">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-emerald-900/60 bg-[#070d0a] font-mono text-[11px] uppercase tracking-wider text-emerald-300/80">
                <th className="px-4 py-3">Date &amp; Time</th>
                <th className="px-4 py-3">Sector ID</th>
                <th className="px-4 py-3">Crop</th>
                <th className="px-4 py-3">Problem</th>
                <th className="px-4 py-3">Confidence</th>
                <th className="px-4 py-3">Status &amp; Recovery</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-emerald-900/50">
              {realScans.map((record) => {
                const isThreat =
                  !record.diagnosis.is_unclear &&
                  record.diagnosis.problem_type !== "healthy";

                return (
                  <tr key={record.id} className="hover:bg-emerald-950/20">
                    <td className="px-4 py-3 font-mono text-[11px] text-emerald-200/80 tabular-nums whitespace-nowrap">
                      {new Date(record.timestamp).toLocaleString()}
                    </td>
                    <td className="px-4 py-3 font-mono font-bold text-emerald-100 whitespace-nowrap">
                      {record.sectorId}
                    </td>
                    <td className="px-4 py-3 font-semibold text-emerald-50">
                      {record.diagnosis.crop_identified}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => onOpenScan(record)}
                        className="text-left font-semibold text-emerald-300 underline decoration-emerald-700 hover:text-emerald-200"
                      >
                        {record.diagnosis.problem_name}
                      </button>
                      <div className="mt-0.5 text-[11px] text-emerald-200/70">
                        {formatProblemType(
                          record.diagnosis.problem_type,
                          language
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-emerald-200 whitespace-nowrap">
                      {formatConfidence(record.diagnosis.confidence, language)}
                    </td>
                    <td className="px-4 py-3 space-y-1 whitespace-nowrap">
                      {!isThreat ? (
                        <span
                          className={`inline-flex items-center gap-1 rounded px-2 py-0.5 font-mono text-[10px] font-bold ${
                            record.diagnosis.is_unclear
                              ? "bg-amber-500/20 text-amber-300"
                              : "bg-emerald-500/20 text-emerald-300"
                          }`}
                        >
                          {record.diagnosis.is_unclear
                            ? "UNCLEAR"
                            : t.healthyLabel}
                        </span>
                      ) : record.status === "treated" ? (
                        <span className="inline-flex items-center gap-1 rounded bg-emerald-500/20 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-300">
                          <CheckCircle2 className="h-3 w-3" />
                          {t.treatedStatus} (
                          {(record.treatedAreaHa ?? defaultSectorAreaHa).toFixed(
                            2
                          )}{" "}
                          ha)
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded bg-red-500/20 px-2 py-0.5 font-mono text-[10px] font-bold text-red-300">
                          <AlertTriangle className="h-3 w-3" />
                          {t.unresolvedStatus}
                        </span>
                      )}

                      {record.recoveryOutcome && (
                        <div className="text-[11px] font-semibold text-emerald-200">
                          {formatRecoveryOutcome(
                            record.recoveryOutcome,
                            language
                          )}
                        </div>
                      )}

                      {(record.scannedByName || record.treatedByName) && (
                        <div className="text-[10px] text-emerald-300/75">
                          {record.scannedByName && (
                            <div>
                              {t.scannedByLabel}: {record.scannedByName}
                            </div>
                          )}
                          {record.treatedByName && (
                            <div>
                              {t.treatedByLabel}: {record.treatedByName}
                            </div>
                          )}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        {isThreat && record.status === "unresolved" && (
                          <button
                            type="button"
                            onClick={() =>
                              onMarkTreated(record.id, defaultSectorAreaHa)
                            }
                            className="min-h-[34px] rounded-lg bg-emerald-500 px-3 py-1.5 text-[11px] font-bold text-slate-950 hover:bg-emerald-400"
                          >
                            {t.markTreatedBtn}
                          </button>
                        )}
                        {!record.diagnosis.is_unclear && (
                          <button
                            type="button"
                            onClick={() => onStartRescan(record)}
                            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-emerald-800 bg-[#070d0a] px-3 py-1.5 text-[11px] font-semibold text-emerald-200 hover:bg-emerald-950"
                          >
                            <Camera className="h-3.5 w-3.5 text-emerald-400" />
                            {t.rescanAfterBtn}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <SafetyBanner language={language} />
    </div>
  );
}
