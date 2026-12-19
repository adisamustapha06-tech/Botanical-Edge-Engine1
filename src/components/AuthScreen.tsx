import React, { useEffect, useRef, useState } from "react";
import {
  createUserWithEmailAndPassword,
  RecaptchaVerifier,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPhoneNumber,
  signInWithPopup,
  updateProfile,
  type ConfirmationResult,
  type User,
} from "firebase/auth";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Mail,
  Phone,
  ShieldCheck,
  Sprout,
  WifiOff,
  X,
} from "lucide-react";
import type { LanguageCode } from "../types/bee";
import {
  BUYER_CATEGORY_OPTIONS,
  type AccountRole,
  type BuyerAccountProfile,
} from "../types/buyer";
import { AUTH_COPY } from "../data/authI18n";
import { auth, googleProvider, mapAuthError } from "../utils/firebase";
import { PrivacyNoticeModal } from "./PrivacyNoticeModal";

interface AuthScreenProps {
  language: LanguageCode;
  isOnline: boolean;
  onChangeLanguage: (lang: LanguageCode) => void;
  onAuthenticated: (
    user: User,
    meta: {
      isNewUser: boolean;
      name?: string;
      phone?: string;
      accountRole?: AccountRole;
      buyerProfile?: Omit<
        BuyerAccountProfile,
        "ownerId" | "verified" | "verifiedAt" | "adminNote"
      >;
      privacyAcceptedAt: string;
    }
  ) => void;
  onContinueGuest: () => void;
  onClose?: () => void;
}

