import React, { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  Headphones,
  Loader2,
  Mic,
  MicOff,
  Pause,
  Play,
  RotateCcw,
  Send,
  Sparkles,
  Square,
  Volume2,
  WifiOff,
} from "lucide-react";
import type {
  FarmContext,
  GlossaryByLanguage,
  LanguageCode,
  ScanRecord,
} from "../types/bee";
import { UI_COPY } from "../data/i18n";
import { PATHOGEN_CODEX } from "../data/pathogenCodex";
import { getGlossaryForLanguage } from "../data/glossary";
import {
  PacedVoicePlayer,
  buildQuickOfflineAnswer,
  buildSpeechChunks,
  type SpeakerState,
} from "../utils/voice";

interface AskBeeAssistantProps {
  language: LanguageCode;
  isOnline: boolean;
  activeScan: ScanRecord | null;
  farmContext: FarmContext;
  glossary: GlossaryByLanguage;
  compactHeader?: boolean;
}

interface VoiceMessage {
  id: string;
  role: "farmer" | "bee";
  text: string;
  spokenLang?: LanguageCode | "PIDGIN";
  isOfflineLimited?: boolean;
}

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}
interface SpeechRecognitionResultLike {
  0: SpeechRecognitionAlternativeLike;
}
interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}
interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((ev: SpeechRecognitionEventLike) => void) | null;
  onerror: ((ev: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

function buildOfflineVoiceReply(
  question: string,
  lang: LanguageCode,
  activeScan: ScanRecord | null
): string {
  const t = UI_COPY[lang];
  const q = question.toLowerCase();

  const matchedCodex = PATHOGEN_CODEX.find(
    (p) =>
      q.includes(p.crop.toLowerCase()) ||
      q.includes(p.problem_name.EN.toLowerCase()) ||
      (p.crop === "Maize" && (q.includes("agbado") || q.includes("masara") || q.includes("oka"))) ||
      (p.crop === "Cassava" && (q.includes("rogo") || q.includes("akpu") || q.includes("gbaguuda"))) ||
      (p.crop === "Tomato" && (q.includes("tomati") || q.includes("tumatir"))) ||
      (p.crop === "Pepper" && (q.includes("ata") || q.includes("ose") || q.includes("barkono"))) ||
      (p.crop === "Yam" && (q.includes("isu") || q.includes("doya") || q.includes("ji"))) ||
      (p.crop === "Rice" && (q.includes("iresi") || q.includes("shinkafa") || q.includes("osikapa"))) ||
      (p.crop === "Cocoa" && q.includes("koko")) ||
      (p.crop === "Plantain" && (q.includes("ogede") || q.includes("ayaba")))
  );

  if (activeScan && !activeScan.diagnosis.is_unclear && !matchedCodex) {
    const d = activeScan.diagnosis;
    return `${t.offlineLimitedVoiceNote} ${t.safetyWarning} ${d.crop_identified}: ${d.problem_name}. ${d.active_ingredient_and_brands}. ${t.dosePer15L}: ${d.dose_per_15l_knapsack}. ${t.dosePerPlant}: ${d.dose_per_plant}. ${d.organic_or_cheaper_alternative}. ${d.estimated_cost_ngn}.`;
  }

  if (matchedCodex) {
    return `${t.offlineLimitedVoiceNote} ${t.safetyWarning} ${matchedCodex.crop}: ${matchedCodex.problem_name[lang]}. ${matchedCodex.active_ingredient_and_brands[lang]}. ${t.dosePer15L}: ${matchedCodex.dose_per_15l_knapsack[lang]}. ${t.dosePerPlant}: ${matchedCodex.dose_per_plant[lang]}. ${matchedCodex.organic_or_cheaper_alternative[lang]}.`;
  }

  return `${t.offlineLimitedVoiceNote} ${t.noProtocolYet} ${t.safetyWarning}`;
}

function buildSimpleLocalGuide(scan: ScanRecord, lang: LanguageCode): string {
  const t = UI_COPY[lang];
  const d = scan.diagnosis;
  return [
    t.safetyWarning,
    `${d.crop_identified}: ${d.problem_name}.`,
    d.active_ingredient_and_brands,
    d.dose_per_15l_knapsack !== "N/A"
      ? `${t.dosePer15L}: ${d.dose_per_15l_knapsack}.`
      : "",
    d.dose_per_plant !== "N/A" ? `${t.dosePerPlant}: ${d.dose_per_plant}.` : "",
    d.farmer_measure_guide !== "N/A" ? d.farmer_measure_guide : "",
    d.organic_or_cheaper_alternative,
    d.estimated_cost_ngn,
    d.where_to_buy,
  ]
    .filter(Boolean)
    .join(" ");
}

export function AskBeeAssistant({
  language,
  isOnline,
  activeScan,
  farmContext,
  glossary,
  compactHeader = false,
}: AskBeeAssistantProps) {
  const t = UI_COPY[language];

  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [isSimplifying, setIsSimplifying] = useState(false);
  const [heardText, setHeardText] = useState("");
  const [simpleText, setSimpleText] = useState<string | null>(null);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [voiceNotice, setVoiceNotice] = useState<string | null>(null);
  const [slowMode, setSlowMode] = useState(true);
  const [speakerState, setSpeakerState] = useState<SpeakerState>("idle");
  const [messages, setMessages] = useState<VoiceMessage[]>([]);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const playerRef = useRef<PacedVoicePlayer | null>(null);

  if (!playerRef.current) {
    playerRef.current = new PacedVoicePlayer(setSpeakerState, setVoiceNotice);
  }

  useEffect(() => {
    setSimpleText(null);
    setVoiceNotice(null);
  }, [activeScan?.id, language]);

  useEffect(() => {
    return () => {
      playerRef.current?.stop();
      if (streamRef.current) {
        for (const tr of streamRef.current.getTracks()) tr.stop();
      }
      try {
        recognitionRef.current?.stop();
      } catch {
        // Ignore cleanup errors
      }
    };
  }, []);

  const speakText = async (
    chunks: string[],
    langOverride?: LanguageCode | "PIDGIN",
    forceDeviceOnly = false
  ) => {
    if (!playerRef.current) return;
    await playerRef.current.play(
      chunks,
      langOverride ?? language,
      forceDeviceOnly ? false : isOnline,
      slowMode
    );
  };

  const submitQuestion = async (rawQuestion: string) => {
    const question = rawQuestion.trim();
    if (!question) return;
    setVoiceError(null);

    const farmerMsg: VoiceMessage = {
      id: `f_${Date.now()}`,
      role: "farmer",
      text: question,
    };
    setMessages((prev) => [...prev, farmerMsg]);

    if (!isOnline) {
      const offlineReply = buildOfflineVoiceReply(question, language, activeScan);
      const beeMsg: VoiceMessage = {
        id: `b_${Date.now()}`,
        role: "bee",
        text: offlineReply,
        spokenLang: language,
        isOfflineLimited: true,
      };
      setMessages((prev) => [...prev, beeMsg]);
      await speakText([offlineReply], language, true);
      return;
    }

    setIsThinking(true);
    try {
      const res = await fetch("/api/ask-bee", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question,
          toggleLanguage: language,
          preferSpokenLanguage: true,
          activeScan: activeScan
            ? {
                sectorId: activeScan.sectorId,
                diagnosis: activeScan.diagnosis,
                status: activeScan.status,
              }
            : null,
          farmContext,
          glossary: getGlossaryForLanguage(glossary, language),
          history: messages.slice(-6).map((m) => ({
            role: m.role,
            text: m.text,
          })),
        }),
      });
      const data = (await res.json()) as {
        detectedLanguage?: LanguageCode | "PIDGIN";
        reply?: string;
        error?: string;
      };
      if (!res.ok || !data.reply) {
        throw new Error(data.error || t.errApiFailed);
      }

      const replyLang = data.detectedLanguage ?? language;
      const beeMsg: VoiceMessage = {
        id: `b_${Date.now()}`,
        role: "bee",
        text: data.reply,
        spokenLang: replyLang,
      };
      setMessages((prev) => [...prev, beeMsg]);
      await speakText([data.reply], replyLang, false);
    } catch {
      const fallback = buildOfflineVoiceReply(question, language, activeScan);
      setVoiceError(t.errApiFailed);
      setMessages((prev) => [
        ...prev,
        {
          id: `b_${Date.now()}`,
          role: "bee",
          text: fallback,
          spokenLang: language,
          isOfflineLimited: true,
        },
      ]);
      await speakText([fallback], language, true);
    } finally {
      setIsThinking(false);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore
      }
    }
    setIsRecording(false);
  };

  const startOfflineSpeechRecognition = () => {
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const RecCtor = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!RecCtor) {
      setVoiceError(t.errMicUnavailable);
      return;
    }

    try {
      const recognition = new RecCtor();
      const tagMap: Record<LanguageCode, string> = {
        EN: "en-NG",
        YO: "yo-NG",
        IG: "ig-NG",
        HA: "ha-NG",
      };
      recognition.lang = tagMap[language];
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      recognitionRef.current = recognition;
      setIsRecording(true);

      recognition.onresult = (event) => {
        const transcript = event.results[0]?.[0]?.transcript?.trim() || "";
        if (transcript) {
          setHeardText(transcript);
          void submitQuestion(transcript);
        }
      };
      recognition.onerror = (ev) => {
        if (ev.error === "not-allowed" || ev.error === "service-not-allowed") {
          setVoiceError(t.errMicDenied);
        } else {
          setVoiceError(t.errMicUnavailable);
        }
        setIsRecording(false);
      };
      recognition.onend = () => {
        setIsRecording(false);
      };
      recognition.start();
    } catch {
      setVoiceError(t.errMicUnavailable);
      setIsRecording(false);
    }
  };

  const handleToggleMic = async () => {
    if (isRecording) {
      stopRecording();
      return;
    }
    setVoiceError(null);
    playerRef.current?.stop();

    if (!isOnline) {
      startOfflineSpeechRecognition();
      return;
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setVoiceError(t.errMicUnavailable);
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
      audioChunksRef.current = [];

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) {
          audioChunksRef.current.push(ev.data);
        }
      };

      recorder.onstop = async () => {
        for (const tr of stream.getTracks()) tr.stop();
        streamRef.current = null;
        const blob = new Blob(audioChunksRef.current, { type: mimeType });
        if (blob.size < 200) return;

        setIsTranscribing(true);
        try {
          const base64 = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => {
              const res = typeof reader.result === "string" ? reader.result : "";
              resolve(res.split(",")[1] || "");
            };
            reader.onerror = () => reject(new Error("Read failed"));
            reader.readAsDataURL(blob);
          });

          const res = await fetch("/api/transcribe-voice", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ audioBase64: base64, mimeType }),
          });
          const data = (await res.json()) as {
            transcript?: string;
            error?: string;
          };
          if (!res.ok) {
            throw new Error(data.error || t.errApiFailed);
          }
          const transcript = data.transcript?.trim() || "";
          if (!transcript) {
            setVoiceError(t.typeQuestionPlaceholder);
            return;
          }
          setHeardText(transcript);
          await submitQuestion(transcript);
        } catch (err) {
          setVoiceError(err instanceof Error ? err.message : t.errApiFailed);
        } finally {
          setIsTranscribing(false);
        }
      };

      recorder.start();
      setIsRecording(true);
    } catch (err) {
      const name = err instanceof DOMException ? err.name : "";
      if (name === "NotAllowedError" || name === "PermissionDeniedError") {
        setVoiceError(t.errMicDenied);
      } else {
        setVoiceError(t.errMicUnavailable);
      }
    }
  };

  const handleExplainMoreSimply = async () => {
    if (!activeScan) return;
    setVoiceError(null);

    if (!isOnline) {
      const localSimple = buildSimpleLocalGuide(activeScan, language);
      setSimpleText(localSimple);
      await speakText([t.offlineLimitedVoiceNote, localSimple], language, true);
      return;
    }

    setIsSimplifying(true);
    try {
      const res = await fetch("/api/simplify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          diagnosis: activeScan.diagnosis,
          language,
          farmContext,
          glossary: getGlossaryForLanguage(glossary, language),
        }),
      });
      const data = (await res.json()) as { simpleText?: string; error?: string };
      if (!res.ok || !data.simpleText) {
        throw new Error(data.error || t.errApiFailed);
      }
      setSimpleText(data.simpleText);
      await speakText([data.simpleText], language, false);
    } catch {
      const fallback = buildSimpleLocalGuide(activeScan, language);
      setSimpleText(fallback);
      await speakText([fallback], language, true);
    } finally {
      setIsSimplifying(false);
    }
  };

  const handleHandsFree = async () => {
    if (!activeScan) {
      if (isOnline) {
        await handleToggleMic();
      } else {
        await handleQuickOfflineQuestion("what", t.quickQWhat);
      }
      return;
    }
    const chunks = buildSpeechChunks(activeScan.diagnosis, language);
    await speakText(chunks, language, !isOnline);
  };

  const handleQuickOfflineQuestion = async (
    kind: "what" | "how_much" | "when" | "safe" | "organic",
    questionLabel: string
  ) => {
    setVoiceError(null);
    const matchedCodex = activeScan
      ? PATHOGEN_CODEX.find(
          (p) =>
            p.crop.toLowerCase() ===
            activeScan.diagnosis.crop_identified.toLowerCase()
        ) ?? null
      : null;
    const answer = buildQuickOfflineAnswer(
      kind,
      language,
      activeScan?.diagnosis ?? null,
      matchedCodex
    );
    setMessages((prev) => [
      ...prev,
      { id: `f_${Date.now()}`, role: "farmer", text: questionLabel },
      {
        id: `b_${Date.now() + 1}`,
        role: "bee",
        text: answer,
        spokenLang: language,
        isOfflineLimited: true,
      },
    ]);
    await speakText([answer], language, true);
  };

  return (
    <section
      aria-label={t.askBeeTitle}
      className="rounded-xl border border-emerald-700/60 bg-[#0b1510] p-4 sm:p-5 space-y-4"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-sm font-bold text-emerald-50">{t.askBeeTitle}</h3>
          {!compactHeader && (
            <p className="mt-0.5 text-xs text-emerald-200/75">
              {isOnline
                ? "English · Pidgin · Yorùbá · Igbo · Hausa"
                : t.offlineLimitedVoiceNote}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void handleHandsFree()}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-emerald-700 bg-[#070d0a] px-3.5 py-2 text-xs font-semibold text-emerald-200 hover:bg-emerald-950 whitespace-nowrap"
          >
            <Headphones className="h-4 w-4 text-emerald-400" />
            {t.handsFreeBtn}
          </button>

          {activeScan && !activeScan.diagnosis.is_unclear && (
            <button
              type="button"
              disabled={isSimplifying}
              onClick={() => void handleExplainMoreSimply()}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-amber-500/40 bg-amber-950/35 px-3.5 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-950/60 disabled:opacity-60 whitespace-nowrap"
            >
              {isSimplifying ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  {t.simplifyingLabel}
                </>
              ) : (
                <>
                  <Sparkles className="h-3.5 w-3.5 text-amber-400" />
                  {t.explainSimpleBtn}
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {isOnline ? (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <button
            type="button"
            disabled={isTranscribing || isThinking}
            onClick={() => void handleToggleMic()}
            className={`inline-flex min-h-[54px] items-center justify-center gap-3 rounded-xl px-6 py-3 text-sm font-bold transition-colors whitespace-nowrap shrink-0 ${
              isRecording
                ? "bg-red-500 text-white hover:bg-red-400"
                : "bg-emerald-500 text-slate-950 hover:bg-emerald-400"
            } disabled:opacity-60`}
          >
            {isRecording ? (
              <>
                <MicOff className="h-5 w-5" />
                {t.stopRecordingBtn}
              </>
            ) : isTranscribing ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                {t.transcribingLabel}
              </>
            ) : (
              <>
                <Mic className="h-5 w-5" />
                {t.askBeeBtn}
              </>
            )}
          </button>

          <div className="flex flex-1 flex-wrap items-center gap-2">
            {speakerState !== "idle" && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    speakerState === "paused"
                      ? void playerRef.current?.resume()
                      : playerRef.current?.pause()
                  }
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-emerald-600/50 bg-[#070d0a] px-3 py-2 text-xs font-semibold text-emerald-100 hover:bg-emerald-950"
                >
                  {speakerState === "paused" ? (
                    <>
                      <Play className="h-3.5 w-3.5 text-emerald-400" />
                      {t.resumeAudio}
                    </>
                  ) : (
                    <>
                      <Pause className="h-3.5 w-3.5 text-amber-400" />
                      {t.pauseAudio}
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => void playerRef.current?.repeat()}
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-emerald-800 bg-[#070d0a] px-3 py-2 text-xs font-medium text-emerald-200 hover:bg-emerald-950"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  {t.repeatAudio}
                </button>
                <button
                  type="button"
                  onClick={() => playerRef.current?.stop()}
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-emerald-800 bg-[#070d0a] px-3 py-2 text-xs font-medium text-amber-300 hover:bg-emerald-950"
                >
                  <Square className="h-3 w-3 fill-current" />
                  {t.stopAudio}
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => {
                const next = !slowMode;
                setSlowMode(next);
                playerRef.current?.setSlow(next);
              }}
              className={`inline-flex min-h-[42px] items-center rounded-lg border px-3 py-2 font-mono text-xs font-semibold ${
                slowMode
                  ? "border-amber-500/40 bg-amber-950/35 text-amber-300"
                  : "border-emerald-900 bg-[#070d0a] text-emerald-300/80"
              }`}
            >
              {slowMode ? t.slowSpeedLabel : t.normalSpeedLabel}
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-3 rounded-xl border border-amber-500/40 bg-[#070d0a] p-3.5">
          <div className="flex items-start gap-2 text-xs text-amber-200">
            <WifiOff className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
            <span>{t.voiceInputNeedsInternet}</span>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <button
              type="button"
              onClick={() => void handleQuickOfflineQuestion("what", t.quickQWhat)}
              className="min-h-[48px] rounded-xl bg-emerald-500 px-3 py-2.5 text-xs font-bold text-slate-950 hover:bg-emerald-400"
            >
              {t.quickQWhat}
            </button>
            <button
              type="button"
              onClick={() => void handleQuickOfflineQuestion("how_much", t.quickQHowMuch)}
              className="min-h-[48px] rounded-xl bg-emerald-500 px-3 py-2.5 text-xs font-bold text-slate-950 hover:bg-emerald-400"
            >
              {t.quickQHowMuch}
            </button>
            <button
              type="button"
              onClick={() => void handleQuickOfflineQuestion("when", t.quickQWhen)}
              className="min-h-[48px] rounded-xl bg-emerald-500 px-3 py-2.5 text-xs font-bold text-slate-950 hover:bg-emerald-400"
            >
              {t.quickQWhen}
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void handleQuickOfflineQuestion("safe", t.quickQSafe)}
              className="min-h-[42px] flex-1 rounded-lg border border-amber-500/40 bg-amber-950/35 px-3 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-950/60"
            >
              {t.quickQSafe}
            </button>
            <button
              type="button"
              onClick={() => void handleQuickOfflineQuestion("organic", t.quickQOrganic)}
              className="min-h-[42px] flex-1 rounded-lg border border-emerald-700 bg-[#0d1712] px-3 py-2 text-xs font-semibold text-emerald-200 hover:bg-emerald-950"
            >
              {t.quickQOrganic}
            </button>
            <button
              type="button"
              onClick={() => {
                const next = !slowMode;
                setSlowMode(next);
                playerRef.current?.setSlow(next);
              }}
              className={`inline-flex min-h-[42px] items-center rounded-lg border px-3 py-2 font-mono text-xs font-semibold ${
                slowMode
                  ? "border-amber-500/40 bg-amber-950/35 text-amber-300"
                  : "border-emerald-900 bg-[#0d1712] text-emerald-300/80"
              }`}
            >
              {slowMode ? t.slowSpeedLabel : t.normalSpeedLabel}
            </button>
            {speakerState !== "idle" && (
              <button
                type="button"
                onClick={() => playerRef.current?.stop()}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-emerald-800 bg-[#0d1712] px-3 py-2 text-xs font-medium text-amber-300 hover:bg-emerald-950"
              >
                <Square className="h-3 w-3 fill-current" />
                {t.stopAudio}
              </button>
            )}
          </div>
        </div>
      )}

      {isRecording && (
        <div className="rounded-lg border border-red-500/40 bg-red-950/30 px-3.5 py-2.5 text-xs text-red-100">
          {t.listeningLabel}
        </div>
      )}

      {isThinking && (
        <div className="flex items-center gap-2 text-xs text-emerald-300">
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
          <span>{t.thinkingReplyLabel}</span>
        </div>
      )}

      {voiceNotice && (
        <div className="flex items-start gap-2 rounded-lg border border-amber-500/40 bg-amber-950/30 px-3.5 py-2.5 text-xs text-amber-100">
          <Volume2 className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
          <span>{voiceNotice}</span>
        </div>
      )}

      {voiceError && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-lg border border-amber-500/40 bg-amber-950/35 px-3.5 py-2.5 text-xs text-amber-100"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
          <span>{voiceError}</span>
        </div>
      )}

      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor="ask-bee-heard-input"
            className="text-xs font-medium text-emerald-200/85"
          >
            {t.whatBeeHeardLabel}
          </label>
          {heardText.trim() && (
            <button
              type="button"
              onClick={() => void speakText([heardText], language, !isOnline)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400 hover:text-emerald-300"
            >
              <Volume2 className="h-3.5 w-3.5" />
              {t.readBackBtn}
            </button>
          )}
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            id="ask-bee-heard-input"
            type="text"
            value={heardText}
            onChange={(e) => setHeardText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && heardText.trim()) {
                void submitQuestion(heardText);
              }
            }}
            placeholder={t.typeQuestionPlaceholder}
            className="min-h-[44px] flex-1 rounded-lg border border-emerald-900/80 bg-[#070d0a] px-3.5 py-2 text-sm text-emerald-50 placeholder:text-emerald-700 focus:border-emerald-500 focus:outline-none"
          />
          <button
            type="button"
            disabled={!heardText.trim() || isThinking}
            onClick={() => void submitQuestion(heardText)}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-500 disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            <Send className="h-3.5 w-3.5" />
            {t.sendQuestionBtn}
          </button>
        </div>
      </div>

      {simpleText && (
        <div className="rounded-lg border border-amber-500/40 bg-[#070d0a] p-4 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-amber-300">
              {t.simpleExplanationTitle}
            </span>
            <button
              type="button"
              onClick={() => void speakText([simpleText], language, !isOnline)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300 hover:text-emerald-200"
            >
              <Volume2 className="h-3.5 w-3.5" />
              {t.readAloud}
            </button>
          </div>
          <p className="text-sm leading-relaxed text-emerald-50 whitespace-pre-line">
            {simpleText}
          </p>
        </div>
      )}

      {messages.length > 0 && (
        <div className="space-y-2.5 border-t border-emerald-900/60 pt-3">
          {messages.slice(-4).map((msg) => (
            <div
              key={msg.id}
              className={`rounded-lg border p-3 text-xs leading-relaxed ${
                msg.role === "farmer"
                  ? "border-emerald-900/60 bg-[#070d0a] text-emerald-100"
                  : "border-emerald-700/60 bg-emerald-950/35 text-emerald-50"
              }`}
            >
              <div className="mb-1 flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-semibold text-emerald-400">
                  {msg.role === "farmer" ? t.whatBeeHeardLabel : t.voiceReplyLabel}
                  {msg.spokenLang ? ` · ${msg.spokenLang}` : ""}
                </span>
                {msg.role === "bee" && (
                  <button
                    type="button"
                    onClick={() =>
                      void speakText(
                        [msg.text],
                        msg.spokenLang ?? language,
                        Boolean(msg.isOfflineLimited) || !isOnline
                      )
                    }
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-300 hover:text-emerald-200"
                  >
                    {msg.isOfflineLimited && <WifiOff className="h-3 w-3 text-amber-400" />}
                    <Volume2 className="h-3 w-3" />
                    {t.readAloud}
                  </button>
                )}
              </div>
              <p className="whitespace-pre-line">{msg.text}</p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
