import React, { useEffect, useState } from "react";
import type { User } from "firebase/auth";
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  FileText,
  Fingerprint,
  LogOut,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserCircle2,
  Wifi,
  X,
} from "lucide-react";
import type { LanguageCode, PlanTier, WeeklyScanTracker } from "../types/bee";
import { AUTH_COPY } from "../data/authI18n";
import { WEEKLY_LIMIT } from "../utils/offlineDb";
import { getRecordUsage } from "../utils/recordLimits";
import {
  exportAllDataCsv,
  exportAllDataJson,
  exportAllDataPdf,
  type FullBeeCloudSnapshot,
  type ServerBillingStatus,
  type UserAccountProfile,
} from "../utils/cloudSync";
import {
  isBiometricEnabledOnDevice,
  isBiometricSupported,
  registerDeviceBiometric,
} from "../utils/deviceLock";
import { PrivacyNoticeModal } from "./PrivacyNoticeModal";

interface AccountModalProps {
  open: boolean;
  onClose: () => void;
  language: LanguageCode;
  onChangeLanguage: (lang: LanguageCode) => void;
  user: User | null;
  profile: UserAccountProfile | null;
  billingStatus: ServerBillingStatus | null;
  planTier: PlanTier;
  weeklyTracker: WeeklyScanTracker;
  snapshot: FullBeeCloudSnapshot;
  onSaveProfile: (next: Partial<UserAccountProfile>) => Promise<void>;
  onSignOut: () => Promise<void>;
  onOpenAuthScreen: () => void;
  onDeleteAccountAndData: () => Promise<string | null>;
}

