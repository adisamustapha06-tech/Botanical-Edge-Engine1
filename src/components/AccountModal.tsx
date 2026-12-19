import React, { useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  Download,
  HardDrive,
  LogOut,
  Sprout,
  Store,
  Upload,
  UserCircle2,
  X,
} from "lucide-react";
import type { LanguageCode } from "../types/bee";
import { BUYER_CATEGORY_OPTIONS, type AccountRole } from "../types/buyer";
import type { LocalUserProfile } from "../utils/localProfile";
import { PLAN_SUMMARY_COPY } from "../utils/appLimits";

interface AccountModalProps {
  open: boolean;
  onClose: () => void;
  language: LanguageCode;
  onChangeLanguage: (lang: LanguageCode) => void;
  profile: LocalUserProfile | null;
  onSaveProfile: (next: LocalUserProfile) => void;
  onSignOut: () => void;
  onExportJson: () => void;
  onImportJsonFile: (file: File) => Promise<string>;
}

const CROP_CHOICES = [
  "Maize",
  "Cassava",
  "Tomato",
  "Pepper",
  "Yam",
  "Rice",
  "Cocoa",
  "Plantain",
  "Beans",
  "Soya",
];

export function AccountModal({
  open,
  onClose,
  language,
  onChangeLanguage,
  profile,
  onSaveProfile,
  onSignOut,
  onExportJson,
  onImportJsonFile,
}: AccountModalProps) {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [role, setRole] = useState<AccountRole>(profile?.role || "FARMER");
  const [name, setName] = useState(profile?.name || "");
  const [phone, setPhone] = useState(profile?.phone || "");
  const [farmLocation, setFarmLocation] = useState(profile?.farmLocation || "");
  const [familyFarm, setFamilyFarm] = useState(Boolean(profile?.familyFarm));
  const [businessName, setBusinessName] = useState(profile?.businessName || "");
  const [buyerType, setBuyerType] = useState(profile?.buyerType || "market_trader");
  const [location, setLocation] = useState(profile?.location || "");
  const [areasServed, setAreasServed] = useState(profile?.areasServed || "");
  const [cropsWanted, setCropsWanted] = useState<string[]>(
    profile?.cropsWanted?.length ? profile.cropsWanted : ["Maize"]
  );
  const [notice, setNotice] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmSignOut, setConfirmSignOut] = useState(false);

  useEffect(() => {
    if (!open) return;
    setRole(profile?.role || "FARMER");
    setName(profile?.name || "");
    setPhone(profile?.phone || "");
    setFarmLocation(profile?.farmLocation || "");
    setFamilyFarm(Boolean(profile?.familyFarm));
    setBusinessName(profile?.businessName || "");
    setBuyerType(profile?.buyerType || "market_trader");
    setLocation(profile?.location || "");
    setAreasServed(profile?.areasServed || "");
    setCropsWanted(profile?.cropsWanted?.length ? profile.cropsWanted : ["Maize"]);
    setNotice(null);
    setErrorMsg(null);
    setConfirmSignOut(false);
  }, [open, profile]);

  if (!open) return null;

  const toggleCrop = (crop: string) => {
    setCropsWanted((prev) =>
      prev.includes(crop) ? prev.filter((item) => item !== crop) : [...prev, crop]
    );
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setErrorMsg("Please enter your name.");
      return;
    }
    setErrorMsg(null);
    const now = new Date().toISOString();
    onSaveProfile({
      id: profile?.id || `local_${Date.now()}`,
      role,
      name: name.trim(),
      phone: phone.trim(),
      language,
      farmLocation: farmLocation.trim(),
      familyFarm,
      businessName: businessName.trim(),
      buyerType,
      location: location.trim(),
      areasServed: areasServed.trim(),
      cropsWanted: cropsWanted.length > 0 ? cropsWanted : ["Maize"],
      isGuest: false,
      createdAt: profile?.createdAt || now,
      updatedAt: now,
    });
    setNotice("Profile saved on this phone.");
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="My profile and backup"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
    >
      <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl border border-emerald-700/80 bg-[#0d1712] p-5 sm:p-6 space-y-5 shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <UserCircle2 className="h-7 w-7 text-emerald-400" />
            <div>
              <h2 className="font-display text-lg font-bold text-emerald-50">
                My Profile & Settings
              </h2>
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300 mt-0.5">
                <HardDrive className="h-3.5 w-3.5" />
                Saved on this phone
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-lg border border-emerald-800 bg-[#070d0a] p-1.5 text-emerald-200 hover:bg-emerald-950"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="rounded-xl border border-emerald-900 bg-[#070d0a] p-3 text-xs text-emerald-200/90 space-y-1">
          <div className="font-semibold text-emerald-100">
            Your records are saved on this phone. Cloud accounts are coming soon.
          </div>
          <div>{PLAN_SUMMARY_COPY[language]}</div>
        </div>

        {notice && (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-500/50 bg-emerald-950/50 px-3 py-2.5 text-xs font-semibold text-emerald-100">
            <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
            <span>{notice}</span>
          </div>
        )}
        {errorMsg && (
          <div className="rounded-xl border border-red-500/50 bg-red-950/40 px-3 py-2.5 text-xs font-semibold text-red-100">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-4">
          {/* Switch Role */}
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-emerald-300/80 mb-2">
              Mode (switch anytime)
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setRole("FARMER")}
                className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border text-sm font-bold ${
                  role === "FARMER"
                    ? "border-emerald-400 bg-emerald-500/20 text-emerald-100"
                    : "border-emerald-900 bg-[#070d0a] text-emerald-200/80"
                }`}
              >
                <Sprout className="h-4 w-4 text-emerald-400" />
                Farmer
              </button>
              <button
                type="button"
                onClick={() => setRole("BUYER")}
                className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border text-sm font-bold ${
                  role === "BUYER"
                    ? "border-amber-400 bg-amber-500/20 text-amber-100"
                    : "border-emerald-900 bg-[#070d0a] text-emerald-200/80"
                }`}
              >
                <Store className="h-4 w-4 text-amber-300" />
                Buyer
              </button>
            </div>
          </div>

          {/* Language */}
          <div className="grid grid-cols-4 gap-1.5 rounded-xl border border-emerald-900 bg-[#070d0a] p-1">
            {(["EN", "YO", "IG", "HA"] as const).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => onChangeLanguage(code)}
                className={`min-h-[38px] rounded-lg font-mono text-xs font-bold ${
                  language === code
                    ? "bg-emerald-500 text-slate-950"
                    : "text-emerald-200"
                }`}
              >
                {code}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-emerald-200 mb-1">
                Name *
              </label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="min-h-[44px] w-full rounded-xl border border-emerald-900 bg-[#070d0a] px-3 text-sm text-emerald-50"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-emerald-200 mb-1">
                Phone
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="min-h-[44px] w-full rounded-xl border border-emerald-900 bg-[#070d0a] px-3 text-sm text-emerald-50"
              />
            </div>
          </div>

          {role === "FARMER" ? (
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-emerald-200 mb-1">
                  Farm location
                </label>
                <input
                  value={farmLocation}
                  onChange={(e) => setFarmLocation(e.target.value)}
                  className="min-h-[44px] w-full rounded-xl border border-emerald-900 bg-[#070d0a] px-3 text-sm text-emerald-50"
                />
              </div>
              <label className="flex items-center gap-2.5 rounded-xl border border-emerald-800 bg-[#070d0a] p-3 text-xs font-semibold text-emerald-100 cursor-pointer">
                <input
                  type="checkbox"
                  checked={familyFarm}
                  onChange={(e) => setFamilyFarm(e.target.checked)}
                  className="h-4 w-4 accent-emerald-500"
                />
                I farm for my family (+50 free scans & records)
              </label>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-emerald-200 mb-1">
                    Business name
                  </label>
                  <input
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    className="min-h-[44px] w-full rounded-xl border border-emerald-900 bg-[#070d0a] px-3 text-sm text-emerald-50"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-emerald-200 mb-1">
                    Buyer type
                  </label>
                  <select
                    value={buyerType}
                    onChange={(e) => setBuyerType(e.target.value)}
                    className="min-h-[44px] w-full rounded-xl border border-emerald-900 bg-[#070d0a] px-3 text-sm text-emerald-50"
                  >
                    {BUYER_CATEGORY_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-emerald-200 mb-1">
                    Location
                  </label>
                  <input
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="min-h-[44px] w-full rounded-xl border border-emerald-900 bg-[#070d0a] px-3 text-sm text-emerald-50"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-emerald-200 mb-1">
                    Areas served
                  </label>
                  <input
                    value={areasServed}
                    onChange={(e) => setAreasServed(e.target.value)}
                    className="min-h-[44px] w-full rounded-xl border border-emerald-900 bg-[#070d0a] px-3 text-sm text-emerald-50"
                  />
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {CROP_CHOICES.map((crop) => (
                  <button
                    key={crop}
                    type="button"
                    onClick={() => toggleCrop(crop)}
                    className={`min-h-[34px] rounded-lg border px-2.5 text-xs font-bold ${
                      cropsWanted.includes(crop)
                        ? "border-amber-400 bg-amber-400 text-slate-950"
                        : "border-emerald-800 bg-[#070d0a] text-emerald-200"
                    }`}
                  >
                    {crop}
                  </button>
                ))}
              </div>
            </div>
          )}

          <button
            type="submit"
            className="min-h-[48px] w-full rounded-xl bg-emerald-500 px-4 text-sm font-bold text-slate-950 hover:bg-emerald-400"
          >
            Save profile
          </button>
        </form>

        {/* Manual Backup: Export / Import JSON */}
        <div className="border-t border-emerald-900 pt-4 space-y-2.5">
          <div className="text-xs font-bold uppercase tracking-wider text-emerald-300/80">
            Manual backup
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => {
                onExportJson();
                setNotice("Backup downloaded as JSON.");
              }}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-emerald-600/70 bg-[#070d0a] px-3 text-xs font-bold text-emerald-100 hover:bg-emerald-950"
            >
              <Download className="h-4 w-4 text-emerald-400" />
              Export my data
            </button>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-emerald-600/70 bg-[#070d0a] px-3 text-xs font-bold text-emerald-100 hover:bg-emerald-950"
            >
              <Upload className="h-4 w-4 text-emerald-400" />
              Import my data
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                e.target.value = "";
                if (!file) return;
                setErrorMsg(null);
                try {
                  const msg = await onImportJsonFile(file);
                  setNotice(msg);
                } catch (err) {
                  setErrorMsg(
                    err instanceof Error ? err.message : "Could not import backup file."
                  );
                }
              }}
            />
          </div>
        </div>

        {/* Sign Out with Confirmation */}
        <div className="border-t border-emerald-900 pt-4">
          {!confirmSignOut ? (
            <button
              type="button"
              onClick={() => setConfirmSignOut(true)}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-red-500/40 bg-red-950/25 px-4 text-sm font-bold text-red-200 hover:bg-red-950/50"
            >
              <LogOut className="h-4 w-4" />
              Sign out
            </button>
          ) : (
            <div className="rounded-xl border border-red-500/50 bg-red-950/35 p-3 space-y-2.5 text-xs text-red-100">
              <div className="font-bold">
                Clear your profile on this phone? Your saved farm records stay safe unless you export/clear storage.
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmSignOut(false)}
                  className="min-h-[38px] flex-1 rounded-lg border border-red-400/50 bg-[#070d0a] font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onSignOut();
                    onClose();
                  }}
                  className="min-h-[38px] flex-1 rounded-lg bg-red-500 font-bold text-white"
                >
                  Yes, sign out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
