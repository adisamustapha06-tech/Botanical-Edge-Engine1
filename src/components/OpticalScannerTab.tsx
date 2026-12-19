import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  AlertTriangle,
  BookOpen,
  Camera,
  CheckCircle2,
  ClipboardList,
  Clock,
  Flag,
  FlaskConical,
  HelpCircle,
  Loader2,
  RefreshCw,
  ScanLine,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Sprout,
  Upload,
  WifiOff,
  X,
} from "lucide-react";
import {
  CROP_OPTIONS,
  UI_COPY,
  formatConfidence,
  formatProblemType,
  formatRecoveryOutcome,
} from "../data/i18n";
import { DEMO_SAMPLES, type DemoSampleItem } from "../data/demoSamples";
import type {
  CropOption,
  FarmContext,
  GlossaryByLanguage,
  LanguageCode,
  OfflineModelInfo,
  PlanTier,
  QueuedOfflineScan,
  ScanRecord,
  TeamWorker,
} from "../types/bee";
import {
  captureVideoFrame,
  prepareFileImage,
  svgDataUrlToJpeg,
} from "../utils/imageHelper";
import testMaizeLeafUrl from "../assets/images/test_maize_leaf_1797676187693.jpg";
import {
  FAMILY_SCAN_EXTRA_ALLOWANCE,
  WEEKLY_SCAN_LIMIT,
} from "../utils/appLimits";
import { formatResetDateLabel } from "../utils/offlineDb";
import { buildSpeechChunks } from "../utils/voice";
import { SafetyBanner } from "./SafetyBanner";
import { VoiceButton } from "./VoiceButton";
import { AskBeeAssistant } from "./AskBeeAssistant";

interface OpticalScannerTabProps {
  language: LanguageCode;
  isOnline: boolean;
  planTier: PlanTier;
  freeScansRemaining: number;
  weeklyResetDate: string;
  familyAllowanceEnabled?: boolean;
  onEnableFamilyAllowance?: () => void;
  modelInfo: OfflineModelInfo;
  pauseSyncOnMobileData: boolean;
  onOpenUpgrade: (reason?: string) => void;
  onOpenStorage: () => void;
  workers: TeamWorker[];
  activeWorkerId: string;
  onChangeActiveWorkerId: (workerId: string) => void;
  cropSelected: CropOption;
  onChangeCrop: (crop: CropOption) => void;
  sectorId: string;
  onChangeSectorId: (id: string) => void;
  activeScan: ScanRecord | null;
  rescanTarget: ScanRecord | null;
  onCancelRescan: () => void;
  isAnalyzing: boolean;
  isTranslating: boolean;
  scanError: string | null;
  onClearError: () => void;
  queuedScans: QueuedOfflineScan[];
  isSyncingQueue: boolean;
  onSyncQueue: () => void;
  onAnalyzeImage: (payload: {
    imageBase64: string;
    mimeType: string;
    imageDataUrl: string;
    sizeBytes?: number;
    source: "camera" | "upload";
  }) => Promise<void>;
  onSelectDemoSample: (sample: DemoSampleItem) => void;
  onGoToMixSync: () => void;
  onGoToCodex: () => void;
  onGoToBioLog: () => void;
  onGoToSymptomMatcher: () => void;
  farmContext: FarmContext;
  glossary: GlossaryByLanguage;
  onReportTranslation: (scanId: string, problemName: string, note: string) => void;
}