export function AccountModal({
  open,
  onClose,
  language,
  onChangeLanguage,
  user,
  profile,
  billingStatus,
  planTier,
  weeklyTracker,
  snapshot,
  onSaveProfile,
  onSignOut,
  onOpenAuthScreen,
  onDeleteAccountAndData,
}: AccountModalProps) {
  const c = AUTH_COPY[language];
  const [name, setName] = useState(profile?.name || user?.displayName || "");
  const [phone, setPhone] = useState(profile?.phone || user?.phoneNumber || "");
  const [farmLocation, setFarmLocation] = useState(profile?.farmLocation || "");
  const [farmSize, setFarmSize] = useState(profile?.farmSize || "");
  const [familyFarm, setFamilyFarm] = useState(Boolean(profile?.familyFarm));
  const [syncWifiOnly, setSyncWifiOnly] = useState(
    Boolean(profile?.syncWifiOnly)
  );
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [bioMsg, setBioMsg] = useState<string | null>(null);
  const [privacyOpen, setPrivacyOpen] = useState(false);

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteText, setDeleteText] = useState("");
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    setName(profile?.name || user?.displayName || "");
    setPhone(profile?.phone || user?.phoneNumber || "");
    setFarmLocation(profile?.farmLocation || "");
    setFarmSize(profile?.farmSize || "");
    setFamilyFarm(Boolean(profile?.familyFarm));
    setSyncWifiOnly(Boolean(profile?.syncWifiOnly));
    setSavedNotice(null);
    setDeleteError(null);
  }, [open, profile, user]);

  if (!open) return null;

  const cropUsage = getRecordUsage("crop");
  const farmUsage = getRecordUsage("farm");
  const bioSupported = isBiometricSupported();
  const bioEnabled = isBiometricEnabledOnDevice();

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setSavedNotice(null);
    try {
      await onSaveProfile({
        name: name.trim(),
        phone: phone.trim(),
        language,
        farmLocation: farmLocation.trim(),
        farmSize: farmSize.trim(),
        familyFarm,
        syncWifiOnly,
      });
      setSavedNotice(c.profileSaved);
    } finally {
      setBusy(false);
    }
  };

  const handleEnableBio = async () => {
    const ok = await registerDeviceBiometric(
      user?.email || user?.phoneNumber || name || "bee-farmer"
    );
    setBioMsg(ok ? c.fingerprintReady : c.fingerprintFailed);
  };

  const handleDelete = async () => {
    if (deleteText.trim().toUpperCase() !== "DELETE") return;
    setBusy(true);
    setDeleteError(null);
    try {
      const err = await onDeleteAccountAndData();
      if (err) {
        setDeleteError(err);
      } else {
        setShowDeleteConfirm(false);
        setDeleteText("");
        onClose();
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/80 p-4 sm:p-6"
    >
      <div className="my-4 w-full max-w-2xl rounded-2xl border border-emerald-800 bg-[#0d1712] p-5 sm:p-6 text-emerald-50 space-y-5 shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <UserCircle2 className="h-8 w-8 text-emerald-400 shrink-0" />
            <div>
              <h2 className="font-display text-xl font-bold">{c.profileTitle}</h2>
              <p className="text-sm text-emerald-200/80">{c.profileSubtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={c.closeBtn}
            className="rounded-xl border border-emerald-800 bg-[#070d0a] p-2 text-emerald-200 hover:bg-emerald-950"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Guest vs Signed-in Banner */}
        {!user ? (
          <div className="rounded-2xl border border-amber-500/50 bg-amber-950/30 p-4 space-y-3">
            <p className="text-sm font-semibold text-amber-100">{c.guestNote}</p>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenAuthScreen();
              }}
              className="min-h-[46px] w-full rounded-xl bg-amber-400 px-4 text-sm font-bold text-slate-950 hover:bg-amber-300"
            >
              {c.switchAccountBtn}
            </button>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-700/60 bg-[#070d0a] px-4 py-3 text-sm">
            <div>
              <div className="font-bold text-emerald-100">
                {profile?.name || user.displayName || "BEE Farmer"}
              </div>
              <div className="text-xs text-emerald-300/80">
                {user.phoneNumber || user.email || user.uid}
              </div>
            </div>
            <button
              type="button"
              onClick={() => void onSignOut()}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-emerald-700 bg-emerald-950/50 px-3 text-xs font-bold text-emerald-100 hover:bg-emerald-900"
            >
              <LogOut className="h-4 w-4" />
              {c.signOutBtn}
            </button>
          </div>
        )}

        {/* Plan & Limits Summary (read from server billing/status when available) */}
        <section className="rounded-2xl border border-emerald-900 bg-[#070d0a] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="inline-flex items-center gap-2 text-sm font-bold text-emerald-100">
              <Sparkles className="h-4 w-4 text-amber-400" />
              {c.planSectionTitle}
            </h3>
            <span
              className={`rounded-lg px-2.5 py-0.5 font-mono text-xs font-bold ${
                planTier === "PRO"
                  ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/50"
                  : "bg-amber-950/40 text-amber-200 border border-amber-500/40"
              }`}
            >
              {planTier}
            </span>
          </div>
          <div className="grid gap-2.5 sm:grid-cols-2 text-sm">
            <div className="rounded-xl border border-emerald-900/70 bg-[#0d1712] px-3 py-2.5">
              <div className="text-xs text-emerald-300/80">{c.planExpiryLabel}</div>
              <div className="font-bold text-emerald-50">
                {billingStatus?.planExpiresAt
                  ? billingStatus.planExpiresAt.slice(0, 10)
                  : c.noExpiryLabel}
              </div>
            </div>
            <div className="rounded-xl border border-emerald-900/70 bg-[#0d1712] px-3 py-2.5">
              <div className="text-xs text-emerald-300/80">{c.weeklyScansLabel}</div>
              <div className="font-bold text-emerald-50 tabular-nums">
                {Math.max(
                  weeklyTracker.count,
                  billingStatus?.weeklyScanCount || 0
                )}{" "}
                / {WEEKLY_LIMIT}
              </div>
            </div>
            <div className="rounded-xl border border-emerald-900/70 bg-[#0d1712] px-3 py-2.5">
              <div className="text-xs text-emerald-300/80">{c.cropRecordsLabel}</div>
              <div className="font-bold text-emerald-50 tabular-nums">
                {Math.max(cropUsage.used, billingStatus?.cropRecordsUsed || 0)} /{" "}
                {cropUsage.limit}
              </div>
            </div>
            <div className="rounded-xl border border-emerald-900/70 bg-[#0d1712] px-3 py-2.5">
              <div className="text-xs text-emerald-300/80">{c.farmRecordsLabel}</div>
              <div className="font-bold text-emerald-50 tabular-nums">
                {Math.max(farmUsage.used, billingStatus?.farmRecordsUsed || 0)} /{" "}
                {farmUsage.limit}
              </div>
            </div>
          </div>
        </section>

        {/* Editable Profile Form */}
        <form onSubmit={(e) => void handleSave(e)} className="space-y-3 text-sm">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-emerald-200 mb-1">
                {c.nameLabel}
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="min-h-[44px] w-full rounded-xl border border-emerald-900 bg-[#070d0a] px-3 text-emerald-50"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-emerald-200 mb-1">
                {c.phoneLabel}
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="min-h-[44px] w-full rounded-xl border border-emerald-900 bg-[#070d0a] px-3 text-emerald-50"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-emerald-200 mb-1">
                {c.farmLocationLabel}
              </label>
              <input
                type="text"
                value={farmLocation}
                onChange={(e) => setFarmLocation(e.target.value)}
                placeholder="e.g. Oyo, Akinyele, Moniya"
                className="min-h-[44px] w-full rounded-xl border border-emerald-900 bg-[#070d0a] px-3 text-emerald-50"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-emerald-200 mb-1">
                {c.farmSizeLabel}
              </label>
              <input
                type="text"
                value={farmSize}
                onChange={(e) => setFarmSize(e.target.value)}
                placeholder="e.g. 2 hectares"
                className="min-h-[44px] w-full rounded-xl border border-emerald-900 bg-[#070d0a] px-3 text-emerald-50"
              />
            </div>
          </div>

          <div className="grid grid-cols-4 gap-1.5 rounded-xl border border-emerald-900 bg-[#070d0a] p-1">
            {(["EN", "YO", "IG", "HA"] as const).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => onChangeLanguage(code)}
                className={`min-h-[38px] rounded-lg font-mono text-xs font-bold ${
                  language === code
                    ? "bg-emerald-500 text-slate-950"
                    : "text-emerald-200 hover:bg-emerald-950"
                }`}
              >
                {code}
              </button>
            ))}
          </div>

          <label className="flex items-start gap-3 rounded-xl border border-emerald-900 bg-[#070d0a] p-3 cursor-pointer">
            <input
              type="checkbox"
              checked={familyFarm}
              onChange={(e) => setFamilyFarm(e.target.checked)}
              className="mt-0.5 h-5 w-5 accent-emerald-500 shrink-0"
            />
            <span>
              <strong className="block text-emerald-100">{c.familyFarmLabel}</strong>
              <span className="text-xs text-emerald-300/80">{c.familyFarmHint}</span>
            </span>
          </label>

          <label className="flex items-start gap-3 rounded-xl border border-emerald-900 bg-[#070d0a] p-3 cursor-pointer">
            <input
              type="checkbox"
              checked={syncWifiOnly}
              onChange={(e) => setSyncWifiOnly(e.target.checked)}
              className="mt-0.5 h-5 w-5 accent-emerald-500 shrink-0"
            />
            <span>
              <strong className="inline-flex items-center gap-1.5 text-emerald-100">
                <Wifi className="h-4 w-4 text-emerald-400" />
                {c.wifiOnlyLabel}
              </strong>
              <span className="block text-xs text-emerald-300/80">
                {c.wifiOnlyHint}
              </span>
            </span>
          </label>

          {savedNotice && (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-500/50 bg-emerald-950/50 px-3 py-2 text-xs font-bold text-emerald-100">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              {savedNotice}
            </div>
          )}

          <button
            type="submit"
            disabled={busy}
            className="min-h-[46px] w-full rounded-xl bg-emerald-500 px-4 font-bold text-slate-950 hover:bg-emerald-400 disabled:opacity-60"
          >
            {c.saveProfileBtn}
          </button>
        </form>

        {/* Biometric lock setup */}
        {bioSupported && (
          <div className="rounded-xl border border-emerald-900 bg-[#070d0a] p-3.5 space-y-2">
            <button
              type="button"
              onClick={() => void handleEnableBio()}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-emerald-600/60 bg-emerald-950/50 px-4 text-sm font-bold text-emerald-100 hover:bg-emerald-900"
            >
              <Fingerprint className="h-4 w-4 text-emerald-400" />
              {bioEnabled ? c.fingerprintReady : c.fingerprintSetupBtn}
            </button>
            {bioMsg && (
              <p className="text-xs text-emerald-200">{bioMsg}</p>
            )}
          </div>
        )}

        {/* Privacy & Data Exports */}
        <section className="rounded-2xl border border-emerald-900 bg-[#070d0a] p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="inline-flex items-center gap-2 text-sm font-bold text-emerald-100">
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
              {c.privacySectionTitle}
            </h3>
            <button
              type="button"
              onClick={() => setPrivacyOpen(true)}
              className="text-xs font-bold text-emerald-300 underline"
            >
              {c.privacyLink}
            </button>
          </div>

          <div className="grid gap-2 sm:grid-cols-3">
            <button
              type="button"
              onClick={() => exportAllDataPdf(profile, snapshot)}
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-emerald-700 bg-[#0d1712] px-3 text-xs font-bold text-emerald-100 hover:bg-emerald-950"
            >
              <FileText className="h-4 w-4 text-emerald-400" />
              {c.downloadPdfBtn}
            </button>
            <button
              type="button"
              onClick={() => exportAllDataCsv(snapshot)}
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-emerald-700 bg-[#0d1712] px-3 text-xs font-bold text-emerald-100 hover:bg-emerald-950"
            >
              <FileSpreadsheet className="h-4 w-4 text-emerald-400" />
              {c.downloadCsvBtn}
            </button>
            <button
              type="button"
              onClick={() => exportAllDataJson(profile, snapshot)}
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-emerald-700 bg-[#0d1712] px-3 text-xs font-bold text-emerald-100 hover:bg-emerald-950"
            >
              <Download className="h-4 w-4 text-emerald-400" />
              {c.downloadJsonBtn}
            </button>
          </div>

          {/* Delete Account & Data */}
          {!showDeleteConfirm ? (
            <button
              type="button"
              onClick={() => setShowDeleteConfirm(true)}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-red-900/70 bg-red-950/30 px-4 text-xs font-bold text-red-200 hover:bg-red-950/60"
            >
              <Trash2 className="h-4 w-4" />
              {c.deleteAccountBtn}
            </button>
          ) : (
            <div className="rounded-xl border border-red-500/50 bg-red-950/40 p-4 space-y-3 text-sm">
              <div className="flex items-start gap-2">
                <AlertTriangle className="h-5 w-5 shrink-0 text-red-300 mt-0.5" />
                <div>
                  <strong className="block text-red-100">
                    {c.deleteConfirmTitle}
                  </strong>
                  <p className="text-xs text-red-100/90 mt-1">
                    {c.deleteConfirmBody}
                  </p>
                </div>
              </div>
              <input
                type="text"
                value={deleteText}
                onChange={(e) => setDeleteText(e.target.value)}
                placeholder={c.deleteConfirmInput}
                className="min-h-[44px] w-full rounded-xl border border-red-700 bg-[#070d0a] px-3 text-sm text-red-50"
              />
              {deleteError && (
                <p className="text-xs font-semibold text-amber-200">
                  {deleteError}
                </p>
              )}
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={busy || deleteText.trim().toUpperCase() !== "DELETE"}
                  onClick={() => void handleDelete()}
                  className="min-h-[44px] rounded-xl bg-red-600 px-4 text-xs font-bold text-white hover:bg-red-500 disabled:opacity-50"
                >
                  {c.deleteConfirmBtn}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowDeleteConfirm(false);
                    setDeleteText("");
                    setDeleteError(null);
                  }}
                  className="min-h-[44px] rounded-xl border border-emerald-800 px-4 text-xs font-semibold text-emerald-100"
                >
                  {c.cancelBtn}
                </button>
              </div>
            </div>
          )}
        </section>
      </div>

      <PrivacyNoticeModal
        open={privacyOpen}
        language={language}
        onClose={() => setPrivacyOpen(false)}
      />
    </div>
  );
}