export function AuthScreen({
  language,
  isOnline,
  onChangeLanguage,
  onAuthenticated,
  onContinueGuest,
  onClose,
}: AuthScreenProps) {
  const c = AUTH_COPY[language];
  const [method, setMethod] = useState<"phone" | "email">("phone");
  const [emailMode, setEmailMode] = useState<"signin" | "signup">("signin");

  // Shared inputs
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("+234");
  const [smsCode, setSmsCode] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [privacyTicked, setPrivacyTicked] = useState(false);
  const [privacyOpen, setPrivacyOpen] = useState(false);

  // Account role & buyer profile fields
  const [accountRole, setAccountRole] = useState<AccountRole>("FARMER");
  const [buyerBusinessName, setBuyerBusinessName] = useState("");
  const [buyerType, setBuyerType] = useState("market_trader");
  const [buyerState, setBuyerState] = useState("");
  const [buyerLga, setBuyerLga] = useState("");
  const [buyerAreasServed, setBuyerAreasServed] = useState("");
  const [buyerCropsText, setBuyerCropsText] = useState("Maize, Cassava");
  const [buyerQtyNeeded, setBuyerQtyNeeded] = useState("50 bags");
  const [buyerQualityWanted, setBuyerQualityWanted] = useState("Any");

  const buildBuyerMeta = (resolvedName: string, resolvedPhone: string) => {
    if (accountRole !== "BUYER" || !buyerBusinessName.trim()) return undefined;
    const crops = buyerCropsText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    return {
      name: resolvedName || "Buyer",
      businessName: buyerBusinessName.trim(),
      buyerType,
      state: buyerState.trim() || "Oyo",
      lga: buyerLga.trim() || "Ibadan",
      areasServed: buyerAreasServed.trim() || buyerState.trim() || "Nearby",
      phone: resolvedPhone,
      cropsWanted: crops.length > 0 ? crops : ["Maize"],
      quantityNeeded: buyerQtyNeeded.trim() || "Any",
      qualityWanted: buyerQualityWanted,
    };
  };

  // Flow states
  const [confirmation, setConfirmation] = useState<ConfirmationResult | null>(
    null
  );
  const [resendTimer, setResendTimer] = useState(0);
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  const recaptchaRef = useRef<RecaptchaVerifier | null>(null);
  const recaptchaContainerId = "bee-phone-recaptcha";

  useEffect(() => {
    if (resendTimer <= 0) return;
    const id = window.setInterval(() => {
      setResendTimer((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [resendTimer]);

  useEffect(() => {
    return () => {
      try {
        recaptchaRef.current?.clear();
      } catch {
        // Ignore cleanup errors
      }
      recaptchaRef.current = null;
    };
  }, []);

  const formatPhoneE164 = (raw: string): string => {
    const cleaned = raw.replace(/[\s()-]/g, "");
    if (cleaned.startsWith("+")) return cleaned;
    if (cleaned.startsWith("0") && cleaned.length === 11) {
      return `+234${cleaned.slice(1)}`;
    }
    return `+234${cleaned}`;
  };

  const ensureRecaptcha = (): RecaptchaVerifier => {
    if (recaptchaRef.current) {
      try {
        recaptchaRef.current.clear();
      } catch {
        // Ignore
      }
    }
    recaptchaRef.current = new RecaptchaVerifier(auth, recaptchaContainerId, {
      size: "invisible",
    });
    return recaptchaRef.current;
  };

  const handleSendSmsCode = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);
    if (!privacyTicked && !confirmation) {
      setErrorMsg(c.privacyRequiredError);
      return;
    }
    const formatted = formatPhoneE164(phone);
    if (formatted.length < 11) {
      setErrorMsg(
        mapAuthError({ code: "auth/invalid-phone-number" }, language)
      );
      return;
    }
    setBusy(true);
    try {
      const verifier = ensureRecaptcha();
      const result = await signInWithPhoneNumber(auth, formatted, verifier);
      setConfirmation(result);
      setResendTimer(45);
      setSmsCode("");
    } catch (err) {
      setErrorMsg(mapAuthError(err, language));
    } finally {
      setBusy(false);
    }
  };

  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!confirmation) return;
    setErrorMsg(null);
    setBusy(true);
    try {
      const cred = await confirmation.confirm(smsCode.trim());
      if (name.trim() && !cred.user.displayName) {
        try {
          await updateProfile(cred.user, { displayName: name.trim() });
        } catch {
          // Non-fatal
        }
      }
      const resolvedName = name.trim() || cred.user.displayName || "";
      const resolvedPhone = cred.user.phoneNumber || formatPhoneE164(phone);
      onAuthenticated(cred.user, {
        isNewUser:
          cred.user.metadata.creationTime === cred.user.metadata.lastSignInTime,
        name: resolvedName,
        phone: resolvedPhone,
        accountRole,
        buyerProfile: buildBuyerMeta(resolvedName, resolvedPhone),
        privacyAcceptedAt: new Date().toISOString(),
      });
    } catch (err) {
      setErrorMsg(mapAuthError(err, language));
    } finally {
      setBusy(false);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);
    if (emailMode === "signup" && !privacyTicked) {
      setErrorMsg(c.privacyRequiredError);
      return;
    }
    setBusy(true);
    try {
      if (emailMode === "signup") {
        const cred = await createUserWithEmailAndPassword(
          auth,
          email.trim(),
          password
        );
        if (name.trim()) {
          try {
            await updateProfile(cred.user, { displayName: name.trim() });
          } catch {
            // Non-fatal
          }
        }
        const resolvedName = name.trim() || "";
        const resolvedPhone = phone.trim();
        onAuthenticated(cred.user, {
          isNewUser: true,
          name: resolvedName,
          phone: resolvedPhone,
          accountRole,
          buyerProfile: buildBuyerMeta(resolvedName, resolvedPhone),
          privacyAcceptedAt: new Date().toISOString(),
        });
      } else {
        const cred = await signInWithEmailAndPassword(
          auth,
          email.trim(),
          password
        );
        onAuthenticated(cred.user, {
          isNewUser: false,
          name: cred.user.displayName || "",
          accountRole,
          privacyAcceptedAt: new Date().toISOString(),
        });
      }
    } catch (err) {
      setErrorMsg(mapAuthError(err, language));
    } finally {
      setBusy(false);
    }
  };

  const handleForgotPassword = async () => {
    setErrorMsg(null);
    setInfoMsg(null);
    if (!email.trim()) {
      setErrorMsg(mapAuthError({ code: "auth/invalid-email" }, language));
      return;
    }
    setBusy(true);
    try {
      await sendPasswordResetEmail(auth, email.trim());
      setInfoMsg(c.resetSentMsg);
    } catch (err) {
      setErrorMsg(mapAuthError(err, language));
    } finally {
      setBusy(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setErrorMsg(null);
    setInfoMsg(null);
    setBusy(true);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const resolvedName = cred.user.displayName || "";
      const resolvedPhone = cred.user.phoneNumber || phone.trim();
      onAuthenticated(cred.user, {
        isNewUser:
          cred.user.metadata.creationTime === cred.user.metadata.lastSignInTime,
        name: resolvedName,
        phone: resolvedPhone,
        accountRole,
        buyerProfile: buildBuyerMeta(resolvedName, resolvedPhone),
        privacyAcceptedAt: new Date().toISOString(),
      });
    } catch (err) {
      setErrorMsg(mapAuthError(err, language));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#070d0a] text-emerald-50 flex flex-col items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-lg rounded-2xl border border-emerald-800/80 bg-[#0d1712] p-5 sm:p-7 shadow-2xl space-y-5">
        {/* Top bar: brand + language switcher */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-emerald-500/40 bg-emerald-950/70">
              <Sprout className="h-6 w-6 text-emerald-400" />
            </div>
            <div>
              <span className="font-mono text-xs font-bold tracking-wider text-emerald-400">
                BEE v2.4
              </span>
              <h1 className="font-display text-xl font-bold text-emerald-50 leading-tight">
                {c.title}
              </h1>
            </div>
          </div>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label={c.closeBtn}
              className="rounded-xl border border-emerald-800 bg-[#070d0a] p-2 text-emerald-200 hover:bg-emerald-950"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        <p className="text-sm leading-relaxed text-emerald-100/85">
          {c.subtitle}
        </p>

        {/* Language picker */}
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

        {!isOnline && (
          <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/50 bg-amber-950/35 p-3 text-sm text-amber-100">
            <WifiOff className="h-5 w-5 shrink-0 text-amber-300 mt-0.5" />
            <span>{c.offlineAuthHint}</span>
          </div>
        )}

        {/* Account Type: Farmer or Buyer */}
        <div className="space-y-1.5">
          <div className="text-xs font-bold uppercase tracking-wider text-emerald-300/85">
            Account type
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setAccountRole("FARMER")}
              className={`min-h-[44px] rounded-xl border text-sm font-bold ${
                accountRole === "FARMER"
                  ? "border-emerald-400 bg-emerald-500/20 text-emerald-100"
                  : "border-emerald-900 bg-[#070d0a] text-emerald-200/80"
              }`}
            >
              Farmer
            </button>
            <button
              type="button"
              onClick={() => setAccountRole("BUYER")}
              className={`min-h-[44px] rounded-xl border text-sm font-bold ${
                accountRole === "BUYER"
                  ? "border-amber-400 bg-amber-500/20 text-amber-100"
                  : "border-emerald-900 bg-[#070d0a] text-emerald-200/80"
              }`}
            >
              Buyer
            </button>
          </div>
          {accountRole === "BUYER" && (
            <div className="rounded-xl border border-amber-500/40 bg-[#070d0a] p-3 space-y-2.5 text-xs">
              <p className="text-amber-100/90">
                Buyers start as <strong>Not yet verified</strong> until reviewed by the BEE admin.
              </p>
              <input
                value={buyerBusinessName}
                onChange={(e) => setBuyerBusinessName(e.target.value)}
                placeholder="Business name (e.g. Lagos Grain Mill)"
                className="min-h-[42px] w-full rounded-lg border border-emerald-900 bg-[#0d1712] px-3 text-sm text-emerald-50"
              />
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={buyerType}
                  onChange={(e) => setBuyerType(e.target.value)}
                  className="min-h-[42px] rounded-lg border border-emerald-900 bg-[#0d1712] px-2 text-xs text-emerald-50"
                >
                  {BUYER_CATEGORY_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <select
                  value={buyerQualityWanted}
                  onChange={(e) => setBuyerQualityWanted(e.target.value)}
                  className="min-h-[42px] rounded-lg border border-emerald-900 bg-[#0d1712] px-2 text-xs text-emerald-50"
                >
                  <option value="Any">Any quality</option>
                  <option value="Grade A">Grade A</option>
                  <option value="Grade B">Grade B+</option>
                  <option value="Grade C">Grade C+</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  value={buyerState}
                  onChange={(e) => setBuyerState(e.target.value)}
                  placeholder="State"
                  className="min-h-[40px] rounded-lg border border-emerald-900 bg-[#0d1712] px-3 text-xs text-emerald-50"
                />
                <input
                  value={buyerLga}
                  onChange={(e) => setBuyerLga(e.target.value)}
                  placeholder="LGA"
                  className="min-h-[40px] rounded-lg border border-emerald-900 bg-[#0d1712] px-3 text-xs text-emerald-50"
                />
              </div>
              <input
                value={buyerAreasServed}
                onChange={(e) => setBuyerAreasServed(e.target.value)}
                placeholder="Areas served (e.g. Oyo, Ogun, Lagos)"
                className="min-h-[40px] w-full rounded-lg border border-emerald-900 bg-[#0d1712] px-3 text-xs text-emerald-50"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  value={buyerCropsText}
                  onChange={(e) => setBuyerCropsText(e.target.value)}
                  placeholder="Crops (Maize, Rice)"
                  className="min-h-[40px] rounded-lg border border-emerald-900 bg-[#0d1712] px-3 text-xs text-emerald-50"
                />
                <input
                  value={buyerQtyNeeded}
                  onChange={(e) => setBuyerQtyNeeded(e.target.value)}
                  placeholder="Qty needed (50 bags)"
                  className="min-h-[40px] rounded-lg border border-emerald-900 bg-[#0d1712] px-3 text-xs text-emerald-50"
                />
              </div>
            </div>
          )}
        </div>

        {/* Method Tabs: Phone (main) | Email */}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => {
              setMethod("phone");
              setErrorMsg(null);
            }}
            className={`inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border text-sm font-bold transition-colors ${
              method === "phone"
                ? "border-emerald-400 bg-emerald-500/20 text-emerald-100"
                : "border-emerald-900 bg-[#070d0a] text-emerald-200/80 hover:border-emerald-700"
            }`}
          >
            <Phone className="h-4 w-4 text-emerald-400" />
            {c.phoneTab}
          </button>
          <button
            type="button"
            onClick={() => {
              setMethod("email");
              setErrorMsg(null);
            }}
            className={`inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border text-sm font-bold transition-colors ${
              method === "email"
                ? "border-emerald-400 bg-emerald-500/20 text-emerald-100"
                : "border-emerald-900 bg-[#070d0a] text-emerald-200/80 hover:border-emerald-700"
            }`}
          >
            <Mail className="h-4 w-4 text-emerald-400" />
            {c.emailTab}
          </button>
        </div>

        {/* Error / Success banners */}
        {errorMsg && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-red-500/50 bg-red-950/40 p-3 text-sm text-red-100"
          >
            <AlertTriangle className="h-5 w-5 shrink-0 text-red-300 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}
        {infoMsg && (
          <div
            role="status"
            className="flex items-start gap-2.5 rounded-xl border border-emerald-500/50 bg-emerald-950/50 p-3 text-sm text-emerald-100"
          >
            <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-300 mt-0.5" />
            <span>{infoMsg}</span>
          </div>
        )}

        {/* PHONE SMS FLOW (Primary) */}
        {method === "phone" && !confirmation && (
          <form onSubmit={(e) => void handleSendSmsCode(e)} className="space-y-3">
            <div>
              <label className="block text-sm font-semibold text-emerald-100 mb-1">
                {c.nameLabel}
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Musa Bello"
                className="min-h-[48px] w-full rounded-xl border border-emerald-900 bg-[#070d0a] px-4 text-base text-emerald-50 focus:border-emerald-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-emerald-100 mb-1">
                {c.phoneLabel}
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder={c.phonePlaceholder}
                className="min-h-[48px] w-full rounded-xl border border-emerald-900 bg-[#070d0a] px-4 text-base text-emerald-50 focus:border-emerald-400 focus:outline-none"
              />
            </div>

            <label className="flex items-start gap-3 rounded-xl border border-emerald-900/80 bg-[#070d0a] p-3 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={privacyTicked}
                onChange={(e) => setPrivacyTicked(e.target.checked)}
                className="mt-1 h-5 w-5 accent-emerald-500 shrink-0"
              />
              <span className="text-emerald-100/90">
                {c.privacyAgreePrefix}{" "}
                <button
                  type="button"
                  onClick={() => setPrivacyOpen(true)}
                  className="font-bold text-emerald-300 underline"
                >
                  {c.privacyLink}
                </button>
              </span>
            </label>

            <button
              type="submit"
              disabled={busy}
              className="min-h-[52px] w-full rounded-xl bg-emerald-500 px-4 text-base font-bold text-slate-950 hover:bg-emerald-400 disabled:opacity-60"
            >
              {busy ? c.sendingCode : c.sendCodeBtn}
            </button>
          </form>
        )}

        {method === "phone" && confirmation && (
          <form onSubmit={(e) => void handleVerifyCode(e)} className="space-y-3">
            <div>
              <label className="block text-sm font-semibold text-emerald-100 mb-1">
                {c.codeLabel}
              </label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                required
                value={smsCode}
                onChange={(e) => setSmsCode(e.target.value.replace(/\D/g, ""))}
                placeholder={c.codePlaceholder}
                className="min-h-[52px] w-full rounded-xl border border-emerald-800 bg-[#070d0a] px-4 text-center font-mono text-xl tracking-[0.4em] text-emerald-50 focus:border-emerald-400 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={busy || smsCode.length < 6}
              className="min-h-[52px] w-full rounded-xl bg-emerald-500 px-4 text-base font-bold text-slate-950 hover:bg-emerald-400 disabled:opacity-60"
            >
              {c.verifyCodeBtn}
            </button>

            <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <button
                type="button"
                disabled={resendTimer > 0 || busy}
                onClick={() => void handleSendSmsCode()}
                className="font-semibold text-amber-300 underline disabled:opacity-50"
              >
                {resendTimer > 0 ? c.resendWait(resendTimer) : c.resendCodeBtn}
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmation(null);
                  setSmsCode("");
                }}
                className="text-emerald-300 underline"
              >
                {c.changeNumber}
              </button>
            </div>
          </form>
        )}

        {/* EMAIL FLOW */}
        {method === "email" && (
          <form onSubmit={(e) => void handleEmailSubmit(e)} className="space-y-3">
            <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-emerald-900 bg-[#070d0a] p-1">
              <button
                type="button"
                onClick={() => {
                  setEmailMode("signin");
                  setErrorMsg(null);
                }}
                className={`min-h-[40px] rounded-lg text-sm font-bold ${
                  emailMode === "signin"
                    ? "bg-emerald-900 text-emerald-100"
                    : "text-emerald-300/70"
                }`}
              >
                {c.signInMode}
              </button>
              <button
                type="button"
                onClick={() => {
                  setEmailMode("signup");
                  setErrorMsg(null);
                }}
                className={`min-h-[40px] rounded-lg text-sm font-bold ${
                  emailMode === "signup"
                    ? "bg-emerald-900 text-emerald-100"
                    : "text-emerald-300/70"
                }`}
              >
                {c.createAccountMode}
              </button>
            </div>

            {emailMode === "signup" && (
              <div>
                <label className="block text-sm font-semibold text-emerald-100 mb-1">
                  {c.nameLabel}
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Amina Yusuf"
                  className="min-h-[48px] w-full rounded-xl border border-emerald-900 bg-[#070d0a] px-4 text-base text-emerald-50 focus:border-emerald-400 focus:outline-none"
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-semibold text-emerald-100 mb-1">
                {c.emailLabel}
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="min-h-[48px] w-full rounded-xl border border-emerald-900 bg-[#070d0a] px-4 text-base text-emerald-50 focus:border-emerald-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-emerald-100 mb-1">
                {c.passwordLabel}
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="min-h-[48px] w-full rounded-xl border border-emerald-900 bg-[#070d0a] px-4 text-base text-emerald-50 focus:border-emerald-400 focus:outline-none"
              />
            </div>

            {emailMode === "signup" && (
              <label className="flex items-start gap-3 rounded-xl border border-emerald-900/80 bg-[#070d0a] p-3 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={privacyTicked}
                  onChange={(e) => setPrivacyTicked(e.target.checked)}
                  className="mt-1 h-5 w-5 accent-emerald-500 shrink-0"
                />
                <span className="text-emerald-100/90">
                  {c.privacyAgreePrefix}{" "}
                  <button
                    type="button"
                    onClick={() => setPrivacyOpen(true)}
                    className="font-bold text-emerald-300 underline"
                  >
                    {c.privacyLink}
                  </button>
                </span>
              </label>
            )}

            <button
              type="submit"
              disabled={busy}
              className="min-h-[52px] w-full rounded-xl bg-emerald-500 px-4 text-base font-bold text-slate-950 hover:bg-emerald-400 disabled:opacity-60"
            >
              {emailMode === "signup" ? c.createAccountBtn : c.signInBtn}
            </button>

            {emailMode === "signin" && (
              <button
                type="button"
                onClick={() => void handleForgotPassword()}
                className="block w-full text-center text-sm font-semibold text-amber-300 underline"
              >
                {c.forgotPassword}
              </button>
            )}
          </form>
        )}

        {/* Google Sign-In */}
        <button
          type="button"
          disabled={busy}
          onClick={() => void handleGoogleSignIn()}
          className="flex min-h-[50px] w-full items-center justify-center gap-2.5 rounded-xl border border-emerald-600/70 bg-[#070d0a] px-4 text-base font-bold text-emerald-100 hover:bg-emerald-950 disabled:opacity-60"
        >
          <ShieldCheck className="h-5 w-5 text-emerald-400" />
          {c.googleBtn}
        </button>

        {/* Privacy link shortcut */}
        <div className="text-center">
          <button
            type="button"
            onClick={() => setPrivacyOpen(true)}
            className="text-xs font-semibold text-emerald-300 underline"
          >
            {c.privacyLink}
          </button>
        </div>

        {/* Continue without account */}
        <div className="rounded-xl border border-amber-500/40 bg-amber-950/20 p-4 space-y-2.5">
          <button
            type="button"
            onClick={onContinueGuest}
            className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-amber-400/60 bg-amber-950/45 px-4 text-sm font-bold text-amber-100 hover:bg-amber-950/75"
          >
            {c.continueGuestBtn}
            <ArrowRight className="h-4 w-4" />
          </button>
          <p className="text-xs leading-relaxed text-amber-100/90 text-center">
            {c.guestNote}
          </p>
        </div>

        {/* Invisible reCAPTCHA mount point */}
        <div id={recaptchaContainerId} />
      </div>

      <PrivacyNoticeModal
        open={privacyOpen}
        language={language}
        onClose={() => setPrivacyOpen(false)}
      />
    </div>
  );
}
