import React, { useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  BarChart3,
  BookOpen,
  Calendar,
  CheckCircle2,
  CloudRain,
  Download,
  FileSpreadsheet,
  FileText,
  Fingerprint,
  HardDrive,
  Lock,
  MapPin,
  Mic,
  MicOff,
  Package,
  Plus,
  Search,
  Sparkles,
  Sprout,
  Square,
  Trash2,
  Unlock,
  Upload,
  Users,
  Wallet,
  Wrench,
  X,
} from "lucide-react";
import type {
  CropOption,
  FarmProfile,
  HarvestUnit,
  LanguageCode,
  PlanTier,
  ScanRecord,
} from "../types/bee";
import type {
  CreditLoanRecord,
  CropCycleRecord,
  EquipmentRecord,
  ExtendedFarmDetails,
  FarmContact,
  FarmRecordBookState,
  InputCategory,
  InputPurchaseItem,
  LabourTaskRecord,
  LandType,
  LivestockGroupRecord,
  MoneyCategory,
  MoneyRecord,
  PlotHistoryEntry,
  PlotRecordMeta,
  SoilRecord,
  TeamRole,
  TreatmentUsageRecord,
  WaterSource,
  WeatherEventRecord,
  WeatherEventType,
} from "../types/records";
import { UI_COPY } from "../data/i18n";
import {
  HARVEST_CROP_OPTIONS,
  NIGERIAN_STATES,
  SAMPLE_LGAS_BY_STATE,
  formatNgn,
} from "../data/harvestData";
import { prepareFileImage } from "../utils/imageHelper";
import {
  downloadBackupJson,
  exportBankStatementPdf,
  exportRecordsCsv,
  exportSeasonSummaryPdf,
  generateCropRotationAdvice,
  generateFarmInsights,
  getCurrentSeasonLabel,
  hashPinCode,
  parseBackupJson,
} from "../utils/recordsHelpers";
import {
  canAddRecord,
  getRecordUsage,
  grantFamilyFarmAllowance,
  recordAdded,
  type RecordUsageSnapshot,
} from "../utils/recordLimits";
import { RecordLimitBanner } from "./RecordLimitBanner";
import { VoiceButton } from "./VoiceButton";
import {
  isBiometricEnabledOnDevice,
  isBiometricSupported,
  registerDeviceBiometric,
  verifyDeviceBiometric,
} from "../utils/deviceLock";

type RecordsSubTab =
  | "overview"
  | "farms"
  | "crops"
  | "inputs"
  | "money"
  | "team"
  | "events";

interface FarmRecordsTabProps {
  language: LanguageCode;
  isOnline: boolean;
  planTier: PlanTier;
  farms: FarmProfile[];
  scans: ScanRecord[];
  recordsState: FarmRecordBookState;
  onChangeRecords: React.Dispatch<React.SetStateAction<FarmRecordBookState>>;
  onResetRecords: () => void;
  onOpenUpgrade: (reason?: string) => void;
}

const SUB_TABS: Array<{
  id: RecordsSubTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: "overview", label: "Overview", icon: BarChart3 },
  { id: "farms", label: "Farms & Plots", icon: MapPin },
  { id: "crops", label: "Crops & Soil", icon: Sprout },
  { id: "inputs", label: "Inputs & Stock", icon: Package },
  { id: "money", label: "Money & Loans", icon: Wallet },
  { id: "team", label: "Team & Equipment", icon: Users },
  { id: "events", label: "Events & Livestock", icon: CloudRain },
];

const LAND_TYPES: LandType[] = ["owned", "rented", "family", "shared"];
const WATER_SOURCES: WaterSource[] = [
  "rain",
  "well",
  "borehole",
  "river",
  "irrigation",
];
const INPUT_CATEGORIES: InputCategory[] = [
  "seed",
  "fertilizer",
  "chemical",
  "tool",
  "fuel",
  "packaging",
];
const MONEY_CATEGORIES: MoneyCategory[] = [
  "seeds",
  "fertilizer",
  "chemicals",
  "labour",
  "fuel_transport",
  "equipment",
  "land_rent",
  "harvest_sale",
  "grant_support",
  "other",
];
const WEATHER_TYPES: WeatherEventType[] = [
  "rainfall",
  "drought",
  "flooding",
  "pest_outbreak",
  "wind",
  "other",
];
const YIELD_UNITS: HarvestUnit[] = ["kg", "bags", "tonnes", "baskets"];

function uid(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
}

function todayStr(): string {
  return new Date().toISOString().slice(0, 10);
}

function matchesQuery(query: string, fields: Array<string | number | undefined>): boolean {
  if (!query) return true;
  const q = query.toLowerCase();
  return fields.some((f) => String(f ?? "").toLowerCase().includes(q));
}

