import React, { useEffect, useState } from "react";
import {
  CheckCircle2,
  Cpu,
  HardDrive,
  RefreshCw,
  Trash2,
  Volume2,
  Wifi,
  WifiOff,
  X,
} from "lucide-react";
import type {
  LanguageCode,
  OfflineModelInfo,
  PlanTier,
  QueuedOfflineScan,
  StorageUsageInfo,
  WeeklyScanTracker,
} from "../types/bee";
import { UI_COPY } from "../data/i18n";
import {
  WEEKLY_LIMIT,
  formatBytes,
  formatResetDateLabel,
  isOnMobileDataConnection,
} from "../utils/offlineDb";
import {
  getAllDeviceVoiceStatuses,
  type DeviceVoiceStatus,
} from "../utils/voice";

interface OfflineStorageModalProps {
  open: boolean;
  onClose: () => void;
  language: LanguageCode;
  isOnline: boolean;
  offlineReady: boolean;
  planTier: PlanTier;
  weeklyTracker: WeeklyScanTracker;
  storageInfo: StorageUsageInfo;
  queuedScans: QueuedOfflineScan[];
  isSyncingQueue: boolean;
  pauseSyncOnMobileData: boolean;
  onTogglePauseMobileData: (next: boolean) => void;
  onSyncQueueNow: () => void;
  onClearOldPhotos: () => void;
  photosClearedNotice: boolean;
  modelInfo: OfflineModelInfo;
  onRecheckModel: () => void;
}