export function OpticalScannerTab({
  language,
  isOnline,
  planTier,
  freeScansRemaining,
  weeklyResetDate,
  familyAllowanceEnabled = false,
  onEnableFamilyAllowance,
  modelInfo,
  pauseSyncOnMobileData,
  onOpenUpgrade,
  onOpenStorage,
  workers,
  activeWorkerId,
  onChangeActiveWorkerId,
  cropSelected,
  onChangeCrop,
  sectorId,
  onChangeSectorId,
  activeScan,
  rescanTarget,
  onCancelRescan,
  isAnalyzing,
  isTranslating,
  scanError,
  onClearError,
  queuedScans,
  isSyncingQueue,
  onSyncQueue,
  onAnalyzeImage,
  onSelectDemoSample,
  onGoToMixSync,
  onGoToCodex,
  onGoToBioLog,
  onGoToSymptomMatcher,
  farmContext,
  glossary,
  onReportTranslation,
}: OpticalScannerTabProps) {
  const t = UI_COPY[language];
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [capturedPreviewUrl, setCapturedPreviewUrl] = useState<string | null>(
    null
  );
  const [reportOpen, setReportOpen] = useState(false);
  const [reportNote, setReportNote] = useState("");
  const [reportSaved, setReportSaved] = useState(false);
  const lastAttemptRef = useRef<{
    imageBase64: string;
    mimeType: string;
    imageDataUrl: string;
    sizeBytes?: number;
    source: "camera" | "upload";
  } | null>(null);

  const stopCamera = () => {
    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) {
        track.stop();
      }
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  useEffect(() => {
    setReportOpen(false);
    setReportNote("");
    setReportSaved(false);
  }, [activeScan?.id, language]);

  const effectiveWeeklyLimit =
    WEEKLY_SCAN_LIMIT + (familyAllowanceEnabled ? FAMILY_SCAN_EXTRA_ALLOWANCE : 0);
  const isWeeklyLimitReached = planTier === "FREE" && freeScansRemaining <= 0;
  const clampedRemaining = Math.max(0, Math.min(effectiveWeeklyLimit, freeScansRemaining));
  const progressPct = Math.round((clampedRemaining / effectiveWeeklyLimit) * 100);
  const showUrgentReminder =
    !isAnalyzing && planTier === "FREE" && clampedRemaining > 0 && clampedRemaining <= 5;
  const showGentleReminder =
    !isAnalyzing && planTier === "FREE" && clampedRemaining > 5 && clampedRemaining <= 20;

  const handleStartCamera = async () => {
    setCameraError(null);
    onClearError();

    if (isWeeklyLimitReached && !isAnalyzing) {
      onOpenUpgrade(t.weeklyLimitReachedDesc);
      return;
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError(t.errCameraUnavailable);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: "environment" },
          width: { ideal: 1280 },
          height: { ideal: 960 },
        },
        audio: false,
      });
      streamRef.current = stream;
      setCameraActive(true);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          void videoRef.current.play();
        }
      }, 30);
    } catch (err) {
      const name = err instanceof DOMException ? err.name : "";
      if (name === "NotAllowedError" || name === "PermissionDeniedError") {
        setCameraError(t.errCameraDenied);
      } else {
        setCameraError(t.errCameraUnavailable);
      }
      stopCamera();
    }
  };

  const handleCaptureAndScan = async () => {
    if (!videoRef.current) return;
    setCameraError(null);
    try {
      const prepared = captureVideoFrame(videoRef.current);
      setCapturedPreviewUrl(prepared.dataUrl);
      stopCamera();
      const payload = {
        imageBase64: prepared.base64,
        mimeType: prepared.mimeType,
        imageDataUrl: prepared.dataUrl,
        sizeBytes: prepared.sizeBytes,
        source: "camera" as const,
      };
      lastAttemptRef.current = payload;
      await onAnalyzeImage(payload);
    } catch (err) {
      console.error("[BEE Camera Scan Error]", err);
      setCameraError(
        err instanceof Error ? err.message : "Could not capture photo from camera."
      );
    }
  };

  const handleFileUpload = async (file: File | undefined) => {
    if (!file) return;
    setCameraError(null);
    onClearError();
    if (cameraActive) stopCamera();

    try {
      const prepared = await prepareFileImage(file);
      setCapturedPreviewUrl(prepared.dataUrl);
      const payload = {
        imageBase64: prepared.base64,
        mimeType: prepared.mimeType,
        imageDataUrl: prepared.dataUrl,
        sizeBytes: prepared.sizeBytes,
        source: "upload" as const,
      };
      lastAttemptRef.current = payload;
      await onAnalyzeImage(payload);
    } catch (err) {
      console.error("[BEE Upload Scan Error]", err);
      setCameraError(
        err instanceof Error ? err.message : "Could not read selected image."
      );
    }
  };

  const handleTestScan = async () => {
    setCameraError(null);
    onClearError();
    if (cameraActive) stopCamera();
    try {
      let prepared;
      try {
        const res = await fetch(testMaizeLeafUrl);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const blob = await res.blob();
        const file = new File([blob], "test-maize-leaf.jpg", {
          type: blob.type || "image/jpeg",
        });
        prepared = await prepareFileImage(file);
      } catch {
        const sample = DEMO_SAMPLES[0];
        prepared = await svgDataUrlToJpeg(sample.svgPreview);
      }
      setCapturedPreviewUrl(prepared.dataUrl);
      const payload = {
        imageBase64: prepared.base64,
        mimeType: prepared.mimeType,
        imageDataUrl: prepared.dataUrl,
        sizeBytes: prepared.sizeBytes,
        source: "upload" as const,
      };
      lastAttemptRef.current = payload;
      await onAnalyzeImage(payload);
    } catch (err) {
      console.error("[BEE Test Scan Error]", err);
      setCameraError(
        err instanceof Error ? err.message : "Could not run test scan."
      );
    }
  };

  const handleRetryLast = async () => {
    if (!lastAttemptRef.current) return;
    setCameraError(null);
    onClearError();
    await onAnalyzeImage(lastAttemptRef.current);
  };

  const activePreview = activeScan?.imageDataUrl || capturedPreviewUrl || null;

  const speechChunks = useMemo(
    () => (activeScan ? buildSpeechChunks(activeScan.diagnosis, language) : []),
    [activeScan, language]
  );

  const handleSubmitReport = () => {
    if (!activeScan || !reportNote.trim()) return;
    onReportTranslation(
      activeScan.id,
      activeScan.diagnosis.problem_name,
      reportNote.trim()
    );
    setReportNote("");
    setReportSaved(true);
    setReportOpen(false);
  };

  return (
    <div className="space-y-4">
      {!isOnline && (
        <div className="flex flex-col gap-3 rounded-xl border border-amber-500/40 bg-amber-950/35 p-3.5 text-xs text-amber-100 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2.5">
            <WifiOff className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
            <div className="space-y-0.5">
              <div className="font-bold text-amber-300">
                {t.offlineLabel} ·{" "}
                {modelInfo.status === "ready"
                  ? t.modelReadyLabel
                  : t.waitingForNetworkLabel}
              </div>
              <span>{t.errNoInternet}</span>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onGoToSymptomMatcher}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-amber-400 px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-amber-300 whitespace-nowrap"
            >
              <BookOpen className="h-3.5 w-3.5" />
              {t.symptomMatcherTitle}
            </button>
          </div>
        </div>
      )}

      {rescanTarget && (
        <div className="flex flex-col gap-3 rounded-xl border border-emerald-500/40 bg-emerald-950/35 p-3.5 text-xs text-emerald-100 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="font-semibold text-emerald-300">
              {t.rescanBannerTitle}
            </span>{" "}
            {rescanTarget.diagnosis.crop_identified} ·{" "}
            {rescanTarget.diagnosis.problem_name} ({rescanTarget.sectorId})
          </div>
          <button
            type="button"
            onClick={onCancelRescan}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-emerald-700 bg-[#070d0a] px-3 py-1.5 text-xs font-medium text-emerald-200 hover:bg-emerald-950 whitespace-nowrap shrink-0"
          >
            <X className="h-3.5 w-3.5" />
            {t.cancelRescanBtn}
          </button>
        </div>
      )}

      {/* Saved on this phone — no waiting-for-network queue */}


      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start">
        {/* Left Column: Capture Controls + Quick-Deck Samples */}
        <section className="space-y-4 rounded-xl border border-emerald-900/60 bg-[#0d1712] p-5 lg:col-span-5">
          {/* Crop & Sector Row */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="crop-select"
                className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-emerald-300/80"
              >
                {t.cropSelectorLabel}
              </label>
              <select
                id="crop-select"
                value={cropSelected}
                onChange={(e) => onChangeCrop(e.target.value as CropOption)}
                className="mt-1.5 min-h-[42px] w-full rounded-lg border border-emerald-900/80 bg-[#070d0a] px-3 py-2 text-sm text-emerald-50 focus:border-emerald-500 focus:outline-none"
              >
                {CROP_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label[language]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="sector-id-input"
                className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-emerald-300/80"
              >
                {t.sectorIdLabel}
              </label>
              <input
                id="sector-id-input"
                type="text"
                value={sectorId}
                onChange={(e) => onChangeSectorId(e.target.value)}
                placeholder="SEC-A1"
                className="mt-1.5 min-h-[42px] w-full rounded-lg border border-emerald-900/80 bg-[#070d0a] px-3 py-2 font-mono text-sm text-emerald-50 placeholder:text-emerald-700 focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          {planTier === "PRO" && workers.length > 0 && (
            <div>
              <label
                htmlFor="scanner-worker-select"
                className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-emerald-300/80"
              >
                {t.activeWorkerLabel}
              </label>
              <select
                id="scanner-worker-select"
                value={activeWorkerId}
                onChange={(e) => onChangeActiveWorkerId(e.target.value)}
                className="mt-1.5 min-h-[42px] w-full rounded-lg border border-emerald-900/80 bg-[#070d0a] px-3 py-2 text-sm text-emerald-50 focus:border-emerald-500 focus:outline-none"
              >
                <option value="">{t.unassignedWorker}</option>
                {workers.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Plan Weekly Scan Quota Box */}
          <div
            className={`rounded-lg border p-3 text-xs ${
              isWeeklyLimitReached && !isAnalyzing
                ? "border-amber-500/50 bg-amber-950/35 text-amber-100"
                : "border-emerald-900/60 bg-[#070d0a] text-emerald-200/90"
            }`}
          >
            {planTier === "PRO" ? (
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-300">
                  <Sparkles className="h-4 w-4" />
                  {t.unlimitedScansLabel}
                </span>
                <span className="font-mono text-xs font-bold text-emerald-400">
                  {t.planProLabel}
                </span>
              </div>
            ) : isWeeklyLimitReached && !isAnalyzing ? (
              <div className="space-y-3">
                <div className="flex items-start gap-2.5">
                  <Clock className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />
                  <div className="space-y-1">
                    <div className="text-base font-bold text-amber-200">
                      {t.weeklyLimitReachedTitle}
                    </div>
                    <p className="text-xs leading-relaxed text-amber-100/90">
                      {t.weeklyLimitReachedDesc}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={onGoToBioLog}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-emerald-700 bg-[#070d0a] px-3.5 py-2 text-xs font-semibold text-emerald-100 hover:bg-emerald-950"
                  >
                    <ClipboardList className="h-4 w-4 text-emerald-400" />
                    {t.tabBioLog}
                  </button>
                  <button
                    type="button"
                    onClick={onGoToCodex}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-amber-500/40 bg-[#070d0a] px-3.5 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-950/50"
                  >
                    <BookOpen className="h-4 w-4" />
                    {t.openCodexBtn}
                  </button>
                  {!familyAllowanceEnabled && onEnableFamilyAllowance && (
                    <button
                      type="button"
                      onClick={onEnableFamilyAllowance}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-emerald-500/60 bg-emerald-950/60 px-3.5 py-2 text-xs font-bold text-emerald-100 hover:bg-emerald-900"
                    >
                      <Sprout className="h-4 w-4 text-emerald-300" />
                      {language === "YO"
                        ? "Mo ń dá oko fún ẹbí (+50 ọ̀fẹ́)"
                        : language === "IG"
                          ? "Ana m akọ ugbo maka ezinụlọ (+50 n'efu)"
                          : language === "HA"
                            ? "Ina noma don iyali (+50 kyauta)"
                            : `I farm for my family (+${FAMILY_SCAN_EXTRA_ALLOWANCE} free scans)`}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onOpenUpgrade(t.weeklyLimitReachedDesc)}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-amber-400 px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-amber-300"
                  >
                    <Sparkles className="h-4 w-4" />
                    {t.upgradeToProBtn}
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <ScanLine className="h-5 w-5 shrink-0 text-emerald-400" />
                    <span className="text-base font-bold text-emerald-50 tabular-nums">
                      {clampedRemaining} / {effectiveWeeklyLimit} {t.scansLeftThisWeekOfPrefix}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenUpgrade()}
                    className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-amber-500/40 bg-amber-950/30 px-2.5 py-1 text-[11px] font-semibold text-amber-200 hover:bg-amber-950/60 whitespace-nowrap"
                  >
                    <Sparkles className="h-3 w-3 text-amber-400" />
                    {t.upgradeToProBtn}
                  </button>
                </div>

                {/* Progress Bar */}
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-emerald-950 border border-emerald-900/70">
                  <div
                    className={`h-full transition-all duration-300 ${
                      clampedRemaining <= 5
                        ? "bg-amber-400"
                        : clampedRemaining <= 20
                          ? "bg-amber-300"
                          : "bg-emerald-400"
                    }`}
                    style={{ width: `${progressPct}%` }}
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-emerald-200/80">
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    <Clock className="h-3.5 w-3.5 text-emerald-400" />
                    {t.resetsOnMondayLabel} ({formatResetDateLabel(weeklyResetDate)})
                  </span>
                </div>

                {showUrgentReminder && (
                  <div className="rounded-lg border border-amber-400/60 bg-amber-950/50 px-3 py-2 text-xs font-bold text-amber-200">
                    {t.urgentLowScansReminder}
                  </div>
                )}
                {showGentleReminder && (
                  <div className="rounded-lg border border-amber-500/40 bg-amber-950/30 px-3 py-2 text-xs font-semibold text-amber-100">
                    {t.gentleLowScansReminder}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Camera / Leaf Preview Frame */}
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg border border-emerald-900/80 bg-[#060b08]">
            {cameraActive ? (
              <video
                ref={videoRef}
                playsInline
                muted
                autoPlay
                className="h-full w-full object-cover"
              />
            ) : activePreview ? (
              <>
                <img
                  src={activePreview}
                  alt={activeScan?.diagnosis.problem_name || "Leaf specimen"}
                  className="h-full w-full object-cover"
                />
                {activeScan?.isDemo && (
                  <span className="absolute top-2.5 left-2.5 rounded bg-amber-500 px-2 py-0.5 font-mono text-[10px] font-bold text-slate-950">
                    {t.demoSampleBadge}
                  </span>
                )}
              </>
            ) : (
              <div className="flex h-full flex-col items-center justify-center p-6 text-center">
                <Sprout className="h-10 w-10 text-emerald-700" />
                <p className="mt-2 text-xs text-emerald-200/70">
                  {t.unclearHint}
                </p>
              </div>
            )}

            {isAnalyzing && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#060b08]/85 p-4 text-center">
                <Loader2 className="h-8 w-8 animate-spin text-emerald-400" />
                <span className="font-mono text-xs font-semibold text-emerald-200">
                  {t.analyzingLabel}
                </span>
              </div>
            )}
          </div>

          {(cameraError || scanError) && (
            <div
              role="alert"
              className="space-y-2.5 rounded-lg border border-red-500/40 bg-red-950/35 px-3.5 py-3 text-xs text-red-100"
            >
              <div className="flex items-start gap-2">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
                <span>{cameraError || scanError}</span>
              </div>
              {lastAttemptRef.current && (
                <button
                  type="button"
                  disabled={isAnalyzing}
                  onClick={() => void handleRetryLast()}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-red-500 px-3.5 text-xs font-bold text-white hover:bg-red-400 disabled:opacity-50"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Try again
                </button>
              )}
            </div>
          )}

          {/* Camera & Upload Action Buttons */}
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {!cameraActive ? (
              <button
                type="button"
                disabled={isAnalyzing}
                onClick={() => void handleStartCamera()}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-emerald-500 px-4 py-2.5 text-xs font-bold text-slate-950 transition-colors hover:bg-emerald-400 disabled:opacity-50"
              >
                <Camera className="h-4 w-4 shrink-0" />
                <span>{t.liveCameraBtn}</span>
              </button>
            ) : (
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={isAnalyzing}
                  onClick={() => void handleCaptureAndScan()}
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-lg bg-emerald-500 px-3 py-2.5 text-xs font-bold text-slate-950 hover:bg-emerald-400 disabled:opacity-50"
                >
                  <Camera className="h-4 w-4 shrink-0" />
                  <span>{t.captureScanBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={stopCamera}
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-emerald-800 bg-[#070d0a] px-3 py-2.5 text-xs font-semibold text-emerald-200 hover:bg-emerald-950"
                >
                  <X className="h-4 w-4" />
                  <span>{t.stopCameraBtn}</span>
                </button>
              </div>
            )}

            <button
              type="button"
              disabled={isAnalyzing}
              onClick={() => {
                if (isWeeklyLimitReached && !isAnalyzing) {
                  onOpenUpgrade(t.weeklyLimitReachedDesc);
                  return;
                }
                fileInputRef.current?.click();
              }}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-emerald-700 bg-[#070d0a] px-4 py-2.5 text-xs font-semibold text-emerald-100 transition-colors hover:bg-emerald-950 disabled:opacity-50"
            >
              <Upload className="h-4 w-4 shrink-0 text-emerald-400" />
              <span>{t.uploadPhotoBtn}</span>
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                void handleFileUpload(e.target.files?.[0]);
                e.target.value = "";
              }}
            />

            <button
              type="button"
              disabled={isAnalyzing}
              onClick={() => void handleTestScan()}
              className="sm:col-span-2 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-amber-400/70 bg-amber-950/35 px-4 py-2.5 text-xs font-bold text-amber-100 transition-colors hover:bg-amber-950/65 disabled:opacity-50"
            >
              <FlaskConical className="h-4 w-4 shrink-0 text-amber-300" />
              <span>Test scan (sample leaf)</span>
            </button>
          </div>

          {/* Quick-Deck Demo Samples */}
          <div className="space-y-2.5 border-t border-emerald-900/60 pt-4">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-emerald-300/80">
                {t.quickDeckTitle}
              </span>
              <span className="rounded bg-amber-500/20 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-300">
                {t.demoSampleBadge}
              </span>
            </div>

            <div className="space-y-2">
              {DEMO_SAMPLES.map((sample) => (
                <button
                  key={sample.id}
                  type="button"
                  disabled={isAnalyzing}
                  onClick={() => {
                    setCapturedPreviewUrl(sample.svgPreview);
                    onSelectDemoSample(sample);
                  }}
                  className="flex min-h-[44px] w-full items-center justify-between gap-3 rounded-lg border border-emerald-900/60 bg-[#070d0a] px-3.5 py-2.5 text-left text-xs transition-colors hover:border-emerald-700 hover:bg-emerald-950/40 disabled:opacity-50"
                >
                  <div>
                    <div className="font-semibold text-emerald-100">
                      {sample.label[language]}
                    </div>
                    <div className="mt-0.5 font-mono text-[10px] text-emerald-300/70">
                      {sample.crop} · {sample.sectorId}
                    </div>
                  </div>
                  <span className="rounded bg-amber-500 px-2 py-0.5 font-mono text-[10px] font-bold text-slate-950 whitespace-nowrap shrink-0">
                    {t.demoSampleBadge}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Right Column: Live Diagnosis & Treatment + Ask BEE */}
        <section className="space-y-4 rounded-xl border border-emerald-900/60 bg-[#0d1712] p-5 lg:col-span-7">
          {!activeScan ? (
            <div className="space-y-5">
              <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-emerald-900/70 bg-[#070d0a] px-6 py-10 text-center">
                <FlaskConical className="h-10 w-10 text-emerald-500/70" />
                <h2 className="mt-3 font-display text-base font-bold text-emerald-50">
                  {t.diagnosisSectionTitle}
                </h2>
                <p className="mt-1.5 max-w-md text-xs leading-relaxed text-emerald-200/75">
                  {t.noProtocolYet}
                </p>
                <button
                  type="button"
                  onClick={onGoToCodex}
                  className="mt-4 inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-emerald-700 bg-[#0d1712] px-4 py-2 text-xs font-semibold text-emerald-200 hover:bg-emerald-950"
                >
                  <BookOpen className="h-4 w-4 text-emerald-400" />
                  {t.openCodexBtn}
                </button>
              </div>

              <AskBeeAssistant
                language={language}
                isOnline={isOnline}
                activeScan={null}
                farmContext={farmContext}
                glossary={glossary}
                compactHeader
              />
            </div>
          ) : (
            <div className="space-y-4">
              {isTranslating && (
                <div className="flex items-center gap-2 rounded-lg border border-emerald-800 bg-[#070d0a] px-3 py-2 text-xs text-emerald-300">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Updating translation...</span>
                </div>
              )}

              {/* Diagnosis Top Header */}
              <div className="flex flex-col gap-3 border-b border-emerald-900/60 pb-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-emerald-300/80">
                    <span className="uppercase tracking-wider">
                      {t.diagnosisSectionTitle} · {activeScan.sectorId}
                    </span>
                    <span>·</span>
                    <span className="tabular-nums">
                      {new Date(activeScan.timestamp).toLocaleString()}
                    </span>
                    {activeScan.isDemo && (
                      <span className="rounded bg-amber-500 px-2 py-0.5 text-[10px] font-bold text-slate-950">
                        {t.demoSampleBadge}
                      </span>
                    )}
                  </div>
                  <h2 className="mt-1.5 font-display text-xl font-bold text-emerald-50">
                    {activeScan.diagnosis.is_unclear
                      ? t.unclearTitle
                      : activeScan.diagnosis.problem_type === "healthy"
                        ? `${activeScan.diagnosis.crop_identified} — ${t.healthyLabel}`
                        : activeScan.diagnosis.problem_name}
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <VoiceButton
                    chunks={speechChunks}
                    language={language}
                    isOnline={isOnline}
                  />
                  {!activeScan.diagnosis.is_unclear &&
                    activeScan.diagnosis.problem_type !== "healthy" && (
                      <button
                        type="button"
                        onClick={onGoToMixSync}
                        className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-emerald-500 px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400 whitespace-nowrap"
                      >
                        <SlidersHorizontal className="h-3.5 w-3.5" />
                        {t.sendToMixSync}
                      </button>
                    )}
                </div>
              </div>

              {/* Offline Result Honesty & Safety Banner */}
              {activeScan.isOfflineResult && (
                <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/50 bg-amber-950/35 p-3.5 text-xs text-amber-100">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                  <div className="space-y-1">
                    <div className="font-bold text-amber-300">
                      {t.offlineResultBanner}
                    </div>
                    <p>{t.offlineSafetyEstimate}</p>
                    {activeScan.awaitingOnlineSync && (
                      <span className="inline-flex items-center gap-1 rounded bg-amber-500/20 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-200">
                        {t.waitingForNetworkLabel}
                      </span>
                    )}
                  </div>
                </div>
              )}

              {/* After-Treatment Recovery Banner */}
              {activeScan.recoveryOutcome && (
                <div
                  className={`rounded-lg border p-3.5 text-xs ${
                    activeScan.recoveryOutcome === "Recovered"
                      ? "border-emerald-500/40 bg-emerald-950/35 text-emerald-100"
                      : activeScan.recoveryOutcome === "Improving"
                        ? "border-amber-500/40 bg-amber-950/35 text-amber-100"
                        : "border-red-500/40 bg-red-950/35 text-red-100"
                  }`}
                >
                  <div className="font-bold">
                    {t.recoveryComparisonTitle}:{" "}
                    {formatRecoveryOutcome(activeScan.recoveryOutcome, language)}
                  </div>
                  {activeScan.recoveryNote && (
                    <p className="mt-1 opacity-90">{activeScan.recoveryNote}</p>
                  )}
                </div>
              )}

              {activeScan.diagnosis.is_unclear ? (
                <div className="space-y-3 rounded-xl border border-amber-500/40 bg-amber-950/30 p-4 text-xs text-amber-100">
                  <div className="flex items-center gap-2 font-bold text-amber-300">
                    <HelpCircle className="h-4 w-4 shrink-0" />
                    <span>
                      {activeScan.isOfflineResult
                        ? t.notSureLabel
                        : t.unclearTitle}
                    </span>
                  </div>
                  <p className="leading-relaxed">
                    {activeScan.diagnosis.confidence_reason || t.unclearHint}
                  </p>
                  {activeScan.isOfflineResult && (
                    <button
                      type="button"
                      onClick={onGoToSymptomMatcher}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-amber-400 px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-amber-300"
                    >
                      <BookOpen className="h-3.5 w-3.5" />
                      {t.symptomMatcherTitle}
                    </button>
                  )}
                </div>
              ) : (
                <>
                  {/* 4 Key Classification Tiles */}
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    <div className="rounded-lg border border-emerald-900/60 bg-[#070d0a] p-3">
                      <div className="font-mono text-[10px] uppercase tracking-wider text-emerald-300/70">
                        {t.cropIdentified}
                      </div>
                      <div className="mt-1 text-sm font-bold text-emerald-50">
                        {activeScan.diagnosis.crop_identified}
                      </div>
                    </div>

                    <div className="rounded-lg border border-emerald-900/60 bg-[#070d0a] p-3">
                      <div className="font-mono text-[10px] uppercase tracking-wider text-emerald-300/70">
                        {t.growthStage}
                      </div>
                      <div className="mt-1 text-sm font-bold text-emerald-50">
                        {activeScan.diagnosis.growth_stage}
                      </div>
                    </div>

                    <div className="rounded-lg border border-emerald-900/60 bg-[#070d0a] p-3">
                      <div className="font-mono text-[10px] uppercase tracking-wider text-emerald-300/70">
                        {t.problemType}
                      </div>
                      <div className="mt-1 text-sm font-bold text-emerald-200">
                        {formatProblemType(
                          activeScan.diagnosis.problem_type,
                          language
                        )}
                      </div>
                    </div>

                    <div className="rounded-lg border border-emerald-900/60 bg-[#070d0a] p-3">
                      <div className="font-mono text-[10px] uppercase tracking-wider text-emerald-300/70">
                        {t.confidenceLabel}
                      </div>
                      <div
                        className={`mt-1 text-sm font-bold ${
                          activeScan.diagnosis.confidence === "high"
                            ? "text-emerald-400"
                            : activeScan.diagnosis.confidence === "medium"
                              ? "text-amber-300"
                              : "text-red-300"
                        }`}
                      >
                        {formatConfidence(
                          activeScan.diagnosis.confidence,
                          language
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Confidence Reason */}
                  {activeScan.diagnosis.confidence_reason && (
                    <div className="rounded-lg border border-emerald-900/60 bg-[#070d0a] px-3.5 py-2.5 text-xs text-emerald-200/90">
                      <span className="font-semibold text-emerald-400">
                        {t.confidenceLabel}:
                      </span>{" "}
                      {activeScan.diagnosis.confidence_reason}
                    </div>
                  )}

                  {/* Low-Confidence Advisory & 2-3 Possible Causes */}
                  {activeScan.diagnosis.confidence === "low" && (
                    <div className="space-y-2 rounded-lg border border-amber-500/40 bg-amber-950/30 p-3.5 text-xs text-amber-100">
                      <div className="flex items-start gap-2 font-semibold text-amber-300">
                        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                        <span>{t.lowConfidenceAdvice}</span>
                      </div>
                      {activeScan.diagnosis.possible_causes.length > 0 && (
                        <div>
                          <div className="font-mono text-[11px] font-bold uppercase text-amber-200">
                            {t.possibleCausesTitle}
                          </div>
                          <ul className="mt-1 list-disc space-y-1 pl-5">
                            {activeScan.diagnosis.possible_causes.map(
                              (cause, idx) => (
                                <li key={idx}>{cause}</li>
                              )
                            )}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Visible Symptoms & Likely Cause */}
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                    <div className="rounded-lg border border-emerald-900/60 bg-[#070d0a] p-3.5">
                      <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-emerald-400">
                        {t.visibleSymptoms}
                      </div>
                      <ul className="mt-2 list-disc space-y-1 pl-4 text-xs leading-relaxed text-emerald-100/90">
                        {activeScan.diagnosis.visible_symptoms.map((sym, idx) => (
                          <li key={idx}>{sym}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="rounded-lg border border-emerald-900/60 bg-[#070d0a] p-3.5">
                      <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-emerald-400">
                        {t.likelyCause}
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-emerald-100/90">
                        {activeScan.diagnosis.likely_cause}
                      </p>
                    </div>
                  </div>

                  {/* Healthy vs Treatment & Quantity Panel */}
                  {activeScan.diagnosis.problem_type === "healthy" ? (
                    <div className="flex items-center gap-2.5 rounded-xl border border-emerald-500/40 bg-emerald-950/35 p-4 text-xs font-semibold text-emerald-100">
                      <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
                      <span>
                        {t.healthyLabel} — {t.homeAllHealthy}
                      </span>
                    </div>
                  ) : (
                    <div className="space-y-3 rounded-xl border border-emerald-700/60 bg-[#070d0a] p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-emerald-900/60 pb-2.5">
                        <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-emerald-300">
                          {t.treatmentSectionTitle} & {t.quantitySectionTitle}
                        </h3>
                        {activeScan.diagnosis.nafdac_note && (
                          <span className="inline-flex items-center gap-1 rounded bg-emerald-950 px-2 py-0.5 text-[11px] font-semibold text-emerald-300">
                            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                            {activeScan.diagnosis.nafdac_note}
                          </span>
                        )}
                      </div>

                      <div>
                        <div className="font-mono text-[10px] uppercase tracking-wider text-emerald-300/70">
                          {t.activeIngredientLabel}
                        </div>
                        <p className="mt-1 text-sm font-bold text-emerald-50">
                          {activeScan.diagnosis.active_ingredient_and_brands ||
                            activeScan.diagnosis.product_and_dose_range}
                        </p>
                      </div>

                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                        <div className="rounded-lg border border-emerald-900/60 bg-[#0d1712] p-3">
                          <div className="font-mono text-[10px] uppercase text-emerald-300/70">
                            {t.dosePer15L}
                          </div>
                          <div className="mt-1 font-mono text-xs font-bold text-emerald-100 tabular-nums">
                            {activeScan.diagnosis.dose_per_15l_knapsack || "—"}
                          </div>
                        </div>

                        <div className="rounded-lg border border-emerald-900/60 bg-[#0d1712] p-3">
                          <div className="font-mono text-[10px] uppercase text-emerald-300/70">
                            {t.dosePerPlant}
                          </div>
                          <div className="mt-1 font-mono text-xs font-bold text-emerald-100 tabular-nums">
                            {activeScan.diagnosis.dose_per_plant || "—"}
                          </div>
                        </div>

                        <div className="rounded-lg border border-emerald-900/60 bg-[#0d1712] p-3">
                          <div className="font-mono text-[10px] uppercase text-emerald-300/70">
                            {t.dosePerHectare}
                          </div>
                          <div className="mt-1 font-mono text-xs font-bold text-emerald-100 tabular-nums">
                            {activeScan.diagnosis.dose_per_hectare || "—"}
                          </div>
                        </div>
                      </div>

                      {activeScan.diagnosis.farmer_measure_guide && (
                        <div className="rounded-lg border border-amber-500/30 bg-amber-950/25 px-3 py-2 text-xs text-amber-100">
                          <span className="font-semibold text-amber-300">
                            {t.farmerMeasureLabel}:
                          </span>{" "}
                          {activeScan.diagnosis.farmer_measure_guide}
                        </div>
                      )}

                      <div className="grid grid-cols-1 gap-2.5 text-xs sm:grid-cols-2">
                        <div>
                          <span className="font-semibold text-emerald-300">
                            {t.applicationMethodLabel}:
                          </span>{" "}
                          <span className="text-emerald-100/90">
                            {activeScan.diagnosis.application_method || "—"}
                          </span>
                        </div>
                        <div>
                          <span className="font-semibold text-emerald-300">
                            {t.applicationTiming}:
                          </span>{" "}
                          <span className="text-emerald-100/90">
                            {activeScan.diagnosis.application_timing || "—"}
                          </span>
                        </div>
                        <div>
                          <span className="font-semibold text-emerald-300">
                            {t.phiLabel}:
                          </span>{" "}
                          <span className="text-emerald-100/90">
                            {activeScan.diagnosis.pre_harvest_interval || "—"}
                          </span>
                        </div>
                        <div>
                          <span className="font-semibold text-emerald-300">
                            {t.ppeLabel}:
                          </span>{" "}
                          <span className="text-emerald-100/90">
                            {activeScan.diagnosis.protective_gear || "—"}
                          </span>
                        </div>
                      </div>

                      {activeScan.diagnosis.organic_or_cheaper_alternative && (
                        <div className="rounded-lg border border-emerald-900/60 bg-[#0d1712] px-3 py-2 text-xs text-emerald-100/90">
                          <span className="font-semibold text-emerald-400">
                            {t.organicAltLabel}:
                          </span>{" "}
                          {activeScan.diagnosis.organic_or_cheaper_alternative}
                        </div>
                      )}

                      {activeScan.diagnosis.safety_warnings.length > 0 && (
                        <div className="rounded-lg border border-red-500/35 bg-red-950/30 p-3 text-xs text-red-100">
                          <div className="font-mono text-[10px] font-bold uppercase text-red-300">
                            {t.warningsLabel}
                          </div>
                          <ul className="mt-1 list-disc space-y-1 pl-4">
                            {activeScan.diagnosis.safety_warnings.map((w, i) => (
                              <li key={i}>{w}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-emerald-900/60 pt-2.5 text-xs">
                        <div>
                          <span className="font-semibold text-emerald-300">
                            {t.estimatedCostLabel}:
                          </span>{" "}
                          <span className="font-mono font-bold text-amber-300 tabular-nums">
                            {activeScan.diagnosis.estimated_cost_ngn || "—"}
                          </span>
                        </div>
                        <div className="text-emerald-200/80">
                          <span className="font-semibold text-emerald-300">
                            {t.whereToGetLabel}:
                          </span>{" "}
                          {activeScan.diagnosis.where_to_buy || "—"}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Treatment Steps & Prevention Tips */}
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                    <div className="rounded-lg border border-emerald-900/60 bg-[#070d0a] p-3.5">
                      <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-emerald-400">
                        {t.treatmentSteps}
                      </div>
                      <ol className="mt-2 list-decimal space-y-1.5 pl-4 text-xs leading-relaxed text-emerald-100/90">
                        {activeScan.diagnosis.treatment_steps.map((step, i) => (
                          <li key={i}>{step}</li>
                        ))}
                      </ol>
                    </div>

                    <div className="rounded-lg border border-emerald-900/60 bg-[#070d0a] p-3.5">
                      <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-emerald-400">
                        {t.preventionTips}
                      </div>
                      <ul className="mt-2 list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-emerald-100/90">
                        {activeScan.diagnosis.prevention_tips.map((tip, i) => (
                          <li key={i}>{tip}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </>
              )}

              <SafetyBanner language={language} />

              {/* Translation Feedback */}
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setReportOpen((p) => !p)}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-emerald-900/80 bg-[#070d0a] px-3 py-1.5 text-xs font-medium text-emerald-300/90 hover:bg-emerald-950"
                  >
                    <Flag className="h-3.5 w-3.5 text-amber-400" />
                    {t.reportBadTranslationBtn}
                  </button>
                  {reportSaved && (
                    <span className="text-xs font-semibold text-emerald-400">
                      {t.feedbackSavedMsg}
                    </span>
                  )}
                </div>

                {reportOpen && (
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <input
                      type="text"
                      value={reportNote}
                      onChange={(e) => setReportNote(e.target.value)}
                      placeholder={t.reportPlaceholder}
                      className="min-h-[40px] flex-1 rounded-lg border border-emerald-900/80 bg-[#070d0a] px-3 py-1.5 text-xs text-emerald-50 placeholder:text-emerald-700 focus:border-emerald-500 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleSubmitReport}
                      className="min-h-[40px] rounded-lg bg-amber-400 px-3.5 py-1.5 text-xs font-bold text-slate-950 hover:bg-amber-300 whitespace-nowrap"
                    >
                      {t.submitFeedbackBtn}
                    </button>
                  </div>
                )}
              </div>

              <AskBeeAssistant
                language={language}
                isOnline={isOnline}
                activeScan={activeScan}
                farmContext={farmContext}
                glossary={glossary}
                compactHeader
              />
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
