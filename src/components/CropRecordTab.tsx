import React, { useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  Calendar,
  Camera,
  CheckCircle2,
  ClipboardList,
  Download,
  FileText,
  FlaskConical,
  Image as ImageIcon,
  Mic,
  MicOff,
  Plus,
  Printer,
  RotateCcw,
  Search,
  Share2,
  Sparkles,
  Sprout,
  Square,
  Trash2,
  Upload,
  WifiOff,
  X,
} from "lucide-react";
import type {
  CropOption,
  FarmProfile,
  HarvestUnit,
  LanguageCode,
  PlanTier,
  RecoveryOutcome,
  ScanRecord,
  TeamWorker,
} from "../types/bee";
import type {
  CropActivityEntry,
  CropActivityType,
  CropDossierRecord,
  CropHarvestQuality,
  CropTreatmentEntry,
  CropTreatmentMethod,
  CropWaterSource,
  CropWeeklyCheckIn,
} from "../types/cropRecord";
import { CROP_RECORD_COPY } from "../data/cropRecordI18n";
import { HARVEST_CROP_OPTIONS } from "../data/harvestData";
import { formatRecoveryOutcome } from "../data/i18n";
import { prepareFileImage } from "../utils/imageHelper";
import {
  addDaysToDate,
  buildPlainReportText,
  buildTreatmentSummary,
  downloadCropRecordsBackup,
  estimateGrowthStage,
  exportCropReportPdf,
  findLatestProblemScanForRecord,
  getDaysSincePlanting,
  mapMethodFromScan,
  parseCropRecordsBackup,
  parsePhiDaysFromText,
  splitIngredientAndBrand,
} from "../utils/cropRecordHelpers";
import {
  canAddRecord,
  getRecordUsage,
  grantFamilyFarmAllowance,
  recordAdded,
  type RecordUsageSnapshot,
} from "../utils/recordLimits";
import { RecordLimitBanner } from "./RecordLimitBanner";
import { VoiceButton } from "./VoiceButton";

interface CropRecordTabProps {
  language: LanguageCode;
  isOnline: boolean;
  planTier: PlanTier;
  farms: FarmProfile[];
  activeFarm: FarmProfile | null;
  scans: ScanRecord[];
  activeWorker: TeamWorker | null;
  records: CropDossierRecord[];
  onChangeRecords: React.Dispatch<React.SetStateAction<CropDossierRecord[]>>;
  onOpenUpgrade: (reason?: string) => void;
}

const ACTIVITY_TYPES: CropActivityType[] = [
  "land_preparation",
  "planting",
  "weeding",
  "watering",
  "fertilizer",
  "pruning",
  "other",
];

const WATER_SOURCES: CropWaterSource[] = ["rain", "well", "borehole", "river"];
const TREATMENT_METHODS: CropTreatmentMethod[] = [
  "broadcast",
  "side-dress",
  "ring",
  "foliar",
  "spray",
];
const TREATMENT_UNITS = ["kg", "g", "L", "mL", "bags", "sachets", "knapsacks"];
const HARVEST_UNITS: HarvestUnit[] = ["kg", "bags", "tonnes", "baskets"];
const HARVEST_QUALITIES: CropHarvestQuality[] = ["Grade A", "Grade B", "Grade C"];

function uid(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
}

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

