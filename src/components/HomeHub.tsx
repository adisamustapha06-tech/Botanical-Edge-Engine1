import React, { useEffect, useState } from "react";
import {
  Bell,
  BookOpen,
  ClipboardList,
  FlaskConical,
  HelpCircle,
  Lock,
  Map as MapIcon,
  MessageSquare,
  Mic,
  ScanLine,
  ShieldCheck,
  ShoppingBag,
  Sprout,
  Store,
  UserCircle2,
  Volume2,
  VolumeX,
  WifiOff,
} from "lucide-react";
import type { LanguageCode, PlanTier } from "../types/bee";
import { NAV_COPY, type NavTileKey } from "../data/navI18n";
import { getBestDeviceVoice } from "../utils/voice";

export interface HomeHubProps {
  language: LanguageCode;
  planTier: PlanTier;
  weeklyScansRemaining: number;
  weeklyScansLimit: number;
  cropRecordsRemaining: number;
  cropRecordsLimit: number;
  farmRecordsRemaining: number;
  farmRecordsLimit: number;
  unreadMatchCount: number;
  isAdmin: boolean;
  onSelectTile: (tile: NavTileKey) => void;
  onOpenTour: () => void;
}

export function HomeHub({
  language,
  planTier,
  weeklyScansRemaining,
  weeklyScansLimit,
  cropRecordsRemaining,
  cropRecordsLimit,
  farmRecordsRemaining,
  farmRecordsLimit,
  unreadMatchCount,
  isAdmin,
  onSelectTile,
  onOpenTour,
}: HomeHubProps) {
  const c = NAV_COPY[language];
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    return () => {
      try {
        window.speechSynthesis?.cancel();
      } catch {
        // Ignore
      }
    };
  }, []);

  const stopReading = () => {
    try {
      window.speechSynthesis?.cancel();
    } catch {
      // Ignore
    }
    setSpeaking(false);
  };

  const tileOrder: NavTileKey[] = [
    "scanner",
    "sync",
    "biolog",
    "farmmap",
    "sell",
    "croprecord",
    "records",
    "askbee",
    "codex",
    "account",
    "buyers",
    ...(isAdmin ? (["admin"] as NavTileKey[]) : []),
  ];

  const handleToggleListen = () => {
    if (speaking) {
      stopReading();
      return;
    }
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    stopReading();
    const lines = tileOrder.map((key) => {
      const info = c.tiles[key];
      return `${info.title}. ${info.desc}`;
    });
    const utterance = new SpeechSynthesisUtterance(
      `${c.homeTitle}. ${lines.join(" ")}`
    );
    const match = getBestDeviceVoice(language);
    if (match.voice) utterance.voice = match.voice;
    utterance.rate = 0.94;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const renderIcon = (key: NavTileKey) => {
    const cls = "h-6 w-6 shrink-0";
    switch (key) {
      case "scanner":
        return <ScanLine className={`${cls} text-emerald-300`} />;
      case "sync":
        return <FlaskConical className={`${cls} text-teal-300`} />;
      case "biolog":
        return <ClipboardList className={`${cls} text-emerald-300`} />;
      case "farmmap":
        return <MapIcon className={`${cls} text-amber-300`} />;
      case "sell":
        return <ShoppingBag className={`${cls} text-emerald-300`} />;
      case "croprecord":
        return <Sprout className={`${cls} text-emerald-300`} />;
      case "records":
        return <BookOpen className={`${cls} text-emerald-300`} />;
      case "askbee":
        return <Mic className={`${cls} text-sky-300`} />;
      case "codex":
        return <MessageSquare className={`${cls} text-amber-300`} />;
      case "account":
        return <UserCircle2 className={`${cls} text-emerald-200`} />;
      case "buyers":
        return <Store className={`${cls} text-amber-300`} />;
      case "admin":
        return <ShieldCheck className={`${cls} text-rose-300`} />;
    }
  };

  const renderMeter = (
    remaining: number,
    total: number,
    suffix: string
  ) => {
    if (planTier === "PRO") {
      return (
        <div className="mt-2 inline-flex items-center gap-1 rounded-md border border-emerald-500/40 bg-emerald-950/60 px-2 py-0.5 text-xs font-bold text-emerald-200">
          PRO
        </div>
      );
    }
    const clamped = Math.max(0, Math.min(total, remaining));
    const pct = total > 0 ? Math.round((clamped / total) * 100) : 0;
    return (
      <div className="mt-2.5 space-y-1">
        <div className="flex items-center justify-between text-xs font-bold text-emerald-100 tabular-nums">
          <span>
            {clamped} / {total}
          </span>
          <span className="text-[11px] font-normal text-emerald-200/80">
            {suffix}
          </span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-emerald-950 border border-emerald-900">
          <div
            className={`h-full transition-all ${
              clamped <= 5
                ? "bg-amber-400"
                : clamped <= 25
                  ? "bg-amber-300"
                  : "bg-emerald-400"
            }`}
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>
    );
  };

  return (
    <section
      aria-label={c.homeTitle}
      className="space-y-4 pb-6"
    >
      <div className="rounded-2xl border border-emerald-900/80 bg-[#0d1712] p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-emerald-50 leading-tight">
              {c.homeTitle}
            </h2>
            <p className="mt-1 text-sm text-emerald-200/85">
              {c.homeSubtitle}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleToggleListen}
              className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-bold transition-colors ${
                speaking
                  ? "border-amber-400 bg-amber-500/20 text-amber-100"
                  : "border-emerald-600/70 bg-emerald-950/60 text-emerald-100 hover:bg-emerald-900/70"
              }`}
            >
              {speaking ? (
                <VolumeX className="h-4 w-4 text-amber-300 shrink-0" />
              ) : (
                <Volume2 className="h-4 w-4 text-emerald-300 shrink-0" />
              )}
              <span>{speaking ? c.stopListenBtn : c.listenBtn}</span>
            </button>
            <button
              type="button"
              onClick={onOpenTour}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-emerald-800 bg-[#070d0a] px-3 py-2 text-sm font-semibold text-emerald-200 hover:bg-emerald-950"
            >
              <HelpCircle className="h-4 w-4 text-emerald-400 shrink-0" />
              <span>{c.tourBtn}</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2-Column Large Vertical-Scroll Tiles */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        {tileOrder.map((key) => {
          const info = c.tiles[key];
          const isFarmMapLocked = key === "farmmap" && planTier === "FREE";
          return (
            <button
              key={key}
              type="button"
              onClick={() => onSelectTile(key)}
              className={`group flex min-h-[126px] flex-col justify-between rounded-2xl border p-3.5 sm:p-4 text-left transition-all active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-emerald-400 ${
                key === "scanner"
                  ? "border-emerald-500/70 bg-emerald-950/45 hover:bg-emerald-950/75"
                  : key === "admin"
                    ? "border-rose-500/50 bg-rose-950/25 hover:bg-rose-950/45"
                    : key === "buyers"
                      ? "border-amber-500/45 bg-amber-950/20 hover:bg-amber-950/40"
                      : "border-emerald-900/90 bg-[#0d1712] hover:border-emerald-600/80 hover:bg-[#112018]"
              }`}
            >
              <div className="space-y-2 w-full">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-emerald-800/80 bg-[#070d0a]">
                    {renderIcon(key)}
                  </div>
                  {isFarmMapLocked && (
                    <span className="inline-flex items-center gap-1 rounded-md border border-amber-400/60 bg-amber-950/60 px-2 py-0.5 text-[11px] font-bold text-amber-200">
                      <Lock className="h-3.5 w-3.5 shrink-0" />
                      {c.proBadge}
                    </span>
                  )}
                  {key === "codex" && (
                    <span className="inline-flex items-center gap-1 rounded-md border border-emerald-500/40 bg-emerald-950/70 px-1.5 py-0.5 text-[10px] font-bold text-emerald-200">
                      <WifiOff className="h-3 w-3 shrink-0" />
                      <span className="hidden sm:inline">{c.worksOffline}</span>
                    </span>
                  )}
                  {(key === "sell" || key === "buyers") && unreadMatchCount > 0 && (
                    <span className="inline-flex items-center gap-1 rounded-md border border-amber-400 bg-amber-400 px-2 py-0.5 text-[11px] font-bold text-slate-950 tabular-nums">
                      <Bell className="h-3 w-3 shrink-0" />
                      {unreadMatchCount}
                    </span>
                  )}
                </div>

                <div>
                  <div className="text-base font-bold text-emerald-50 leading-snug break-words">
                    {info.title}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-emerald-200/85 break-words">
                    {info.desc}
                  </p>
                </div>
              </div>

              {key === "scanner" &&
                renderMeter(
                  weeklyScansRemaining,
                  weeklyScansLimit,
                  c.leftThisWeek
                )}
              {key === "croprecord" &&
                renderMeter(
                  cropRecordsRemaining,
                  cropRecordsLimit,
                  c.freeLeft
                )}
              {key === "records" &&
                renderMeter(
                  farmRecordsRemaining,
                  farmRecordsLimit,
                  c.freeLeft
                )}
              {key === "codex" && (
                <div className="mt-2 sm:hidden text-[11px] font-semibold text-emerald-300">
                  {c.worksOffline}
                </div>
              )}
              {(key === "sell" || key === "buyers") && unreadMatchCount > 0 && (
                <div className="mt-2 text-xs font-bold text-amber-300">
                  {c.unreadMatches(unreadMatchCount)}
                </div>
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
}