export function OfflineStorageModal({
  open,
  onClose,
  language,
  isOnline,
  offlineReady,
  planTier,
  weeklyTracker,
  storageInfo,
  queuedScans,
  isSyncingQueue,
  pauseSyncOnMobileData,
  onTogglePauseMobileData,
  onSyncQueueNow,
  onClearOldPhotos,
  photosClearedNotice,
  modelInfo,
  onRecheckModel,
}: OfflineStorageModalProps) {
  const t = UI_COPY[language];
  const [voiceStatuses, setVoiceStatuses] = useState<DeviceVoiceStatus[]>([]);

  useEffect(() => {
    if (!open) return;
    setVoiceStatuses(getAllDeviceVoiceStatuses());
  }, [open]);

  if (!open) return null;

  const onMobileData = isOnMobileDataConnection();
  const weeklyRemaining = Math.max(0, WEEKLY_LIMIT - weeklyTracker.count);
  const usedPct =
    storageInfo.quotaBytes && storageInfo.quotaBytes > 0
      ? Math.min(100, Math.round((storageInfo.usedBytes / storageInfo.quotaBytes) * 100))
      : null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/80 p-4 sm:p-6"
    >
      <div className="my-4 w-full max-w-2xl space-y-5 rounded-2xl border border-emerald-800/80 bg-[#0b1510] p-5 text-emerald-50 sm:p-6">
        <div className="flex items-start justify-between gap-3 border-b border-emerald-900/60 pb-3">
          <div>
            <div className="flex items-center gap-2 font-display text-base font-bold">
              <HardDrive className="h-5 w-5 text-emerald-400" />
              <span>{t.storageTitle}</span>
            </div>
            <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-emerald-200/80">
              <span className="inline-flex items-center gap-1">
                {isOnline ? (
                  <Wifi className="h-3.5 w-3.5 text-emerald-400" />
                ) : (
                  <WifiOff className="h-3.5 w-3.5 text-amber-400" />
                )}
                {isOnline ? t.onlineLabel : t.offlineLabel}
              </span>
              <span>·</span>
              <span className="inline-flex items-center gap-1 text-emerald-300">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {offlineReady ? t.offlineReadyLabel : "Caching app files..."}
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeBtn}
            className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-emerald-900 bg-[#070d0a] px-3 text-xs font-medium text-emerald-200 hover:bg-emerald-950"
          >
            <X className="h-4 w-4" />
            <span>{t.closeBtn}</span>
          </button>
        </div>

        {/* Storage Usage */}
        <section className="space-y-3 rounded-xl border border-emerald-900/70 bg-[#070d0a] p-4 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-300/80">
                {t.storageUsedLabel}
              </div>
              <div className="mt-1 font-mono text-lg font-bold text-emerald-50 tabular-nums">
                {formatBytes(storageInfo.usedBytes)}
                {storageInfo.quotaBytes
                  ? ` / ${formatBytes(storageInfo.quotaBytes)}`
                  : ""}
              </div>
            </div>
            <button
              type="button"
              onClick={onClearOldPhotos}
              disabled={storageInfo.photoCount <= 5}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-950/35 px-3 py-1.5 text-xs font-semibold text-amber-200 hover:bg-amber-950/60 disabled:opacity-45"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>{t.clearOldPhotosBtn}</span>
            </button>
          </div>

          {usedPct !== null && (
            <div className="h-2 w-full overflow-hidden rounded-full bg-emerald-950">
              <div
                className="h-full rounded-full bg-emerald-500"
                style={{ width: `${Math.max(2, usedPct)}%` }}
              />
            </div>
          )}

          <div className="grid grid-cols-3 gap-2 font-mono text-[11px] tabular-nums">
            <div className="rounded-lg border border-emerald-900/60 bg-[#0d1712] p-2.5">
              <div className="text-[10px] text-emerald-300/70">{t.photosStoredLabel}</div>
              <div className="mt-0.5 font-bold">
                {storageInfo.photoCount} ({formatBytes(storageInfo.photosBytes)})
              </div>
            </div>
            <div className="rounded-lg border border-emerald-900/60 bg-[#0d1712] p-2.5">
              <div className="text-[10px] text-emerald-300/70">{t.queuedScansLabel}</div>
              <div className="mt-0.5 font-bold">
                {storageInfo.queueCount} ({formatBytes(storageInfo.queueBytes)})
              </div>
            </div>
            <div className="rounded-lg border border-emerald-900/60 bg-[#0d1712] p-2.5">
              <div className="text-[10px] text-emerald-300/70">{t.totalRealScans}</div>
              <div className="mt-0.5 font-bold">{storageInfo.scanCount}</div>
            </div>
          </div>

          {photosClearedNotice && (
            <div className="rounded-lg border border-emerald-500/40 bg-emerald-950/35 px-3 py-2 text-emerald-200">
              {t.photosClearedMsg}
            </div>
          )}
        </section>

        {/* Sync Queue & Mobile Data Control */}
        <section className="space-y-3 rounded-xl border border-emerald-900/70 bg-[#070d0a] p-4 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="font-bold text-emerald-100">
                {t.queuedScansLabel}:{" "}
                <span className="font-mono text-amber-300 tabular-nums">
                  {queuedScans.length}
                </span>
              </div>
              {onMobileData && pauseSyncOnMobileData && queuedScans.length > 0 && (
                <div className="mt-0.5 text-[11px] text-amber-300">
                  {t.pausedMobileDataMsg}
                </div>
              )}
            </div>

            <button
              type="button"
              disabled={!isOnline || queuedScans.length === 0 || isSyncingQueue}
              onClick={onSyncQueueNow}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-emerald-500 px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400 disabled:opacity-50"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${isSyncingQueue ? "animate-spin" : ""}`}
              />
              <span>{isSyncingQueue ? t.syncingLabel : t.syncQueueBtn}</span>
            </button>
          </div>

          <label className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-emerald-900/60 bg-[#0d1712] px-3 py-2.5">
            <span className="font-medium text-emerald-100">
              {t.pauseOnMobileDataLabel}
            </span>
            <input
              type="checkbox"
              checked={pauseSyncOnMobileData}
              onChange={(e) => onTogglePauseMobileData(e.target.checked)}
              className="h-4 w-4 accent-emerald-500"
            />
          </label>

          {queuedScans.length > 0 && (
            <div className="max-h-36 space-y-1.5 overflow-y-auto pr-1">
              {queuedScans.map((q) => (
                <div
                  key={q.id}
                  className="flex items-center justify-between gap-2 rounded-lg border border-emerald-900/60 bg-[#0d1712] px-3 py-2 text-[11px]"
                >
                  <div className="min-w-0 truncate">
                    <span className="font-mono font-bold text-emerald-100">
                      {q.sectorId}
                    </span>{" "}
                    · {q.cropSelected} ·{" "}
                    <span className="font-mono text-emerald-300/75">
                      {formatBytes(q.sizeBytes ?? 0)}
                    </span>
                  </div>
                  <span className="shrink-0 rounded bg-amber-500/20 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-300">
                    {q.queueStatus === "uploading"
                      ? t.syncingLabel
                      : q.queueStatus === "failed"
                        ? `Retry (${q.attempts ?? 1})`
                        : t.waitingForNetworkLabel}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Weekly Free-Scan Counter */}
        <section className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-900/70 bg-[#070d0a] p-4 text-xs">
          <div>
            <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-300/80">
              {planTier === "PRO" ? t.planProLabel : t.planFreeLabel}
            </div>
            <div className="mt-1 font-bold text-emerald-50 tabular-nums">
              {planTier === "PRO"
                ? t.unlimitedScansLabel
                : `${weeklyRemaining} ${t.scansLeftThisWeekOfPrefix}`}
            </div>
          </div>
          {planTier === "FREE" && (
            <div className="rounded-lg border border-emerald-900/60 bg-[#0d1712] px-3 py-1.5 font-mono text-[11px] text-emerald-200">
              {t.resetsOnMondayLabel} ({formatResetDateLabel(weeklyTracker.resetDate)})
            </div>
          )}
        </section>

        {/* Swappable On-Device Model Slot */}
        <section className="space-y-2 rounded-xl border border-emerald-900/70 bg-[#070d0a] p-4 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-bold text-emerald-100">
              <Cpu className="h-4 w-4 text-emerald-400" />
              <span>{t.onDeviceModelTitle}</span>
            </div>
            <button
              type="button"
              onClick={onRecheckModel}
              className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-emerald-800 bg-[#0d1712] px-2.5 text-[11px] font-semibold text-emerald-200 hover:bg-emerald-950"
            >
              <RefreshCw className="h-3 w-3" />
              {t.recheckModelBtn}
            </button>
          </div>
          <div
            className={`font-semibold ${
              modelInfo.status === "ready" ? "text-emerald-300" : "text-amber-300"
            }`}
          >
            {modelInfo.status === "ready"
              ? `${t.modelReadyLabel}: ${modelInfo.modelName || ""}`
              : t.modelNotInstalledLabel}
          </div>
          <p className="text-[11px] text-emerald-200/75">{modelInfo.message}</p>
        </section>

        {/* Device Offline TTS Voices */}
        <section className="space-y-2 rounded-xl border border-emerald-900/70 bg-[#070d0a] p-4 text-xs">
          <div className="flex items-center gap-2 font-bold text-emerald-100">
            <Volume2 className="h-4 w-4 text-emerald-400" />
            <span>Offline device voices</span>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {voiceStatuses.map((vs) => (
              <div
                key={vs.language}
                className="rounded-lg border border-emerald-900/60 bg-[#0d1712] px-2.5 py-2 text-[11px]"
              >
                <div className="font-mono font-bold text-emerald-100">
                  {vs.language}
                </div>
                <div
                  className={
                    vs.exactMatch
                      ? "text-emerald-400"
                      : vs.available
                        ? "text-amber-300"
                        : "text-red-300"
                  }
                >
                  {vs.exactMatch
                    ? "Installed"
                    : vs.available
                      ? "Fallback voice"
                      : "Text only"}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