export function CropRecordTab({
  language,
  isOnline,
  planTier,
  farms,
  activeFarm,
  scans,
  activeWorker,
  records,
  onChangeRecords,
  onOpenUpgrade,
}: CropRecordTabProps) {
  const t = CROP_RECORD_COPY[language];
  const [listFilter, setListFilter] = useState<"active" | "past">("active");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showNewForm, setShowNewForm] = useState(false);
  const [detailSection, setDetailSection] = useState<
    "overview" | "timeline" | "treatments" | "gallery" | "report"
  >("overview");
  const [toast, setToast] = useState<{ type: "ok" | "warn"; text: string } | null>(
    null
  );
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [cropUsage, setCropUsage] = useState<RecordUsageSnapshot>(() =>
    getRecordUsage("crop")
  );

  const restoreRef = useRef<HTMLInputElement | null>(null);

  // Voice recording for check-in note (online only via /api/transcribe-voice)
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);

  // --- New Crop Record form state ---
  const [newCrop, setNewCrop] = useState<Exclude<CropOption, "Auto">>("Maize");
  const [newVariety, setNewVariety] = useState("");
  const [newFarmId, setNewFarmId] = useState(activeFarm?.id || farms[0]?.id || "farm_main");
  const [newSectorId, setNewSectorId] = useState(
    activeFarm?.sectors[0]?.sectorId || "SEC-A1"
  );
  const [newPlantingDate, setNewPlantingDate] = useState(todayIso());
  const [newSizeMode, setNewSizeMode] = useState<"area" | "plants">("area");
  const [newSizeValue, setNewSizeValue] = useState("0.5");
  const [newAreaUnit, setNewAreaUnit] = useState<"ha" | "m2">("ha");
  const [newSeedSource, setNewSeedSource] = useState("");
  const [newSoilType, setNewSoilType] = useState("Loamy");
  const [newWaterSource, setNewWaterSource] = useState<CropWaterSource>("rain");
  const [newPhoto, setNewPhoto] = useState<string | undefined>(undefined);

  // --- Activity form ---
  const [actDate, setActDate] = useState(todayIso());
  const [actType, setActType] = useState<CropActivityType>("weeding");
  const [actNotes, setActNotes] = useState("");

  // --- Weekly check-in form ---
  const [ciDate, setCiDate] = useState(todayIso());
  const [ciNote, setCiNote] = useState("");
  const [ciPhoto, setCiPhoto] = useState<string | undefined>(undefined);

  // --- Treatment form ---
  const [trDate, setTrDate] = useState(todayIso());
  const [trProblem, setTrProblem] = useState("");
  const [trStage, setTrStage] = useState("");
  const [trIngredient, setTrIngredient] = useState("");
  const [trBrand, setTrBrand] = useState("");
  const [trQty, setTrQty] = useState("");
  const [trUnit, setTrUnit] = useState("kg");
  const [trMethod, setTrMethod] = useState<CropTreatmentMethod>("spray");
  const [trArea, setTrArea] = useState("");
  const [trPhiDays, setTrPhiDays] = useState("");
  const [trNotes, setTrNotes] = useState("");
  const [trScanId, setTrScanId] = useState<string | undefined>(undefined);
  const [trBeforePhoto, setTrBeforePhoto] = useState<string | undefined>(undefined);

  // --- Follow-up outcome drafts per treatment ---
  const [outcomeDraft, setOutcomeDraft] = useState<
    Record<string, { outcome: RecoveryOutcome; note: string; afterPhoto?: string }>
  >({});

  // --- Harvest close form ---
  const [hvDate, setHvDate] = useState(todayIso());
  const [hvQty, setHvQty] = useState("");
  const [hvUnit, setHvUnit] = useState<HarvestUnit>("bags");
  const [hvQuality, setHvQuality] = useState<CropHarvestQuality>("Grade A");
  const [hvNotes, setHvNotes] = useState("");

  const notify = (text: string, type: "ok" | "warn" = "ok") => {
    setToast({ text, type });
    window.setTimeout(() => {
      setToast((cur) => (cur?.text === text ? null : cur));
    }, 4500);
  };

  const activeRecords = useMemo(
    () => records.filter((r) => r.status === "active"),
    [records]
  );
  const pastRecords = useMemo(
    () => records.filter((r) => r.status === "harvested"),
    [records]
  );

  const visibleList = useMemo(() => {
    const base = listFilter === "active" ? activeRecords : pastRecords;
    const q = search.trim().toLowerCase();
    if (!q) return base;
    return base.filter((r) =>
      [
        r.crop,
        r.variety,
        r.farmName,
        r.sectorId,
        r.seedSource,
        r.soilType,
        ...r.treatments.map((tr) => `${tr.problemName} ${tr.activeIngredient} ${tr.brandUsed}`),
      ]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q))
    );
  }, [listFilter, activeRecords, pastRecords, search]);

  const selectedRecord = useMemo(
    () => records.find((r) => r.id === selectedId) || null,
    [records, selectedId]
  );

  const selectedFarmForNew = useMemo(
    () => farms.find((f) => f.id === newFarmId) || activeFarm || farms[0] || null,
    [farms, newFarmId, activeFarm]
  );

  const attachedScans = useMemo(() => {
    if (!selectedRecord) return [];
    return scans.filter(
      (s) =>
        !s.isDemo &&
        s.source !== "codex" &&
        (selectedRecord.linkedScanIds.includes(s.id) ||
          (s.sectorId.toLowerCase() === selectedRecord.sectorId.toLowerCase() &&
            (s.diagnosis.crop_identified.toLowerCase() ===
              selectedRecord.crop.toLowerCase() ||
              s.cropSelected.toLowerCase() ===
                selectedRecord.crop.toLowerCase())))
    );
  }, [selectedRecord, scans]);

  const handlePickPhoto = async (
    file: File | undefined,
    cb: (dataUrl: string) => void
  ) => {
    if (!file) return;
    try {
      const prepared = await prepareFileImage(file, { maxEdge: 760, quality: 0.7 });
      cb(prepared.dataUrl);
    } catch {
      notify("Could not read selected image.", "warn");
    }
  };

  const syncFlag = isOnline ? "synced" : "pending";

  const ensureCanAddCrop = (): boolean => {
    const latest = getRecordUsage("crop");
    setCropUsage(latest);
    if (!canAddRecord("crop", planTier === "PRO")) {
      onOpenUpgrade(t.freeLimitNote);
      return false;
    }
    return true;
  };

  const markCropAdded = (entryId: string) => {
    if (planTier === "PRO") return;
    setCropUsage(recordAdded("crop", entryId));
  };

  const handleOpenNewForm = () => {
    if (!ensureCanAddCrop()) return;
    setShowNewForm(true);
    setSelectedId(null);
  };

  const handleCreateRecord = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ensureCanAddCrop()) return;
    const now = new Date().toISOString();
    const farmName = selectedFarmForNew?.name || "Main Farm";
    const matchingScanIds = scans
      .filter(
        (s) =>
          !s.isDemo &&
          s.source !== "codex" &&
          s.sectorId.toLowerCase() === newSectorId.trim().toLowerCase() &&
          (s.diagnosis.crop_identified.toLowerCase() === newCrop.toLowerCase() ||
            s.cropSelected.toLowerCase() === newCrop.toLowerCase())
      )
      .map((s) => s.id);

    const record: CropDossierRecord = {
      id: uid("crop"),
      crop: newCrop,
      variety: newVariety.trim() || undefined,
      farmId: selectedFarmForNew?.id || "farm_main",
      farmName,
      sectorId: newSectorId.trim().toUpperCase() || "SEC-A1",
      plantingDate: newPlantingDate,
      sizeMode: newSizeMode,
      sizeValue: Math.max(0.01, Number(newSizeValue) || 1),
      areaUnit: newSizeMode === "area" ? newAreaUnit : undefined,
      seedSource: newSeedSource.trim(),
      soilType: newSoilType.trim(),
      waterSource: newWaterSource,
      coverPhotoDataUrl: newPhoto,
      status: "active",
      activities: [
        {
          id: uid("act"),
          date: newPlantingDate,
          type: "planting",
          notes: newVariety.trim()
            ? `${newCrop} (${newVariety.trim()})`
            : newCrop,
          syncStatus: syncFlag,
        },
      ],
      checkIns: [],
      treatments: [],
      linkedScanIds: matchingScanIds,
      createdAt: now,
      updatedAt: now,
      syncStatus: syncFlag,
      createdByWorkerName: planTier === "PRO" ? activeWorker?.name : undefined,
    };

    onChangeRecords((prev) => [record, ...prev]);
    markCropAdded(record.id);
    setShowNewForm(false);
    setSelectedId(record.id);
    setDetailSection("overview");
    setNewVariety("");
    setNewSeedSource("");
    setNewPhoto(undefined);
    notify(`${record.crop} (${record.sectorId}) created.`);
  };

  const updateSelected = (
    updater: (rec: CropDossierRecord) => CropDossierRecord
  ) => {
    if (!selectedId) return;
    const now = new Date().toISOString();
    onChangeRecords((prev) =>
      prev.map((r) =>
        r.id === selectedId
          ? { ...updater(r), updatedAt: now, syncStatus: syncFlag }
          : r
      )
    );
  };

  const handleAddActivity = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRecord) return;
    if (!ensureCanAddCrop()) return;
    const entry: CropActivityEntry = {
      id: uid("act"),
      date: actDate,
      type: actType,
      notes: actNotes.trim(),
      syncStatus: syncFlag,
    };
    updateSelected((r) => ({
      ...r,
      activities: [entry, ...r.activities].sort((a, b) =>
        b.date.localeCompare(a.date)
      ),
    }));
    markCropAdded(entry.id);
    setActNotes("");
    notify(t.addActivityBtn);
  };

  const handleAddCheckIn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRecord || (!ciNote.trim() && !ciPhoto)) return;
    if (!ensureCanAddCrop()) return;
    const entry: CropWeeklyCheckIn = {
      id: uid("ci"),
      date: ciDate,
      note: ciNote.trim(),
      photoDataUrl: ciPhoto,
      syncStatus: syncFlag,
    };
    updateSelected((r) => ({
      ...r,
      checkIns: [entry, ...r.checkIns].sort((a, b) =>
        b.date.localeCompare(a.date)
      ),
    }));
    markCropAdded(entry.id);
    setCiNote("");
    setCiPhoto(undefined);
    notify(t.addCheckInBtn);
  };

  const handleToggleVoiceNote = async () => {
    if (!isOnline) {
      notify(t.offlineVoiceHint, "warn");
      return;
    }
    if (isRecording) {
      mediaRecorderRef.current?.stop();
      setIsRecording(false);
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      notify(t.offlineVoiceHint, "warn");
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
      chunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      recorder.onstop = async () => {
        for (const tr of stream.getTracks()) tr.stop();
        streamRef.current = null;
        const blob = new Blob(chunksRef.current, { type: mimeType });
        if (blob.size < 200) return;
        setIsTranscribing(true);
        try {
          const base64 = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => {
              const s = typeof reader.result === "string" ? reader.result : "";
              resolve(s.split(",")[1] || "");
            };
            reader.onerror = () => reject(new Error("Read failed"));
            reader.readAsDataURL(blob);
          });
          const res = await fetch("/api/transcribe-voice", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ audioBase64: base64, mimeType }),
          });
          const data = (await res.json()) as { transcript?: string; error?: string };
          if (!res.ok || !data.transcript?.trim()) {
            throw new Error(data.error || "Could not transcribe voice note.");
          }
          setCiNote((prev) =>
            prev ? `${prev} ${data.transcript!.trim()}` : data.transcript!.trim()
          );
          notify("Voice note added.");
        } catch (err) {
          notify(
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
      notify("Microphone permission denied.", "warn");
    }
  };

  const handleUseLastScan = () => {
    if (!selectedRecord) return;
    const latest = findLatestProblemScanForRecord(selectedRecord, scans);
    if (!latest) {
      notify(t.noMatchingScanNote, "warn");
      return;
    }
    const d = latest.diagnosis;
    const { activeIngredient, brandUsed } = splitIngredientAndBrand(
      d.active_ingredient_and_brands
    );
    const phiParsed = parsePhiDaysFromText(d.pre_harvest_interval);
    setTrDate(todayIso());
    setTrProblem(d.problem_name);
    setTrStage(
      d.growth_stage ||
        selectedRecord.manualGrowthStage ||
        estimateGrowthStage(
          selectedRecord.crop,
          getDaysSincePlanting(selectedRecord.plantingDate)
        )
    );
    setTrIngredient(activeIngredient);
    setTrBrand(brandUsed);
    setTrMethod(mapMethodFromScan(d.application_method));
    setTrArea(
      selectedRecord.sizeMode === "area"
        ? `${selectedRecord.sizeValue} ${selectedRecord.areaUnit || "ha"}`
        : `${selectedRecord.sizeValue} plants`
    );
    setTrNotes(d.product_and_dose_range || "");
    setTrPhiDays(phiParsed !== null ? String(phiParsed) : "");
    setTrScanId(latest.id);
    setTrBeforePhoto(latest.imageDataUrl);
    if (d.recommended_rate_value > 0) {
      setTrQty(String(d.recommended_rate_value));
    }
    notify(
      phiParsed === null
        ? "Filled from scan. Pre-harvest interval is blank — enter it from the product label."
        : "Filled from your last scan."
    );
  };

  const handleAddTreatment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRecord) return;
    const qtyNum = Number(trQty);
    if (!trProblem.trim() || !trIngredient.trim() || !Number.isFinite(qtyNum) || qtyNum <= 0) {
      return;
    }
    if (!ensureCanAddCrop()) return;
    const parsedPhi =
      trPhiDays.trim() !== "" && Number.isFinite(Number(trPhiDays)) && Number(trPhiDays) >= 0
        ? Math.round(Number(trPhiDays))
        : null;
    const safeHarvestDate =
      parsedPhi !== null ? addDaysToDate(trDate, parsedPhi) : undefined;

    const entry: CropTreatmentEntry = {
      id: uid("tr"),
      date: trDate,
      problemName: trProblem.trim(),
      growthStage:
        trStage.trim() ||
        selectedRecord.manualGrowthStage ||
        estimateGrowthStage(
          selectedRecord.crop,
          getDaysSincePlanting(selectedRecord.plantingDate)
        ),
      activeIngredient: trIngredient.trim(),
      brandUsed: trBrand.trim(),
      quantity: qtyNum,
      unit: trUnit,
      method: trMethod,
      areaTreated: trArea.trim(),
      notes: trNotes.trim(),
      phiDays: parsedPhi,
      safeHarvestDate,
      fromScanId: trScanId,
      beforePhotoDataUrl: trBeforePhoto,
      syncStatus: syncFlag,
    };

    updateSelected((r) => ({
      ...r,
      treatments: [entry, ...r.treatments].sort((a, b) =>
        b.date.localeCompare(a.date)
      ),
      linkedScanIds:
        trScanId && !r.linkedScanIds.includes(trScanId)
          ? [trScanId, ...r.linkedScanIds]
          : r.linkedScanIds,
    }));
    markCropAdded(entry.id);

    setTrProblem("");
    setTrIngredient("");
    setTrBrand("");
    setTrQty("");
    setTrPhiDays("");
    setTrNotes("");
    setTrScanId(undefined);
    setTrBeforePhoto(undefined);
    notify(
      safeHarvestDate
        ? `${t.phiWarningPrefix} ${safeHarvestDate}.`
        : t.phiMissingWarning,
      safeHarvestDate ? "ok" : "warn"
    );
  };

  const handleSaveOutcome = (treatmentId: string) => {
    const draft = outcomeDraft[treatmentId];
    if (!draft) return;
    updateSelected((r) => ({
      ...r,
      treatments: r.treatments.map((tr) =>
        tr.id === treatmentId
          ? {
              ...tr,
              outcome: draft.outcome,
              followUpDate: todayIso(),
              followUpNote: draft.note.trim() || undefined,
              afterPhotoDataUrl: draft.afterPhoto || tr.afterPhotoDataUrl,
              syncStatus: syncFlag,
            }
          : tr
      ),
    }));
    notify(t.saveOutcomeBtn);
  };

  const handleHarvestClose = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRecord) return;
    const qtyNum = Number(hvQty);
    if (!Number.isFinite(qtyNum) || qtyNum <= 0) return;
    if (!ensureCanAddCrop()) return;
    updateSelected((r) => ({
      ...r,
      status: "harvested",
      harvest: {
        harvestDate: hvDate,
        quantity: qtyNum,
        unit: hvUnit,
        quality: hvQuality,
        notes: hvNotes.trim() || undefined,
      },
    }));
    markCropAdded(`hv_${selectedRecord.id}_${hvDate}`);
    setHvQty("");
    setHvNotes("");
    setListFilter("past");
    notify(`${selectedRecord.crop} moved to ${t.pastCropsTab}.`);
  };

  const handleShareReport = async (rec: CropDossierRecord) => {
    const text = buildPlainReportText(rec, language);
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: `${t.compiledReportTitle} — ${rec.crop}`,
          text,
        });
        return;
      } catch {
        // Fallback to clipboard copy
      }
    }
    try {
      await navigator.clipboard?.writeText(text);
      notify("Crop report copied for sharing.");
    } catch {
      exportCropReportPdf(rec, language);
      notify("PDF downloaded for sharing.");
    }
  };

  const handleRestore = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const raw = await file.text();
      const parsed = parseCropRecordsBackup(raw);
      if (!parsed) {
        notify("Invalid backup file.", "warn");
        return;
      }
      onChangeRecords(parsed);
      setSelectedId(null);
      notify(`Restored ${parsed.length} crop record(s).`);
    } catch {
      notify("Could not read backup file.", "warn");
    }
  };

  // --- DETAIL VIEW ---
  if (selectedRecord) {
    const days = getDaysSincePlanting(
      selectedRecord.plantingDate,
      selectedRecord.harvest?.harvestDate
    );
    const currentStage =
      selectedRecord.manualGrowthStage ||
      estimateGrowthStage(selectedRecord.crop, days);
    const summary = buildTreatmentSummary(selectedRecord);
    const latestSafeHarvest = selectedRecord.treatments
      .map((tr) => tr.safeHarvestDate)
      .filter((d): d is string => Boolean(d))
      .sort()
      .pop();
    const hasUnknownPhi = selectedRecord.treatments.some(
      (tr) => tr.phiDays === null || tr.phiDays === undefined
    );

    const galleryPhotos: Array<{
      id: string;
      date: string;
      label: string;
      src: string;
    }> = [];
    if (selectedRecord.coverPhotoDataUrl) {
      galleryPhotos.push({
        id: "cover",
        date: selectedRecord.plantingDate,
        label: `${selectedRecord.crop} (${t.plantingDateLabel})`,
        src: selectedRecord.coverPhotoDataUrl,
      });
    }
    for (const ci of selectedRecord.checkIns) {
      if (ci.photoDataUrl) {
        galleryPhotos.push({
          id: ci.id,
          date: ci.date,
          label: ci.note || t.sectionCheckIns,
          src: ci.photoDataUrl,
        });
      }
    }
    for (const sc of attachedScans) {
      if (sc.imageDataUrl) {
        galleryPhotos.push({
          id: sc.id,
          date: sc.timestamp.slice(0, 10),
          label: `Scan: ${sc.diagnosis.problem_name}`,
          src: sc.imageDataUrl,
        });
      }
    }
    for (const tr of selectedRecord.treatments) {
      if (tr.beforePhotoDataUrl) {
        galleryPhotos.push({
          id: `${tr.id}_before`,
          date: tr.date,
          label: `${t.beforePhotoLabel}: ${tr.problemName}`,
          src: tr.beforePhotoDataUrl,
        });
      }
      if (tr.afterPhotoDataUrl) {
        galleryPhotos.push({
          id: `${tr.id}_after`,
          date: tr.followUpDate || tr.date,
          label: `${t.afterPhotoLabel}: ${tr.problemName}`,
          src: tr.afterPhotoDataUrl,
        });
      }
    }
    galleryPhotos.sort((a, b) => b.date.localeCompare(a.date));

    const headerSpeech = `${selectedRecord.crop}${selectedRecord.variety ? `, ${selectedRecord.variety}` : ""}. ${t.dayLabel} ${days}. ${t.stageLabel}: ${currentStage}. ${summary.problems.length} ${t.problemsFoundLabel.toLowerCase()}.`;

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 print:hidden">
          <button
            type="button"
            onClick={() => setSelectedId(null)}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-emerald-800 bg-[#0d1712] px-4 text-sm font-bold text-emerald-100 hover:bg-emerald-950"
          >
            <ArrowLeft className="h-4 w-4 text-emerald-400" />
            {t.backToList}
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <VoiceButton
              compact
              text={headerSpeech}
              language={language}
              isOnline={isOnline}
              label={t.listen}
            />
            {confirmDeleteId === selectedRecord.id ? (
              <div className="inline-flex items-center gap-1.5 rounded-xl border border-red-500/60 bg-red-950/70 px-3 py-1.5 text-xs">
                <span className="font-bold text-red-100">{t.confirmDelete}</span>
                <button
                  type="button"
                  onClick={() => {
                    onChangeRecords((prev) =>
                      prev.filter((r) => r.id !== selectedRecord.id)
                    );
                    setSelectedId(null);
                    setConfirmDeleteId(null);
                    notify("Record deleted.", "warn");
                  }}
                  className="rounded-lg bg-red-600 px-2.5 py-1 font-bold text-white"
                >
                  {t.deleteBtn}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDeleteId(null)}
                  className="rounded-lg border border-emerald-800 px-2.5 py-1 text-emerald-100"
                >
                  {t.cancelBtn}
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmDeleteId(selectedRecord.id)}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-red-900/60 bg-red-950/30 px-3.5 text-sm font-semibold text-red-200 hover:bg-red-950/60"
              >
                <Trash2 className="h-4 w-4" />
                {t.deleteBtn}
              </button>
            )}
          </div>
        </div>

        {toast && (
          <div
            role="status"
            className={`rounded-xl border px-4 py-3 text-sm font-semibold print:hidden ${
              toast.type === "warn"
                ? "border-amber-500/60 bg-amber-950/50 text-amber-100"
                : "border-emerald-500/60 bg-emerald-950/50 text-emerald-100"
            }`}
          >
            {toast.text}
          </div>
        )}

        <div className="print:hidden">
          <RecordLimitBanner
            language={language}
            planTier={planTier}
            usage={cropUsage}
            isBusy={isRecording || isTranscribing}
            onClaimFamilyAllowance={() =>
              setCropUsage(grantFamilyFarmAllowance("crop"))
            }
            onOpenUpgrade={onOpenUpgrade}
          />
        </div>

        {/* Record Hero + Treatment Summary at Top */}
        <section className="rounded-2xl border border-emerald-900/70 bg-[#0d1712] p-5 space-y-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-4">
              {selectedRecord.coverPhotoDataUrl ? (
                <img
                  src={selectedRecord.coverPhotoDataUrl}
                  alt={selectedRecord.crop}
                  className="h-20 w-20 rounded-xl object-cover border border-emerald-800 shrink-0"
                />
              ) : (
                <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl border border-emerald-800 bg-[#070d0a]">
                  <Sprout className="h-9 w-9 text-emerald-400" />
                </div>
              )}
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-display text-2xl font-bold text-emerald-50">
                    {selectedRecord.crop}
                    {selectedRecord.variety ? ` · ${selectedRecord.variety}` : ""}
                  </h2>
                  <span
                    className={`rounded-lg px-2.5 py-0.5 text-xs font-bold ${
                      selectedRecord.status === "harvested"
                        ? "bg-amber-950/60 border border-amber-500/40 text-amber-200"
                        : "bg-emerald-950 border border-emerald-500/40 text-emerald-200"
                    }`}
                  >
                    {selectedRecord.status === "harvested"
                      ? t.harvestedBadge
                      : t.activeBadge}
                  </span>
                  {selectedRecord.syncStatus === "pending" && (
                    <span className="inline-flex items-center gap-1 rounded-lg bg-amber-950/50 border border-amber-500/40 px-2 py-0.5 text-xs text-amber-200">
                      <WifiOff className="h-3 w-3" />
                      {t.pendingSyncBadge}
                    </span>
                  )}
                </div>
                <p className="mt-1 text-sm text-emerald-100/90">
                  {selectedRecord.farmName} · {selectedRecord.sectorId} ·{" "}
                  <strong>
                    {t.dayLabel} {days}
                  </strong>{" "}
                  · {currentStage}
                </p>
                <p className="mt-1 text-xs text-emerald-200/75">
                  {selectedRecord.sizeValue}{" "}
                  {selectedRecord.sizeMode === "area"
                    ? selectedRecord.areaUnit || "ha"
                    : "plants"}{" "}
                  · {t.waterSources[selectedRecord.waterSource]} ·{" "}
                  {selectedRecord.soilType || "-"} · {t.seedSourceLabel}:{" "}
                  {selectedRecord.seedSource || "-"}
                </p>
              </div>
            </div>
          </div>

          {/* Pre-harvest Safety Warnings */}
          {latestSafeHarvest && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-400/70 bg-amber-950/45 px-4 py-3 text-sm font-bold text-amber-100">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-amber-300 shrink-0" />
                <span>
                  {t.phiWarningPrefix} {latestSafeHarvest}
                </span>
              </div>
              <VoiceButton
                compact
                text={`${t.phiWarningPrefix} ${latestSafeHarvest}`}
                language={language}
                isOnline={isOnline}
                label={t.listen}
              />
            </div>
          )}
          {hasUnknownPhi && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-red-400/60 bg-red-950/40 px-4 py-3 text-sm font-semibold text-red-100">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-red-300 shrink-0" />
                <span>{t.phiMissingWarning}</span>
              </div>
              <VoiceButton
                compact
                text={t.phiMissingWarning}
                language={language}
                isOnline={isOnline}
                label={t.listen}
              />
            </div>
          )}

          {/* Treatment Summary at Top */}
          <div className="rounded-xl border border-emerald-900/80 bg-[#070d0a] p-4 space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-sm font-bold text-emerald-200">
                <FlaskConical className="h-4 w-4 text-emerald-400" />
                {t.treatmentSummaryTitle}
              </h3>
              <VoiceButton
                compact
                text={`${t.treatmentSummaryTitle}: ${summary.problems.length} ${t.problemsFoundLabel.toLowerCase()}, ${summary.products.length} ${t.productsUsedLabel.toLowerCase()}.`}
                language={language}
                isOnline={isOnline}
                label={t.listen}
              />
            </div>
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 text-sm">
              <div className="rounded-lg border border-emerald-900/70 bg-[#0d1712] p-3">
                <div className="text-xs text-emerald-300/80">{t.problemsFoundLabel}</div>
                <div className="mt-1 text-lg font-bold text-emerald-50">
                  {summary.problems.length}
                </div>
                <div className="text-xs text-emerald-200/75 truncate">
                  {summary.problems.join(", ") || "—"}
                </div>
              </div>
              <div className="rounded-lg border border-emerald-900/70 bg-[#0d1712] p-3">
                <div className="text-xs text-emerald-300/80">{t.productsUsedLabel}</div>
                <div className="mt-1 text-lg font-bold text-emerald-50">
                  {summary.products.length}
                </div>
                <div className="text-xs text-emerald-200/75 truncate">
                  {summary.products.join(", ") || "—"}
                </div>
              </div>
              <div className="rounded-lg border border-emerald-900/70 bg-[#0d1712] p-3">
                <div className="text-xs text-emerald-300/80">{t.totalQtyLabel}</div>
                <div className="mt-1 text-xs font-semibold text-emerald-100 space-y-0.5">
                  {summary.totalQuantities.length === 0
                    ? "—"
                    : summary.totalQuantities.slice(0, 3).map(([k, v]) => (
                        <div key={k}>
                          {v} × {k}
                        </div>
                      ))}
                </div>
              </div>
              <div className="rounded-lg border border-emerald-900/70 bg-[#0d1712] p-3">
                <div className="text-xs text-emerald-300/80">{t.outcomesLabel}</div>
                <div className="mt-1 text-xs font-semibold text-emerald-100 space-y-0.5">
                  <div>Recovered: {summary.outcomes.recovered}</div>
                  <div>Improving: {summary.outcomes.improving}</div>
                  <div>Not improving: {summary.outcomes.notImproving}</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Sub-section Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 print:hidden">
          {(
            [
              ["overview", t.autoAttachedScansLabel, Sparkles],
              ["timeline", t.sectionTimeline, Calendar],
              ["treatments", t.sectionTreatments, FlaskConical],
              ["gallery", t.sectionGallery, ImageIcon],
              ["report", t.sectionReport, FileText],
            ] as const
          ).map(([id, label, Icon]) => (
            <button
              key={id}
              type="button"
              onClick={() => setDetailSection(id)}
              className={`inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-xl border px-4 text-sm font-bold whitespace-nowrap ${
                detailSection === id
                  ? "border-emerald-400 bg-emerald-500/20 text-emerald-100"
                  : "border-emerald-900 bg-[#0d1712] text-emerald-200/80 hover:text-emerald-50"
              }`}
            >
              <Icon className="h-4 w-4 text-emerald-400" />
              {label}
            </button>
          ))}
        </div>

        {/* OVERVIEW / ATTACHED SCANS & WEEKLY CHECK-INS */}
        {detailSection === "overview" && (
          <div className="grid gap-4 lg:grid-cols-2">
            <section className="rounded-2xl border border-emerald-900/70 bg-[#0d1712] p-4 space-y-3">
              <h3 className="text-base font-bold text-emerald-50">
                {t.sectionCheckIns}
              </h3>
              <form onSubmit={handleAddCheckIn} className="space-y-3 text-sm">
                <input
                  type="date"
                  value={ciDate}
                  onChange={(e) => setCiDate(e.target.value)}
                  className="min-h-[44px] w-full rounded-xl border border-emerald-900 bg-[#070d0a] px-3 text-emerald-50"
                />
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => void handleToggleVoiceNote()}
                    disabled={isTranscribing}
                    className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-4 text-sm font-bold ${
                      isRecording
                        ? "border-amber-400 bg-amber-500/20 text-amber-100"
                        : isOnline
                          ? "border-emerald-500/60 bg-emerald-950/60 text-emerald-100"
                          : "border-emerald-900 bg-[#070d0a] text-emerald-300/60"
                    }`}
                  >
                    {isRecording ? (
                      <>
                        <Square className="h-4 w-4 fill-current text-amber-300" />
                        {t.stopVoiceBtn}
                      </>
                    ) : isOnline ? (
                      <>
                        <Mic className="h-4 w-4 text-emerald-400" />
                        {isTranscribing ? "..." : t.voiceNoteBtn}
                      </>
                    ) : (
                      <>
                        <MicOff className="h-4 w-4 text-amber-400" />
                        {t.offlineVoiceHint}
                      </>
                    )}
                  </button>
                  <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl border border-emerald-800 bg-[#070d0a] px-4 text-sm font-semibold text-emerald-100">
                    <Camera className="h-4 w-4 text-emerald-400" />
                    {t.photoLabel}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) =>
                        void handlePickPhoto(e.target.files?.[0], setCiPhoto)
                      }
                      className="hidden"
                    />
                  </label>
                </div>
                {ciPhoto && (
                  <img
                    src={ciPhoto}
                    alt="Preview"
                    className="h-24 w-24 rounded-xl object-cover border border-emerald-800"
                  />
                )}
                <textarea
                  rows={2}
                  value={ciNote}
                  onChange={(e) => setCiNote(e.target.value)}
                  placeholder={t.notesLabel}
                  className="w-full rounded-xl border border-emerald-900 bg-[#070d0a] p-3 text-emerald-50"
                />
                <button
                  type="submit"
                  className="min-h-[46px] w-full rounded-xl bg-emerald-500 font-bold text-slate-950 hover:bg-emerald-400"
                >
                  {t.addCheckInBtn}
                </button>
              </form>

              <div className="space-y-2.5 pt-2">
                {selectedRecord.checkIns.map((ci) => (
                  <div
                    key={ci.id}
                    className="flex flex-wrap items-start justify-between gap-2 rounded-xl border border-emerald-900 bg-[#070d0a] p-3"
                  >
                    <div className="flex gap-3">
                      {ci.photoDataUrl && (
                        <img
                          src={ci.photoDataUrl}
                          alt={ci.note}
                          className="h-14 w-14 rounded-lg object-cover border border-emerald-800"
                        />
                      )}
                      <div>
                        <div className="text-xs font-mono text-emerald-400">
                          {ci.date}
                          {ci.syncStatus === "pending" ? ` · ${t.pendingSyncBadge}` : ""}
                        </div>
                        <p className="text-sm text-emerald-50">{ci.note || "—"}</p>
                      </div>
                    </div>
                    <VoiceButton
                      compact
                      text={`${ci.date}. ${ci.note}`}
                      language={language}
                      isOnline={isOnline}
                      label={t.listen}
                    />
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-2xl border border-emerald-900/70 bg-[#0d1712] p-4 space-y-3">
              <h3 className="text-base font-bold text-emerald-50">
                {t.autoAttachedScansLabel} ({attachedScans.length})
              </h3>
              {attachedScans.length === 0 ? (
                <p className="text-sm text-emerald-200/75">
                  Scans from TAB 01 matching {selectedRecord.crop} /{" "}
                  {selectedRecord.sectorId} appear here automatically.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {attachedScans.map((sc) => (
                    <div
                      key={sc.id}
                      className="flex flex-wrap items-start justify-between gap-2 rounded-xl border border-emerald-900 bg-[#070d0a] p-3"
                    >
                      <div className="flex gap-3">
                        {sc.imageDataUrl && (
                          <img
                            src={sc.imageDataUrl}
                            alt={sc.diagnosis.problem_name}
                            className="h-14 w-14 rounded-lg object-cover border border-emerald-800"
                          />
                        )}
                        <div>
                          <div className="text-sm font-bold text-emerald-50">
                            {sc.diagnosis.problem_name}
                          </div>
                          <div className="text-xs text-emerald-200/80">
                            {sc.timestamp.slice(0, 10)} · {sc.sectorId} ·{" "}
                            {sc.diagnosis.problem_type}
                          </div>
                          {sc.recoveryOutcome && (
                            <div className="text-xs font-bold text-emerald-300">
                              {formatRecoveryOutcome(sc.recoveryOutcome, language)}
                            </div>
                          )}
                        </div>
                      </div>
                      <VoiceButton
                        compact
                        text={`${sc.diagnosis.problem_name}. ${sc.diagnosis.active_ingredient_and_brands}`}
                        language={language}
                        isOnline={isOnline}
                        label={t.listen}
                      />
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {/* TIMELINE */}
        {detailSection === "timeline" && (
          <section className="rounded-2xl border border-emerald-900/70 bg-[#0d1712] p-4 space-y-4">
            <h3 className="text-base font-bold text-emerald-50">
              {t.sectionTimeline}
            </h3>
            <form
              onSubmit={handleAddActivity}
              className="grid gap-3 sm:grid-cols-3 text-sm"
            >
              <input
                type="date"
                value={actDate}
                onChange={(e) => setActDate(e.target.value)}
                className="min-h-[44px] rounded-xl border border-emerald-900 bg-[#070d0a] px-3 text-emerald-50"
              />
              <select
                value={actType}
                onChange={(e) => setActType(e.target.value as CropActivityType)}
                className="min-h-[44px] rounded-xl border border-emerald-900 bg-[#070d0a] px-3 text-emerald-50"
              >
                {ACTIVITY_TYPES.map((typeKey) => (
                  <option key={typeKey} value={typeKey}>
                    {t.activities[typeKey]}
                  </option>
                ))}
              </select>
              <input
                placeholder={t.notesLabel}
                value={actNotes}
                onChange={(e) => setActNotes(e.target.value)}
                className="min-h-[44px] rounded-xl border border-emerald-900 bg-[#070d0a] px-3 text-emerald-50"
              />
              <button
                type="submit"
                className="sm:col-span-3 min-h-[46px] rounded-xl bg-emerald-500 font-bold text-slate-950 hover:bg-emerald-400"
              >
                {t.addActivityBtn}
              </button>
            </form>

            <div className="space-y-2.5">
              {selectedRecord.activities.map((a) => (
                <div
                  key={a.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-900 bg-[#070d0a] p-3"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs text-emerald-400">
                        {a.date}
                      </span>
                      <strong className="text-sm text-emerald-50">
                        {t.activities[a.type]}
                      </strong>
                    </div>
                    {a.notes && (
                      <p className="mt-0.5 text-sm text-emerald-200/85">
                        {a.notes}
                      </p>
                    )}
                  </div>
                  <VoiceButton
                    compact
                    text={`${a.date}. ${t.activities[a.type]}. ${a.notes}`}
                    language={language}
                    isOnline={isOnline}
                    label={t.listen}
                  />
                </div>
              ))}
            </div>
          </section>
        )}

        {/* CHEMICAL & TREATMENT RECORD */}
        {detailSection === "treatments" && (
          <div className="space-y-4">
            <section className="rounded-2xl border border-emerald-900/70 bg-[#0d1712] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-base font-bold text-emerald-50">
                  {t.sectionTreatments}
                </h3>
                <button
                  type="button"
                  onClick={handleUseLastScan}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-amber-400/60 bg-amber-950/40 px-4 text-sm font-bold text-amber-100 hover:bg-amber-950/70"
                >
                  <Sparkles className="h-4 w-4 text-amber-300" />
                  {t.useLastScanBtn}
                </button>
              </div>

              <form
                onSubmit={handleAddTreatment}
                className="grid gap-3 sm:grid-cols-2 text-sm"
              >
                <input
                  type="date"
                  value={trDate}
                  onChange={(e) => setTrDate(e.target.value)}
                  className="min-h-[44px] rounded-xl border border-emerald-900 bg-[#070d0a] px-3 text-emerald-50"
                />
                <input
                  required
                  placeholder={t.problemNameLabel}
                  value={trProblem}
                  onChange={(e) => setTrProblem(e.target.value)}
                  className="min-h-[44px] rounded-xl border border-emerald-900 bg-[#070d0a] px-3 text-emerald-50"
                />
                <input
                  placeholder={t.stageLabel}
                  value={trStage}
                  onChange={(e) => setTrStage(e.target.value)}
                  className="min-h-[44px] rounded-xl border border-emerald-900 bg-[#070d0a] px-3 text-emerald-50"
                />
                <input
                  required
                  placeholder={t.activeIngredientLabel}
                  value={trIngredient}
                  onChange={(e) => setTrIngredient(e.target.value)}
                  className="min-h-[44px] rounded-xl border border-emerald-900 bg-[#070d0a] px-3 text-emerald-50"
                />
                <input
                  placeholder={t.brandUsedLabel}
                  value={trBrand}
                  onChange={(e) => setTrBrand(e.target.value)}
                  className="min-h-[44px] rounded-xl border border-emerald-900 bg-[#070d0a] px-3 text-emerald-50"
                />
                <div className="flex gap-2">
                  <input
                    required
                    type="number"
                    step="0.01"
                    min="0.01"
                    placeholder={t.quantityLabel}
                    value={trQty}
                    onChange={(e) => setTrQty(e.target.value)}
                    className="w-2/3 min-h-[44px] rounded-xl border border-emerald-900 bg-[#070d0a] px-3 text-emerald-50"
                  />
                  <select
                    value={trUnit}
                    onChange={(e) => setTrUnit(e.target.value)}
                    className="w-1/3 min-h-[44px] rounded-xl border border-emerald-900 bg-[#070d0a] px-2 text-emerald-50"
                  >
                    {TREATMENT_UNITS.map((u) => (
                      <option key={u} value={u}>
                        {u}
                      </option>
                    ))}
                  </select>
                </div>
                <select
                  value={trMethod}
                  onChange={(e) =>
                    setTrMethod(e.target.value as CropTreatmentMethod)
                  }
                  className="min-h-[44px] rounded-xl border border-emerald-900 bg-[#070d0a] px-3 text-emerald-50"
                >
                  {TREATMENT_METHODS.map((m) => (
                    <option key={m} value={m}>
                      {t.methods[m]}
                    </option>
                  ))}
                </select>
                <input
                  placeholder={t.areaTreatedLabel}
                  value={trArea}
                  onChange={(e) => setTrArea(e.target.value)}
                  className="min-h-[44px] rounded-xl border border-emerald-900 bg-[#070d0a] px-3 text-emerald-50"
                />
                <div className="sm:col-span-2 rounded-xl border border-amber-500/40 bg-amber-950/25 p-3 space-y-1.5">
                  <label className="block text-xs font-bold text-amber-200">
                    {t.phiLabel}
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="180"
                    placeholder={t.phiUnknownPlaceholder}
                    value={trPhiDays}
                    onChange={(e) => setTrPhiDays(e.target.value)}
                    className="min-h-[44px] w-full rounded-xl border border-amber-500/50 bg-[#070d0a] px-3 text-emerald-50"
                  />
                  {trPhiDays.trim() !== "" && Number(trPhiDays) >= 0 ? (
                    <p className="text-sm font-bold text-amber-200">
                      {t.phiWarningPrefix}{" "}
                      {addDaysToDate(trDate, Number(trPhiDays))}
                    </p>
                  ) : (
                    <p className="text-xs font-semibold text-red-200">
                      {t.phiMissingWarning}
                    </p>
                  )}
                </div>
                <input
                  placeholder={t.notesLabel}
                  value={trNotes}
                  onChange={(e) => setTrNotes(e.target.value)}
                  className="sm:col-span-2 min-h-[44px] rounded-xl border border-emerald-900 bg-[#070d0a] px-3 text-emerald-50"
                />
                <label className="sm:col-span-2 flex items-center gap-3 text-sm text-emerald-100">
                  <span>{t.beforePhotoLabel}:</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) =>
                      void handlePickPhoto(e.target.files?.[0], setTrBeforePhoto)
                    }
                    className="text-xs"
                  />
                </label>
                <button
                  type="submit"
                  className="sm:col-span-2 min-h-[46px] rounded-xl bg-emerald-500 font-bold text-slate-950 hover:bg-emerald-400"
                >
                  {t.addTreatmentBtn}
                </button>
              </form>
            </section>

            {/* Treatment entries + Follow-up Outcome */}
            <div className="space-y-3">
              {selectedRecord.treatments.map((tr) => {
                const draft = outcomeDraft[tr.id] || {
                  outcome: tr.outcome || ("Improving" as RecoveryOutcome),
                  note: tr.followUpNote || "",
                };
                return (
                  <div
                    key={tr.id}
                    className="rounded-2xl border border-emerald-900/80 bg-[#0d1712] p-4 space-y-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <strong className="text-base text-emerald-50">
                            {tr.problemName}
                          </strong>
                          {tr.outcome && (
                            <span className="rounded-lg border border-emerald-500/50 bg-emerald-950 px-2.5 py-0.5 text-xs font-bold text-emerald-200">
                              {formatRecoveryOutcome(tr.outcome, language)}
                            </span>
                          )}
                        </div>
                        <div className="mt-1 text-sm text-emerald-100">
                          {tr.activeIngredient}
                          {tr.brandUsed ? ` (e.g. ${tr.brandUsed})` : ""} ·{" "}
                          <strong>
                            {tr.quantity} {tr.unit}
                          </strong>{" "}
                          · {t.methods[tr.method]}
                        </div>
                        <div className="text-xs text-emerald-200/80">
                          {tr.date} · {tr.growthStage}
                          {tr.areaTreated ? ` · ${tr.areaTreated}` : ""}
                        </div>
                      </div>
                      <VoiceButton
                        compact
                        text={`${tr.problemName}. ${tr.activeIngredient}. ${tr.quantity} ${tr.unit}. ${
                          tr.safeHarvestDate
                            ? `${t.phiWarningPrefix} ${tr.safeHarvestDate}.`
                            : t.phiMissingWarning
                        }`}
                        language={language}
                        isOnline={isOnline}
                        label={t.listen}
                      />
                    </div>

                    {tr.safeHarvestDate ? (
                      <div className="rounded-xl border border-amber-400/60 bg-amber-950/40 px-3 py-2 text-sm font-bold text-amber-100">
                        {t.phiWarningPrefix} {tr.safeHarvestDate} ({tr.phiDays}d)
                      </div>
                    ) : (
                      <div className="rounded-xl border border-red-400/50 bg-red-950/35 px-3 py-2 text-xs font-semibold text-red-100">
                        {t.phiMissingWarning}
                      </div>
                    )}

                    {(tr.beforePhotoDataUrl || tr.afterPhotoDataUrl) && (
                      <div className="flex flex-wrap gap-3">
                        {tr.beforePhotoDataUrl && (
                          <div className="space-y-1">
                            <span className="text-xs font-semibold text-emerald-300">
                              {t.beforePhotoLabel}
                            </span>
                            <img
                              src={tr.beforePhotoDataUrl}
                              alt="Before"
                              className="h-24 w-24 rounded-xl object-cover border border-emerald-800"
                            />
                          </div>
                        )}
                        {tr.afterPhotoDataUrl && (
                          <div className="space-y-1">
                            <span className="text-xs font-semibold text-emerald-300">
                              {t.afterPhotoLabel}
                            </span>
                            <img
                              src={tr.afterPhotoDataUrl}
                              alt="After"
                              className="h-24 w-24 rounded-xl object-cover border border-emerald-800"
                            />
                          </div>
                        )}
                      </div>
                    )}

                    <div className="grid gap-2 border-t border-emerald-900/60 pt-3 sm:grid-cols-3 text-sm">
                      <select
                        value={draft.outcome}
                        onChange={(e) =>
                          setOutcomeDraft((p) => ({
                            ...p,
                            [tr.id]: {
                              ...draft,
                              outcome: e.target.value as RecoveryOutcome,
                            },
                          }))
                        }
                        className="min-h-[42px] rounded-xl border border-emerald-900 bg-[#070d0a] px-3 text-emerald-50"
                      >
                        <option value="Recovered">
                          {formatRecoveryOutcome("Recovered", language)}
                        </option>
                        <option value="Improving">
                          {formatRecoveryOutcome("Improving", language)}
                        </option>
                        <option value="Not improving">
                          {formatRecoveryOutcome("Not improving", language)}
                        </option>
                      </select>
                      <label className="inline-flex min-h-[42px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-emerald-800 bg-[#070d0a] px-3 text-xs font-semibold text-emerald-100">
                        <Camera className="h-4 w-4 text-emerald-400" />
                        {t.afterPhotoLabel}
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) =>
                            void handlePickPhoto(e.target.files?.[0], (url) =>
                              setOutcomeDraft((p) => ({
                                ...p,
                                [tr.id]: { ...draft, afterPhoto: url },
                              }))
                            )
                          }
                          className="hidden"
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => handleSaveOutcome(tr.id)}
                        className="min-h-[42px] rounded-xl bg-emerald-500 font-bold text-slate-950"
                      >
                        {t.saveOutcomeBtn}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* GALLERY */}
        {detailSection === "gallery" && (
          <section className="rounded-2xl border border-emerald-900/70 bg-[#0d1712] p-4 space-y-3">
            <h3 className="text-base font-bold text-emerald-50">
              {t.sectionGallery} ({galleryPhotos.length})
            </h3>
            {galleryPhotos.length === 0 ? (
              <p className="text-sm text-emerald-200/75">
                Add photos in check-ins, treatments, or Optical Scanner to see
                your crop grow over time.
              </p>
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {galleryPhotos.map((ph) => (
                  <div
                    key={ph.id}
                    className="overflow-hidden rounded-xl border border-emerald-900 bg-[#070d0a]"
                  >
                    <img
                      src={ph.src}
                      alt={ph.label}
                      className="h-40 w-full object-cover"
                    />
                    <div className="p-2.5 text-xs">
                      <div className="font-mono text-emerald-400">{ph.date}</div>
                      <div className="text-emerald-50 truncate">{ph.label}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* COMPILED CROP REPORT + HARVEST & CLOSE */}
        {detailSection === "report" && (
          <div className="space-y-4">
            <section className="rounded-2xl border border-emerald-900/70 bg-[#0d1712] p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
                <h3 className="font-display text-lg font-bold text-emerald-50">
                  {t.compiledReportTitle}
                </h3>
                <div className="flex flex-wrap gap-2">
                  <VoiceButton
                    compact
                    text={buildPlainReportText(selectedRecord, language)}
                    language={language}
                    isOnline={isOnline}
                    label={t.listen}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      exportCropReportPdf(selectedRecord, language);
                      notify("PDF exported.");
                    }}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-emerald-500 px-4 text-sm font-bold text-slate-950 hover:bg-emerald-400"
                  >
                    <Download className="h-4 w-4" />
                    {t.exportPdfBtn}
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleShareReport(selectedRecord)}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-emerald-700 bg-[#070d0a] px-4 text-sm font-bold text-emerald-100"
                  >
                    <Share2 className="h-4 w-4 text-emerald-400" />
                    {t.shareBtn}
                  </button>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-emerald-700 bg-[#070d0a] px-4 text-sm font-bold text-emerald-100"
                  >
                    <Printer className="h-4 w-4 text-emerald-400" />
                    {t.printBtn}
                  </button>
                </div>
              </div>

              <pre className="whitespace-pre-wrap rounded-xl border border-emerald-900 bg-[#070d0a] p-4 font-sans text-sm leading-relaxed text-emerald-50">
                {buildPlainReportText(selectedRecord, language)}
              </pre>
            </section>

            {/* Harvest & Close */}
            <section className="rounded-2xl border border-emerald-900/70 bg-[#0d1712] p-5 space-y-3 print:hidden">
              <h3 className="flex items-center gap-2 font-display text-base font-bold text-emerald-50">
                <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                {t.harvestCloseTitle}
              </h3>

              {selectedRecord.status === "harvested" && selectedRecord.harvest ? (
                <div className="space-y-3">
                  <p className="text-sm text-emerald-100">
                    {t.harvestDateLabel}:{" "}
                    <strong>{selectedRecord.harvest.harvestDate}</strong> ·{" "}
                    {selectedRecord.harvest.quantity}{" "}
                    {selectedRecord.harvest.unit} ·{" "}
                    <strong>{selectedRecord.harvest.quality}</strong>
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      updateSelected((r) => ({ ...r, status: "active" }))
                    }
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-emerald-700 bg-[#070d0a] px-4 text-sm font-bold text-emerald-100"
                  >
                    <RotateCcw className="h-4 w-4 text-emerald-400" />
                    {t.reopenRecordBtn}
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={handleHarvestClose}
                  className="grid gap-3 sm:grid-cols-2 text-sm"
                >
                  <input
                    type="date"
                    value={hvDate}
                    onChange={(e) => setHvDate(e.target.value)}
                    className="min-h-[44px] rounded-xl border border-emerald-900 bg-[#070d0a] px-3 text-emerald-50"
                  />
                  <div className="flex gap-2">
                    <input
                      required
                      type="number"
                      step="0.1"
                      min="0.1"
                      placeholder={t.harvestQtyLabel}
                      value={hvQty}
                      onChange={(e) => setHvQty(e.target.value)}
                      className="w-2/3 min-h-[44px] rounded-xl border border-emerald-900 bg-[#070d0a] px-3 text-emerald-50"
                    />
                    <select
                      value={hvUnit}
                      onChange={(e) => setHvUnit(e.target.value as HarvestUnit)}
                      className="w-1/3 min-h-[44px] rounded-xl border border-emerald-900 bg-[#070d0a] px-2 text-emerald-50"
                    >
                      {HARVEST_UNITS.map((u) => (
                        <option key={u} value={u}>
                          {u}
                        </option>
                      ))}
                    </select>
                  </div>
                  <select
                    value={hvQuality}
                    onChange={(e) =>
                      setHvQuality(e.target.value as CropHarvestQuality)
                    }
                    className="min-h-[44px] rounded-xl border border-emerald-900 bg-[#070d0a] px-3 text-emerald-50"
                  >
                    {HARVEST_QUALITIES.map((q) => (
                      <option key={q} value={q}>
                        {q}
                      </option>
                    ))}
                  </select>
                  <input
                    placeholder={t.notesLabel}
                    value={hvNotes}
                    onChange={(e) => setHvNotes(e.target.value)}
                    className="min-h-[44px] rounded-xl border border-emerald-900 bg-[#070d0a] px-3 text-emerald-50"
                  />
                  <button
                    type="submit"
                    className="sm:col-span-2 min-h-[46px] rounded-xl bg-amber-500 font-bold text-slate-950 hover:bg-amber-400"
                  >
                    {t.closeHarvestBtn}
                  </button>
                </form>
              )}
            </section>
          </div>
        )}
      </div>
    );
  }

  // --- LIST & CREATE VIEW ---
  return (
    <div className="space-y-4">
      <RecordLimitBanner
        language={language}
        planTier={planTier}
        usage={cropUsage}
        isBusy={showNewForm || isRecording || isTranscribing}
        onClaimFamilyAllowance={() =>
          setCropUsage(grantFamilyFarmAllowance("crop"))
        }
        onOpenUpgrade={onOpenUpgrade}
      />

      <section className="rounded-2xl border border-emerald-900/70 bg-[#0d1712] p-5 space-y-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <ClipboardList className="h-6 w-6 text-emerald-400" />
              <h2 className="font-display text-xl font-bold text-emerald-50">
                {t.title}
              </h2>
              <span className="rounded-lg border border-emerald-800 bg-[#070d0a] px-2.5 py-0.5 text-xs font-bold text-emerald-300">
                {activeRecords.length} active{planTier === "PRO" ? " · PRO" : ""}
              </span>
            </div>
            <p className="mt-1 text-sm text-emerald-100/85">{t.subtitle}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleOpenNewForm}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-emerald-500 px-4 text-sm font-bold text-slate-950 hover:bg-emerald-400"
            >
              <Plus className="h-4 w-4" />
              {t.newRecordBtn}
            </button>
            <button
              type="button"
              onClick={() => {
                downloadCropRecordsBackup(records);
                notify("Backup file downloaded.");
              }}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-emerald-700 bg-[#070d0a] px-4 text-sm font-semibold text-emerald-100"
            >
              <Download className="h-4 w-4 text-emerald-400" />
              {t.backupNow}
            </button>
            <button
              type="button"
              onClick={() => restoreRef.current?.click()}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-emerald-700 bg-[#070d0a] px-4 text-sm font-semibold text-emerald-100"
            >
              <Upload className="h-4 w-4 text-emerald-400" />
              {t.restore}
            </button>
            <input
              ref={restoreRef}
              type="file"
              accept=".json,application/json"
              onChange={(e) => void handleRestore(e)}
              className="hidden"
            />
          </div>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="inline-flex rounded-xl border border-emerald-900 bg-[#070d0a] p-1">
            <button
              type="button"
              onClick={() => setListFilter("active")}
              className={`min-h-[40px] rounded-lg px-4 text-sm font-bold ${
                listFilter === "active"
                  ? "bg-emerald-500 text-slate-950"
                  : "text-emerald-200"
              }`}
            >
              {t.activeCropsTab} ({activeRecords.length})
            </button>
            <button
              type="button"
              onClick={() => setListFilter("past")}
              className={`min-h-[40px] rounded-lg px-4 text-sm font-bold ${
                listFilter === "past"
                  ? "bg-amber-500 text-slate-950"
                  : "text-emerald-200"
              }`}
            >
              {t.pastCropsTab} ({pastRecords.length})
            </button>
          </div>

          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="min-h-[44px] w-full rounded-xl border border-emerald-900 bg-[#070d0a] pl-9 pr-9 text-sm text-emerald-50 placeholder:text-emerald-300/45"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-emerald-300"
                aria-label="Clear"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </section>

      {toast && (
        <div
          role="status"
          className={`rounded-xl border px-4 py-3 text-sm font-semibold ${
            toast.type === "warn"
              ? "border-amber-500/60 bg-amber-950/50 text-amber-100"
              : "border-emerald-500/60 bg-emerald-950/50 text-emerald-100"
          }`}
        >
          {toast.text}
        </div>
      )}

      {showNewForm && (
        <section className="rounded-2xl border border-emerald-500/50 bg-[#0d1712] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-bold text-emerald-50">
              {t.newRecordBtn}
            </h3>
            <button
              type="button"
              onClick={() => setShowNewForm(false)}
              className="rounded-lg border border-emerald-800 px-3 py-1.5 text-sm text-emerald-200"
            >
              {t.cancelBtn}
            </button>
          </div>
          <form onSubmit={handleCreateRecord} className="grid gap-3 sm:grid-cols-2 text-sm">
            <label className="space-y-1">
              <span className="text-xs font-bold text-emerald-200">Crop</span>
              <select
                value={newCrop}
                onChange={(e) =>
                  setNewCrop(e.target.value as Exclude<CropOption, "Auto">)
                }
                className="min-h-[44px] w-full rounded-xl border border-emerald-900 bg-[#070d0a] px-3 text-emerald-50"
              >
                {HARVEST_CROP_OPTIONS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-1">
              <span className="text-xs font-bold text-emerald-200">
                {t.varietyLabel}
              </span>
              <input
                value={newVariety}
                onChange={(e) => setNewVariety(e.target.value)}
                placeholder="e.g. Oba Super 2"
                className="min-h-[44px] w-full rounded-xl border border-emerald-900 bg-[#070d0a] px-3 text-emerald-50"
              />
            </label>
            <label className="space-y-1">
              <span className="text-xs font-bold text-emerald-200">
                {t.farmLabel}
              </span>
              <select
                value={newFarmId}
                onChange={(e) => {
                  const id = e.target.value;
                  setNewFarmId(id);
                  const found = farms.find((f) => f.id === id);
                  if (found?.sectors[0]) setNewSectorId(found.sectors[0].sectorId);
                }}
                className="min-h-[44px] w-full rounded-xl border border-emerald-900 bg-[#070d0a] px-3 text-emerald-50"
              >
                {farms.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-1">
              <span className="text-xs font-bold text-emerald-200">
                {t.sectorLabel}
              </span>
              <input
                required
                value={newSectorId}
                onChange={(e) => setNewSectorId(e.target.value)}
                placeholder="SEC-A1"
                className="min-h-[44px] w-full rounded-xl border border-emerald-900 bg-[#070d0a] px-3 text-emerald-50"
              />
            </label>
            <label className="space-y-1">
              <span className="text-xs font-bold text-emerald-200">
                {t.plantingDateLabel}
              </span>
              <input
                required
                type="date"
                value={newPlantingDate}
                onChange={(e) => setNewPlantingDate(e.target.value)}
                className="min-h-[44px] w-full rounded-xl border border-emerald-900 bg-[#070d0a] px-3 text-emerald-50"
              />
            </label>
            <div className="space-y-1">
              <span className="text-xs font-bold text-emerald-200">
                {t.sizeModeArea} / {t.sizeModePlants}
              </span>
              <div className="flex gap-2">
                <select
                  value={newSizeMode}
                  onChange={(e) =>
                    setNewSizeMode(e.target.value as "area" | "plants")
                  }
                  className="min-h-[44px] rounded-xl border border-emerald-900 bg-[#070d0a] px-2 text-emerald-50"
                >
                  <option value="area">{t.sizeModeArea}</option>
                  <option value="plants">{t.sizeModePlants}</option>
                </select>
                <input
                  required
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={newSizeValue}
                  onChange={(e) => setNewSizeValue(e.target.value)}
                  className="min-h-[44px] flex-1 rounded-xl border border-emerald-900 bg-[#070d0a] px-3 text-emerald-50"
                />
                {newSizeMode === "area" && (
                  <select
                    value={newAreaUnit}
                    onChange={(e) =>
                      setNewAreaUnit(e.target.value as "ha" | "m2")
                    }
                    className="min-h-[44px] rounded-xl border border-emerald-900 bg-[#070d0a] px-2 text-emerald-50"
                  >
                    <option value="ha">ha</option>
                    <option value="m2">m²</option>
                  </select>
                )}
              </div>
            </div>
            <label className="space-y-1">
              <span className="text-xs font-bold text-emerald-200">
                {t.seedSourceLabel}
              </span>
              <input
                value={newSeedSource}
                onChange={(e) => setNewSeedSource(e.target.value)}
                placeholder="e.g. Certified agro-dealer"
                className="min-h-[44px] w-full rounded-xl border border-emerald-900 bg-[#070d0a] px-3 text-emerald-50"
              />
            </label>
            <label className="space-y-1">
              <span className="text-xs font-bold text-emerald-200">
                {t.soilTypeLabel}
              </span>
              <input
                value={newSoilType}
                onChange={(e) => setNewSoilType(e.target.value)}
                placeholder="Loamy / Sandy / Clay"
                className="min-h-[44px] w-full rounded-xl border border-emerald-900 bg-[#070d0a] px-3 text-emerald-50"
              />
            </label>
            <label className="space-y-1">
              <span className="text-xs font-bold text-emerald-200">
                {t.waterSourceLabel}
              </span>
              <select
                value={newWaterSource}
                onChange={(e) =>
                  setNewWaterSource(e.target.value as CropWaterSource)
                }
                className="min-h-[44px] w-full rounded-xl border border-emerald-900 bg-[#070d0a] px-3 text-emerald-50"
              >
                {WATER_SOURCES.map((w) => (
                  <option key={w} value={w}>
                    {t.waterSources[w]}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-1">
              <span className="text-xs font-bold text-emerald-200">
                {t.photoLabel}
              </span>
              <input
                type="file"
                accept="image/*"
                onChange={(e) =>
                  void handlePickPhoto(e.target.files?.[0], setNewPhoto)
                }
                className="block w-full text-xs text-emerald-200"
              />
            </label>
            <button
              type="submit"
              className="sm:col-span-2 min-h-[48px] rounded-xl bg-emerald-500 text-base font-bold text-slate-950 hover:bg-emerald-400"
            >
              {t.saveBtn}
            </button>
          </form>
        </section>
      )}

      {/* Record Cards */}
      {visibleList.length === 0 ? (
        <div className="rounded-2xl border border-emerald-900/70 bg-[#0d1712] p-8 text-center text-sm text-emerald-200/80">
          {listFilter === "active" ? t.noActiveRecords : t.noPastRecords}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visibleList.map((rec) => {
            const days = getDaysSincePlanting(
              rec.plantingDate,
              rec.harvest?.harvestDate
            );
            const stage =
              rec.manualGrowthStage || estimateGrowthStage(rec.crop, days);
            const summary = buildTreatmentSummary(rec);
            const speech = `${rec.crop}${rec.variety ? `, ${rec.variety}` : ""}. ${t.dayLabel} ${days}. ${stage}. ${summary.problems.length} ${t.problemsFoundLabel.toLowerCase()}.`;
            return (
              <div
                key={rec.id}
                className="flex flex-col justify-between gap-3 rounded-2xl border border-emerald-900/70 bg-[#0d1712] p-4 transition-colors hover:border-emerald-500/60"
              >
                <div
                  onClick={() => {
                    setSelectedId(rec.id);
                    setDetailSection("overview");
                  }}
                  className="cursor-pointer space-y-3"
                >
                  <div className="flex items-start gap-3">
                    {rec.coverPhotoDataUrl ? (
                      <img
                        src={rec.coverPhotoDataUrl}
                        alt={rec.crop}
                        className="h-16 w-16 rounded-xl object-cover border border-emerald-800 shrink-0"
                      />
                    ) : (
                      <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border border-emerald-800 bg-[#070d0a]">
                        <Sprout className="h-8 w-8 text-emerald-400" />
                      </div>
                    )}
                    <div className="min-w-0">
                      <h3 className="truncate font-display text-lg font-bold text-emerald-50">
                        {rec.crop}
                      </h3>
                      {rec.variety && (
                        <div className="truncate text-xs text-emerald-200/80">
                          {rec.variety}
                        </div>
                      )}
                      <div className="mt-1 inline-flex items-center gap-1.5 rounded-lg border border-emerald-700/70 bg-emerald-950/60 px-2 py-0.5 text-xs font-bold text-emerald-200">
                        {t.dayLabel} {days}
                      </div>
                    </div>
                  </div>
                  <div className="text-sm text-emerald-100">
                    <strong>{t.stageLabel}:</strong> {stage}
                  </div>
                  <div className="text-xs text-emerald-200/80">
                    {rec.farmName} · {rec.sectorId} · {rec.treatments.length}{" "}
                    treatments · {rec.checkIns.length} check-ins
                  </div>
                  {rec.harvest && (
                    <div className="rounded-lg border border-amber-500/40 bg-amber-950/35 px-2.5 py-1.5 text-xs font-bold text-amber-200">
                      {t.harvestedBadge}: {rec.harvest.quantity}{" "}
                      {rec.harvest.unit} ({rec.harvest.quality})
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-emerald-900/60 pt-3">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedId(rec.id);
                      setDetailSection("overview");
                    }}
                    className="min-h-[40px] flex-1 rounded-xl border border-emerald-700 bg-[#070d0a] px-3 text-xs font-bold text-emerald-100 hover:bg-emerald-950"
                  >
                    Open Record
                  </button>
                  <VoiceButton
                    compact
                    text={speech}
                    language={language}
                    isOnline={isOnline}
                    label={t.listen}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
