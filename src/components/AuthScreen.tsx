import React, { useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  HardDrive,
  Sprout,
  Store,
  X,
} from "lucide-react";
import type { LanguageCode } from "../types/bee";
import { BUYER_CATEGORY_OPTIONS, type AccountRole } from "../types/buyer";
import {
  createGuestProfile,
  saveLocalProfile,
  type LocalUserProfile,
} from "../utils/localProfile";

interface AuthScreenProps {
  language: LanguageCode;
  initialProfile?: LocalUserProfile | null;
  onChangeLanguage: (lang: LanguageCode) => void;
  onComplete: (profile: LocalUserProfile) => void;
  onClose?: () => void;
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

const COPY: Record<
  LanguageCode,
  {
    title: string;
    subtitle: string;
    iamFarmer: string;
    iamBuyer: string;
    nameLabel: string;
    namePlaceholder: string;
    nameRequiredError: string;
    phoneLabel: string;
    phoneOptional: string;
    farmLocationLabel: string;
    familyFarmLabel: string;
    businessNameLabel: string;
    buyerTypeLabel: string;
    buyerLocationLabel: string;
    areasServedLabel: string;
    cropsWantedLabel: string;
    continueBtn: string;
    guestBtn: string;
    localOnlyNote: string;
  }
> = {
  EN: {
    title: "Welcome to BEE",
    subtitle: "Set up your profile on this phone to get started. No password needed.",
    iamFarmer: "I am a Farmer",
    iamBuyer: "I am a Buyer",
    nameLabel: "Your name",
    namePlaceholder: "Enter your full name",
    nameRequiredError: "Please enter your name before tapping Continue.",
    phoneLabel: "Phone number",
    phoneOptional: "(optional)",
    farmLocationLabel: "Farm location (State, LGA or town)",
    familyFarmLabel: "I farm for my family",
    businessNameLabel: "Business name",
    buyerTypeLabel: "Buyer type",
    buyerLocationLabel: "Location (State, LGA or market)",
    areasServedLabel: "Areas served",
    cropsWantedLabel: "Crops you want to buy",
    continueBtn: "Continue",
    guestBtn: "Continue without an account",
    localOnlyNote:
      "Your records are saved on this phone. Cloud accounts are coming soon.",
  },
  YO: {
    title: "Káàbọ̀ sí BEE",
    subtitle: "Ṣètò profaili rẹ lórí fóònù yìí láti bẹ̀rẹ̀. Kò nílò ọ̀rọ̀ aṣínà.",
    iamFarmer: "Àgbẹ̀ ni mí",
    iamBuyer: "Olùrà ni mí",
    nameLabel: "Orúkọ rẹ",
    namePlaceholder: "Kọ orúkọ rẹ ní kíkún",
    nameRequiredError: "Jọ̀wọ́ kọ orúkọ rẹ kí o tó tẹ Tẹ̀síwájú.",
    phoneLabel: "Nọ́ńbà fóònù",
    phoneOptional: "(kò pọndandan)",
    farmLocationLabel: "Ibùdó oko (Ìpínlẹ̀, LGA tàbí ìlú)",
    familyFarmLabel: "Mo ń dá oko fún ẹbí mi",
    businessNameLabel: "Orúkọ iṣẹ́ òwò",
    buyerTypeLabel: "Irú olùrà",
    buyerLocationLabel: "Ibùdó (Ìpínlẹ̀, LGA tàbí ọjà)",
    areasServedLabel: "Àwọn agbègbè tí o ń ṣiṣẹ́ sí",
    cropsWantedLabel: "Àwọn irúgbìn tí o fẹ́ rà",
    continueBtn: "Tẹ̀síwájú",
    guestBtn: "Tẹ̀síwájú láìní àkọọ́lẹ̀",
    localOnlyNote:
      "Àwọn àkọsílẹ̀ rẹ wà lórí fóònù yìí. Àkọọ́lẹ̀ àwọsánmà ń bọ̀ láìpẹ́.",
  },
  IG: {
    title: "Nnọọ na BEE",
    subtitle: "Hazie profaịlụ gị na ekwentị a iji malite. Enweghị paswọọdụ dị mkpa.",
    iamFarmer: "Abụ m Onye Ọrụ Ugbo",
    iamBuyer: "Abụ m Onye Na-azụ Ihe",
    nameLabel: "Aha gị",
    namePlaceholder: "Tinye aha gị zuru ezu",
    nameRequiredError: "Biko tinye aha gị tupu ị pịa Gaa n'ihu.",
    phoneLabel: "Nọmba ekwentị",
    phoneOptional: "(ọ bụghị iwu)",
    farmLocationLabel: "Ebe ubi dị (Steeti, LGA ma ọ bụ obodo)",
    familyFarmLabel: "Ana m akọ ugbo maka ezinụlọ m",
    businessNameLabel: "Aha azụmahịa",
    buyerTypeLabel: "Ụdị onye zụrụ ihe",
    buyerLocationLabel: "Ebe ị nọ (Steeti, LGA ma ọ bụ ahịa)",
    areasServedLabel: "Mpaghara ị na-arụ ọrụ",
    cropsWantedLabel: "Ihe ọkụkụ ị chọrọ ịzụta",
    continueBtn: "Gaa n'ihu",
    guestBtn: "Gaa n'ihu na-enweghị akaụntụ",
    localOnlyNote:
      "Your records are saved on this phone. Cloud accounts are coming soon.",
  },
  HA: {
    title: "Barka da zuwa BEE",
    subtitle: "Saita bayaninka a wannan waya don farawa. Ba a buƙatar kalmar sirri.",
    iamFarmer: "Ni Manomi ne",
    iamBuyer: "Ni Mai Saye ne",
    nameLabel: "Sunanka",
    namePlaceholder: "Shigar da cikakken sunanka",
    nameRequiredError: "Da fatan za a shigar da sunanka kafin danna Ci gaba.",
    phoneLabel: "Lambar waya",
    phoneOptional: "(ba dole ba)",
    farmLocationLabel: "Wurin gona (Jiha, LGA ko gari)",
    familyFarmLabel: "Ina noma don iyalina",
    businessNameLabel: "Sunan kasuwanci",
    buyerTypeLabel: "Nau'in mai saye",
    buyerLocationLabel: "Wuri (Jiha, LGA ko kasuwa)",
    areasServedLabel: "Yankunan da kake aiki",
    cropsWantedLabel: "Amfanin gona da kake son saya",
    continueBtn: "Ci gaba",
    guestBtn: "Ci gaba ba tare da asusu ba",
    localOnlyNote:
      "Your records are saved on this phone. Cloud accounts are coming soon.",
  },
};

export function AuthScreen({
  language,
  initialProfile,
  onChangeLanguage,
  onComplete,
  onClose,
}: AuthScreenProps) {
  const c = COPY[language];
  const [role, setRole] = useState<AccountRole>(initialProfile?.role || "FARMER");
  const [name, setName] = useState(
    initialProfile && !initialProfile.isGuest ? initialProfile.name : ""
  );
  const [phone, setPhone] = useState(initialProfile?.phone || "");
  const [farmLocation, setFarmLocation] = useState(initialProfile?.farmLocation || "");
  const [familyFarm, setFamilyFarm] = useState(Boolean(initialProfile?.familyFarm));

  // Buyer fields
  const [businessName, setBusinessName] = useState(initialProfile?.businessName || "");
  const [buyerType, setBuyerType] = useState(initialProfile?.buyerType || "market_trader");
  const [location, setLocation] = useState(initialProfile?.location || "");
  const [areasServed, setAreasServed] = useState(initialProfile?.areasServed || "");
  const [cropsWanted, setCropsWanted] = useState<string[]>(
    initialProfile?.cropsWanted?.length ? initialProfile.cropsWanted : ["Maize"]
  );

  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const toggleCrop = (crop: string) => {
    setCropsWanted((prev) =>
      prev.includes(crop) ? prev.filter((item) => item !== crop) : [...prev, crop]
    );
  };

  const handleContinue = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setErrorMsg(c.nameRequiredError);
      return;
    }
    setErrorMsg(null);
    const now = new Date().toISOString();
    const saved = saveLocalProfile({
      id: initialProfile?.id || `local_${Date.now()}`,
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
      createdAt: initialProfile?.createdAt || now,
      updatedAt: now,
    });
    onComplete(saved);
  };

  const handleGuest = () => {
    setErrorMsg(null);
    const guest = createGuestProfile(role, language);
    onComplete(guest);
  };

  return (
    <div className="min-h-screen bg-[#070d0a] text-emerald-50 flex flex-col items-center justify-center p-4 sm:p-6">
      <form
        onSubmit={handleContinue}
        noValidate
        className="w-full max-w-lg rounded-2xl border border-emerald-800/80 bg-[#0d1712] p-5 sm:p-7 shadow-2xl space-y-5"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-emerald-500/40 bg-emerald-950/70">
              <Sprout className="h-6 w-6 text-emerald-400" />
            </div>
            <div>
              <span className="font-mono text-xs font-bold tracking-wider text-emerald-400">
                BEE v2.4
              </span>
              <h1 className="font-display text-xl sm:text-2xl font-bold text-emerald-50 leading-tight">
                {c.title}
              </h1>
            </div>
          </div>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="rounded-xl border border-emerald-800 bg-[#070d0a] p-2 text-emerald-200 hover:bg-emerald-950"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        <p className="text-sm leading-relaxed text-emerald-100/85">{c.subtitle}</p>

        {/* Language Picker */}
        <div
          role="group"
          aria-label="Language"
          className="grid grid-cols-4 gap-1.5 rounded-xl border border-emerald-900 bg-[#070d0a] p-1"
        >
          {(["EN", "YO", "IG", "HA"] as const).map((code) => (
            <button
              key={code}
              type="button"
              onClick={() => onChangeLanguage(code)}
              className={`min-h-[42px] rounded-lg font-mono text-sm font-bold transition-colors ${
                language === code
                  ? "bg-emerald-500 text-slate-950"
                  : "text-emerald-200 hover:bg-emerald-950"
              }`}
            >
              {code}
            </button>
          ))}
        </div>

        {/* Role Selector */}
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => {
              setRole("FARMER");
              setErrorMsg(null);
            }}
            className={`flex min-h-[56px] flex-col items-center justify-center gap-1 rounded-xl border px-3 py-2.5 text-sm font-bold transition-colors ${
              role === "FARMER"
                ? "border-emerald-400 bg-emerald-500/20 text-emerald-100"
                : "border-emerald-900 bg-[#070d0a] text-emerald-200/80 hover:border-emerald-700"
            }`}
          >
            <Sprout className="h-5 w-5 text-emerald-400" />
            <span>{c.iamFarmer}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setRole("BUYER");
              setErrorMsg(null);
            }}
            className={`flex min-h-[56px] flex-col items-center justify-center gap-1 rounded-xl border px-3 py-2.5 text-sm font-bold transition-colors ${
              role === "BUYER"
                ? "border-amber-400 bg-amber-500/20 text-amber-100"
                : "border-emerald-900 bg-[#070d0a] text-emerald-200/80 hover:border-emerald-700"
            }`}
          >
            <Store className="h-5 w-5 text-amber-300" />
            <span>{c.iamBuyer}</span>
          </button>
        </div>

        {/* Inline Error */}
        {errorMsg && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-red-500/50 bg-red-950/40 p-3 text-sm font-semibold text-red-100"
          >
            <AlertTriangle className="h-5 w-5 shrink-0 text-red-300 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Shared Name & Phone */}
        <div className="space-y-3">
          <div>
            <label
              htmlFor="bee-profile-name"
              className="block text-sm font-bold text-emerald-100 mb-1"
            >
              {c.nameLabel} *
            </label>
            <input
              id="bee-profile-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (errorMsg) setErrorMsg(null);
              }}
              placeholder={c.namePlaceholder}
              className="min-h-[48px] w-full rounded-xl border border-emerald-800 bg-[#070d0a] px-4 text-base text-emerald-50 focus:border-emerald-400 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="bee-profile-phone"
              className="block text-sm font-semibold text-emerald-100 mb-1"
            >
              {c.phoneLabel}{" "}
              {role === "FARMER" && (
                <span className="text-xs font-normal text-emerald-300/80">
                  {c.phoneOptional}
                </span>
              )}
            </label>
            <input
              id="bee-profile-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+234 803 000 0000"
              className="min-h-[48px] w-full rounded-xl border border-emerald-900 bg-[#070d0a] px-4 text-base text-emerald-50 focus:border-emerald-400 focus:outline-none"
            />
          </div>

          {/* Farmer Fields */}
          {role === "FARMER" && (
            <>
              <div>
                <label
                  htmlFor="bee-farm-location"
                  className="block text-sm font-semibold text-emerald-100 mb-1"
                >
                  {c.farmLocationLabel}
                </label>
                <input
                  id="bee-farm-location"
                  type="text"
                  value={farmLocation}
                  onChange={(e) => setFarmLocation(e.target.value)}
                  placeholder="e.g. Akinyele, Oyo State"
                  className="min-h-[48px] w-full rounded-xl border border-emerald-900 bg-[#070d0a] px-4 text-base text-emerald-50 focus:border-emerald-400 focus:outline-none"
                />
              </div>

              <label className="flex min-h-[50px] items-center gap-3 rounded-xl border border-emerald-800/80 bg-[#070d0a] px-4 py-3 text-sm font-semibold text-emerald-100 cursor-pointer">
                <input
                  type="checkbox"
                  checked={familyFarm}
                  onChange={(e) => setFamilyFarm(e.target.checked)}
                  className="h-5 w-5 accent-emerald-500 shrink-0"
                />
                <span>{c.familyFarmLabel}</span>
              </label>
            </>
          )}

          {/* Buyer Fields */}
          {role === "BUYER" && (
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-semibold text-emerald-100 mb-1">
                  {c.businessNameLabel}
                </label>
                <input
                  type="text"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  placeholder="e.g. Bodija Grain Traders"
                  className="min-h-[48px] w-full rounded-xl border border-emerald-900 bg-[#070d0a] px-4 text-base text-emerald-50 focus:border-emerald-400 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-emerald-100 mb-1">
                    {c.buyerTypeLabel}
                  </label>
                  <select
                    value={buyerType}
                    onChange={(e) => setBuyerType(e.target.value)}
                    className="min-h-[48px] w-full rounded-xl border border-emerald-900 bg-[#070d0a] px-3 text-sm text-emerald-50 focus:border-emerald-400 focus:outline-none"
                  >
                    {BUYER_CATEGORY_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-emerald-100 mb-1">
                    {c.buyerLocationLabel}
                  </label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="e.g. Ibadan, Oyo"
                    className="min-h-[48px] w-full rounded-xl border border-emerald-900 bg-[#070d0a] px-3 text-sm text-emerald-50 focus:border-emerald-400 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-emerald-100 mb-1">
                  {c.areasServedLabel}
                </label>
                <input
                  type="text"
                  value={areasServed}
                  onChange={(e) => setAreasServed(e.target.value)}
                  placeholder="e.g. Oyo, Ogun, Lagos"
                  className="min-h-[48px] w-full rounded-xl border border-emerald-900 bg-[#070d0a] px-4 text-sm text-emerald-50 focus:border-emerald-400 focus:outline-none"
                />
              </div>

              <div>
                <div className="text-sm font-semibold text-emerald-100 mb-2">
                  {c.cropsWantedLabel}
                </div>
                <div className="flex flex-wrap gap-2">
                  {CROP_CHOICES.map((crop) => (
                    <button
                      key={crop}
                      type="button"
                      onClick={() => toggleCrop(crop)}
                      className={`min-h-[38px] rounded-xl border px-3 text-xs font-bold transition-colors ${
                        cropsWanted.includes(crop)
                          ? "border-amber-400 bg-amber-400 text-slate-950"
                          : "border-emerald-800 bg-[#070d0a] text-emerald-200 hover:border-emerald-600"
                      }`}
                    >
                      {crop}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* One Large Continue Button */}
        <button
          type="submit"
          className="flex min-h-[54px] w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 text-base font-bold text-slate-950 hover:bg-emerald-400 active:scale-[0.99]"
        >
          <span>{c.continueBtn}</span>
          <ArrowRight className="h-5 w-5" />
        </button>

        {/* Continue without account */}
        <button
          type="button"
          onClick={handleGuest}
          className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border border-emerald-700/80 bg-[#070d0a] px-4 text-sm font-bold text-emerald-100 hover:bg-emerald-950"
        >
          <span>{c.guestBtn}</span>
        </button>

        {/* Required on-device note */}
        <div className="flex items-start gap-2.5 rounded-xl border border-emerald-900 bg-[#070d0a] p-3 text-xs leading-relaxed text-emerald-200/90">
          <HardDrive className="h-4 w-4 shrink-0 text-emerald-400 mt-0.5" />
          <span>{c.localOnlyNote}</span>
        </div>
      </form>
    </div>
  );
}
