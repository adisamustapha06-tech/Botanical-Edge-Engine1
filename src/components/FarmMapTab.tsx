import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  BarChart3,
  Camera,
  CloudRain,
  Download,
  Eraser,
  Map as MapIcon,
  Plus,
  RefreshCw,
  Trash2,
  UserPlus,
  Users,
} from "lucide-react";
import { CROP_OPTIONS, UI_COPY, formatRecoveryOutcome } from "../data/i18n";
import {
  NIGERIAN_AGRO_REGIONS,
  computeFarmSummaryStats,
  formatAreaPair,
  getSectorScans,
} from "../utils/farmHelpers";
import { exportSeasonReportPdf } from "../utils/seasonReportPdf";
import { SafetyBanner } from "./SafetyBanner";
import { UpgradePanel } from "./UpgradePanel";
import { VoiceButton } from "./VoiceButton";
import type {
  AreaUnit,
  CropOption,
  FarmProfile,
  LanguageCode,
  OutbreakAlert,
  PlanTier,
  ScanRecord,
  SectorMapStatus,
  TeamWorker,
} from "../types/bee";

interface FarmMapTabProps {
  language: LanguageCode;
  isOnline: boolean;
  planTier: PlanTier;
  onActivateProPreview: () => void;
  onSwitchToFree: () => void;
  farms: FarmProfile[];
  activeFarm: FarmProfile | null;
  onSelectFarm: (farmId: string) => void;
  onCreateFarm: (farm: FarmProfile) => void;
  onUpdateFarm: (farm: FarmProfile) => void;
  onDeleteFarm: (farmId: string) => void;
  scans: ScanRecord[];
  workers: TeamWorker[];
  activeWorkerId: string;
  onChangeActiveWorkerId: (workerId: string) => void;
  onAddWorker: (worker: TeamWorker) => void;
  onUpdateWorker: (worker: TeamWorker) => void;
  onRemoveWorker: (workerId: string) => void;
  onScanSector: (sectorId: string, crop?: CropOption) => void;
  onOpenScan: (record: ScanRecord) => void;
}

const SECTOR_CELL_THEME: Record<
  SectorMapStatus,
  { cell: string; badge: string; dot: string }
> = {
  green: {
    cell: "border-emerald-400/70 bg-emerald-500/20 text-emerald-100 hover:bg-emerald-500/30",
    badge: "text-emerald-300",
    dot: "bg-emerald-400",
  },
  amber: {
    cell: "border-amber-400/70 bg-amber-500/20 text-amber-100 hover:bg-amber-500/30",
    badge: "text-amber-300",
    dot: "bg-amber-400",
  },
  red: {
    cell: "border-red-400/70 bg-red-500/20 text-red-100 hover:bg-red-500/30",
    badge: "text-red-300",
    dot: "bg-red-400",
  },
  grey: {
    cell: "border-slate-700/80 bg-slate-900/50 text-slate-300 hover:bg-slate-800/60",
    badge: "text-slate-300",
    dot: "bg-slate-400",
  },
};

