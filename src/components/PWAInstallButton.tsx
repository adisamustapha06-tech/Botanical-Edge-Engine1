import React, { useEffect, useState } from "react";
import { Download, Share, X } from "lucide-react";
import type { LanguageCode } from "../types/bee";
import { UI_COPY } from "../data/i18n";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

interface PWAInstallButtonProps {
  language: LanguageCode;
  variant?: "header" | "banner";
}

export function PWAInstallButton({
  language,
  variant = "header",
}: PWAInstallButtonProps) {
  const t = UI_COPY[language];
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone ===
        true;
    setIsInstalled(isStandalone);

    const ua = window.navigator.userAgent.toLowerCase();
    setIsIOS(/iphone|ipad|ipod/.test(ua));

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);
    return () => {
      window.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstallPrompt
      );
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  if (isInstalled || dismissed) return null;

  const canDirectInstall = Boolean(deferredPrompt);
  if (!canDirectInstall && !isIOS) {
    return null;
  }

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === "accepted") {
        setIsInstalled(true);
        setDeferredPrompt(null);
      }
      return;
    }
    if (isIOS) {
      setShowIOSGuide(true);
    }
  };

  return (
    <>
      {variant === "banner" ? (
        <div className="flex flex-col gap-2.5 rounded-xl border border-emerald-500/40 bg-emerald-950/35 px-4 py-3 text-xs sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2.5">
            <Download className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
            <div>
              <div className="font-bold text-emerald-50">{t.installBeeBtn}</div>
              <p className="text-emerald-200/80">{t.installNote}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => void handleInstallClick()}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-emerald-500 px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400 whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" />
              <span>{t.installBeeBtn}</span>
            </button>
            <button
              type="button"
              aria-label={t.closeBtn}
              onClick={() => setDismissed(true)}
              className="inline-flex min-h-[38px] items-center justify-center rounded-lg border border-emerald-800 bg-[#070d0a] px-2.5 text-emerald-300 hover:bg-emerald-950"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => void handleInstallClick()}
          title={t.installNote}
          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-emerald-500/60 bg-emerald-500/15 px-3 py-1.5 font-mono text-[11px] font-bold text-emerald-200 transition-colors hover:bg-emerald-500/25 whitespace-nowrap"
        >
          <Download className="h-3.5 w-3.5 text-emerald-400" />
          <span>{t.installBeeBtn}</span>
        </button>
      )}

      {showIOSGuide && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
        >
          <div className="w-full max-w-sm space-y-4 rounded-xl border border-emerald-700/70 bg-[#0b1510] p-5 text-emerald-50">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2 font-display text-base font-bold">
                <Share className="h-5 w-5 text-emerald-400" />
                <span>{t.installIosTitle}</span>
              </div>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                aria-label={t.closeBtn}
                className="rounded-lg border border-emerald-900 bg-[#070d0a] p-1.5 text-emerald-300 hover:bg-emerald-950"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="text-sm leading-relaxed text-emerald-100/90">
              {t.installIosSteps}
            </p>
            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="w-full min-h-[42px] rounded-lg bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400"
            >
              {t.closeBtn}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