export function FarmRecordsTab({
  language,
  isOnline,
  planTier,
  farms,
  scans,
  recordsState,
  onChangeRecords,
  onResetRecords,
  onOpenUpgrade,
}: FarmRecordsTabProps) {
  const t = UI_COPY[language];
  const [subTab, setSubTab] = useState<RecordsSubTab>("overview");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusBanner, setStatusBanner] = useState<{
    type: "ok" | "warn";
    text: string;
  } | null>(null);
  const [confirmDeleteAll, setConfirmDeleteAll] = useState(false);
  const [farmUsage, setFarmUsage] = useState<RecordUsageSnapshot>(() =>
    getRecordUsage("farm")
  );

  // Voice entry state (online only via /api/transcribe-voice)
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [lastVoiceNote, setLastVoiceNote] = useState("");
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);

  const restoreInputRef = useRef<HTMLInputElement | null>(null);

  // Finance PIN lock state
  const [financeUnlocked, setFinanceUnlocked] = useState(
    () => !recordsState.financeLock.enabled
  );
  const [pinEntry, setPinEntry] = useState("");
  const [newPinEntry, setNewPinEntry] = useState("");
  const [showPinSetup, setShowPinSetup] = useState(false);
  const [pinError, setPinError] = useState<string | null>(null);

  // Active farm selection inside Records
  const [selectedFarmId, setSelectedFarmId] = useState<string>(
    recordsState.extendedFarms[0]?.farmId || farms[0]?.id || "farm_main"
  );

  // Derived plot IDs
  const allPlots = useMemo(() => {
    const ids = new Set<string>();
    for (const f of recordsState.extendedFarms) {
      for (const p of f.plots) ids.add(p.sectorId);
    }
    for (const f of farms) {
      for (const s of f.sectors) ids.add(s.sectorId);
    }
    if (ids.size === 0) ids.add("SEC-A1");
    return Array.from(ids);
  }, [recordsState.extendedFarms, farms]);

  const activeExtendedFarm = useMemo(
    () =>
      recordsState.extendedFarms.find((f) => f.farmId === selectedFarmId) ||
      recordsState.extendedFarms[0] ||
      null,
    [recordsState.extendedFarms, selectedFarmId]
  );

  const showToast = (text: string, type: "ok" | "warn" = "ok") => {
    setStatusBanner({ text, type });
    window.setTimeout(() => {
      setStatusBanner((cur) => (cur?.text === text ? null : cur));
    }, 4500);
  };

  // --- Form states ---
  // Farm form
  const [farmName, setFarmName] = useState("");
  const [farmState, setFarmState] = useState("Oyo");
  const [farmLga, setFarmLga] = useState("Akinyele");
  const [farmCommunity, setFarmCommunity] = useState("");
  const [farmAreaHa, setFarmAreaHa] = useState("2");
  const [farmLandType, setFarmLandType] = useState<LandType>("owned");
  const [farmSoilType, setFarmSoilType] = useState("Loamy");
  const [farmWaterSource, setFarmWaterSource] = useState<WaterSource>("rain");
  const [farmPhoto, setFarmPhoto] = useState<string | undefined>(undefined);

  // Plot form
  const [plotSectorId, setPlotSectorId] = useState("SEC-C1");
  const [plotAreaHa, setPlotAreaHa] = useState("0.5");
  const [plotCurrentCrop, setPlotCurrentCrop] =
    useState<Exclude<CropOption, "Auto">>("Maize");
  const [plotLastCrop, setPlotLastCrop] = useState("None recorded");

  // Contact form
  const [contactName, setContactName] = useState("");
  const [contactRole, setContactRole] = useState<TeamRole>("worker");
  const [contactPhone, setContactPhone] = useState("");

  // Crop cycle form
  const [cyclePlotId, setCyclePlotId] = useState(allPlots[0] || "SEC-A1");
  const [cycleCrop, setCycleCrop] =
    useState<Exclude<CropOption, "Auto">>("Maize");
  const [cycleSeason, setCycleSeason] = useState(getCurrentSeasonLabel());
  const [cyclePlantedDate, setCyclePlantedDate] = useState(todayStr());
  const [cycleHarvestDate, setCycleHarvestDate] = useState("");
  const [cycleYieldQty, setCycleYieldQty] = useState("");
  const [cycleYieldUnit, setCycleYieldUnit] = useState<HarvestUnit>("bags");
  const [cycleNotes, setCycleNotes] = useState("");
  const [cycleIsEstimate, setCycleIsEstimate] = useState(false);

  // Check-in inline
  const [checkInTargetId, setCheckInTargetId] = useState<string | null>(null);
  const [checkInNote, setCheckInNote] = useState("");
  const [checkInHealth, setCheckInHealth] = useState<
    "good" | "watch" | "problem"
  >("good");

  // Treatment record form (linked to inputs for auto-deduction)
  const [trPlotId, setTrPlotId] = useState(allPlots[0] || "SEC-A1");
  const [trCrop, setTrCrop] = useState("Maize");
  const [trInputId, setTrInputId] = useState("");
  const [trInputName, setTrInputName] = useState("");
  const [trQty, setTrQty] = useState("");
  const [trUnit, setTrUnit] = useState("kg");
  const [trNotes, setTrNotes] = useState("");
  const [trOutcome, setTrOutcome] = useState<
    "Recovered" | "Improving" | "Not improving" | "Monitoring"
  >("Monitoring");
  const [trIsEstimate, setTrIsEstimate] = useState(false);

  // Plot history form
  const [phPlotId, setPhPlotId] = useState(allPlots[0] || "SEC-A1");
  const [phSeason, setPhSeason] = useState(getCurrentSeasonLabel());
  const [phCrop, setPhCrop] = useState("Maize");
  const [phYieldText, setPhYieldText] = useState("");
  const [phProblems, setPhProblems] = useState("");
  const [phTreatments, setPhTreatments] = useState("");
  const [phIsEstimate, setPhIsEstimate] = useState(false);

  // Soil record form
  const [soilPlotId, setSoilPlotId] = useState(allPlots[0] || "SEC-A1");
  const [soilDate, setSoilDate] = useState(todayStr());
  const [soilPh, setSoilPh] = useState("");
  const [soilN, setSoilN] = useState("");
  const [soilP, setSoilP] = useState("");
  const [soilK, setSoilK] = useState("");
  const [soilAmendment, setSoilAmendment] = useState("");
  const [soilNotes, setSoilNotes] = useState("");
  const [soilPhoto, setSoilPhoto] = useState<string | undefined>(undefined);
  const [soilIsEstimate, setSoilIsEstimate] = useState(false);

  // Inputs form
  const [inCat, setInCat] = useState<InputCategory>("fertilizer");
  const [inName, setInName] = useState("");
  const [inSupplier, setInSupplier] = useState("");
  const [inDate, setInDate] = useState(todayStr());
  const [inQty, setInQty] = useState("1");
  const [inUnit, setInUnit] = useState("bags");
  const [inLowThreshold, setInLowThreshold] = useState("1");
  const [inPrice, setInPrice] = useState("");
  const [inExpiry, setInExpiry] = useState("");
  const [inIsEstimate, setInIsEstimate] = useState(false);

  // Money form
  const [mType, setMType] = useState<"income" | "expense">("expense");
  const [mDate, setMDate] = useState(todayStr());
  const [mSeason, setMSeason] = useState(getCurrentSeasonLabel());
  const [mCat, setMCat] = useState<MoneyCategory>("fertilizer");
  const [mPlotId, setMPlotId] = useState("");
  const [mCrop, setMCrop] = useState("Maize");
  const [mAmount, setMAmount] = useState("");
  const [mDesc, setMDesc] = useState("");
  const [mReceipt, setMReceipt] = useState<string | undefined>(undefined);
  const [mIsEstimate, setMIsEstimate] = useState(false);

  // Loan form
  const [loanDir, setLoanDir] = useState<"borrowed" | "owed_to_me">("borrowed");
  const [loanParty, setLoanParty] = useState("");
  const [loanAmount, setLoanAmount] = useState("");
  const [loanDue, setLoanDue] = useState("");
  const [loanNotes, setLoanNotes] = useState("");
  const [loanIsEstimate, setLoanIsEstimate] = useState(false);
  const [repayAmounts, setRepayAmounts] = useState<Record<string, string>>({});

  // Team & Labour form
  const [wName, setWName] = useState("");
  const [wRole, setWRole] = useState<TeamRole>("worker");
  const [wTask, setWTask] = useState("");
  const [wPlotId, setWPlotId] = useState(allPlots[0] || "SEC-A1");
  const [wDueDate, setWDueDate] = useState(todayStr());
  const [wDays, setWDays] = useState("1");
  const [wWage, setWWage] = useState("");
  const [wPaid, setWPaid] = useState(false);
  const [wIsEstimate, setWIsEstimate] = useState(false);

  // Equipment form
  const [eqName, setEqName] = useState("");
  const [eqCat, setEqCat] = useState<EquipmentRecord["category"]>("sprayer");
  const [eqPurchaseDate, setEqPurchaseDate] = useState(todayStr());
  const [eqCondition, setEqCondition] =
    useState<EquipmentRecord["condition"]>("good");
  const [eqNextService, setEqNextService] = useState("");
  const [eqNotes, setEqNotes] = useState("");

  // Weather event form
  const [evType, setEvType] = useState<WeatherEventType>("rainfall");
  const [evDate, setEvDate] = useState(todayStr());
  const [evSeverity, setEvSeverity] = useState<"low" | "medium" | "high">("medium");
  const [evPlots, setEvPlots] = useState<string[]>([]);
  const [evDesc, setEvDesc] = useState("");
  const [evPhoto, setEvPhoto] = useState<string | undefined>(undefined);

  // Livestock form
  const [lsName, setLsName] = useState("");
  const [lsSpecies, setLsSpecies] = useState("Goats");
  const [lsCount, setLsCount] = useState("1");
  const [lsFeed, setLsFeed] = useState("");
  const [lsNoteDraft, setLsNoteDraft] = useState<Record<string, string>>({});

  // Report filter
  const [reportPeriod, setReportPeriod] = useState<string>("All");

  // --- Computed metrics ---
  const isFinanceLocked = recordsState.financeLock.enabled && !financeUnlocked;
  const q = searchQuery.trim().toLowerCase();

  const currentMonth = new Date().toISOString().slice(0, 7);
  const monthIncome = useMemo(
    () =>
      recordsState.moneyRecords
        .filter((m) => m.type === "income" && m.date.startsWith(currentMonth))
        .reduce((s, m) => s + m.amountNgn, 0),
    [recordsState.moneyRecords, currentMonth]
  );
  const monthExpense = useMemo(
    () =>
      recordsState.moneyRecords
        .filter((m) => m.type === "expense" && m.date.startsWith(currentMonth))
        .reduce((s, m) => s + m.amountNgn, 0),
    [recordsState.moneyRecords, currentMonth]
  );

  const lowStockItems = useMemo(
    () => recordsState.inputs.filter((i) => i.stockOnHand <= i.lowStockThreshold),
    [recordsState.inputs]
  );

  const expiringItems = useMemo(() => {
    const cutoff = Date.now() + 30 * 24 * 60 * 60 * 1000;
    return recordsState.inputs.filter((i) => {
      if (!i.batchOrExpiryDate || i.stockOnHand <= 0) return false;
      const tMs = new Date(i.batchOrExpiryDate).getTime();
      return Number.isFinite(tMs) && tMs <= cutoff;
    });
  }, [recordsState.inputs]);

  const activeCropsCount = recordsState.cropCycles.filter(
    (c) => c.status === "growing"
  ).length;
  const tasksDueCount = recordsState.labourTasks.filter((tk) => !tk.done).length;
  const loansDueCount = recordsState.loans.filter(
    (l) => l.repaidNgn < l.amountNgn
  ).length;
  const upcomingHarvests = useMemo(() => {
    const now = Date.now();
    const next60 = now + 60 * 24 * 60 * 60 * 1000;
    return recordsState.cropCycles.filter((c) => {
      if (c.status !== "growing" || !c.expectedHarvestDate) return false;
      const ms = new Date(c.expectedHarvestDate).getTime();
      return Number.isFinite(ms) && ms >= now - 7 * 86400000 && ms <= next60;
    });
  }, [recordsState.cropCycles]);

  const insights = useMemo(
    () => generateFarmInsights(recordsState, scans),
    [recordsState, scans]
  );

  const totalAreaAllFarms = useMemo(
    () =>
      Math.max(
        0.01,
        recordsState.extendedFarms.reduce(
          (s, f) => s + (Number.isFinite(f.totalAreaHa) ? f.totalAreaHa : 0),
          0
        )
      ),
    [recordsState.extendedFarms]
  );

  const seasonOptions = useMemo(() => {
    const set = new Set<string>(["All"]);
    for (const m of recordsState.moneyRecords) if (m.season) set.add(m.season);
    for (const c of recordsState.cropCycles) if (c.season) set.add(c.season);
    return Array.from(set);
  }, [recordsState.moneyRecords, recordsState.cropCycles]);

  const filteredMoneyForTotals = useMemo(() => {
    return recordsState.moneyRecords.filter((m) =>
      reportPeriod === "All" ? true : m.season === reportPeriod
    );
  }, [recordsState.moneyRecords, reportPeriod]);

  const totalEarned = filteredMoneyForTotals
    .filter((m) => m.type === "income")
    .reduce((s, m) => s + m.amountNgn, 0);
  const totalSpent = filteredMoneyForTotals
    .filter((m) => m.type === "expense")
    .reduce((s, m) => s + m.amountNgn, 0);
  const netProfit = totalEarned - totalSpent;

  const costByCrop = useMemo(() => {
    const map: Record<string, number> = {};
    for (const m of filteredMoneyForTotals) {
      if (m.type !== "expense") continue;
      const k = m.crop || "General";
      map[k] = (map[k] ?? 0) + m.amountNgn;
    }
    return Object.entries(map).sort((a, b) => b[1] - a[1]);
  }, [filteredMoneyForTotals]);

  const recoveryRatePct = useMemo(() => {
    const realProblems = scans.filter(
      (s) =>
        !s.isDemo &&
        s.source !== "codex" &&
        !s.diagnosis.is_unclear &&
        s.diagnosis.problem_type !== "healthy"
    );
    if (realProblems.length === 0) return null;
    const recovered = realProblems.filter(
      (s) => s.status === "treated" || s.recoveryOutcome === "Recovered"
    ).length;
    return Math.round((recovered / realProblems.length) * 100);
  }, [scans]);

  // Combined crop + weather timeline for Overview
  const timelineItems = useMemo(() => {
    const items: Array<{
      id: string;
      date: string;
      kind: "crop" | "checkin" | "treatment" | "weather";
      title: string;
      detail: string;
    }> = [];
    for (const c of recordsState.cropCycles) {
      items.push({
        id: `tl_c_${c.id}`,
        date: c.plantedDate,
        kind: "crop",
        title: `Planted ${c.crop} (${c.plotId})`,
        detail: `${c.season} · Status: ${c.status}`,
      });
      for (const ci of c.checkIns) {
        items.push({
          id: `tl_ci_${ci.id}`,
          date: ci.date,
          kind: "checkin",
          title: `Check-in: ${c.crop} (${c.plotId})`,
          detail: `${ci.healthStatus.toUpperCase()} — ${ci.note}`,
        });
      }
    }
    for (const tr of recordsState.treatments) {
      items.push({
        id: `tl_tr_${tr.id}`,
        date: tr.date,
        kind: "treatment",
        title: `Treatment on ${tr.plotId}: ${tr.inputName}`,
        detail: `${tr.quantityUsed} ${tr.unit} · ${tr.crop}${tr.outcome ? ` · ${tr.outcome}` : ""}`,
      });
    }
    for (const ev of recordsState.weatherEvents) {
      items.push({
        id: `tl_ev_${ev.id}`,
        date: ev.date,
        kind: "weather",
        title: `${ev.type.replace("_", " ").toUpperCase()} (${ev.severity})`,
        detail: `${ev.description}${ev.affectedPlots.length ? ` · Plots: ${ev.affectedPlots.join(", ")}` : ""}`,
      });
    }
    return items
      .filter((it) => matchesQuery(q, [it.title, it.detail, it.date]))
      .sort((a, b) => (b.date || "").localeCompare(a.date || ""))
      .slice(0, 20);
  }, [recordsState.cropCycles, recordsState.treatments, recordsState.weatherEvents, q]);

  // Voice entry handler (online via /api/transcribe-voice)
  const applyVoiceTranscript = (text: string) => {
    setLastVoiceNote(text);
    if (subTab === "inputs") setInName((v) => (v ? `${v} ${text}` : text));
    else if (subTab === "money") setMDesc((v) => (v ? `${v} ${text}` : text));
    else if (subTab === "crops") {
      setCycleNotes((v) => (v ? `${v} ${text}` : text));
      setTrNotes((v) => (v ? `${v} ${text}` : text));
    } else if (subTab === "team") setWTask((v) => (v ? `${v} ${text}` : text));
    else if (subTab === "events") setEvDesc((v) => (v ? `${v} ${text}` : text));
    showToast(`Voice captured: "${text}"`);
  };

  const handleToggleVoiceEntry = async () => {
    if (!isOnline) {
      showToast("Offline: use quick tap buttons below instead of voice.", "warn");
      return;
    }
    if (isRecording) {
      mediaRecorderRef.current?.stop();
      setIsRecording(false);
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      showToast("Microphone unavailable on this device.", "warn");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const mimeType = MediaRecorder.isTypeSupported("audio/webm")
        ? "audio/webm"
        : "audio/mp4";
      const recorder = new MediaRecorder(stream, { mimeType });
      mediaRecorderRef.current = recorder;
      audioChunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) audioChunksRef.current.push(ev.data);
      };
      recorder.onstop = async () => {
        for (const tr of stream.getTracks()) tr.stop();
        streamRef.current = null;
        const blob = new Blob(audioChunksRef.current, { type: mimeType });
        if (blob.size < 200) return;
        setIsTranscribing(true);
        try {
          const base64 = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => {
              const res = typeof reader.result === "string" ? reader.result : "";
              resolve(res.split(",")[1] || "");
            };
            reader.onerror = () => reject(new Error("Read failed"));
            reader.readAsDataURL(blob);
          });
          const resp = await fetch("/api/transcribe-voice", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ audioBase64: base64, mimeType }),
          });
          const data = (await resp.json()) as {
            transcript?: string;
            error?: string;
          };
          if (!resp.ok || !data.transcript?.trim()) {
            throw new Error(data.error || "Could not hear clearly.");
          }
          applyVoiceTranscript(data.transcript.trim());
        } catch (err) {
          showToast(
            err instanceof Error ? err.message : "Voice transcription failed.",
            "warn"
          );
        } finally {
          setIsTranscribing(false);
        }
      };
      recorder.start();
      setIsRecording(true);
    } catch {
      showToast("Microphone permission denied.", "warn");
    }
  };

  // Quick Entry Templates
  const triggerQuickTemplate = (
    kind:
      | "fertilizer"
      | "worker"
      | "checkin"
      | "sale"
      | "rainfall"
      | "used_input"
  ) => {
    if (kind === "fertilizer") {
      setSubTab("inputs");
      setInCat("fertilizer");
      setInName("NPK 15-15-15");
      setInUnit("bags");
      showToast("Quick template ready: Bought fertilizer");
    } else if (kind === "worker") {
      setSubTab("money");
      setMType("expense");
      setMCat("labour");
      setMDesc("Paid farm worker");
      showToast("Quick template ready: Paid worker");
    } else if (kind === "checkin") {
      setSubTab("crops");
      if (recordsState.cropCycles[0]) {
        setCheckInTargetId(recordsState.cropCycles[0].id);
      }
      showToast("Quick template ready: Crop check-in");
    } else if (kind === "sale") {
      setSubTab("money");
      setMType("income");
      setMCat("harvest_sale");
      setMDesc("Sold harvest produce");
      showToast("Quick template ready: Sold harvest");
    } else if (kind === "rainfall") {
      setSubTab("events");
      setEvType("rainfall");
      setEvSeverity("medium");
      setEvDesc("Steady rainfall recorded");
      showToast("Quick template ready: Logged rainfall");
    } else if (kind === "used_input") {
      setSubTab("crops");
      if (recordsState.inputs[0]) {
        setTrInputId(recordsState.inputs[0].id);
        setTrInputName(recordsState.inputs[0].name);
        setTrUnit(recordsState.inputs[0].unit);
      }
      showToast("Quick template ready: Used input (auto-deducts stock)");
    }
  };

  // Photo picker helper
  const handlePickPhoto = async (
    file: File | undefined,
    setter: (val: string) => void
  ) => {
    if (!file) return;
    try {
      const prepared = await prepareFileImage(file, { maxEdge: 720, quality: 0.68 });
      setter(prepared.dataUrl);
    } catch {
      showToast("Could not load image file.", "warn");
    }
  };

  // Backup / Restore handlers
  const handleBackupNow = () => {
    const now = new Date().toISOString();
    const updated = { ...recordsState, lastBackupAt: now };
    onChangeRecords(updated);
    downloadBackupJson(updated);
    showToast("Backup downloaded to this device.");
  };

  const handleRestoreFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const text = await file.text();
      const restored = parseBackupJson(text);
      if (!restored) {
        showToast("Invalid backup file. Choose a BEE records JSON file.", "warn");
        return;
      }
      onChangeRecords({
        ...restored,
        lastBackupAt: restored.lastBackupAt || new Date().toISOString(),
      });
      if (restored.financeLock?.enabled) setFinanceUnlocked(false);
      showToast("Farm records restored from backup.");
    } catch {
      showToast("Could not read backup file.", "warn");
    }
  };

  // PIN lock handlers
  const handleSetPin = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newPinEntry.trim();
    if (clean.length < 4) {
      setPinError("Enter at least 4 digits.");
      return;
    }
    const pinHash = await hashPinCode(clean);
    onChangeRecords((prev) => ({
      ...prev,
      financeLock: { ...prev.financeLock, enabled: true, pinHash },
    }));
    setNewPinEntry("");
    setShowPinSetup(false);
    setFinanceUnlocked(true);
    setPinError(null);
    showToast("Finance PIN lock enabled.");
  };

  const handleUnlockWithPin = async (e: React.FormEvent) => {
    e.preventDefault();
    const hash = await hashPinCode(pinEntry);
    if (hash === recordsState.financeLock.pinHash) {
      setFinanceUnlocked(true);
      setPinEntry("");
      setPinError(null);
      showToast("Financial records unlocked.");
    } else {
      setPinError("Incorrect PIN. Try again.");
    }
  };

  const handleTryBiometricUnlock = async () => {
    if (!isBiometricSupported()) {
      setPinError(
        "Fingerprint/Face unlock is not available in this browser. Enter your PIN instead."
      );
      return;
    }
    if (isBiometricEnabledOnDevice()) {
      const ok = await verifyDeviceBiometric();
      if (ok) {
        setFinanceUnlocked(true);
        setPinError(null);
        showToast("Unlocked with fingerprint / device lock.");
      } else {
        setPinError(
          "Could not verify fingerprint. Enter your PIN instead."
        );
      }
      return;
    }
    const registered = await registerDeviceBiometric("bee-finance-lock");
    if (registered) {
      setFinanceUnlocked(true);
      setPinError(null);
      showToast("Fingerprint lock registered and unlocked.");
    } else {
      setPinError(
        "Fingerprint setup was cancelled or unavailable. Enter your PIN below."
      );
    }
  };

  const handleDisablePin = () => {
    onChangeRecords((prev) => ({
      ...prev,
      financeLock: { enabled: false, biometricEnabled: false },
    }));
    setFinanceUnlocked(true);
    showToast("Finance PIN lock turned off.");
  };

  // --- CRUD Handlers ---
  const ensureCanAddFarm = (): boolean => {
    const latest = getRecordUsage("farm");
    setFarmUsage(latest);
    if (!canAddRecord("farm", planTier === "PRO")) {
      onOpenUpgrade(
        "You have used your free farm records. Upgrade to PRO for unlimited records, multiple farms, and team access."
      );
      return false;
    }
    return true;
  };

  const markFarmAdded = (entryId: string) => {
    if (planTier === "PRO") return;
    setFarmUsage(recordAdded("farm", entryId));
  };

  const handleAddFarm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!farmName.trim()) return;
    if (!ensureCanAddFarm()) return;
    const newFarm: ExtendedFarmDetails = {
      farmId: uid("farm"),
      name: farmName.trim(),
      state: farmState,
      lga: farmLga.trim() || "Central",
      community: farmCommunity.trim(),
      totalAreaHa: Math.max(0.05, Number(farmAreaHa) || 1),
      landType: farmLandType,
      soilType: farmSoilType.trim() || "Loamy",
      waterSource: farmWaterSource,
      photoDataUrl: farmPhoto,
      contacts: [],
      plots: [
        {
          sectorId: "SEC-A1",
          areaHa: Math.max(0.05, Number(farmAreaHa) || 1),
          currentCrop: "Maize",
          lastCrop: "None recorded",
        },
      ],
    };
    onChangeRecords((prev) => ({
      ...prev,
      extendedFarms: [newFarm, ...prev.extendedFarms],
    }));
    markFarmAdded(newFarm.farmId);
    setSelectedFarmId(newFarm.farmId);
    setFarmName("");
    setFarmCommunity("");
    setFarmPhoto(undefined);
    showToast("Farm profile saved.");
  };

  const handleAddPlot = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeExtendedFarm || !plotSectorId.trim()) return;
    const normalizedSectorId = plotSectorId.trim().toUpperCase();
    const isNewPlot = !activeExtendedFarm.plots.some(
      (p) => p.sectorId === normalizedSectorId
    );
    if (isNewPlot && !ensureCanAddFarm()) return;
    const newPlot: PlotRecordMeta = {
      sectorId: normalizedSectorId,
      areaHa: Math.max(0.01, Number(plotAreaHa) || 0.25),
      currentCrop: plotCurrentCrop,
      lastCrop: plotLastCrop.trim() || "None recorded",
    };
    onChangeRecords((prev) => ({
      ...prev,
      extendedFarms: prev.extendedFarms.map((f) =>
        f.farmId === activeExtendedFarm.farmId
          ? {
              ...f,
              plots: [
                ...f.plots.filter((p) => p.sectorId !== newPlot.sectorId),
                newPlot,
              ],
            }
          : f
      ),
    }));
    if (isNewPlot) {
      markFarmAdded(`plot_${activeExtendedFarm.farmId}_${newPlot.sectorId}`);
    }
    setPlotSectorId("");
    showToast(`Plot ${newPlot.sectorId} saved.`);
  };

  const handleAddContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeExtendedFarm || !contactName.trim()) return;
    if (!ensureCanAddFarm()) return;
    const contact: FarmContact = {
      id: uid("ct"),
      name: contactName.trim(),
      role: contactRole,
      phone: contactPhone.trim(),
    };
    onChangeRecords((prev) => ({
      ...prev,
      extendedFarms: prev.extendedFarms.map((f) =>
        f.farmId === activeExtendedFarm.farmId
          ? { ...f, contacts: [...f.contacts, contact] }
          : f
      ),
    }));
    markFarmAdded(contact.id);
    setContactName("");
    setContactPhone("");
    showToast("Contact added.");
  };

  const handleAddCropCycle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ensureCanAddFarm()) return;
    const record: CropCycleRecord = {
      id: uid("cc"),
      farmId: selectedFarmId,
      plotId: cyclePlotId,
      crop: cycleCrop,
      season: cycleSeason.trim() || getCurrentSeasonLabel(),
      plantedDate: cyclePlantedDate,
      expectedHarvestDate: cycleHarvestDate,
      status: cycleYieldQty ? "harvested" : "growing",
      yieldQty: cycleYieldQty ? Number(cycleYieldQty) : undefined,
      yieldUnit: cycleYieldQty ? cycleYieldUnit : undefined,
      isEstimate: cycleIsEstimate,
      notes: cycleNotes.trim() || undefined,
      checkIns: [],
    };
    onChangeRecords((prev) => ({
      ...prev,
      cropCycles: [record, ...prev.cropCycles],
    }));
    markFarmAdded(record.id);
    setCycleYieldQty("");
    setCycleNotes("");
    setCycleIsEstimate(false);
    showToast(`Crop cycle logged for ${record.crop}.`);
  };

  const handleAddCheckIn = (cycleId: string) => {
    if (!checkInNote.trim()) return;
    if (!ensureCanAddFarm()) return;
    const ciId = uid("ci");
    onChangeRecords((prev) => ({
      ...prev,
      cropCycles: prev.cropCycles.map((c) =>
        c.id === cycleId
          ? {
              ...c,
              checkIns: [
                {
                  id: ciId,
                  date: todayStr(),
                  note: checkInNote.trim(),
                  healthStatus: checkInHealth,
                },
                ...c.checkIns,
              ],
            }
          : c
      ),
    }));
    markFarmAdded(ciId);
    setCheckInNote("");
    setCheckInTargetId(null);
    showToast("Crop check-in saved.");
  };

  const handleAddTreatment = (e: React.FormEvent) => {
    e.preventDefault();
    const qtyNum = Number(trQty);
    if (!Number.isFinite(qtyNum) || qtyNum <= 0) return;

    const linkedInput = recordsState.inputs.find((i) => i.id === trInputId);
    const inputName = linkedInput ? linkedInput.name : trInputName.trim();
    if (!inputName) return;
    if (!ensureCanAddFarm()) return;

    const rec: TreatmentUsageRecord = {
      id: uid("tr"),
      date: todayStr(),
      farmId: selectedFarmId,
      plotId: trPlotId,
      crop: trCrop,
      inputId: linkedInput?.id,
      inputName,
      quantityUsed: qtyNum,
      unit: linkedInput ? linkedInput.unit : trUnit.trim() || "kg",
      notes: trNotes.trim(),
      outcome: trOutcome,
      isEstimate: trIsEstimate,
    };

    onChangeRecords((prev) => ({
      ...prev,
      treatments: [rec, ...prev.treatments],
      inputs: linkedInput
        ? prev.inputs.map((i) =>
            i.id === linkedInput.id
              ? { ...i, stockOnHand: Math.max(0, +(i.stockOnHand - qtyNum).toFixed(2)) }
              : i
          )
        : prev.inputs,
    }));
    markFarmAdded(rec.id);

    setTrQty("");
    setTrNotes("");
    setTrIsEstimate(false);
    showToast(
      linkedInput
        ? `Treatment logged & deducted ${qtyNum} ${rec.unit} from ${linkedInput.name}.`
        : "Treatment logged."
    );
  };

  const handleAddPlotHistory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!phCrop.trim()) return;
    if (!ensureCanAddFarm()) return;
    const entry: PlotHistoryEntry = {
      id: uid("ph"),
      farmId: selectedFarmId,
      plotId: phPlotId,
      season: phSeason.trim() || getCurrentSeasonLabel(),
      crop: phCrop.trim(),
      yieldText: phYieldText.trim() || "Not weighed",
      problems: phProblems.trim() || "None",
      treatments: phTreatments.trim() || "None",
      date: todayStr(),
      isEstimate: phIsEstimate,
    };
    onChangeRecords((prev) => ({
      ...prev,
      plotHistory: [entry, ...prev.plotHistory],
    }));
    markFarmAdded(entry.id);
    setPhYieldText("");
    setPhProblems("");
    setPhTreatments("");
    setPhIsEstimate(false);
    showToast("Plot history saved.");
  };

  const handleAddSoilRecord = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ensureCanAddFarm()) return;
    const rec: SoilRecord = {
      id: uid("soil"),
      farmId: selectedFarmId,
      plotId: soilPlotId,
      testDate: soilDate,
      ph: soilPh.trim() || undefined,
      nitrogen: soilN.trim() || undefined,
      phosphorus: soilP.trim() || undefined,
      potassium: soilK.trim() || undefined,
      limeOrManureAdded: soilAmendment.trim() || undefined,
      reportPhotoUrl: soilPhoto,
      notes: soilNotes.trim() || undefined,
      isEstimate: soilIsEstimate,
    };
    onChangeRecords((prev) => ({
      ...prev,
      soilRecords: [rec, ...prev.soilRecords],
    }));
    markFarmAdded(rec.id);
    setSoilPh("");
    setSoilN("");
    setSoilP("");
    setSoilK("");
    setSoilAmendment("");
    setSoilNotes("");
    setSoilPhoto(undefined);
    setSoilIsEstimate(false);
    showToast("Soil record saved.");
  };

  const handleAddInput = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inName.trim()) return;
    if (!ensureCanAddFarm()) return;
    const qtyNum = Math.max(0.1, Number(inQty) || 1);
    const item: InputPurchaseItem = {
      id: uid("in"),
      farmId: selectedFarmId,
      category: inCat,
      name: inName.trim(),
      supplier: inSupplier.trim() || "Local agro-dealer",
      purchaseDate: inDate,
      quantityBought: qtyNum,
      stockOnHand: qtyNum,
      unit: inUnit.trim() || "bags",
      lowStockThreshold: Math.max(0, Number(inLowThreshold) || 0),
      priceNgn: Math.max(0, Number(inPrice) || 0),
      batchOrExpiryDate: inExpiry || undefined,
      isEstimate: inIsEstimate,
    };
    onChangeRecords((prev) => ({
      ...prev,
      inputs: [item, ...prev.inputs],
    }));
    markFarmAdded(item.id);
    setInName("");
    setInSupplier("");
    setInPrice("");
    setInExpiry("");
    setInIsEstimate(false);
    showToast("Input added to stock register.");
  };

  const handleAddMoney = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = Number(mAmount);
    if (!Number.isFinite(amount) || amount <= 0) return;
    if (!ensureCanAddFarm()) return;
    const rec: MoneyRecord = {
      id: uid("mon"),
      type: mType,
      date: mDate,
      season: mSeason.trim() || getCurrentSeasonLabel(),
      category: mCat,
      farmId: selectedFarmId,
      plotId: mPlotId || undefined,
      crop: mCrop || undefined,
      amountNgn: amount,
      description: mDesc.trim() || mCat.replace("_", " "),
      receiptPhotoUrl: mReceipt,
      isEstimate: mIsEstimate,
    };
    onChangeRecords((prev) => ({
      ...prev,
      moneyRecords: [rec, ...prev.moneyRecords],
    }));
    markFarmAdded(rec.id);
    setMAmount("");
    setMDesc("");
    setMReceipt(undefined);
    setMIsEstimate(false);
    showToast(`${mType === "income" ? "Income" : "Expense"} saved.`);
  };

  const handleAddLoan = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Number(loanAmount);
    if (!loanParty.trim() || !Number.isFinite(amt) || amt <= 0) return;
    if (!ensureCanAddFarm()) return;
    const loan: CreditLoanRecord = {
      id: uid("loan"),
      direction: loanDir,
      counterparty: loanParty.trim(),
      amountNgn: amt,
      repaidNgn: 0,
      date: todayStr(),
      dueDate: loanDue,
      notes: loanNotes.trim() || undefined,
      isEstimate: loanIsEstimate,
    };
    onChangeRecords((prev) => ({ ...prev, loans: [loan, ...prev.loans] }));
    markFarmAdded(loan.id);
    setLoanParty("");
    setLoanAmount("");
    setLoanDue("");
    setLoanNotes("");
    setLoanIsEstimate(false);
    showToast("Credit/loan record added.");
  };

  const handleRepayLoan = (loanId: string) => {
    const amt = Number(repayAmounts[loanId]);
    if (!Number.isFinite(amt) || amt <= 0) return;
    onChangeRecords((prev) => ({
      ...prev,
      loans: prev.loans.map((l) =>
        l.id === loanId
          ? { ...l, repaidNgn: Math.min(l.amountNgn, l.repaidNgn + amt) }
          : l
      ),
    }));
    setRepayAmounts((p) => ({ ...p, [loanId]: "" }));
    showToast("Repayment recorded.");
  };

  const handleAddLabour = (e: React.FormEvent) => {
    e.preventDefault();
    if (!wName.trim() || !wTask.trim()) return;
    if (!ensureCanAddFarm()) return;
    const task: LabourTaskRecord = {
      id: uid("lab"),
      farmId: selectedFarmId,
      plotId: wPlotId || undefined,
      workerName: wName.trim(),
      role: wRole,
      task: wTask.trim(),
      dueDate: wDueDate,
      daysWorked: Math.max(0, Number(wDays) || 1),
      wageNgn: planTier === "PRO" ? Math.max(0, Number(wWage) || 0) : 0,
      paid: wPaid,
      done: false,
      isEstimate: wIsEstimate,
    };
    onChangeRecords((prev) => ({
      ...prev,
      labourTasks: [task, ...prev.labourTasks],
    }));
    markFarmAdded(task.id);
    setWTask("");
    setWWage("");
    setWPaid(false);
    setWIsEstimate(false);
    showToast("Worker task saved.");
  };

  const handleAddEquipment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!eqName.trim()) return;
    if (!ensureCanAddFarm()) return;
    const eq: EquipmentRecord = {
      id: uid("eq"),
      name: eqName.trim(),
      category: eqCat,
      purchaseDate: eqPurchaseDate,
      condition: eqCondition,
      nextServiceDate: eqNextService || undefined,
      notes: eqNotes.trim() || undefined,
    };
    onChangeRecords((prev) => ({
      ...prev,
      equipment: [eq, ...prev.equipment],
    }));
    markFarmAdded(eq.id);
    setEqName("");
    setEqNextService("");
    setEqNotes("");
    showToast("Equipment saved.");
  };

  const handleAddWeatherEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!evDesc.trim()) return;
    if (!ensureCanAddFarm()) return;
    const ev: WeatherEventRecord = {
      id: uid("ev"),
      type: evType,
      date: evDate,
      severity: evSeverity,
      affectedPlots: evPlots,
      description: evDesc.trim(),
      photoDataUrl: evPhoto,
    };
    onChangeRecords((prev) => ({
      ...prev,
      weatherEvents: [ev, ...prev.weatherEvents],
    }));
    markFarmAdded(ev.id);
    setEvDesc("");
    setEvPlots([]);
    setEvPhoto(undefined);
    showToast("Weather/event logged on crop timeline.");
  };

  const handleAddLivestock = (e: React.FormEvent) => {
    e.preventDefault();
    if (!lsName.trim()) return;
    if (!ensureCanAddFarm()) return;
    const group: LivestockGroupRecord = {
      id: uid("ls"),
      groupName: lsName.trim(),
      species: lsSpecies.trim() || "Livestock",
      count: Math.max(0, Number(lsCount) || 0),
      feedNotes: lsFeed.trim(),
      births: 0,
      sales: 0,
      losses: 0,
      treatments: [],
    };
    onChangeRecords((prev) => ({
      ...prev,
      livestock: [group, ...prev.livestock],
    }));
    markFarmAdded(group.id);
    setLsName("");
    setLsFeed("");
    showToast("Livestock group added.");
  };

  // Filtered lists for global search
  const filteredCrops = recordsState.cropCycles.filter((c) =>
    matchesQuery(q, [c.crop, c.plotId, c.season, c.notes, c.status])
  );
  const filteredTreatments = recordsState.treatments.filter((tr) =>
    matchesQuery(q, [tr.inputName, tr.plotId, tr.crop, tr.notes, tr.outcome])
  );
  const filteredHistory = recordsState.plotHistory.filter((h) =>
    matchesQuery(q, [h.plotId, h.crop, h.season, h.problems, h.treatments])
  );
  const filteredSoil = recordsState.soilRecords.filter((s) =>
    matchesQuery(q, [s.plotId, s.ph, s.limeOrManureAdded, s.notes])
  );
  const filteredInputs = recordsState.inputs.filter((i) =>
    matchesQuery(q, [i.name, i.category, i.supplier, i.batchOrExpiryDate])
  );
  const filteredMoney = recordsState.moneyRecords.filter((m) =>
    matchesQuery(q, [m.description, m.category, m.crop, m.plotId, m.season, m.type])
  );
  const filteredLoans = recordsState.loans.filter((l) =>
    matchesQuery(q, [l.counterparty, l.notes, l.direction])
  );
  const filteredLabour = recordsState.labourTasks.filter((tk) =>
    matchesQuery(q, [tk.workerName, tk.role, tk.task, tk.plotId])
  );
  const filteredEquipment = recordsState.equipment.filter((eq) =>
    matchesQuery(q, [eq.name, eq.category, eq.condition, eq.notes])
  );
  const filteredEvents = recordsState.weatherEvents.filter((ev) =>
    matchesQuery(q, [ev.type, ev.description, ev.affectedPlots.join(" ")])
  );
  const filteredLivestock = recordsState.livestock.filter((ls) =>
    matchesQuery(q, [ls.groupName, ls.species, ls.feedNotes])
  );

  const activeFarmName = activeExtendedFarm?.name || farms[0]?.name || "My Farm";

  return (
    <div className="space-y-4">
      <RecordLimitBanner
        language={language}
        planTier={planTier}
        usage={farmUsage}
        isBusy={isRecording || isTranscribing}
        onClaimFamilyAllowance={() =>
          setFarmUsage(grantFamilyFarmAllowance("farm"))
        }
        onOpenUpgrade={onOpenUpgrade}
      />

      {/* Header & Global Controls */}
      <section className="rounded-2xl border border-emerald-900/70 bg-[#0d1712] p-4 sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <BookOpen className="h-5 w-5 text-emerald-400" />
              <h2 className="font-display text-lg font-bold text-emerald-50">
                {t.recordsTitle}
              </h2>
              <span className="rounded border border-emerald-800/80 bg-[#070d0a] px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-300">
                Offline-first · IndexedDB
              </span>
            </div>
            <p className="mt-1 text-xs text-emerald-200/80">
              {t.recordsSubtitle}
            </p>
            <p className="mt-1 text-[11px] text-emerald-300/65">
              Stored privately on this device with automatic backup snapshots.
              {recordsState.lastBackupAt
                ? ` Last backup: ${new Date(recordsState.lastBackupAt).toLocaleString()}.`
                : " Download a JSON backup regularly."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleBackupNow}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-emerald-500/50 bg-emerald-950/60 px-3 py-1.5 text-xs font-semibold text-emerald-200 hover:bg-emerald-900/60"
            >
              <Download className="h-3.5 w-3.5 text-emerald-400" />
              {t.backupNowBtn}
            </button>
            <button
              type="button"
              onClick={() => restoreInputRef.current?.click()}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-emerald-800 bg-[#070d0a] px-3 py-1.5 text-xs font-semibold text-emerald-200 hover:bg-emerald-950"
            >
              <Upload className="h-3.5 w-3.5 text-emerald-400" />
              {t.restoreBtn}
            </button>
            <input
              ref={restoreInputRef}
              type="file"
              accept=".json,application/json"
              onChange={(e) => void handleRestoreFile(e)}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => {
                exportRecordsCsv(recordsState);
                showToast("CSV spreadsheet exported.");
              }}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-emerald-800 bg-[#070d0a] px-3 py-1.5 text-xs font-semibold text-emerald-200 hover:bg-emerald-950"
            >
              <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-400" />
              CSV
            </button>
            <button
              type="button"
              onClick={() => {
                exportSeasonSummaryPdf(
                  recordsState,
                  activeFarmName,
                  reportPeriod === "All" ? getCurrentSeasonLabel() : reportPeriod
                );
                showToast("Season summary PDF downloaded.");
              }}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-emerald-800 bg-[#070d0a] px-3 py-1.5 text-xs font-semibold text-emerald-200 hover:bg-emerald-950"
            >
              <FileText className="h-3.5 w-3.5 text-emerald-400" />
              Season PDF
            </button>
            {!confirmDeleteAll ? (
              <button
                type="button"
                onClick={() => setConfirmDeleteAll(true)}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-red-900/60 bg-red-950/30 px-3 py-1.5 text-xs font-semibold text-red-300 hover:bg-red-950/60"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete all
              </button>
            ) : (
              <div className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/60 bg-red-950/60 px-2.5 py-1 text-xs">
                <span className="text-red-200 font-semibold">Erase all?</span>
                <button
                  type="button"
                  onClick={() => {
                    onResetRecords();
                    setConfirmDeleteAll(false);
                    setFinanceUnlocked(true);
                    showToast("All farm records deleted from this device.", "warn");
                  }}
                  className="rounded bg-red-600 px-2 py-0.5 font-bold text-white"
                >
                  Confirm
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDeleteAll(false)}
                  className="rounded border border-emerald-800 px-2 py-0.5 text-emerald-200"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Single Global Search + Auto-backup + Voice Entry */}
        <div className="mt-4 flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-400/70" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.searchAllRecordsPlaceholder}
              className="min-h-[42px] w-full rounded-xl border border-emerald-900/80 bg-[#070d0a] pl-9 pr-9 text-sm text-emerald-50 placeholder:text-emerald-300/40 focus:border-emerald-500 focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-emerald-400/70 hover:text-emerald-200"
                aria-label="Clear search"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => void handleToggleVoiceEntry()}
            disabled={isTranscribing}
            className={`inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl border px-4 text-xs font-bold transition-colors whitespace-nowrap ${
              isRecording
                ? "border-amber-400 bg-amber-500/20 text-amber-200"
                : isOnline
                  ? "border-emerald-500/50 bg-emerald-950/60 text-emerald-200 hover:bg-emerald-900/70"
                  : "border-emerald-900 bg-[#070d0a] text-emerald-300/55"
            }`}
          >
            {isRecording ? (
              <>
                <Square className="h-3.5 w-3.5 fill-current text-amber-300" />
                Stop & Transcribe
              </>
            ) : isTranscribing ? (
              <>
                <Mic className="h-3.5 w-3.5 animate-pulse" />
                Transcribing...
              </>
            ) : isOnline ? (
              <>
                <Mic className="h-3.5 w-3.5 text-emerald-400" />
                Voice entry
              </>
            ) : (
              <>
                <MicOff className="h-3.5 w-3.5 text-amber-400" />
                Offline (use tap buttons)
              </>
            )}
          </button>

          <label className="inline-flex items-center gap-2 rounded-xl border border-emerald-900/70 bg-[#070d0a] px-3 py-2 text-xs text-emerald-200 cursor-pointer whitespace-nowrap">
            <input
              type="checkbox"
              checked={recordsState.autoBackupEnabled}
              onChange={(e) =>
                onChangeRecords((prev) => ({
                  ...prev,
                  autoBackupEnabled: e.target.checked,
                }))
              }
              className="accent-emerald-500"
            />
            <HardDrive className="h-3.5 w-3.5 text-emerald-400" />
            Auto-snapshot
          </label>
        </div>

        {lastVoiceNote && (
          <p className="mt-2 text-xs text-emerald-300/80">
            Last voice note: <span className="font-semibold text-emerald-100">&ldquo;{lastVoiceNote}&rdquo;</span>
          </p>
        )}

        {/* Quick Entry Template Bar */}
        <div className="mt-4">
          <div className="mb-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-300/70">
            Quick Entry Templates
          </div>
          <div className="flex flex-wrap gap-2">
            {(
              [
                ["fertilizer", "Bought fertilizer"],
                ["worker", "Paid worker"],
                ["checkin", "Crop check-in"],
                ["sale", "Sold harvest"],
                ["rainfall", "Logged rainfall"],
                ["used_input", "Used input"],
              ] as const
            ).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => triggerQuickTemplate(k)}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-emerald-800/80 bg-[#070d0a] px-3.5 py-2 text-xs font-semibold text-emerald-100 hover:border-emerald-500/60 hover:bg-emerald-950/60"
              >
                <Plus className="h-3.5 w-3.5 text-emerald-400" />
                {lbl}
              </button>
            ))}
          </div>
        </div>
      </section>

      {statusBanner && (
        <div
          role="status"
          className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-2.5 text-xs font-semibold ${
            statusBanner.type === "warn"
              ? "border-amber-500/50 bg-amber-950/40 text-amber-200"
              : "border-emerald-500/50 bg-emerald-950/50 text-emerald-100"
          }`}
        >
          <span>{statusBanner.text}</span>
          <button
            type="button"
            onClick={() => setStatusBanner(null)}
            className="text-current opacity-80 hover:opacity-100"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Sub-tab Navigation */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {SUB_TABS.map(({ id, label, icon: Icon }) => {
          const active = subTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setSubTab(id)}
              className={`inline-flex min-h-[42px] shrink-0 items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold transition-colors whitespace-nowrap ${
                active
                  ? "border-emerald-400/70 bg-emerald-500/20 text-emerald-200"
                  : "border-emerald-900/70 bg-[#0d1712] text-emerald-200/75 hover:border-emerald-700 hover:text-emerald-100"
              }`}
            >
              <Icon className="h-3.5 w-3.5 text-emerald-400" />
              {label}
            </button>
          );
        })}
      </div>

      {/* 1. OVERVIEW */}
      {subTab === "overview" && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            <SummaryCard
              label="Active Crops"
              value={String(activeCropsCount)}
              hint={`${upcomingHarvests.length} harvest soon`}
            />
            <SummaryCard
              label="Tasks Due"
              value={String(tasksDueCount)}
              hint={`${recordsState.labourTasks.length} total`}
              tone={tasksDueCount > 0 ? "amber" : "emerald"}
            />
            <SummaryCard
              label="Money In (Month)"
              value={isFinanceLocked ? "Locked" : formatNgn(monthIncome)}
              hint={isFinanceLocked ? "Unlock in Money" : currentMonth}
            />
            <SummaryCard
              label="Money Out (Month)"
              value={isFinanceLocked ? "Locked" : formatNgn(monthExpense)}
              hint={isFinanceLocked ? "PIN protected" : currentMonth}
            />
            <SummaryCard
              label="Low Stock Alerts"
              value={String(lowStockItems.length)}
              hint={`${expiringItems.length} expiring soon`}
              tone={lowStockItems.length > 0 || expiringItems.length > 0 ? "amber" : "emerald"}
            />
            <SummaryCard
              label="Loans Open"
              value={isFinanceLocked ? "Locked" : String(loansDueCount)}
              hint={planTier === "FREE" ? "PRO tracking" : "Active balances"}
              tone={loansDueCount > 0 ? "amber" : "emerald"}
            />
          </div>

          {/* Suggestions */}
          <section className="rounded-2xl border border-emerald-900/70 bg-[#0d1712] p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 font-display text-sm font-bold text-emerald-100">
                <Sparkles className="h-4 w-4 text-amber-400" />
                Plain-Language Insights
              </h3>
              <span className="rounded border border-amber-500/40 bg-amber-950/40 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-300">
                {t.suggestionBadge}
              </span>
            </div>
            <div className="space-y-2">
              {insights.map((tip, idx) => (
                <div
                  key={idx}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-900/60 bg-[#070d0a] p-3 text-xs text-emerald-100"
                >
                  <span>{tip}</span>
                  <VoiceButton
                    compact
                    text={tip}
                    language={language}
                    isOnline={isOnline}
                  />
                </div>
              ))}
            </div>
          </section>

          {/* Season / Cost / Recovery Report Summary */}
          <section className="rounded-2xl border border-emerald-900/70 bg-[#0d1712] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-sm font-bold text-emerald-100">
                Season & Crop Performance Report
              </h3>
              <select
                value={reportPeriod}
                onChange={(e) => setReportPeriod(e.target.value)}
                className="min-h-[36px] rounded-lg border border-emerald-800 bg-[#070d0a] px-2.5 text-xs text-emerald-100"
              >
                {seasonOptions.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              <SummaryCard
                label="Total Earned"
                value={isFinanceLocked ? "Locked" : formatNgn(totalEarned)}
                hint={reportPeriod}
              />
              <SummaryCard
                label="Total Spent"
                value={isFinanceLocked ? "Locked" : formatNgn(totalSpent)}
                hint={isFinanceLocked ? "PIN protected" : `${formatNgn(totalSpent / totalAreaAllFarms)} / ha`}
              />
              <SummaryCard
                label="Profit / Loss"
                value={isFinanceLocked ? "Locked" : formatNgn(netProfit)}
                hint={netProfit >= 0 ? "Positive" : "Loss"}
                tone={netProfit < 0 && !isFinanceLocked ? "amber" : "emerald"}
              />
              <SummaryCard
                label="Scan Recovery Rate"
                value={recoveryRatePct !== null ? `${recoveryRatePct}%` : "No scans yet"}
                hint={`${recordsState.treatments.length} treatments logged`}
              />
            </div>
            {!isFinanceLocked && costByCrop.length > 0 && (
              <div className="space-y-1.5 pt-2">
                <div className="font-mono text-[10px] font-bold uppercase text-emerald-300/70">
                  Cost by Crop
                </div>
                <div className="flex flex-wrap gap-2">
                  {costByCrop.map(([crop, amt]) => (
                    <span
                      key={crop}
                      className="rounded-lg border border-emerald-900 bg-[#070d0a] px-3 py-1.5 text-xs font-semibold text-emerald-100"
                    >
                      {crop}: {formatNgn(amt)}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </section>

          {/* Combined Crop + Weather Event Timeline */}
          <section className="rounded-2xl border border-emerald-900/70 bg-[#0d1712] p-4 space-y-3">
            <h3 className="flex items-center gap-2 font-display text-sm font-bold text-emerald-100">
              <Calendar className="h-4 w-4 text-emerald-400" />
              Farm Activity & Weather Timeline
            </h3>
            {timelineItems.length === 0 ? (
              <p className="text-xs text-emerald-300/65">
                No crop, treatment, or weather entries yet. Use the Quick Entry
                Templates above to log your first activity.
              </p>
            ) : (
              <div className="space-y-2">
                {timelineItems.map((it) => (
                  <div
                    key={it.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-900/60 bg-[#070d0a] p-3"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-[10px] text-emerald-400">
                          {it.date}
                        </span>
                        <span className="rounded bg-emerald-950 px-1.5 py-0.5 font-mono text-[10px] uppercase text-emerald-300">
                          {it.kind}
                        </span>
                        <span className="text-xs font-bold text-emerald-50">
                          {it.title}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-emerald-200/80">
                        {it.detail}
                      </p>
                    </div>
                    <VoiceButton
                      compact
                      text={`${it.title}. ${it.detail}`}
                      language={language}
                      isOnline={isOnline}
                    />
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* 2. FARMS & PLOTS */}
      {subTab === "farms" && (
        <div className="grid gap-4 lg:grid-cols-2">
          <section className="rounded-2xl border border-emerald-900/70 bg-[#0d1712] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm font-bold text-emerald-100">
                Add Farm Profile {planTier === "PRO" ? "(Unlimited PRO)" : ""}
              </h3>
            </div>
            <form onSubmit={handleAddFarm} className="grid grid-cols-2 gap-2.5 text-xs">
              <input
                required
                placeholder="Farm name"
                value={farmName}
                onChange={(e) => setFarmName(e.target.value)}
                className="col-span-2 min-h-[40px] rounded-lg border border-emerald-900 bg-[#070d0a] px-3 text-emerald-50"
              />
              <select
                value={farmState}
                onChange={(e) => {
                  const st = e.target.value;
                  setFarmState(st);
                  setFarmLga(SAMPLE_LGAS_BY_STATE[st]?.[0] || "");
                }}
                className="min-h-[40px] rounded-lg border border-emerald-900 bg-[#070d0a] px-2.5 text-emerald-50"
              >
                {NIGERIAN_STATES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
              <input
                placeholder="LGA"
                value={farmLga}
                onChange={(e) => setFarmLga(e.target.value)}
                className="min-h-[40px] rounded-lg border border-emerald-900 bg-[#070d0a] px-3 text-emerald-50"
              />
              <input
                placeholder="Community / Village"
                value={farmCommunity}
                onChange={(e) => setFarmCommunity(e.target.value)}
                className="min-h-[40px] rounded-lg border border-emerald-900 bg-[#070d0a] px-3 text-emerald-50"
              />
              <input
                type="number"
                step="0.01"
                min="0.01"
                placeholder="Total area (ha)"
                value={farmAreaHa}
                onChange={(e) => setFarmAreaHa(e.target.value)}
                className="min-h-[40px] rounded-lg border border-emerald-900 bg-[#070d0a] px-3 text-emerald-50"
              />
              <select
                value={farmLandType}
                onChange={(e) => setFarmLandType(e.target.value as LandType)}
                className="min-h-[40px] rounded-lg border border-emerald-900 bg-[#070d0a] px-2.5 text-emerald-50"
              >
                {LAND_TYPES.map((lt) => (
                  <option key={lt} value={lt}>
                    Land: {lt}
                  </option>
                ))}
              </select>
              <select
                value={farmWaterSource}
                onChange={(e) => setFarmWaterSource(e.target.value as WaterSource)}
                className="min-h-[40px] rounded-lg border border-emerald-900 bg-[#070d0a] px-2.5 text-emerald-50"
              >
                {WATER_SOURCES.map((ws) => (
                  <option key={ws} value={ws}>
                    Water: {ws}
                  </option>
                ))}
              </select>
              <input
                placeholder="Soil type (e.g. Loamy)"
                value={farmSoilType}
                onChange={(e) => setFarmSoilType(e.target.value)}
                className="col-span-2 min-h-[40px] rounded-lg border border-emerald-900 bg-[#070d0a] px-3 text-emerald-50"
              />
              <label className="col-span-2 flex items-center gap-2 text-emerald-200/80">
                <span>Farm photo (optional):</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) =>
                    void handlePickPhoto(e.target.files?.[0], setFarmPhoto)
                  }
                  className="text-[11px]"
                />
              </label>
              <button
                type="submit"
                className="col-span-2 min-h-[42px] rounded-xl bg-emerald-500 font-bold text-slate-950 hover:bg-emerald-400"
              >
                Save Farm Profile
              </button>
            </form>
          </section>

          <section className="rounded-2xl border border-emerald-900/70 bg-[#0d1712] p-4 space-y-3">
            <h3 className="font-display text-sm font-bold text-emerald-100">
              Your Farms ({recordsState.extendedFarms.length})
            </h3>
            <div className="space-y-2.5">
              {recordsState.extendedFarms.map((f) => {
                const selected = f.farmId === activeExtendedFarm?.farmId;
                return (
                  <div
                    key={f.farmId}
                    onClick={() => setSelectedFarmId(f.farmId)}
                    className={`cursor-pointer rounded-xl border p-3 transition-colors ${
                      selected
                        ? "border-emerald-400/70 bg-emerald-950/40"
                        : "border-emerald-900 bg-[#070d0a]"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2.5">
                        {f.photoDataUrl && (
                          <img
                            src={f.photoDataUrl}
                            alt={f.name}
                            className="h-12 w-12 rounded-lg object-cover border border-emerald-900"
                          />
                        )}
                        <div>
                          <div className="text-sm font-bold text-emerald-50">
                            {f.name}
                          </div>
                          <div className="text-xs text-emerald-200/80">
                            {f.community ? `${f.community}, ` : ""}
                            {f.lga}, {f.state} · {f.totalAreaHa} ha
                          </div>
                          <div className="mt-1 font-mono text-[10px] text-emerald-300/75">
                            {f.landType} · Soil: {f.soilType} · Water: {f.waterSource}
                          </div>
                        </div>
                      </div>
                      <VoiceButton
                        compact
                        text={`${f.name}, ${f.totalAreaHa} hectares in ${f.lga}, ${f.state}. Land is ${f.landType}, soil is ${f.soilType}, water source is ${f.waterSource}.`}
                        language={language}
                        isOnline={isOnline}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            {activeExtendedFarm && (
              <>
                <div className="border-t border-emerald-900/60 pt-3">
                  <h4 className="mb-2 text-xs font-bold text-emerald-200">
                    Plots in {activeExtendedFarm.name} (Sector IDs)
                  </h4>
                  <div className="grid grid-cols-2 gap-2">
                    {activeExtendedFarm.plots.map((p) => (
                      <div
                        key={p.sectorId}
                        className="rounded-lg border border-emerald-900 bg-[#070d0a] p-2.5 text-xs"
                      >
                        <div className="font-mono font-bold text-emerald-300">
                          {p.sectorId} · {p.areaHa} ha
                        </div>
                        <div className="text-emerald-100">
                          Now: {p.currentCrop}
                        </div>
                        <div className="text-emerald-300/65">
                          Last: {p.lastCrop}
                        </div>
                      </div>
                    ))}
                  </div>
                  <form
                    onSubmit={handleAddPlot}
                    className="mt-2.5 grid grid-cols-2 gap-2 text-xs"
                  >
                    <input
                      placeholder="Sector ID (e.g. SEC-C1)"
                      value={plotSectorId}
                      onChange={(e) => setPlotSectorId(e.target.value)}
                      className="min-h-[38px] rounded-lg border border-emerald-900 bg-[#070d0a] px-2.5 text-emerald-50"
                    />
                    <input
                      type="number"
                      step="0.01"
                      placeholder="Size (ha)"
                      value={plotAreaHa}
                      onChange={(e) => setPlotAreaHa(e.target.value)}
                      className="min-h-[38px] rounded-lg border border-emerald-900 bg-[#070d0a] px-2.5 text-emerald-50"
                    />
                    <select
                      value={plotCurrentCrop}
                      onChange={(e) =>
                        setPlotCurrentCrop(
                          e.target.value as Exclude<CropOption, "Auto">
                        )
                      }
                      className="min-h-[38px] rounded-lg border border-emerald-900 bg-[#070d0a] px-2 text-emerald-50"
                    >
                      {HARVEST_CROP_OPTIONS.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                    <input
                      placeholder="Last crop"
                      value={plotLastCrop}
                      onChange={(e) => setPlotLastCrop(e.target.value)}
                      className="min-h-[38px] rounded-lg border border-emerald-900 bg-[#070d0a] px-2.5 text-emerald-50"
                    />
                    <button
                      type="submit"
                      className="col-span-2 min-h-[38px] rounded-lg border border-emerald-500/50 bg-emerald-950/60 font-bold text-emerald-200"
                    >
                      Add / Update Plot
                    </button>
                  </form>
                </div>

                <div className="border-t border-emerald-900/60 pt-3">
                  <h4 className="mb-2 text-xs font-bold text-emerald-200">
                    Contacts (Owner, Workers, Partners)
                  </h4>
                  <div className="space-y-1.5 mb-2">
                    {activeExtendedFarm.contacts.map((ct) => (
                      <div
                        key={ct.id}
                        className="flex items-center justify-between rounded-lg border border-emerald-900 bg-[#070d0a] px-3 py-2 text-xs"
                      >
                        <span>
                          <strong className="text-emerald-100">{ct.name}</strong>{" "}
                          <span className="text-emerald-300/75">
                            ({ct.role}) · {ct.phone}
                          </span>
                        </span>
                      </div>
                    ))}
                  </div>
                  <form
                    onSubmit={handleAddContact}
                    className="grid grid-cols-3 gap-2 text-xs"
                  >
                    <input
                      placeholder="Name"
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      className="min-h-[38px] rounded-lg border border-emerald-900 bg-[#070d0a] px-2.5 text-emerald-50"
                    />
                    <select
                      value={contactRole}
                      onChange={(e) => setContactRole(e.target.value as TeamRole)}
                      className="min-h-[38px] rounded-lg border border-emerald-900 bg-[#070d0a] px-2 text-emerald-50"
                    >
                      <option value="owner">owner</option>
                      <option value="manager">manager</option>
                      <option value="worker">worker</option>
                      <option value="partner">partner</option>
                    </select>
                    <input
                      placeholder="Phone"
                      value={contactPhone}
                      onChange={(e) => setContactPhone(e.target.value)}
                      className="min-h-[38px] rounded-lg border border-emerald-900 bg-[#070d0a] px-2.5 text-emerald-50"
                    />
                    <button
                      type="submit"
                      className="col-span-3 min-h-[38px] rounded-lg border border-emerald-500/50 bg-emerald-950/60 font-bold text-emerald-200"
                    >
                      Add Contact
                    </button>
                  </form>
                </div>
              </>
            )}
          </section>
        </div>
      )}

      {/* 3. CROPS & SOIL */}
      {subTab === "crops" && (
        <div className="space-y-4">
          <div className="grid gap-4 lg:grid-cols-2">
            {/* Crop Cycles */}
            <section className="rounded-2xl border border-emerald-900/70 bg-[#0d1712] p-4 space-y-3">
              <h3 className="font-display text-sm font-bold text-emerald-100">
                Log Crop Cycle
              </h3>
              <form onSubmit={handleAddCropCycle} className="grid grid-cols-2 gap-2.5 text-xs">
                <select
                  value={cyclePlotId}
                  onChange={(e) => setCyclePlotId(e.target.value)}
                  className="min-h-[40px] rounded-lg border border-emerald-900 bg-[#070d0a] px-2.5 text-emerald-50"
                >
                  {allPlots.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
                <select
                  value={cycleCrop}
                  onChange={(e) =>
                    setCycleCrop(e.target.value as Exclude<CropOption, "Auto">)
                  }
                  className="min-h-[40px] rounded-lg border border-emerald-900 bg-[#070d0a] px-2.5 text-emerald-50"
                >
                  {HARVEST_CROP_OPTIONS.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <input
                  placeholder="Season"
                  value={cycleSeason}
                  onChange={(e) => setCycleSeason(e.target.value)}
                  className="min-h-[40px] rounded-lg border border-emerald-900 bg-[#070d0a] px-3 text-emerald-50"
                />
                <input
                  type="date"
                  value={cyclePlantedDate}
                  onChange={(e) => setCyclePlantedDate(e.target.value)}
                  className="min-h-[40px] rounded-lg border border-emerald-900 bg-[#070d0a] px-2.5 text-emerald-50"
                />
                <input
                  type="date"
                  placeholder="Expected harvest"
                  value={cycleHarvestDate}
                  onChange={(e) => setCycleHarvestDate(e.target.value)}
                  className="min-h-[40px] rounded-lg border border-emerald-900 bg-[#070d0a] px-2.5 text-emerald-50"
                />
                <div className="flex gap-1.5">
                  <input
                    type="number"
                    placeholder="Yield"
                    value={cycleYieldQty}
                    onChange={(e) => setCycleYieldQty(e.target.value)}
                    className="w-1/2 min-h-[40px] rounded-lg border border-emerald-900 bg-[#070d0a] px-2 text-emerald-50"
                  />
                  <select
                    value={cycleYieldUnit}
                    onChange={(e) =>
                      setCycleYieldUnit(e.target.value as HarvestUnit)
                    }
                    className="w-1/2 min-h-[40px] rounded-lg border border-emerald-900 bg-[#070d0a] px-1.5 text-emerald-50"
                  >
                    {YIELD_UNITS.map((u) => (
                      <option key={u} value={u}>
                        {u}
                      </option>
                    ))}
                  </select>
                </div>
                <input
                  placeholder="Notes"
                  value={cycleNotes}
                  onChange={(e) => setCycleNotes(e.target.value)}
                  className="col-span-2 min-h-[40px] rounded-lg border border-emerald-900 bg-[#070d0a] px-3 text-emerald-50"
                />
                <label className="col-span-2 flex items-center gap-2 text-emerald-200/85">
                  <input
                    type="checkbox"
                    checked={cycleIsEstimate}
                    onChange={(e) => setCycleIsEstimate(e.target.checked)}
                    className="accent-amber-400"
                  />
                  {t.estimateLabel}
                </label>
                <button
                  type="submit"
                  className="col-span-2 min-h-[42px] rounded-xl bg-emerald-500 font-bold text-slate-950"
                >
                  Save Crop Cycle
                </button>
              </form>

              <div className="space-y-2 pt-2">
                {filteredCrops.map((c) => (
                  <div
                    key={c.id}
                    className="rounded-xl border border-emerald-900 bg-[#070d0a] p-3 text-xs space-y-2"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-emerald-50">
                            {c.crop} · {c.plotId}
                          </span>
                          <span className="rounded bg-emerald-950 px-1.5 py-0.5 font-mono text-[10px] text-emerald-300">
                            {c.status}
                          </span>
                          {c.isEstimate && (
                            <span className="rounded bg-amber-950/60 border border-amber-500/40 px-1.5 py-0.5 text-[10px] font-bold text-amber-300">
                              Estimate
                            </span>
                          )}
                        </div>
                        <div className="text-emerald-200/80">
                          {c.season} · Planted {c.plantedDate}
                          {c.expectedHarvestDate
                            ? ` · Harvest ~${c.expectedHarvestDate}`
                            : ""}
                          {c.yieldQty ? ` · Yield: ${c.yieldQty} ${c.yieldUnit}` : ""}
                        </div>
                        {c.notes && (
                          <div className="text-emerald-300/70">{c.notes}</div>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            setCheckInTargetId(
                              checkInTargetId === c.id ? null : c.id
                            )
                          }
                          className="rounded-lg border border-emerald-700 bg-emerald-950/60 px-2.5 py-1 text-[11px] font-semibold text-emerald-200"
                        >
                          + Check-in
                        </button>
                        <VoiceButton
                          compact
                          text={`${c.crop} on ${c.plotId}, ${c.season}, status ${c.status}. ${c.notes || ""}`}
                          language={language}
                          isOnline={isOnline}
                        />
                      </div>
                    </div>

                    {checkInTargetId === c.id && (
                      <div className="flex flex-wrap gap-2 border-t border-emerald-900/60 pt-2">
                        <select
                          value={checkInHealth}
                          onChange={(e) =>
                            setCheckInHealth(
                              e.target.value as "good" | "watch" | "problem"
                            )
                          }
                          className="min-h-[34px] rounded-lg border border-emerald-900 bg-[#0d1712] px-2 text-emerald-50"
                        >
                          <option value="good">Good</option>
                          <option value="watch">Watch</option>
                          <option value="problem">Problem</option>
                        </select>
                        <input
                          placeholder="Check-in note"
                          value={checkInNote}
                          onChange={(e) => setCheckInNote(e.target.value)}
                          className="flex-1 min-h-[34px] rounded-lg border border-emerald-900 bg-[#0d1712] px-2.5 text-emerald-50"
                        />
                        <button
                          type="button"
                          onClick={() => handleAddCheckIn(c.id)}
                          className="rounded-lg bg-emerald-500 px-3 py-1 font-bold text-slate-950"
                        >
                          Save
                        </button>
                      </div>
                    )}

                    {c.checkIns.length > 0 && (
                      <div className="space-y-1 border-t border-emerald-900/50 pt-1.5">
                        {c.checkIns.slice(0, 3).map((ci) => (
                          <div key={ci.id} className="text-[11px] text-emerald-200/75">
                            <span className="font-mono text-emerald-400">
                              {ci.date}
                            </span>{" "}
                            [{ci.healthStatus}] {ci.note}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>

            {/* Treatment Record (Auto-deducts from Inputs & Stock) */}
            <section className="rounded-2xl border border-emerald-900/70 bg-[#0d1712] p-4 space-y-3">
              <h3 className="font-display text-sm font-bold text-emerald-100">
                Record Treatment / Input Used (Auto-deducts Stock)
              </h3>
              <form onSubmit={handleAddTreatment} className="grid grid-cols-2 gap-2.5 text-xs">
                <select
                  value={trPlotId}
                  onChange={(e) => setTrPlotId(e.target.value)}
                  className="min-h-[40px] rounded-lg border border-emerald-900 bg-[#070d0a] px-2.5 text-emerald-50"
                >
                  {allPlots.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
                <input
                  placeholder="Crop"
                  value={trCrop}
                  onChange={(e) => setTrCrop(e.target.value)}
                  className="min-h-[40px] rounded-lg border border-emerald-900 bg-[#070d0a] px-3 text-emerald-50"
                />
                <select
                  value={trInputId}
                  onChange={(e) => {
                    const id = e.target.value;
                    setTrInputId(id);
                    const found = recordsState.inputs.find((i) => i.id === id);
                    if (found) {
                      setTrInputName(found.name);
                      setTrUnit(found.unit);
                    }
                  }}
                  className="col-span-2 min-h-[40px] rounded-lg border border-emerald-900 bg-[#070d0a] px-2.5 text-emerald-50"
                >
                  <option value="">
                    -- Pick from stock register (auto-deducts) or type below --
                  </option>
                  {recordsState.inputs.map((i) => (
                    <option key={i.id} value={i.id}>
                      {i.name} ({i.stockOnHand} {i.unit} in stock)
                    </option>
                  ))}
                </select>
                {!trInputId && (
                  <input
                    placeholder="Product / input name"
                    value={trInputName}
                    onChange={(e) => setTrInputName(e.target.value)}
                    className="col-span-2 min-h-[40px] rounded-lg border border-emerald-900 bg-[#070d0a] px-3 text-emerald-50"
                  />
                )}
                <input
                  required
                  type="number"
                  step="0.01"
                  min="0.01"
                  placeholder="Quantity used"
                  value={trQty}
                  onChange={(e) => setTrQty(e.target.value)}
                  className="min-h-[40px] rounded-lg border border-emerald-900 bg-[#070d0a] px-3 text-emerald-50"
                />
                <input
                  placeholder="Unit (kg, L, bags)"
                  value={trUnit}
                  onChange={(e) => setTrUnit(e.target.value)}
                  disabled={Boolean(trInputId)}
                  className="min-h-[40px] rounded-lg border border-emerald-900 bg-[#070d0a] px-3 text-emerald-50 disabled:opacity-60"
                />
                <select
                  value={trOutcome}
                  onChange={(e) =>
                    setTrOutcome(
                      e.target.value as
                        | "Recovered"
                        | "Improving"
                        | "Not improving"
                        | "Monitoring"
                    )
                  }
                  className="min-h-[40px] rounded-lg border border-emerald-900 bg-[#070d0a] px-2.5 text-emerald-50"
                >
                  <option value="Monitoring">Monitoring</option>
                  <option value="Improving">Improving</option>
                  <option value="Recovered">Recovered</option>
                  <option value="Not improving">Not improving</option>
                </select>
                <input
                  placeholder="Notes"
                  value={trNotes}
                  onChange={(e) => setTrNotes(e.target.value)}
                  className="min-h-[40px] rounded-lg border border-emerald-900 bg-[#070d0a] px-3 text-emerald-50"
                />
                <label className="col-span-2 flex items-center gap-2 text-emerald-200/85">
                  <input
                    type="checkbox"
                    checked={trIsEstimate}
                    onChange={(e) => setTrIsEstimate(e.target.checked)}
                    className="accent-amber-400"
                  />
                  {t.estimateLabel}
                </label>
                <button
                  type="submit"
                  className="col-span-2 min-h-[42px] rounded-xl bg-emerald-500 font-bold text-slate-950"
                >
                  Save Treatment & Update Stock
                </button>
              </form>

              <div className="space-y-2 pt-2">
                {filteredTreatments.map((tr) => (
                  <div
                    key={tr.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-900 bg-[#070d0a] p-3 text-xs"
                  >
                    <div>
                      <div className="font-bold text-emerald-50">
                        {tr.inputName} · {tr.quantityUsed} {tr.unit}{" "}
                        {tr.isEstimate && (
                          <span className="ml-1 rounded bg-amber-950/60 px-1.5 py-0.5 text-[10px] text-amber-300">
                            Estimate
                          </span>
                        )}
                      </div>
                      <div className="text-emerald-200/80">
                        {tr.date} · {tr.plotId} ({tr.crop}) · {tr.outcome}
                      </div>
                      {tr.notes && (
                        <div className="text-emerald-300/70">{tr.notes}</div>
                      )}
                    </div>
                    <VoiceButton
                      compact
                      text={`${tr.inputName}, ${tr.quantityUsed} ${tr.unit} used on ${tr.plotId} for ${tr.crop}. Status ${tr.outcome}.`}
                      language={language}
                      isOnline={isOnline}
                    />
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Plot History & Rotation Suggestion + Soil Records */}
          <div className="grid gap-4 lg:grid-cols-2">
            <section className="rounded-2xl border border-emerald-900/70 bg-[#0d1712] p-4 space-y-3">
              <h3 className="font-display text-sm font-bold text-emerald-100">
                Plot History & Crop Rotation Advice
              </h3>
              {allPlots.map((pid) => {
                const advice = generateCropRotationAdvice(recordsState.plotHistory, pid);
                if (!advice) return null;
                return (
                  <div
                    key={pid}
                    className="flex items-start justify-between gap-2 rounded-xl border border-amber-500/40 bg-amber-950/30 p-3 text-xs text-amber-100"
                  >
                    <div>
                      <span className="mr-1.5 rounded bg-amber-500/20 px-1.5 py-0.5 font-mono text-[10px] font-bold text-amber-300">
                        {t.suggestionBadge}
                      </span>
                      {advice}
                    </div>
                    <VoiceButton
                      compact
                      text={advice}
                      language={language}
                      isOnline={isOnline}
                    />
                  </div>
                );
              })}

              <form onSubmit={handleAddPlotHistory} className="grid grid-cols-2 gap-2.5 text-xs">
                <select
                  value={phPlotId}
                  onChange={(e) => setPhPlotId(e.target.value)}
                  className="min-h-[40px] rounded-lg border border-emerald-900 bg-[#070d0a] px-2.5 text-emerald-50"
                >
                  {allPlots.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
                <input
                  placeholder="Season"
                  value={phSeason}
                  onChange={(e) => setPhSeason(e.target.value)}
                  className="min-h-[40px] rounded-lg border border-emerald-900 bg-[#070d0a] px-3 text-emerald-50"
                />
                <input
                  required
                  placeholder="Crop grown"
                  value={phCrop}
                  onChange={(e) => setPhCrop(e.target.value)}
                  className="min-h-[40px] rounded-lg border border-emerald-900 bg-[#070d0a] px-3 text-emerald-50"
                />
                <input
                  placeholder="Yield (e.g. 20 bags)"
                  value={phYieldText}
                  onChange={(e) => setPhYieldText(e.target.value)}
                  className="min-h-[40px] rounded-lg border border-emerald-900 bg-[#070d0a] px-3 text-emerald-50"
                />
                <input
                  placeholder="Problems seen"
                  value={phProblems}
                  onChange={(e) => setPhProblems(e.target.value)}
                  className="min-h-[40px] rounded-lg border border-emerald-900 bg-[#070d0a] px-3 text-emerald-50"
                />
                <input
                  placeholder="Treatments used"
                  value={phTreatments}
                  onChange={(e) => setPhTreatments(e.target.value)}
                  className="min-h-[40px] rounded-lg border border-emerald-900 bg-[#070d0a] px-3 text-emerald-50"
                />
                <label className="col-span-2 flex items-center gap-2 text-emerald-200/85">
                  <input
                    type="checkbox"
                    checked={phIsEstimate}
                    onChange={(e) => setPhIsEstimate(e.target.checked)}
                    className="accent-amber-400"
                  />
                  {t.estimateLabel}
                </label>
                <button
                  type="submit"
                  className="col-span-2 min-h-[40px] rounded-xl border border-emerald-500/50 bg-emerald-950/60 font-bold text-emerald-200"
                >
                  Save Plot History Entry
                </button>
              </form>

              <div className="space-y-2">
                {filteredHistory.map((h) => (
                  <div
                    key={h.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-900 bg-[#070d0a] p-2.5 text-xs"
                  >
                    <div>
                      <strong className="text-emerald-100">
                        {h.plotId} · {h.crop} ({h.season})
                      </strong>
                      <div className="text-emerald-200/75">
                        Yield: {h.yieldText} · Problems: {h.problems} · Treatments:{" "}
                        {h.treatments}
                      </div>
                    </div>
                    <VoiceButton
                      compact
                      text={`${h.plotId}: ${h.crop} in ${h.season}. Yield ${h.yieldText}.`}
                      language={language}
                      isOnline={isOnline}
                    />
                  </div>
                ))}
              </div>
            </section>

            {/* Soil Records */}
            <section className="rounded-2xl border border-emerald-900/70 bg-[#0d1712] p-4 space-y-3">
              <h3 className="font-display text-sm font-bold text-emerald-100">
                Soil Test & Amendment Records
              </h3>
              <form onSubmit={handleAddSoilRecord} className="grid grid-cols-2 gap-2.5 text-xs">
                <select
                  value={soilPlotId}
                  onChange={(e) => setSoilPlotId(e.target.value)}
                  className="min-h-[40px] rounded-lg border border-emerald-900 bg-[#070d0a] px-2.5 text-emerald-50"
                >
                  {allPlots.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
                <input
                  type="date"
                  value={soilDate}
                  onChange={(e) => setSoilDate(e.target.value)}
                  className="min-h-[40px] rounded-lg border border-emerald-900 bg-[#070d0a] px-2.5 text-emerald-50"
                />
                <input
                  placeholder="Soil pH (e.g. 6.2)"
                  value={soilPh}
                  onChange={(e) => setSoilPh(e.target.value)}
                  className="min-h-[40px] rounded-lg border border-emerald-900 bg-[#070d0a] px-3 text-emerald-50"
                />
                <input
                  placeholder="Nitrogen (N)"
                  value={soilN}
                  onChange={(e) => setSoilN(e.target.value)}
                  className="min-h-[40px] rounded-lg border border-emerald-900 bg-[#070d0a] px-3 text-emerald-50"
                />
                <input
                  placeholder="Phosphorus (P)"
                  value={soilP}
                  onChange={(e) => setSoilP(e.target.value)}
                  className="min-h-[40px] rounded-lg border border-emerald-900 bg-[#070d0a] px-3 text-emerald-50"
                />
                <input
                  placeholder="Potassium (K)"
                  value={soilK}
                  onChange={(e) => setSoilK(e.target.value)}
                  className="min-h-[40px] rounded-lg border border-emerald-900 bg-[#070d0a] px-3 text-emerald-50"
                />
                <input
                  placeholder="Lime or manure added"
                  value={soilAmendment}
                  onChange={(e) => setSoilAmendment(e.target.value)}
                  className="col-span-2 min-h-[40px] rounded-lg border border-emerald-900 bg-[#070d0a] px-3 text-emerald-50"
                />
                <label className="col-span-2 flex items-center gap-2 text-emerald-200/80">
                  <span>Lab report photo:</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) =>
                      void handlePickPhoto(e.target.files?.[0], setSoilPhoto)
                    }
                    className="text-[11px]"
                  />
                </label>
                <label className="col-span-2 flex items-center gap-2 text-emerald-200/85">
                  <input
                    type="checkbox"
                    checked={soilIsEstimate}
                    onChange={(e) => setSoilIsEstimate(e.target.checked)}
                    className="accent-amber-400"
                  />
                  {t.estimateLabel}
                </label>
                <button
                  type="submit"
                  className="col-span-2 min-h-[40px] rounded-xl border border-emerald-500/50 bg-emerald-950/60 font-bold text-emerald-200"
                >
                  Save Soil Record
                </button>
              </form>

              <div className="space-y-2">
                {filteredSoil.map((s) => (
                  <div
                    key={s.id}
                    className="flex flex-wrap items-start justify-between gap-2 rounded-xl border border-emerald-900 bg-[#070d0a] p-2.5 text-xs"
                  >
                    <div className="flex gap-2">
                      {s.reportPhotoUrl && (
                        <img
                          src={s.reportPhotoUrl}
                          alt="Soil report"
                          className="h-10 w-10 rounded object-cover border border-emerald-900"
                        />
                      )}
                      <div>
                        <strong className="text-emerald-100">
                          {s.plotId} · {s.testDate}
                        </strong>
                        <div className="text-emerald-200/80">
                          pH: {s.ph || "-"} · N: {s.nitrogen || "-"} · P:{" "}
                          {s.phosphorus || "-"} · K: {s.potassium || "-"}
                        </div>
                        {s.limeOrManureAdded && (
                          <div className="text-emerald-300/75">
                            Added: {s.limeOrManureAdded}
                          </div>
                        )}
                      </div>
                    </div>
                    <VoiceButton
                      compact
                      text={`Soil record for ${s.plotId} on ${s.testDate}. pH ${s.ph || "not set"}.`}
                      language={language}
                      isOnline={isOnline}
                    />
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      )}

      {/* 4. INPUTS & STOCK */}
      {subTab === "inputs" && (
        <div className="grid gap-4 lg:grid-cols-2">
          <section className="rounded-2xl border border-emerald-900/70 bg-[#0d1712] p-4 space-y-3">
            <h3 className="font-display text-sm font-bold text-emerald-100">
              Add Purchase to Stock Register
            </h3>
            <form onSubmit={handleAddInput} className="grid grid-cols-2 gap-2.5 text-xs">
              <select
                value={inCat}
                onChange={(e) => setInCat(e.target.value as InputCategory)}
                className="min-h-[40px] rounded-lg border border-emerald-900 bg-[#070d0a] px-2.5 text-emerald-50"
              >
                {INPUT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <input
                type="date"
                value={inDate}
                onChange={(e) => setInDate(e.target.value)}
                className="min-h-[40px] rounded-lg border border-emerald-900 bg-[#070d0a] px-2.5 text-emerald-50"
              />
              <input
                required
                placeholder="Item name (e.g. NPK 15-15-15)"
                value={inName}
                onChange={(e) => setInName(e.target.value)}
                className="col-span-2 min-h-[40px] rounded-lg border border-emerald-900 bg-[#070d0a] px-3 text-emerald-50"
              />
              <input
                placeholder="Supplier / agro-dealer"
                value={inSupplier}
                onChange={(e) => setInSupplier(e.target.value)}
                className="min-h-[40px] rounded-lg border border-emerald-900 bg-[#070d0a] px-3 text-emerald-50"
              />
              <input
                type="number"
                min="0"
                placeholder="Price paid (₦)"
                value={inPrice}
                onChange={(e) => setInPrice(e.target.value)}
                className="min-h-[40px] rounded-lg border border-emerald-900 bg-[#070d0a] px-3 text-emerald-50"
              />
              <input
                type="number"
                step="0.1"
                min="0.1"
                placeholder="Quantity bought"
                value={inQty}
                onChange={(e) => setInQty(e.target.value)}
                className="min-h-[40px] rounded-lg border border-emerald-900 bg-[#070d0a] px-3 text-emerald-50"
              />
              <input
                placeholder="Unit (bags, L, kg)"
                value={inUnit}
                onChange={(e) => setInUnit(e.target.value)}
                className="min-h-[40px] rounded-lg border border-emerald-900 bg-[#070d0a] px-3 text-emerald-50"
              />
              <input
                type="number"
                min="0"
                placeholder="Low stock alert level"
                value={inLowThreshold}
                onChange={(e) => setInLowThreshold(e.target.value)}
                className="min-h-[40px] rounded-lg border border-emerald-900 bg-[#070d0a] px-3 text-emerald-50"
              />
              <input
                type="date"
                title="Batch / Expiry date"
                value={inExpiry}
                onChange={(e) => setInExpiry(e.target.value)}
                className="min-h-[40px] rounded-lg border border-emerald-900 bg-[#070d0a] px-2.5 text-emerald-50"
              />
              <label className="col-span-2 flex items-center gap-2 text-emerald-200/85">
                <input
                  type="checkbox"
                  checked={inIsEstimate}
                  onChange={(e) => setInIsEstimate(e.target.checked)}
                  className="accent-amber-400"
                />
                {t.estimateLabel}
              </label>
              <button
                type="submit"
                className="col-span-2 min-h-[42px] rounded-xl bg-emerald-500 font-bold text-slate-950"
              >
                Save Input Purchase
              </button>
            </form>
          </section>

          <section className="rounded-2xl border border-emerald-900/70 bg-[#0d1712] p-4 space-y-3">
            <h3 className="font-display text-sm font-bold text-emerald-100">
              Current Stock ({filteredInputs.length})
            </h3>
            {filteredInputs.length === 0 ? (
              <p className="text-xs text-emerald-300/65">
                No inputs recorded yet. Items added here auto-deduct when used in
                a Treatment record.
              </p>
            ) : (
              <div className="space-y-2">
                {filteredInputs.map((i) => {
                  const isLow = i.stockOnHand <= i.lowStockThreshold;
                  const isExpiring =
                    i.batchOrExpiryDate &&
                    i.stockOnHand > 0 &&
                    new Date(i.batchOrExpiryDate).getTime() <=
                      Date.now() + 30 * 86400000;
                  return (
                    <div
                      key={i.id}
                      className={`rounded-xl border p-3 text-xs ${
                        isLow || isExpiring
                          ? "border-amber-500/50 bg-amber-950/25"
                          : "border-emerald-900 bg-[#070d0a]"
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <strong className="text-emerald-50">{i.name}</strong>
                            <span className="rounded bg-emerald-950 px-1.5 py-0.5 font-mono text-[10px] uppercase text-emerald-300">
                              {i.category}
                            </span>
                            {i.isEstimate && (
                              <span className="rounded bg-amber-950/60 px-1.5 py-0.5 text-[10px] text-amber-300">
                                Estimate
                              </span>
                            )}
                          </div>
                          <div className="mt-0.5 text-emerald-200/80">
                            Stock on hand:{" "}
                            <strong className="text-emerald-100">
                              {i.stockOnHand} {i.unit}
                            </strong>{" "}
                            (bought {i.quantityBought}) · {formatNgn(i.priceNgn)} ·{" "}
                            {i.supplier}
                          </div>
                          {i.batchOrExpiryDate && (
                            <div className="text-emerald-300/70">
                              Batch / Expiry: {i.batchOrExpiryDate}
                            </div>
                          )}
                          {(isLow || isExpiring) && (
                            <div className="mt-1 flex items-center gap-1 text-amber-300 font-semibold">
                              <AlertTriangle className="h-3.5 w-3.5" />
                              {isLow ? "Low stock warning." : ""}{" "}
                              {isExpiring ? "Check expiry soon." : ""}
                            </div>
                          )}
                        </div>
                        <VoiceButton
                          compact
                          text={`${i.name}. ${i.stockOnHand} ${i.unit} in stock.${isLow ? " Running low." : ""}`}
                          language={language}
                          isOnline={isOnline}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      )}

      {/* 5. MONEY & LOANS */}
      {subTab === "money" && (
        <div className="space-y-4">
          {/* PIN / Biometric Lock Bar */}
          <section className="rounded-2xl border border-emerald-900/70 bg-[#0d1712] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-100">
                {isFinanceLocked ? (
                  <Lock className="h-4 w-4 text-amber-400" />
                ) : (
                  <Unlock className="h-4 w-4 text-emerald-400" />
                )}
                <span>
                  Financial Records Privacy Lock{" "}
                  {recordsState.financeLock.enabled
                    ? isFinanceLocked
                      ? "(Locked)"
                      : "(Unlocked)"
                    : "(Off)"}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {!recordsState.financeLock.enabled ? (
                  <button
                    type="button"
                    onClick={() => setShowPinSetup((v) => !v)}
                    className="rounded-lg border border-emerald-700 bg-[#070d0a] px-3 py-1.5 text-xs font-semibold text-emerald-200"
                  >
                    Set PIN Lock
                  </button>
                ) : (
                  <>
                    {!isFinanceLocked && (
                      <button
                        type="button"
                        onClick={() => setFinanceUnlocked(false)}
                        className="rounded-lg border border-amber-500/40 bg-amber-950/40 px-3 py-1.5 text-xs font-semibold text-amber-200"
                      >
                        Lock Now
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={handleDisablePin}
                      className="rounded-lg border border-emerald-800 bg-[#070d0a] px-3 py-1.5 text-xs font-semibold text-emerald-200"
                    >
                      Remove PIN
                    </button>
                  </>
                )}
              </div>
            </div>

            {showPinSetup && (
              <form
                onSubmit={(e) => void handleSetPin(e)}
                className="mt-3 flex flex-wrap items-center gap-2 text-xs"
              >
                <input
                  type="password"
                  inputMode="numeric"
                  placeholder="Create 4+ digit PIN"
                  value={newPinEntry}
                  onChange={(e) => setNewPinEntry(e.target.value)}
                  className="min-h-[38px] rounded-lg border border-emerald-800 bg-[#070d0a] px-3 text-emerald-50"
                />
                <button
                  type="submit"
                  className="min-h-[38px] rounded-lg bg-emerald-500 px-4 font-bold text-slate-950"
                >
                  Save PIN
                </button>
              </form>
            )}

            {pinError && (
              <p className="mt-2 text-xs text-amber-300 font-semibold">
                {pinError}
              </p>
            )}
          </section>

          {isFinanceLocked ? (
            <section className="rounded-2xl border border-amber-500/40 bg-[#0d1712] p-6 text-center space-y-3">
              <Lock className="mx-auto h-8 w-8 text-amber-400" />
              <h3 className="font-display text-base font-bold text-emerald-50">
                Money Records are Locked
              </h3>
              <p className="text-xs text-emerald-200/80">
                Enter your PIN to view or add income, expenses, and loans.
              </p>
              <form
                onSubmit={(e) => void handleUnlockWithPin(e)}
                className="mx-auto flex max-w-xs gap-2"
              >
                <input
                  type="password"
                  inputMode="numeric"
                  placeholder="Enter PIN"
                  value={pinEntry}
                  onChange={(e) => setPinEntry(e.target.value)}
                  className="min-h-[42px] flex-1 rounded-xl border border-emerald-800 bg-[#070d0a] px-3 text-center text-sm text-emerald-50"
                />
                <button
                  type="submit"
                  className="min-h-[42px] rounded-xl bg-emerald-500 px-4 text-xs font-bold text-slate-950"
                >
                  Unlock
                </button>
              </form>
              <button
                type="button"
                onClick={() => void handleTryBiometricUnlock()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-800 bg-[#070d0a] px-3 py-1.5 text-xs text-emerald-200"
              >
                <Fingerprint className="h-4 w-4 text-emerald-400" />
                Try fingerprint / device lock
              </button>
            </section>
          ) : (
            <>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() =>
                    exportSeasonSummaryPdf(recordsState, activeFarmName, reportPeriod)
                  }
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-emerald-700 bg-[#0d1712] px-3.5 text-xs font-bold text-emerald-200"
                >
                  <FileText className="h-3.5 w-3.5 text-emerald-400" />
                  Season Summary PDF (FREE)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    exportBankStatementPdf(recordsState, activeFarmName, reportPeriod);
                    showToast("Bank-ready PDF statement downloaded.");
                  }}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-emerald-700 bg-[#0d1712] px-3.5 text-xs font-bold text-emerald-100"
                >
                  <FileText className="h-3.5 w-3.5 text-emerald-400" />
                  Bank-Ready PDF (FREE)
                </button>
                <button
                  type="button"
                  onClick={() => exportRecordsCsv(recordsState)}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-emerald-700 bg-[#0d1712] px-3.5 text-xs font-bold text-emerald-200"
                >
                  <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-400" />
                  Export CSV (FREE)
                </button>
              </div>

              <div className="grid gap-4 lg:grid-cols-2">
                {/* Money Record Form */}
                <section className="rounded-2xl border border-emerald-900/70 bg-[#0d1712] p-4 space-y-3">
                  <h3 className="font-display text-sm font-bold text-emerald-100">
                    Add Income or Expense
                  </h3>
                  <form onSubmit={handleAddMoney} className="grid grid-cols-2 gap-2.5 text-xs">
                    <div className="col-span-2 grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setMType("expense")}
                        className={`min-h-[40px] rounded-xl font-bold border ${
                          mType === "expense"
                            ? "border-amber-400 bg-amber-500/20 text-amber-200"
                            : "border-emerald-900 bg-[#070d0a] text-emerald-200/70"
                        }`}
                      >
                        Money Out (Expense)
                      </button>
                      <button
                        type="button"
                        onClick={() => setMType("income")}
                        className={`min-h-[40px] rounded-xl font-bold border ${
                          mType === "income"
                            ? "border-emerald-400 bg-emerald-500/20 text-emerald-200"
                            : "border-emerald-900 bg-[#070d0a] text-emerald-200/70"
                        }`}
                      >
                        Money In (Income)
                      </button>
                    </div>
                    <input
                      required
                      type="number"
                      min="1"
                      placeholder="Amount (₦)"
                      value={mAmount}
                      onChange={(e) => setMAmount(e.target.value)}
                      className="min-h-[40px] rounded-lg border border-emerald-900 bg-[#070d0a] px-3 text-emerald-50"
                    />
                    <input
                      type="date"
                      value={mDate}
                      onChange={(e) => setMDate(e.target.value)}
                      className="min-h-[40px] rounded-lg border border-emerald-900 bg-[#070d0a] px-2.5 text-emerald-50"
                    />
                    <select
                      value={mCat}
                      onChange={(e) => setMCat(e.target.value as MoneyCategory)}
                      className="min-h-[40px] rounded-lg border border-emerald-900 bg-[#070d0a] px-2.5 text-emerald-50"
                    >
                      {MONEY_CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c.replace("_", " ")}
                        </option>
                      ))}
                    </select>
                    <input
                      placeholder="Season"
                      value={mSeason}
                      onChange={(e) => setMSeason(e.target.value)}
                      className="min-h-[40px] rounded-lg border border-emerald-900 bg-[#070d0a] px-3 text-emerald-50"
                    />
                    <select
                      value={mPlotId}
                      onChange={(e) => setMPlotId(e.target.value)}
                      className="min-h-[40px] rounded-lg border border-emerald-900 bg-[#070d0a] px-2.5 text-emerald-50"
                    >
                      <option value="">All plots</option>
                      {allPlots.map((p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))}
                    </select>
                    <input
                      placeholder="Crop"
                      value={mCrop}
                      onChange={(e) => setMCrop(e.target.value)}
                      className="min-h-[40px] rounded-lg border border-emerald-900 bg-[#070d0a] px-3 text-emerald-50"
                    />
                    <input
                      placeholder="Short note / description"
                      value={mDesc}
                      onChange={(e) => setMDesc(e.target.value)}
                      className="col-span-2 min-h-[40px] rounded-lg border border-emerald-900 bg-[#070d0a] px-3 text-emerald-50"
                    />
                    <label className="col-span-2 flex items-center gap-2 text-emerald-200/80">
                      <span>Receipt photo (optional):</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) =>
                          void handlePickPhoto(e.target.files?.[0], setMReceipt)
                        }
                        className="text-[11px]"
                      />
                    </label>
                    <label className="col-span-2 flex items-center gap-2 text-emerald-200/85">
                      <input
                        type="checkbox"
                        checked={mIsEstimate}
                        onChange={(e) => setMIsEstimate(e.target.checked)}
                        className="accent-amber-400"
                      />
                      {t.estimateLabel}
                    </label>
                    <button
                      type="submit"
                      className="col-span-2 min-h-[42px] rounded-xl bg-emerald-500 font-bold text-slate-950"
                    >
                      Save Money Entry
                    </button>
                  </form>

                  <div className="space-y-2 pt-2">
                    {filteredMoney.map((m) => (
                      <div
                        key={m.id}
                        className="flex flex-wrap items-start justify-between gap-2 rounded-xl border border-emerald-900 bg-[#070d0a] p-2.5 text-xs"
                      >
                        <div className="flex gap-2">
                          {m.receiptPhotoUrl && (
                            <img
                              src={m.receiptPhotoUrl}
                              alt="Receipt"
                              className="h-10 w-10 rounded object-cover border border-emerald-900"
                            />
                          )}
                          <div>
                            <div className="flex items-center gap-1.5 font-bold">
                              <span
                                className={
                                  m.type === "income"
                                    ? "text-emerald-300"
                                    : "text-amber-300"
                                }
                              >
                                {m.type === "income" ? "+" : "-"}
                                {formatNgn(m.amountNgn)}
                              </span>
                              <span className="text-emerald-50">
                                {m.description}
                              </span>
                              {m.isEstimate && (
                                <span className="rounded bg-amber-950/60 px-1.5 py-0.5 text-[10px] text-amber-300">
                                  Estimate
                                </span>
                              )}
                            </div>
                            <div className="text-emerald-200/75">
                              {m.date} · {m.category.replace("_", " ")} ·{" "}
                              {m.crop || "General"}
                              {m.plotId ? ` · ${m.plotId}` : ""}
                            </div>
                          </div>
                        </div>
                        <VoiceButton
                          compact
                          text={`${m.type} of ${m.amountNgn} naira for ${m.description} on ${m.date}.`}
                          language={language}
                          isOnline={isOnline}
                        />
                      </div>
                    ))}
                  </div>
                </section>

                {/* Credit & Loans */}
                <section className="rounded-2xl border border-emerald-900/70 bg-[#0d1712] p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-sm font-bold text-emerald-100">
                      Credit, Loans & Buyer Balances
                    </h3>
                  </div>
                  <form onSubmit={handleAddLoan} className="grid grid-cols-2 gap-2.5 text-xs">
                    <select
                      value={loanDir}
                      onChange={(e) =>
                        setLoanDir(e.target.value as "borrowed" | "owed_to_me")
                      }
                      className="col-span-2 min-h-[40px] rounded-lg border border-emerald-900 bg-[#070d0a] px-2.5 text-emerald-50"
                    >
                      <option value="borrowed">Money I borrowed (I owe)</option>
                      <option value="owed_to_me">
                        Owed to me by buyer / partner
                      </option>
                    </select>
                    <input
                      placeholder="Person / Bank / Co-op"
                      value={loanParty}
                      onChange={(e) => setLoanParty(e.target.value)}
                      className="min-h-[40px] rounded-lg border border-emerald-900 bg-[#070d0a] px-3 text-emerald-50"
                    />
                    <input
                      type="number"
                      min="1"
                      placeholder="Amount (₦)"
                      value={loanAmount}
                      onChange={(e) => setLoanAmount(e.target.value)}
                      className="min-h-[40px] rounded-lg border border-emerald-900 bg-[#070d0a] px-3 text-emerald-50"
                    />
                    <input
                      type="date"
                      title="Due date"
                      value={loanDue}
                      onChange={(e) => setLoanDue(e.target.value)}
                      className="min-h-[40px] rounded-lg border border-emerald-900 bg-[#070d0a] px-2.5 text-emerald-50"
                    />
                    <input
                      placeholder="Notes"
                      value={loanNotes}
                      onChange={(e) => setLoanNotes(e.target.value)}
                      className="min-h-[40px] rounded-lg border border-emerald-900 bg-[#070d0a] px-3 text-emerald-50"
                    />
                    <label className="col-span-2 flex items-center gap-2 text-emerald-200/85">
                      <input
                        type="checkbox"
                        checked={loanIsEstimate}
                        onChange={(e) => setLoanIsEstimate(e.target.checked)}
                        className="accent-amber-400"
                      />
                      {t.estimateLabel}
                    </label>
                    <button
                      type="submit"
                      className="col-span-2 min-h-[42px] rounded-xl bg-emerald-500 font-bold text-slate-950 hover:bg-emerald-400"
                    >
                      Save Loan Record
                    </button>
                  </form>

                  <div className="space-y-2 pt-2">
                    {filteredLoans.map((l) => {
                      const balance = Math.max(0, l.amountNgn - l.repaidNgn);
                      return (
                        <div
                          key={l.id}
                          className="rounded-xl border border-emerald-900 bg-[#070d0a] p-3 text-xs space-y-2"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <strong className="text-emerald-50">
                                {l.counterparty}
                              </strong>{" "}
                              <span className="text-emerald-300/75">
                                ({l.direction === "borrowed" ? "I owe" : "Owed to me"})
                              </span>
                              <div className="text-emerald-200/80">
                                Balance: <strong>{formatNgn(balance)}</strong> of{" "}
                                {formatNgn(l.amountNgn)} · Due: {l.dueDate || "-"}
                              </div>
                            </div>
                            <VoiceButton
                              compact
                              text={`${l.counterparty}. Balance ${balance} naira, due ${l.dueDate || "not set"}.`}
                              language={language}
                              isOnline={isOnline}
                            />
                          </div>
                          {balance > 0 && (
                            <div className="flex gap-2">
                              <input
                                type="number"
                                min="1"
                                placeholder="Repayment ₦"
                                value={repayAmounts[l.id] || ""}
                                onChange={(e) =>
                                  setRepayAmounts((p) => ({
                                    ...p,
                                    [l.id]: e.target.value,
                                  }))
                                }
                                className="flex-1 min-h-[34px] rounded-lg border border-emerald-900 bg-[#0d1712] px-2.5 text-emerald-50"
                              />
                              <button
                                type="button"
                                onClick={() => handleRepayLoan(l.id)}
                                className="rounded-lg bg-emerald-500 px-3 font-bold text-slate-950"
                              >
                                Record Payment
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </section>
              </div>
            </>
          )}
        </div>
      )}

      {/* 6. TEAM & EQUIPMENT */}
      {subTab === "team" && (
        <div className="grid gap-4 lg:grid-cols-2">
          <section className="rounded-2xl border border-emerald-900/70 bg-[#0d1712] p-4 space-y-3">
            <h3 className="font-display text-sm font-bold text-emerald-100">
              Workers, Roles & Tasks
            </h3>
            <form onSubmit={handleAddLabour} className="grid grid-cols-2 gap-2.5 text-xs">
              <input
                required
                placeholder="Worker name"
                value={wName}
                onChange={(e) => setWName(e.target.value)}
                className="min-h-[40px] rounded-lg border border-emerald-900 bg-[#070d0a] px-3 text-emerald-50"
              />
              <select
                value={wRole}
                onChange={(e) => setWRole(e.target.value as TeamRole)}
                className="min-h-[40px] rounded-lg border border-emerald-900 bg-[#070d0a] px-2.5 text-emerald-50"
              >
                <option value="worker">worker</option>
                <option value="manager">manager</option>
                <option value="owner">owner</option>
                <option value="partner">partner</option>
              </select>
              <input
                required
                placeholder="Task assigned"
                value={wTask}
                onChange={(e) => setWTask(e.target.value)}
                className="col-span-2 min-h-[40px] rounded-lg border border-emerald-900 bg-[#070d0a] px-3 text-emerald-50"
              />
              <select
                value={wPlotId}
                onChange={(e) => setWPlotId(e.target.value)}
                className="min-h-[40px] rounded-lg border border-emerald-900 bg-[#070d0a] px-2.5 text-emerald-50"
              >
                {allPlots.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
              <input
                type="date"
                value={wDueDate}
                onChange={(e) => setWDueDate(e.target.value)}
                className="min-h-[40px] rounded-lg border border-emerald-900 bg-[#070d0a] px-2.5 text-emerald-50"
              />
              <input
                type="number"
                min="0"
                step="0.5"
                placeholder="Days worked"
                value={wDays}
                onChange={(e) => setWDays(e.target.value)}
                className="min-h-[40px] rounded-lg border border-emerald-900 bg-[#070d0a] px-3 text-emerald-50"
              />
              <input
                type="number"
                min="0"
                placeholder="Wage (₦)"
                value={wWage}
                onChange={(e) => setWWage(e.target.value)}
                className="min-h-[40px] rounded-lg border border-emerald-900 bg-[#070d0a] px-3 text-emerald-50"
              />
              <label className="col-span-2 flex items-center gap-4 text-emerald-200/85">
                <span className="flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={wPaid}
                    onChange={(e) => setWPaid(e.target.checked)}
                    className="accent-emerald-500"
                  />
                  Wage paid
                </span>
                <span className="flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={wIsEstimate}
                    onChange={(e) => setWIsEstimate(e.target.checked)}
                    className="accent-amber-400"
                  />
                  {t.estimateLabel}
                </span>
              </label>
              <button
                type="submit"
                className="col-span-2 min-h-[42px] rounded-xl bg-emerald-500 font-bold text-slate-950"
              >
                Save Worker Task
              </button>
            </form>

            <div className="space-y-2 pt-2">
              {filteredLabour.map((tk) => (
                <div
                  key={tk.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-900 bg-[#070d0a] p-3 text-xs"
                >
                  <label className="flex items-start gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={tk.done}
                      onChange={() =>
                        onChangeRecords((prev) => ({
                          ...prev,
                          labourTasks: prev.labourTasks.map((x) =>
                            x.id === tk.id ? { ...x, done: !x.done } : x
                          ),
                        }))
                      }
                      className="mt-0.5 accent-emerald-500"
                    />
                    <div>
                      <div
                        className={`font-bold ${
                          tk.done ? "line-through text-emerald-300/60" : "text-emerald-50"
                        }`}
                      >
                        {tk.task}
                      </div>
                      <div className="text-emerald-200/80">
                        {tk.workerName} ({tk.role}) · {tk.plotId || "Farm"} · Due{" "}
                        {tk.dueDate} · {tk.daysWorked}d
                        {tk.wageNgn > 0
                          ? ` · ${formatNgn(tk.wageNgn)} (${tk.paid ? "Paid" : "Owed"})`
                          : ""}
                      </div>
                    </div>
                  </label>
                  <VoiceButton
                    compact
                    text={`${tk.workerName}: ${tk.task}. ${tk.done ? "Completed" : "Pending"}.`}
                    language={language}
                    isOnline={isOnline}
                  />
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-emerald-900/70 bg-[#0d1712] p-4 space-y-3">
            <h3 className="flex items-center gap-2 font-display text-sm font-bold text-emerald-100">
              <Wrench className="h-4 w-4 text-emerald-400" />
              Tools & Equipment Register
            </h3>
            <form onSubmit={handleAddEquipment} className="grid grid-cols-2 gap-2.5 text-xs">
              <input
                required
                placeholder="Equipment name (e.g. 15L Knapsack)"
                value={eqName}
                onChange={(e) => setEqName(e.target.value)}
                className="col-span-2 min-h-[40px] rounded-lg border border-emerald-900 bg-[#070d0a] px-3 text-emerald-50"
              />
              <select
                value={eqCat}
                onChange={(e) =>
                  setEqCat(e.target.value as EquipmentRecord["category"])
                }
                className="min-h-[40px] rounded-lg border border-emerald-900 bg-[#070d0a] px-2.5 text-emerald-50"
              >
                <option value="sprayer">sprayer</option>
                <option value="pump">pump</option>
                <option value="tractor">tractor</option>
                <option value="wheelbarrow">wheelbarrow</option>
                <option value="other">other</option>
              </select>
              <select
                value={eqCondition}
                onChange={(e) =>
                  setEqCondition(e.target.value as EquipmentRecord["condition"])
                }
                className="min-h-[40px] rounded-lg border border-emerald-900 bg-[#070d0a] px-2.5 text-emerald-50"
              >
                <option value="good">good</option>
                <option value="fair">fair</option>
                <option value="needs_repair">needs repair</option>
              </select>
              <input
                type="date"
                title="Purchase date"
                value={eqPurchaseDate}
                onChange={(e) => setEqPurchaseDate(e.target.value)}
                className="min-h-[40px] rounded-lg border border-emerald-900 bg-[#070d0a] px-2.5 text-emerald-50"
              />
              <input
                type="date"
                title="Next service date"
                value={eqNextService}
                onChange={(e) => setEqNextService(e.target.value)}
                className="min-h-[40px] rounded-lg border border-emerald-900 bg-[#070d0a] px-2.5 text-emerald-50"
              />
              <input
                placeholder="Notes"
                value={eqNotes}
                onChange={(e) => setEqNotes(e.target.value)}
                className="col-span-2 min-h-[40px] rounded-lg border border-emerald-900 bg-[#070d0a] px-3 text-emerald-50"
              />
              <button
                type="submit"
                className="col-span-2 min-h-[42px] rounded-xl bg-emerald-500 font-bold text-slate-950"
              >
                Save Equipment
              </button>
            </form>

            <div className="space-y-2 pt-2">
              {filteredEquipment.map((eq) => (
                <div
                  key={eq.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-900 bg-[#070d0a] p-3 text-xs"
                >
                  <div>
                    <strong className="text-emerald-50">{eq.name}</strong>{" "}
                    <span className="text-emerald-300/75">
                      ({eq.category} · {eq.condition.replace("_", " ")})
                    </span>
                    <div className="text-emerald-200/80">
                      Bought: {eq.purchaseDate}
                      {eq.nextServiceDate
                        ? ` · Next service: ${eq.nextServiceDate}`
                        : ""}
                    </div>
                  </div>
                  <VoiceButton
                    compact
                    text={`${eq.name}, condition ${eq.condition.replace("_", " ")}.`}
                    language={language}
                    isOnline={isOnline}
                  />
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* 7. EVENTS & LIVESTOCK */}
      {subTab === "events" && (
        <div className="grid gap-4 lg:grid-cols-2">
          <section className="rounded-2xl border border-emerald-900/70 bg-[#0d1712] p-4 space-y-3">
            <h3 className="flex items-center gap-2 font-display text-sm font-bold text-emerald-100">
              <CloudRain className="h-4 w-4 text-emerald-400" />
              Weather & Field Events
            </h3>
            <form onSubmit={handleAddWeatherEvent} className="grid grid-cols-2 gap-2.5 text-xs">
              <select
                value={evType}
                onChange={(e) => setEvType(e.target.value as WeatherEventType)}
                className="min-h-[40px] rounded-lg border border-emerald-900 bg-[#070d0a] px-2.5 text-emerald-50"
              >
                {WEATHER_TYPES.map((w) => (
                  <option key={w} value={w}>
                    {w.replace("_", " ")}
                  </option>
                ))}
              </select>
              <select
                value={evSeverity}
                onChange={(e) =>
                  setEvSeverity(e.target.value as "low" | "medium" | "high")
                }
                className="min-h-[40px] rounded-lg border border-emerald-900 bg-[#070d0a] px-2.5 text-emerald-50"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
              <input
                type="date"
                value={evDate}
                onChange={(e) => setEvDate(e.target.value)}
                className="col-span-2 min-h-[40px] rounded-lg border border-emerald-900 bg-[#070d0a] px-2.5 text-emerald-50"
              />
              <div className="col-span-2 flex flex-wrap gap-2">
                {allPlots.map((pid) => {
                  const checked = evPlots.includes(pid);
                  return (
                    <label
                      key={pid}
                      className={`cursor-pointer rounded-lg border px-2.5 py-1 text-[11px] font-semibold ${
                        checked
                          ? "border-emerald-400 bg-emerald-500/20 text-emerald-200"
                          : "border-emerald-900 bg-[#070d0a] text-emerald-300/70"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() =>
                          setEvPlots((prev) =>
                            checked ? prev.filter((x) => x !== pid) : [...prev, pid]
                          )
                        }
                        className="sr-only"
                      />
                      {pid}
                    </label>
                  );
                })}
              </div>
              <input
                required
                placeholder="Describe rainfall, flood, pest outbreak..."
                value={evDesc}
                onChange={(e) => setEvDesc(e.target.value)}
                className="col-span-2 min-h-[40px] rounded-lg border border-emerald-900 bg-[#070d0a] px-3 text-emerald-50"
              />
              <label className="col-span-2 flex items-center gap-2 text-emerald-200/80">
                <span>Event photo (optional):</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) =>
                    void handlePickPhoto(e.target.files?.[0], setEvPhoto)
                  }
                  className="text-[11px]"
                />
              </label>
              <button
                type="submit"
                className="col-span-2 min-h-[42px] rounded-xl bg-emerald-500 font-bold text-slate-950"
              >
                Log Event
              </button>
            </form>

            <div className="space-y-2 pt-2">
              {filteredEvents.map((ev) => (
                <div
                  key={ev.id}
                  className="flex flex-wrap items-start justify-between gap-2 rounded-xl border border-emerald-900 bg-[#070d0a] p-3 text-xs"
                >
                  <div className="flex gap-2">
                    {ev.photoDataUrl && (
                      <img
                        src={ev.photoDataUrl}
                        alt={ev.type}
                        className="h-11 w-11 rounded object-cover border border-emerald-900"
                      />
                    )}
                    <div>
                      <strong className="text-emerald-50 uppercase">
                        {ev.type.replace("_", " ")} ({ev.severity})
                      </strong>
                      <div className="text-emerald-200/80">
                        {ev.date}
                        {ev.affectedPlots.length
                          ? ` · Plots: ${ev.affectedPlots.join(", ")}`
                          : ""}
                      </div>
                      <div className="text-emerald-300/75">{ev.description}</div>
                    </div>
                  </div>
                  <VoiceButton
                    compact
                    text={`${ev.type.replace("_", " ")} on ${ev.date}. ${ev.description}`}
                    language={language}
                    isOnline={isOnline}
                  />
                </div>
              ))}
            </div>
          </section>

          {/* Optional Livestock Module (PRO) */}
          <section className="rounded-2xl border border-emerald-900/70 bg-[#0d1712] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-sm font-bold text-emerald-100">
                Livestock Module (Optional · PRO)
              </h3>
              <label className="inline-flex items-center gap-2 text-xs text-emerald-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={recordsState.livestockEnabled}
                  onChange={(e) => {
                    onChangeRecords((prev) => ({
                      ...prev,
                      livestockEnabled: e.target.checked,
                    }));
                  }}
                  className="accent-emerald-500"
                />
                Enable
              </label>
            </div>

            {!recordsState.livestockEnabled ? (
              <p className="text-xs text-emerald-300/70">
                Toggle &ldquo;Enable&rdquo; above if your farm keeps animals.
              </p>
            ) : (
              <>
                <form
                  onSubmit={handleAddLivestock}
                  className="grid grid-cols-2 gap-2.5 text-xs"
                >
                  <input
                    required
                    placeholder="Group name (e.g. Pen A Broilers)"
                    value={lsName}
                    onChange={(e) => setLsName(e.target.value)}
                    className="col-span-2 min-h-[40px] rounded-lg border border-emerald-900 bg-[#070d0a] px-3 text-emerald-50"
                  />
                  <input
                    placeholder="Species (Goats, Poultry...)"
                    value={lsSpecies}
                    onChange={(e) => setLsSpecies(e.target.value)}
                    className="min-h-[40px] rounded-lg border border-emerald-900 bg-[#070d0a] px-3 text-emerald-50"
                  />
                  <input
                    type="number"
                    min="0"
                    placeholder="Animal count"
                    value={lsCount}
                    onChange={(e) => setLsCount(e.target.value)}
                    className="min-h-[40px] rounded-lg border border-emerald-900 bg-[#070d0a] px-3 text-emerald-50"
                  />
                  <input
                    placeholder="Feed notes"
                    value={lsFeed}
                    onChange={(e) => setLsFeed(e.target.value)}
                    className="col-span-2 min-h-[40px] rounded-lg border border-emerald-900 bg-[#070d0a] px-3 text-emerald-50"
                  />
                  <button
                    type="submit"
                    className="col-span-2 min-h-[42px] rounded-xl bg-emerald-500 font-bold text-slate-950"
                  >
                    Add Animal Group
                  </button>
                </form>

                <div className="space-y-2 pt-2">
                  {filteredLivestock.map((ls) => (
                    <div
                      key={ls.id}
                      className="rounded-xl border border-emerald-900 bg-[#070d0a] p-3 text-xs space-y-2"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <strong className="text-emerald-50">
                            {ls.groupName}
                          </strong>{" "}
                          <span className="text-emerald-300/75">
                            ({ls.species} · Count: {ls.count})
                          </span>
                          <div className="text-emerald-200/80">
                            Births: {ls.births} · Sales: {ls.sales} · Losses:{" "}
                            {ls.losses}
                          </div>
                          {ls.feedNotes && (
                            <div className="text-emerald-300/70">
                              Feed: {ls.feedNotes}
                            </div>
                          )}
                        </div>
                        <VoiceButton
                          compact
                          text={`${ls.groupName}: ${ls.count} ${ls.species}. Births ${ls.births}, sales ${ls.sales}, losses ${ls.losses}.`}
                          language={language}
                          isOnline={isOnline}
                        />
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {(
                          [
                            ["births", "+ Birth"],
                            ["sales", "+ Sale"],
                            ["losses", "+ Loss"],
                          ] as const
                        ).map(([field, label]) => (
                          <button
                            key={field}
                            type="button"
                            onClick={() =>
                              onChangeRecords((prev) => ({
                                ...prev,
                                livestock: prev.livestock.map((x) => {
                                  if (x.id !== ls.id) return x;
                                  const delta = field === "births" ? 1 : -1;
                                  return {
                                    ...x,
                                    [field]: x[field] + 1,
                                    count: Math.max(0, x.count + delta),
                                  };
                                }),
                              }))
                            }
                            className="rounded-lg border border-emerald-800 bg-[#0d1712] px-2.5 py-1 text-[11px] font-semibold text-emerald-200"
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                      <div className="flex gap-1.5">
                        <input
                          placeholder="Vaccination / treatment note"
                          value={lsNoteDraft[ls.id] || ""}
                          onChange={(e) =>
                            setLsNoteDraft((p) => ({
                              ...p,
                              [ls.id]: e.target.value,
                            }))
                          }
                          className="flex-1 min-h-[34px] rounded-lg border border-emerald-900 bg-[#0d1712] px-2.5 text-emerald-50"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const note = (lsNoteDraft[ls.id] || "").trim();
                            if (!note) return;
                            onChangeRecords((prev) => ({
                              ...prev,
                              livestock: prev.livestock.map((x) =>
                                x.id === ls.id
                                  ? {
                                      ...x,
                                      treatments: [
                                        { id: uid("lt"), date: todayStr(), note },
                                        ...x.treatments,
                                      ],
                                    }
                                  : x
                              ),
                            }));
                            setLsNoteDraft((p) => ({ ...p, [ls.id]: "" }));
                          }}
                          className="rounded-lg bg-emerald-500 px-3 font-bold text-slate-950"
                        >
                          Log
                        </button>
                      </div>
                      {ls.treatments.length > 0 && (
                        <div className="space-y-0.5 text-[11px] text-emerald-200/75">
                          {ls.treatments.slice(0, 3).map((tr) => (
                            <div key={tr.id}>
                              <span className="font-mono text-emerald-400">
                                {tr.date}
                              </span>{" "}
                              {tr.note}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </>
            )}
          </section>
        </div>
      )}

      {/* Honest Offline Sync Note */}
      <div className="flex items-center gap-2 rounded-xl border border-emerald-900/60 bg-[#0d1712] px-4 py-2.5 text-[11px] text-emerald-300/75">
        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
        <span>
          Your farm records are never shared without permission and always remain
          exportable (PDF, CSV, JSON backup) even on the FREE plan.
        </span>
      </div>
    </div>
  );
}

function SummaryCard({
  label,
  value,
  hint,
  tone = "emerald",
}: {
  label: string;
  value: string;
  hint: string;
  tone?: "emerald" | "amber";
}) {
  return (
    <div
      className={`rounded-2xl border p-3.5 ${
        tone === "amber"
          ? "border-amber-500/40 bg-amber-950/20"
          : "border-emerald-900/70 bg-[#0d1712]"
      }`}
    >
      <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-300/75">
        {label}
      </div>
      <div
        className={`mt-1 font-display text-lg font-bold tabular-nums ${
          tone === "amber" ? "text-amber-300" : "text-emerald-50"
        }`}
      >
        {value}
      </div>
      <div className="mt-0.5 text-[11px] text-emerald-200/70">{hint}</div>
    </div>
  );
}
