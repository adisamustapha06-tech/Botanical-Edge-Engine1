import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Loader2,
  Pause,
  Play,
  RotateCcw,
  Square,
  Volume2,
} from "lucide-react";
import type { LanguageCode } from "../types/bee";
import { UI_COPY } from "../data/i18n";
import { PacedVoicePlayer, type SpeakerState } from "../utils/voice";

interface VoiceButtonProps {
  text?: string;
  chunks?: string[];
  language: LanguageCode;
  isOnline: boolean;
  label?: string;
  compact?: boolean;
}

export function VoiceButton({
  text,
  chunks,
  language,
  isOnline,
  label,
  compact = false,
}: VoiceButtonProps) {
  const t = UI_COPY[language];
  const [state, setState] = useState<SpeakerState>("idle");
  const [slow, setSlow] = useState<boolean>(true);
  const [voiceNotice, setVoiceNotice] = useState<string | null>(null);
  const [showTextFallback, setShowTextFallback] = useState<boolean>(false);
  const playerRef = useRef<PacedVoicePlayer | null>(null);

  if (!playerRef.current) {
    playerRef.current = new PacedVoicePlayer(setState, setVoiceNotice);
  }

  const effectiveChunks = useMemo(() => {
    if (chunks && chunks.length > 0) return chunks;
    return text ? [text] : [];
  }, [chunks, text]);

  useEffect(() => {
    setVoiceNotice(null);
    setShowTextFallback(false);
    return () => {
      playerRef.current?.stop();
    };
  }, [text, chunks, language]);

  const handleListen = async () => {
    if (!playerRef.current || effectiveChunks.length === 0) return;
    if (state === "paused") {
      await playerRef.current.resume();
      return;
    }
    if (state === "playing" || state === "loading") {
      playerRef.current.pause();
      return;
    }
    await playerRef.current.play(effectiveChunks, language, isOnline, slow);
  };

  const handleToggleSpeed = () => {
    const next = !slow;
    setSlow(next);
    playerRef.current?.setSlow(next);
  };

  return (
    <div className="inline-flex flex-col items-start gap-1.5">
      <div className="inline-flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => void handleListen()}
          className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-emerald-500/40 bg-emerald-950/60 px-3.5 py-2 text-xs font-semibold text-emerald-200 transition-colors hover:bg-emerald-900/60 whitespace-nowrap shrink-0"
        >
          {state === "loading" ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin text-emerald-300" />
              {t.loadingAudio}
            </>
          ) : state === "playing" ? (
            <>
              <Pause className="h-3.5 w-3.5 text-amber-400" />
              {t.pauseAudio}
            </>
          ) : state === "paused" ? (
            <>
              <Play className="h-3.5 w-3.5 text-emerald-300" />
              {t.resumeAudio}
            </>
          ) : (
            <>
              <Volume2 className="h-3.5 w-3.5 text-emerald-300" />
              {label ?? t.readAloud}
            </>
          )}
        </button>

        {!compact && (state === "playing" || state === "paused" || state === "loading") && (
          <>
            <button
              type="button"
              onClick={() => void playerRef.current?.repeat()}
              title={t.repeatAudio}
              className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-emerald-800 bg-[#070d0a] px-2.5 py-2 text-xs font-medium text-emerald-200 hover:bg-emerald-950 whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {t.repeatAudio}
            </button>
            <button
              type="button"
              onClick={() => playerRef.current?.stop()}
              title={t.stopAudio}
              className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-emerald-800 bg-[#070d0a] px-2.5 py-2 text-xs font-medium text-amber-300 hover:bg-emerald-950 whitespace-nowrap"
            >
              <Square className="h-3 w-3 fill-current" />
              {t.stopAudio}
            </button>
          </>
        )}

        {!compact && (
          <button
            type="button"
            onClick={handleToggleSpeed}
            className={`inline-flex min-h-[40px] items-center rounded-lg border px-2.5 py-2 font-mono text-[11px] font-semibold transition-colors whitespace-nowrap ${
              slow
                ? "border-amber-500/40 bg-amber-950/35 text-amber-300"
                : "border-emerald-900 bg-[#070d0a] text-emerald-300/80"
            }`}
          >
            {slow ? t.slowSpeedLabel : t.normalSpeedLabel}
          </button>
        )}
      </div>

      {voiceNotice && (
        <div className="max-w-xs space-y-1.5 rounded-lg border border-amber-500/40 bg-amber-950/35 px-2.5 py-2 text-[11px] text-amber-100">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span>{voiceNotice}</span>
            <button
              type="button"
              onClick={() => setShowTextFallback((v) => !v)}
              className="font-semibold text-amber-300 underline hover:text-amber-200"
            >
              {t.showTextOnScreenLabel}
            </button>
          </div>
          {showTextFallback && (
            <p className="rounded border border-amber-500/30 bg-[#070d0a] p-2 leading-relaxed text-emerald-50">
              {effectiveChunks.join(" ")}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