export function FarmMapTab({
  language,
  isOnline,
  planTier,
  onActivateProPreview,
  onSwitchToFree,
  farms,
  activeFarm,
  onSelectFarm,
  onCreateFarm,
  onUpdateFarm,
  onDeleteFarm,
  scans,
  workers,
  activeWorkerId,
  onChangeActiveWorkerId,
  onAddWorker,
  onUpdateWorker,
  onRemoveWorker,
  onScanSector,
  onOpenScan,
}: FarmMapTabProps) {
  const t = UI_COPY[language];

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [farmName, setFarmName] = useState("");
  const [areaValue, setAreaValue] = useState("2.5");
  const [areaUnit, setAreaUnit] = useState<AreaUnit>("ha");
  const [farmCrop, setFarmCrop] = useState<CropOption>("Maize");
  const [plantingDate, setPlantingDate] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [regionKey, setRegionKey] = useState("south-west");

  const [brushSectorId, setBrushSectorId] = useState<string>("SEC-A1");
  const [newSectorIdInput, setNewSectorIdInput] = useState("");
  const [newSectorAreaHa, setNewSectorAreaHa] = useState("0.25");
  const [inspectedSectorId, setInspectedSectorId] = useState<string | null>(
    "SEC-A1"
  );

  const [workerName, setWorkerName] = useState("");
  const [workerPhone, setWorkerPhone] = useState("");
  const [workerSectors, setWorkerSectors] = useState<string[]>([]);

  const [alerts, setAlerts] = useState<OutbreakAlert[]>([]);
  const [alertsLoading, setAlertsLoading] = useState(false);

  useEffect(() => {
    if (activeFarm && activeFarm.sectors.length > 0) {
      if (
        !activeFarm.sectors.some((s) => s.sectorId === brushSectorId) &&
        brushSectorId !== "__ERASE__"
      ) {
        setBrushSectorId(activeFarm.sectors[0].sectorId);
      }
      if (!inspectedSectorId) {
        setInspectedSectorId(activeFarm.sectors[0].sectorId);
      }
    }
  }, [activeFarm?.id]);

  const farmStats = useMemo(() => {
    if (!activeFarm) return null;
    return computeFarmSummaryStats(activeFarm, scans);
  }, [activeFarm, scans]);

  const activeThreatsList = useMemo(() => {
    return scans
      .filter(
        (s) =>
          !s.isDemo &&
          s.status === "unresolved" &&
          !s.diagnosis.is_unclear &&
          s.diagnosis.problem_type !== "healthy"
      )
      .map((s) => s.diagnosis.problem_name)
      .slice(0, 4);
  }, [scans]);

  const fetchAlerts = useCallback(async () => {
    if (planTier !== "PRO" || !activeFarm) return;
    setAlertsLoading(true);
    try {
      const resp = await fetch("/api/weather-outbreak-alerts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          regionKey: activeFarm.regionKey,
          crop: activeFarm.crop,
          activeThreats: activeThreatsList,
          language,
        }),
      });
      if (resp.ok) {
        const data = (await resp.json()) as { alerts: OutbreakAlert[] };
        setAlerts(data.alerts || []);
      }
    } catch {
      setAlerts([
        {
          id: "offline_alert",
          severity: "medium",
          title: `${activeFarm.crop} Field Monitoring`,
          summary:
            "Offline mode active. Check lower leaves for blight or pest feeding during early morning scouting.",
          recommendedAction:
            "Open the offline Crop Problem Codex in TAB 02 if symptoms appear.",
          weatherLine: "Offline regional advisory",
          source: "field-rule",
        },
      ]);
    } finally {
      setAlertsLoading(false);
    }
  }, [planTier, activeFarm, activeThreatsList, language]);

  useEffect(() => {
    if (planTier === "PRO" && activeFarm) {
      void fetchAlerts();
    }
  }, [planTier, activeFarm?.id, activeFarm?.regionKey, activeFarm?.crop, language, isOnline]);

  const trendBars = useMemo(() => {
    const days: Array<{
      key: string;
      label: string;
      total: number;
      resolvedOrHealthy: number;
    }> = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString(undefined, { weekday: "short" });
      const dayScans = scans.filter(
        (s) => !s.isDemo && s.timestamp.slice(0, 10) === key
      );
      const resolvedOrHealthy = dayScans.filter(
        (s) =>
          s.status === "treated" ||
          s.diagnosis.problem_type === "healthy" ||
          s.recoveryOutcome === "Recovered"
      ).length;
      days.push({
        key,
        label,
        total: dayScans.length,
        resolvedOrHealthy,
      });
    }
    return days;
  }, [scans]);

  if (planTier === "FREE") {
    return (
      <div className="space-y-4">
        <UpgradePanel
          language={language}
          planTier={planTier}
          onActivateProPreview={onActivateProPreview}
          onSwitchToFree={onSwitchToFree}
        />
        <SafetyBanner language={language} />
      </div>
    );
  }

  const handleSubmitNewFarm = (e: React.FormEvent) => {
    e.preventDefault();
    const numericArea = Math.max(0.01, Number(areaValue) || 1);
    const totalHa = areaUnit === "ha" ? numericArea : numericArea / 10000;
    const defaultSectorHa = Number((totalHa / 4).toFixed(2)) || 0.25;

    const newFarm: FarmProfile = {
      id: `farm_${Date.now()}`,
      name: farmName.trim() || `Farm ${farms.length + 1}`,
      totalAreaValue: numericArea,
      areaUnit,
      crop: farmCrop,
      plantingDate,
      regionKey,
      gridCols: 5,
      gridRows: 4,
      sectors: [
        { sectorId: "SEC-A1", areaHa: defaultSectorHa, crop: farmCrop },
        { sectorId: "SEC-A2", areaHa: defaultSectorHa, crop: farmCrop },
        { sectorId: "SEC-B1", areaHa: defaultSectorHa, crop: farmCrop },
        { sectorId: "SEC-B2", areaHa: defaultSectorHa, crop: farmCrop },
      ],
      cellAssignments: {
        "0,0": "SEC-A1",
        "0,1": "SEC-A1",
        "0,2": "SEC-A2",
        "0,3": "SEC-A2",
        "1,0": "SEC-A1",
        "1,1": "SEC-B1",
        "1,2": "SEC-B1",
        "1,3": "SEC-B2",
      },
      createdAt: new Date().toISOString(),
    };

    onCreateFarm(newFarm);
    setFarmName("");
    setShowCreateForm(false);
    setBrushSectorId("SEC-A1");
    setInspectedSectorId("SEC-A1");
  };

  const handleAddSectorToFarm = () => {
    if (!activeFarm) return;
    const cleanId = newSectorIdInput.trim().toUpperCase();
    if (!cleanId) return;
    if (activeFarm.sectors.some((s) => s.sectorId === cleanId)) {
      setBrushSectorId(cleanId);
      setInspectedSectorId(cleanId);
      setNewSectorIdInput("");
      return;
    }
    const secArea = Math.max(0.01, Number(newSectorAreaHa) || 0.25);
    const updated: FarmProfile = {
      ...activeFarm,
      sectors: [
        ...activeFarm.sectors,
        { sectorId: cleanId, areaHa: secArea, crop: activeFarm.crop },
      ],
    };
    onUpdateFarm(updated);
    setBrushSectorId(cleanId);
    setInspectedSectorId(cleanId);
    setNewSectorIdInput("");
  };

  const handleGridCellClick = (row: number, col: number) => {
    if (!activeFarm) return;
    const cellKey = `${row},${col}`;
    const existingSector = activeFarm.cellAssignments[cellKey];
    const nextAssignments = { ...activeFarm.cellAssignments };

    if (brushSectorId === "__ERASE__") {
      delete nextAssignments[cellKey];
    } else if (existingSector === brushSectorId) {
      setInspectedSectorId(existingSector);
      return;
    } else {
      nextAssignments[cellKey] = brushSectorId;
      setInspectedSectorId(brushSectorId);
    }

    onUpdateFarm({
      ...activeFarm,
      cellAssignments: nextAssignments,
    });
  };

  const handleCreateWorker = (e: React.FormEvent) => {
    e.preventDefault();
    if (!workerName.trim() && !workerPhone.trim()) return;
    const created: TeamWorker = {
      id: `wk_${Date.now()}`,
      name: workerName.trim() || workerPhone.trim(),
      phone: workerPhone.trim(),
      assignedSectorIds: workerSectors,
      createdAt: new Date().toISOString(),
    };
    onAddWorker(created);
    setWorkerName("");
    setWorkerPhone("");
    setWorkerSectors([]);
  };

  const inspectedSectorDef = activeFarm?.sectors.find(
    (s) => s.sectorId === inspectedSectorId
  );
  const inspectedScans = inspectedSectorId
    ? getSectorScans(scans, inspectedSectorId)
    : [];
  const inspectedLatest = inspectedScans[0] ?? null;
  const inspectedStatus: SectorMapStatus =
    (inspectedSectorId && farmStats?.sectorStatuses[inspectedSectorId]) || "grey";

  const statusLabelFor = (status: SectorMapStatus): string => {
    if (status === "green") return t.statusHealthyLabel;
    if (status === "amber") return t.statusImprovingLabel;
    if (status === "red") return t.statusProblemLabel;
    return t.statusUnscannedLabel;
  };

  const maxBar = Math.max(1, ...trendBars.map((b) => b.total));

  return (
    <div className="space-y-6">
      {/* Farm Selector & Actions Header */}
      <div className="flex flex-col gap-3 rounded-xl border border-emerald-900/60 bg-[#0d1712] p-5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-wider text-emerald-400">
            <MapIcon className="h-3.5 w-3.5" />
            <span>{t.planProLabel}</span>
          </div>
          <h2 className="mt-1 font-display text-lg font-bold text-emerald-50">
            {t.farmMapTitle}
          </h2>
          <p className="mt-0.5 text-xs text-emerald-200/75">
            {t.farmMapSubtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {farms.length > 0 && (
            <select
              aria-label="Select farm"
              value={activeFarm?.id || ""}
              onChange={(e) => onSelectFarm(e.target.value)}
              className="min-h-[40px] rounded-lg border border-emerald-800 bg-[#070d0a] px-3 py-1.5 text-xs font-semibold text-emerald-100 focus:border-emerald-500 focus:outline-none"
            >
              {farms.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name} ({f.crop})
                </option>
              ))}
            </select>
          )}

          <button
            type="button"
            onClick={() => setShowCreateForm((prev) => !prev)}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-emerald-700 bg-[#070d0a] px-3.5 py-2 text-xs font-semibold text-emerald-100 hover:bg-emerald-950 whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5 text-emerald-400" />
            {t.newFarmBtn}
          </button>

          {activeFarm && (
            <button
              type="button"
              onClick={() =>
                exportSeasonReportPdf({
                  farm: activeFarm,
                  scans,
                  workers,
                  language,
                })
              }
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-emerald-500 px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400 whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" />
              {t.exportPdfBtn}
            </button>
          )}
        </div>
      </div>

      {/* Create New Farm Form */}
      {showCreateForm && (
        <form
          onSubmit={handleSubmitNewFarm}
          className="space-y-4 rounded-xl border border-emerald-700/70 bg-[#0d1712] p-5"
        >
          <h3 className="font-display text-sm font-bold text-emerald-50">
            {t.createFarmTitle}
          </h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <div>
              <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-emerald-300/80">
                {t.farmNameLabel}
              </label>
              <input
                type="text"
                required
                value={farmName}
                onChange={(e) => setFarmName(e.target.value)}
                placeholder="e.g. Oke-Oyi Maize Plot"
                className="mt-1.5 min-h-[40px] w-full rounded-lg border border-emerald-900/80 bg-[#070d0a] px-3 py-1.5 text-xs text-emerald-50 placeholder:text-emerald-700 focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-emerald-300/80">
                {t.farmAreaInputLabel}
              </label>
              <div className="mt-1.5 flex gap-1.5">
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  required
                  value={areaValue}
                  onChange={(e) => setAreaValue(e.target.value)}
                  className="min-h-[40px] w-full rounded-lg border border-emerald-900/80 bg-[#070d0a] px-3 py-1.5 font-mono text-xs text-emerald-50 tabular-nums focus:border-emerald-500 focus:outline-none"
                />
                <select
                  value={areaUnit}
                  onChange={(e) => setAreaUnit(e.target.value as AreaUnit)}
                  className="min-h-[40px] rounded-lg border border-emerald-900/80 bg-[#070d0a] px-2.5 py-1.5 font-mono text-xs text-emerald-100 focus:border-emerald-500 focus:outline-none"
                >
                  <option value="ha">ha</option>
                  <option value="m2">m²</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-emerald-300/80">
                {t.cropSelectorLabel}
              </label>
              <select
                value={farmCrop}
                onChange={(e) => setFarmCrop(e.target.value as CropOption)}
                className="mt-1.5 min-h-[40px] w-full rounded-lg border border-emerald-900/80 bg-[#070d0a] px-3 py-1.5 text-xs text-emerald-50 focus:border-emerald-500 focus:outline-none"
              >
                {CROP_OPTIONS.filter((c) => c.value !== "Auto").map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label[language]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-emerald-300/80">
                {t.plantingDateLabel}
              </label>
              <input
                type="date"
                value={plantingDate}
                onChange={(e) => setPlantingDate(e.target.value)}
                className="mt-1.5 min-h-[40px] w-full rounded-lg border border-emerald-900/80 bg-[#070d0a] px-3 py-1.5 font-mono text-xs text-emerald-50 tabular-nums focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-emerald-300/80">
                {t.regionLabel}
              </label>
              <select
                value={regionKey}
                onChange={(e) => setRegionKey(e.target.value)}
                className="mt-1.5 min-h-[40px] w-full rounded-lg border border-emerald-900/80 bg-[#070d0a] px-3 py-1.5 text-xs text-emerald-50 focus:border-emerald-500 focus:outline-none"
              >
                {NIGERIAN_AGRO_REGIONS.map((r) => (
                  <option key={r.key} value={r.key}>
                    {r.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowCreateForm(false)}
              className="min-h-[38px] rounded-lg border border-emerald-900 bg-[#070d0a] px-3.5 py-2 text-xs font-medium text-emerald-200 hover:bg-emerald-950"
            >
              {t.closeBtn}
            </button>
            <button
              type="submit"
              className="min-h-[38px] rounded-lg bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400"
            >
              {t.saveFarmBtn}
            </button>
          </div>
        </form>
      )}

      {activeFarm && farmStats && (
        <>
          {/* Farm Totals Cards */}
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-emerald-900/60 bg-[#0d1712] p-4">
              <div className="font-mono text-[11px] uppercase tracking-wider text-emerald-300/75">
                {t.areaScannedLabel}
              </div>
              <div className="mt-1.5 font-mono text-2xl font-bold text-emerald-50 tabular-nums">
                {formatAreaPair(farmStats.areaScannedHa, activeFarm.areaUnit)}
              </div>
              <div className="mt-0.5 text-[11px] text-emerald-200/70 tabular-nums">
                of {formatAreaPair(farmStats.totalFarmHa, activeFarm.areaUnit)}
              </div>
            </div>

            <div
              className={`rounded-xl border p-4 ${
                farmStats.areaWithProblemsHa > 0
                  ? "border-red-500/40 bg-red-950/30"
                  : "border-emerald-600/40 bg-emerald-950/25"
              }`}
            >
              <div className="font-mono text-[11px] uppercase tracking-wider text-emerald-200/80">
                {t.areaWithProblemsLabel}
              </div>
              <div className="mt-1.5 font-mono text-2xl font-bold text-emerald-50 tabular-nums">
                {formatAreaPair(farmStats.areaWithProblemsHa, activeFarm.areaUnit)}
              </div>
            </div>

            <div className="rounded-xl border border-emerald-900/60 bg-[#0d1712] p-4">
              <div className="font-mono text-[11px] uppercase tracking-wider text-emerald-300/75">
                {t.estInputCostNgnLabel}
              </div>
              <div className="mt-1.5 font-mono text-2xl font-bold text-amber-300 tabular-nums">
                ₦{farmStats.estimatedInputCostNgn.toLocaleString()}
              </div>
              <div className="mt-0.5 text-[11px] text-emerald-200/70">
                {t.costEstimateTag}
              </div>
            </div>

            <div className="rounded-xl border border-emerald-900/60 bg-[#0d1712] p-4">
              <div className="font-mono text-[11px] uppercase tracking-wider text-emerald-300/75">
                {t.recoveryRateLabel}
              </div>
              <div className="mt-1.5 font-mono text-2xl font-bold text-emerald-400 tabular-nums">
                {farmStats.recoveryRatePercent === null
                  ? "—"
                  : `${farmStats.recoveryRatePercent.toFixed(0)}%`}
              </div>
              <div className="mt-0.5 text-[11px] text-emerald-200/70 tabular-nums">
                {farmStats.rescansRecovered} / {farmStats.rescansTotal} rescans
              </div>
            </div>
          </div>

          {/* Interactive Sector Grid Map & Sector Inspector */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start">
            <div className="space-y-4 rounded-xl border border-emerald-900/60 bg-[#0d1712] p-5 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-display text-sm font-bold text-emerald-50">
                    {t.gridMapTitle} · {activeFarm.name}
                  </h3>
                  <p className="mt-0.5 text-xs text-emerald-200/75">
                    {t.gridMapHelp}
                  </p>
                </div>
                {farms.length > 1 && (
                  <button
                    type="button"
                    onClick={() => onDeleteFarm(activeFarm.id)}
                    className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-red-900/70 bg-red-950/30 px-2.5 py-1 text-[11px] font-medium text-red-200 hover:bg-red-950/60"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Delete</span>
                  </button>
                )}
              </div>

              {/* Sector Brush Palette */}
              <div className="flex flex-wrap items-center gap-2 rounded-lg border border-emerald-900/60 bg-[#070d0a] p-2.5">
                <span className="font-mono text-[10px] font-bold uppercase text-emerald-300/70">
                  {t.activeBrushSectorLabel}:
                </span>
                {activeFarm.sectors.map((sec) => {
                  const st = farmStats.sectorStatuses[sec.sectorId] || "grey";
                  const active = brushSectorId === sec.sectorId;
                  return (
                    <button
                      key={sec.sectorId}
                      type="button"
                      onClick={() => {
                        setBrushSectorId(sec.sectorId);
                        setInspectedSectorId(sec.sectorId);
                      }}
                      className={`inline-flex min-h-[32px] items-center gap-1.5 rounded-md border px-2.5 py-1 font-mono text-[11px] font-bold transition-colors ${
                        active
                          ? "border-emerald-300 bg-emerald-500 text-slate-950"
                          : SECTOR_CELL_THEME[st].cell
                      }`}
                    >
                      <span
                        className={`inline-block h-2 w-2 rounded-xs ${
                          active ? "bg-slate-950" : SECTOR_CELL_THEME[st].dot
                        }`}
                      />
                      {sec.sectorId}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => setBrushSectorId("__ERASE__")}
                  className={`inline-flex min-h-[32px] items-center gap-1 rounded-md border px-2.5 py-1 text-[11px] font-semibold ${
                    brushSectorId === "__ERASE__"
                      ? "border-amber-400 bg-amber-400 text-slate-950"
                      : "border-emerald-900 bg-[#0d1712] text-emerald-200 hover:bg-emerald-950"
                  }`}
                >
                  <Eraser className="h-3 w-3" />
                  {t.eraseCellLabel}
                </button>
              </div>

              {/* Add Sector Inline */}
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={newSectorIdInput}
                  onChange={(e) => setNewSectorIdInput(e.target.value)}
                  placeholder="SEC-C1"
                  className="min-h-[36px] w-28 rounded-lg border border-emerald-900/80 bg-[#070d0a] px-2.5 py-1 font-mono text-xs text-emerald-50 placeholder:text-emerald-700 focus:border-emerald-500 focus:outline-none"
                />
                <input
                  type="number"
                  step="0.05"
                  min="0.01"
                  value={newSectorAreaHa}
                  onChange={(e) => setNewSectorAreaHa(e.target.value)}
                  aria-label="Sector area in hectares"
                  className="min-h-[36px] w-24 rounded-lg border border-emerald-900/80 bg-[#070d0a] px-2.5 py-1 font-mono text-xs text-emerald-50 tabular-nums focus:border-emerald-500 focus:outline-none"
                />
                <span className="font-mono text-[11px] text-emerald-300/75">
                  ha
                </span>
                <button
                  type="button"
                  onClick={handleAddSectorToFarm}
                  className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-emerald-700 bg-[#070d0a] px-3 py-1.5 text-xs font-semibold text-emerald-100 hover:bg-emerald-950"
                >
                  <Plus className="h-3.5 w-3.5 text-emerald-400" />
                  {t.addSectorLabel}
                </button>
              </div>

              {/* Grid Canvas */}
              <div
                className="grid gap-2"
                style={{
                  gridTemplateColumns: `repeat(${activeFarm.gridCols}, minmax(0, 1fr))`,
                }}
              >
                {Array.from({ length: activeFarm.gridRows }).map((_, row) =>
                  Array.from({ length: activeFarm.gridCols }).map((__, col) => {
                    const key = `${row},${col}`;
                    const assignedId = activeFarm.cellAssignments[key];
                    const status: SectorMapStatus = assignedId
                      ? farmStats.sectorStatuses[assignedId] || "grey"
                      : "grey";
                    const st = SECTOR_CELL_THEME[status];
                    const isInspected =
                      assignedId && inspectedSectorId === assignedId;

                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => handleGridCellClick(row, col)}
                        className={`flex min-h-[58px] flex-col items-start justify-between rounded-lg border p-2 text-left transition-all ${
                          assignedId
                            ? st.cell
                            : "border-dashed border-emerald-900/60 bg-[#070d0a] text-emerald-700 hover:border-emerald-700"
                        } ${isInspected ? "ring-2 ring-emerald-300" : ""}`}
                      >
                        {assignedId ? (
                          <>
                            <span className="font-mono text-[10px] font-bold">
                              {assignedId}
                            </span>
                            <span className="flex items-center gap-1 text-[10px] opacity-90">
                              <span
                                className={`inline-block h-1.5 w-1.5 rounded-xs ${st.dot}`}
                              />
                              <span className="truncate">
                                {statusLabelFor(status)}
                              </span>
                            </span>
                          </>
                        ) : (
                          <span className="m-auto font-mono text-[10px]">+</span>
                        )}
                      </button>
                    );
                  })
                )}
              </div>

              {/* Legend */}
              <div className="flex flex-wrap items-center gap-3 border-t border-emerald-900/60 pt-3 text-[11px] text-emerald-200/80">
                <span className="inline-flex items-center gap-1.5">
                  <span className="inline-block h-2.5 w-2.5 rounded-xs bg-emerald-400" />
                  {t.statusHealthyLabel}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="inline-block h-2.5 w-2.5 rounded-xs bg-amber-400" />
                  {t.statusImprovingLabel}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="inline-block h-2.5 w-2.5 rounded-xs bg-red-400" />
                  {t.statusProblemLabel}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="inline-block h-2.5 w-2.5 rounded-xs bg-slate-400" />
                  {t.statusUnscannedLabel}
                </span>
              </div>
            </div>

            {/* Sector Inspector */}
            <div className="space-y-4 rounded-xl border border-emerald-900/60 bg-[#0d1712] p-5 lg:col-span-5">
              <div className="flex items-center justify-between gap-2 border-b border-emerald-900/60 pb-3">
                <div>
                  <div className="font-mono text-[11px] font-bold uppercase tracking-wider text-emerald-400">
                    {t.sectorInspectorTitle}
                  </div>
                  <h3 className="mt-0.5 font-mono text-base font-bold text-emerald-50">
                    {inspectedSectorId || "—"}
                  </h3>
                </div>
                {inspectedSectorId && (
                  <button
                    type="button"
                    onClick={() =>
                      onScanSector(
                        inspectedSectorId,
                        inspectedSectorDef?.crop || activeFarm.crop
                      )
                    }
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-emerald-400 whitespace-nowrap"
                  >
                    <Camera className="h-3.5 w-3.5" />
                    {t.liveCameraBtn}
                  </button>
                )}
              </div>

              {!inspectedSectorId ? (
                <p className="text-xs text-emerald-200/75">
                  {t.tapSectorPrompt}
                </p>
              ) : (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-2.5 text-xs">
                    <div className="rounded-lg border border-emerald-900/60 bg-[#070d0a] p-3">
                      <div className="font-mono text-[10px] text-emerald-300/70">
                        STATUS
                      </div>
                      <div
                        className={`mt-1 font-bold ${
                          SECTOR_CELL_THEME[inspectedStatus].badge
                        }`}
                      >
                        {statusLabelFor(inspectedStatus)}
                      </div>
                    </div>
                    <div className="rounded-lg border border-emerald-900/60 bg-[#070d0a] p-3">
                      <div className="font-mono text-[10px] text-emerald-300/70">
                        AREA
                      </div>
                      <div className="mt-1 font-mono font-bold text-emerald-100 tabular-nums">
                        {(inspectedSectorDef?.areaHa ?? 0.25).toFixed(2)} ha
                      </div>
                    </div>
                    <div className="rounded-lg border border-emerald-900/60 bg-[#070d0a] p-3">
                      <div className="font-mono text-[10px] text-emerald-300/70">
                        {t.latestProblemLabel}
                      </div>
                      <div className="mt-1 font-semibold text-emerald-100">
                        {inspectedLatest
                          ? inspectedLatest.diagnosis.problem_name
                          : t.statusUnscannedLabel}
                      </div>
                    </div>
                    <div className="rounded-lg border border-emerald-900/60 bg-[#070d0a] p-3">
                      <div className="font-mono text-[10px] text-emerald-300/70">
                        {t.quantityUsedLabel}
                      </div>
                      <div className="mt-1 font-semibold text-emerald-100">
                        {inspectedLatest
                          ? inspectedLatest.diagnosis.application_mode ===
                            "fertilizer"
                            ? inspectedLatest.diagnosis.dose_per_hectare ||
                              inspectedLatest.diagnosis.dose_per_plant
                            : inspectedLatest.diagnosis.dose_per_15l_knapsack ||
                              inspectedLatest.diagnosis.dose_per_hectare
                          : "—"}
                      </div>
                    </div>
                  </div>

                  {inspectedLatest &&
                    (inspectedLatest.scannedByName ||
                      inspectedLatest.treatedByName) && (
                      <div className="flex flex-wrap gap-3 rounded-lg border border-emerald-900/60 bg-[#070d0a] px-3 py-2 text-[11px] text-emerald-200/85">
                        {inspectedLatest.scannedByName && (
                          <span>
                            {t.scannedByLabel}:{" "}
                            <strong className="text-emerald-100">
                              {inspectedLatest.scannedByName}
                            </strong>
                          </span>
                        )}
                        {inspectedLatest.treatedByName && (
                          <span>
                            {t.treatedByLabel}:{" "}
                            <strong className="text-emerald-100">
                              {inspectedLatest.treatedByName}
                            </strong>
                          </span>
                        )}
                      </div>
                    )}

                  <div>
                    <div className="mb-2 font-mono text-[11px] font-bold uppercase tracking-wider text-emerald-300/80">
                      {t.sectorHistoryLabel} ({inspectedScans.length})
                    </div>
                    {inspectedScans.length === 0 ? (
                      <p className="rounded-lg border border-dashed border-emerald-900/60 bg-[#070d0a] p-3 text-xs text-emerald-200/65">
                        No scans yet for {inspectedSectorId}.
                      </p>
                    ) : (
                      <div className="max-h-60 space-y-2 overflow-y-auto pr-1">
                        {inspectedScans.map((rec) => (
                          <button
                            key={rec.id}
                            type="button"
                            onClick={() => onOpenScan(rec)}
                            className="w-full rounded-lg border border-emerald-900/60 bg-[#070d0a] p-3 text-left text-xs transition-colors hover:border-emerald-700"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-bold text-emerald-100">
                                {rec.diagnosis.problem_name}
                              </span>
                              <span className="font-mono text-[10px] text-emerald-300/75 tabular-nums">
                                {new Date(rec.timestamp).toLocaleDateString()}
                              </span>
                            </div>
                            <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-emerald-200/75">
                              <span>
                                {rec.status === "treated"
                                  ? t.treatedStatus
                                  : t.unresolvedStatus}
                              </span>
                              {rec.recoveryOutcome && (
                                <>
                                  <span>·</span>
                                  <span>
                                    {formatRecoveryOutcome(
                                      rec.recoveryOutcome,
                                      language
                                    )}
                                  </span>
                                </>
                              )}
                              {rec.scannedByName && (
                                <>
                                  <span>·</span>
                                  <span>{rec.scannedByName}</span>
                                </>
                              )}
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Trend Charts & Weather / Outbreak Alerts */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <div className="space-y-3 rounded-xl border border-emerald-900/60 bg-[#0d1712] p-5 lg:col-span-6">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2 font-display text-sm font-bold text-emerald-50">
                    <BarChart3 className="h-4 w-4 text-emerald-400" />
                    <span>{t.trendChartsTitle}</span>
                  </div>
                  <p className="mt-0.5 text-xs text-emerald-200/75">
                    {t.trendChartsSubtitle}
                  </p>
                </div>
              </div>

              <div className="rounded-lg border border-emerald-900/60 bg-[#070d0a] p-4">
                <div className="grid h-36 grid-cols-7 items-end gap-2">
                  {trendBars.map((bar) => {
                    const totalH = Math.round((bar.total / maxBar) * 100);
                    const treatedH = Math.round(
                      (bar.resolvedOrHealthy / maxBar) * 100
                    );
                    return (
                      <div
                        key={bar.key}
                        className="flex h-full flex-col items-center justify-end gap-1.5"
                      >
                        <div className="font-mono text-[10px] text-emerald-300/80 tabular-nums">
                          {bar.total}
                        </div>
                        <div className="flex w-full max-w-[28px] flex-1 items-end justify-center gap-1">
                          <div
                            title={`Scans: ${bar.total}`}
                            style={{ height: `${Math.max(4, totalH)}%` }}
                            className="w-2.5 rounded-t bg-amber-400/85"
                          />
                          <div
                            title={`Treated/Healthy: ${bar.resolvedOrHealthy}`}
                            style={{ height: `${Math.max(4, treatedH)}%` }}
                            className="w-2.5 rounded-t bg-emerald-400"
                          />
                        </div>
                        <span className="font-mono text-[10px] text-emerald-200/75">
                          {bar.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
                <div className="mt-3 flex items-center gap-4 border-t border-emerald-900/50 pt-2.5 text-[11px] text-emerald-200/80">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="inline-block h-2 w-2 rounded-xs bg-amber-400" />
                    {t.totalRealScans}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="inline-block h-2 w-2 rounded-xs bg-emerald-400" />
                    {t.treatedStatus} / {t.statusHealthyLabel}
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-3 rounded-xl border border-emerald-900/60 bg-[#0d1712] p-5 lg:col-span-6">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-display text-sm font-bold text-emerald-50">
                  <CloudRain className="h-4 w-4 text-emerald-400" />
                  <span>{t.weatherAlertsTitle}</span>
                </div>
                <button
                  type="button"
                  disabled={alertsLoading}
                  onClick={() => void fetchAlerts()}
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-emerald-800 bg-[#070d0a] px-3 py-1.5 text-[11px] font-semibold text-emerald-200 hover:bg-emerald-950 disabled:opacity-50"
                >
                  <RefreshCw
                    className={`h-3 w-3 ${alertsLoading ? "animate-spin" : ""}`}
                  />
                  {t.refreshAlertsBtn}
                </button>
              </div>

              <div className="space-y-2.5">
                {alerts.length === 0 ? (
                  <p className="rounded-lg border border-emerald-900/60 bg-[#070d0a] p-4 text-xs text-emerald-200/75">
                    {t.noWeatherAlerts}
                  </p>
                ) : (
                  alerts.map((alert) => (
                    <div
                      key={alert.id}
                      className={`rounded-lg border p-3.5 text-xs ${
                        alert.severity === "high"
                          ? "border-red-500/40 bg-red-950/30 text-red-100"
                          : alert.severity === "medium"
                            ? "border-amber-500/40 bg-amber-950/30 text-amber-100"
                            : "border-emerald-600/40 bg-emerald-950/25 text-emerald-100"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-1.5 font-bold">
                          <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                          <span>{alert.title}</span>
                        </div>
                        <VoiceButton
                          text={`${alert.title}. ${alert.summary}. ${alert.recommendedAction}`}
                          language={language}
                          isOnline={isOnline}
                          compact
                        />
                      </div>
                      <p className="mt-1 leading-relaxed opacity-90">
                        {alert.summary}
                      </p>
                      <p className="mt-1 font-semibold opacity-95">
                        {alert.recommendedAction}
                      </p>
                      <div className="mt-1.5 font-mono text-[10px] opacity-75">
                        {alert.weatherLine}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Field Team & Worker Management */}
          <div className="space-y-4 rounded-xl border border-emerald-900/60 bg-[#0d1712] p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="flex items-center gap-2 font-display text-sm font-bold text-emerald-50">
                  <Users className="h-4 w-4 text-emerald-400" />
                  <span>{t.teamTitle}</span>
                </div>
                <p className="mt-0.5 text-xs text-emerald-200/75">
                  {t.teamSubtitle}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <label
                  htmlFor="active-worker-select"
                  className="font-mono text-[11px] font-semibold text-emerald-300/80 whitespace-nowrap"
                >
                  {t.activeWorkerLabel}:
                </label>
                <select
                  id="active-worker-select"
                  value={activeWorkerId}
                  onChange={(e) => onChangeActiveWorkerId(e.target.value)}
                  className="min-h-[38px] rounded-lg border border-emerald-800 bg-[#070d0a] px-3 py-1.5 text-xs text-emerald-100 focus:border-emerald-500 focus:outline-none"
                >
                  <option value="">{t.unassignedWorker}</option>
                  {workers.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <form
              onSubmit={handleCreateWorker}
              className="grid grid-cols-1 gap-3 rounded-lg border border-emerald-900/60 bg-[#070d0a] p-3.5 sm:grid-cols-12 sm:items-end"
            >
              <div className="sm:col-span-3">
                <label className="block font-mono text-[10px] font-semibold uppercase text-emerald-300/80">
                  {t.workerNameLabel}
                </label>
                <input
                  type="text"
                  value={workerName}
                  onChange={(e) => setWorkerName(e.target.value)}
                  placeholder="e.g. Musa Ibrahim"
                  className="mt-1 min-h-[38px] w-full rounded-lg border border-emerald-900/80 bg-[#0d1712] px-3 py-1.5 text-xs text-emerald-50 placeholder:text-emerald-700 focus:border-emerald-500 focus:outline-none"
                />
              </div>
              <div className="sm:col-span-3">
                <label className="block font-mono text-[10px] font-semibold uppercase text-emerald-300/80">
                  {t.workerPhoneLabel}
                </label>
                <input
                  type="tel"
                  value={workerPhone}
                  onChange={(e) => setWorkerPhone(e.target.value)}
                  placeholder="0803 000 0000"
                  className="mt-1 min-h-[38px] w-full rounded-lg border border-emerald-900/80 bg-[#0d1712] px-3 py-1.5 font-mono text-xs text-emerald-50 placeholder:text-emerald-700 tabular-nums focus:border-emerald-500 focus:outline-none"
                />
              </div>
              <div className="sm:col-span-4">
                <div className="font-mono text-[10px] font-semibold uppercase text-emerald-300/80">
                  {t.assignSectorsLabel}
                </div>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {activeFarm.sectors.map((s) => {
                    const checked = workerSectors.includes(s.sectorId);
                    return (
                      <button
                        key={s.sectorId}
                        type="button"
                        onClick={() =>
                          setWorkerSectors((prev) =>
                            checked
                              ? prev.filter((id) => id !== s.sectorId)
                              : [...prev, s.sectorId]
                          )
                        }
                        className={`rounded border px-2 py-1 font-mono text-[10px] font-bold ${
                          checked
                            ? "border-emerald-400 bg-emerald-500 text-slate-950"
                            : "border-emerald-900 bg-[#0d1712] text-emerald-200"
                        }`}
                      >
                        {s.sectorId}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="sm:col-span-2">
                <button
                  type="submit"
                  className="inline-flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-emerald-400 whitespace-nowrap"
                >
                  <UserPlus className="h-3.5 w-3.5" />
                  {t.addWorkerBtn}
                </button>
              </div>
            </form>

            {workers.length > 0 && (
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
                {workers.map((worker) => {
                  const scannedCount = scans.filter(
                    (s) => !s.isDemo && s.scannedByWorkerId === worker.id
                  ).length;
                  const treatedCount = scans.filter(
                    (s) => !s.isDemo && s.treatedByWorkerId === worker.id
                  ).length;
                  return (
                    <div
                      key={worker.id}
                      className="flex flex-col justify-between gap-2 rounded-lg border border-emerald-900/60 bg-[#070d0a] p-3.5 text-xs"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="font-bold text-emerald-50">
                            {worker.name}
                          </div>
                          {worker.phone && (
                            <div className="font-mono text-[11px] text-emerald-300/75 tabular-nums">
                              {worker.phone}
                            </div>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemoveWorker(worker.id)}
                          aria-label={`Remove ${worker.name}`}
                          className="rounded p-1 text-emerald-400/70 hover:bg-red-950/50 hover:text-red-300"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="flex flex-wrap gap-1">
                        {activeFarm.sectors.map((s) => {
                          const assigned = worker.assignedSectorIds.includes(
                            s.sectorId
                          );
                          return (
                            <button
                              key={s.sectorId}
                              type="button"
                              onClick={() => {
                                const nextIds = assigned
                                  ? worker.assignedSectorIds.filter(
                                      (id) => id !== s.sectorId
                                    )
                                  : [...worker.assignedSectorIds, s.sectorId];
                                onUpdateWorker({
                                  ...worker,
                                  assignedSectorIds: nextIds,
                                });
                              }}
                              className={`rounded border px-2 py-0.5 font-mono text-[10px] font-semibold ${
                                assigned
                                  ? "border-emerald-500/60 bg-emerald-950/60 text-emerald-300"
                                  : "border-emerald-900/50 bg-[#0d1712] text-emerald-500/70"
                              }`}
                            >
                              {s.sectorId}
                            </button>
                          );
                        })}
                      </div>

                      <div className="flex items-center justify-between border-t border-emerald-900/50 pt-2 font-mono text-[10px] text-emerald-300/80 tabular-nums">
                        <span>Scans: {scannedCount}</span>
                        <span>Treated: {treatedCount}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </>
      )}

      <SafetyBanner language={language} />
    </div>
  );
}
