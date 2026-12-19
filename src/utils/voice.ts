import type { CodexProtocol, LanguageCode, ScanDiagnosis } from "../types/bee";
import { UI_COPY } from "../data/i18n";

const REPEAT_CUE: Record<LanguageCode, string> = {
  EN: "Again",
  YO: "Mo tún sọ ọ́",
  IG: "Ọzọ",
  HA: "Na sake faɗa",
};

const LANG_TAG_MAP: Record<LanguageCode | "PIDGIN", string> = {
  EN: "en-NG",
  PIDGIN: "en-NG",
  YO: "yo-NG",
  IG: "ig-NG",
  HA: "ha-NG",
};

const LANG_PREFIX_MAP: Record<LanguageCode | "PIDGIN", string> = {
  EN: "en",
  PIDGIN: "en",
  YO: "yo",
  IG: "ig",
  HA: "ha",
};

export interface DeviceVoiceStatus {
  language: LanguageCode;
  available: boolean;
  exactMatch: boolean;
  fallbackUsed: boolean;
  voiceName?: string;
}

export function getBestDeviceVoice(
  lang: LanguageCode | "PIDGIN"
): { voice: SpeechSynthesisVoice | null; exactMatch: boolean; fallbackUsed: boolean } {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    return { voice: null, exactMatch: false, fallbackUsed: false };
  }
  const voices = window.speechSynthesis.getVoices() || [];
  if (voices.length === 0) {
    return { voice: null, exactMatch: false, fallbackUsed: false };
  }

  const targetTag = (LANG_TAG_MAP[lang] ?? "en-NG").toLowerCase();
  const targetPrefix = (LANG_PREFIX_MAP[lang] ?? "en").toLowerCase();

  // 1. Exact locale match (e.g. yo-NG, ig-NG, ha-NG, en-NG)
  const exact = voices.find((v) => v.lang.toLowerCase() === targetTag);
  if (exact) return { voice: exact, exactMatch: true, fallbackUsed: false };

  // 2. Language prefix match (e.g. yo, ig, ha, en-GB, en-US)
  const byPrefix = voices.find((v) =>
    v.lang.toLowerCase().startsWith(targetPrefix)
  );
  if (byPrefix) {
    return {
      voice: byPrefix,
      exactMatch: targetPrefix === "en",
      fallbackUsed: false,
    };
  }

  // 3. Fallback to any English voice when local Nigerian language voice isn't installed
  const fallbackEn = voices.find((v) => v.lang.toLowerCase().startsWith("en"));
  if (fallbackEn) {
    return {
      voice: fallbackEn,
      exactMatch: false,
      fallbackUsed: true,
    };
  }

  return { voice: voices[0], exactMatch: false, fallbackUsed: true };
}

export function checkVoiceAvailability(lang: LanguageCode): DeviceVoiceStatus {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    return {
      language: lang,
      available: false,
      exactMatch: false,
      fallbackUsed: false,
    };
  }
  const res = getBestDeviceVoice(lang);
  return {
    language: lang,
    available: Boolean(res.voice),
    exactMatch: res.exactMatch,
    fallbackUsed: res.fallbackUsed,
    voiceName: res.voice?.name,
  };
}

export function getAllDeviceVoiceStatuses(): DeviceVoiceStatus[] {
  return (["EN", "YO", "IG", "HA"] as const).map((lang) =>
    checkVoiceAvailability(lang)
  );
}

function repeatDose(label: string, value: string, lang: LanguageCode): string {
  return `${label}: ${value}. ${REPEAT_CUE[lang]}, ${value}.`;
}

export function buildSpeechChunks(
  diagnosis: ScanDiagnosis,
  lang: LanguageCode,
  extraMixSummary?: string
): string[] {
  const t = UI_COPY[lang];
  if (diagnosis.is_unclear) {
    return [t.safetyWarning, `${t.unclearTitle}. ${t.unclearHint}`];
  }

  const chunks: string[] = [];

  chunks.push(
    `${t.diagnosisSectionTitle}. ${t.cropIdentified}: ${diagnosis.crop_identified}. ${diagnosis.problem_name}. ${t.confidenceLabel}: ${diagnosis.confidence}. ${diagnosis.confidence_reason}.`
  );

  if (diagnosis.problem_type === "healthy") {
    for (const step of diagnosis.treatment_steps) {
      chunks.push(step);
    }
    chunks.push(t.safetyWarning);
    return chunks;
  }

  // CRITICAL SAFETY RULE: Speak the safety warning BEFORE any chemical dose.
  const safetyBlock = [t.safetyWarning, ...(diagnosis.safety_warnings || [])].join(" ");
  chunks.push(safetyBlock);

  if (diagnosis.active_ingredient_and_brands) {
    chunks.push(
      `${t.treatmentSectionTitle}. ${t.activeIngredientLabel}: ${diagnosis.active_ingredient_and_brands}. ${diagnosis.nafdac_note || ""}`
    );
  }

  // Speak every dose and unit twice for field clarity.
  const doseParts: string[] = [];
  if (diagnosis.dose_per_15l_knapsack && diagnosis.dose_per_15l_knapsack !== "N/A") {
    doseParts.push(repeatDose(t.dosePer15L, diagnosis.dose_per_15l_knapsack, lang));
  }
  if (diagnosis.dose_per_plant && diagnosis.dose_per_plant !== "N/A") {
    doseParts.push(repeatDose(t.dosePerPlant, diagnosis.dose_per_plant, lang));
  }
  if (diagnosis.dose_per_hectare && diagnosis.dose_per_hectare !== "N/A") {
    doseParts.push(repeatDose(t.dosePerHectare, diagnosis.dose_per_hectare, lang));
  }
  if (diagnosis.farmer_measure_guide && diagnosis.farmer_measure_guide !== "N/A") {
    doseParts.push(repeatDose(t.farmerMeasureLabel, diagnosis.farmer_measure_guide, lang));
  }
  if (doseParts.length > 0) {
    chunks.push(`${t.quantitySectionTitle}. ${doseParts.join(" ")}`);
  }

  if (extraMixSummary) {
    chunks.push(extraMixSummary);
  }

  if (diagnosis.application_method) {
    chunks.push(`${t.applicationMethodLabel}: ${diagnosis.application_method}.`);
  }

  if (diagnosis.treatment_steps.length > 0) {
    chunks.push(`${t.treatmentSteps}.`);
    for (const step of diagnosis.treatment_steps) {
      chunks.push(step);
    }
  }

  if (diagnosis.organic_or_cheaper_alternative) {
    chunks.push(`${t.organicAltLabel}: ${diagnosis.organic_or_cheaper_alternative}.`);
  }

  if (diagnosis.pre_harvest_interval && diagnosis.pre_harvest_interval !== "N/A") {
    chunks.push(`${t.phiLabel}: ${diagnosis.pre_harvest_interval}.`);
  }

  if (diagnosis.protective_gear) {
    chunks.push(`${t.ppeLabel}: ${diagnosis.protective_gear}.`);
  }

  if (diagnosis.estimated_cost_ngn) {
    chunks.push(`${t.estimatedCostLabel}: ${diagnosis.estimated_cost_ngn}.`);
  }

  if (diagnosis.where_to_buy) {
    chunks.push(diagnosis.where_to_buy);
  }

  if (diagnosis.confidence === "low" && diagnosis.possible_causes.length > 0) {
    chunks.push(`${t.lowConfidenceAdvice} ${diagnosis.possible_causes.join("; ")}.`);
  }

  return chunks;
}

export function buildSpeechScript(
  diagnosis: ScanDiagnosis,
  lang: LanguageCode,
  extraMixSummary?: string
): string {
  return buildSpeechChunks(diagnosis, lang, extraMixSummary).join(" ");
}

export function speakFallbackBrowser(
  text: string,
  lang: LanguageCode | "PIDGIN",
  slow = false,
  onEnd?: () => void
): { fallbackUsed: boolean; unavailable: boolean } {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    onEnd?.();
    return { fallbackUsed: false, unavailable: true };
  }
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  const { voice, fallbackUsed } = getBestDeviceVoice(lang);
  if (voice) {
    utterance.voice = voice;
  }
  utterance.lang = LANG_TAG_MAP[lang] ?? "en-NG";
  utterance.rate = slow ? 0.74 : 0.92;
  utterance.onend = () => onEnd?.();
  utterance.onerror = () => onEnd?.();
  window.speechSynthesis.speak(utterance);
  return { fallbackUsed, unavailable: false };
}

export function stopFallbackBrowser(): void {
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
}

export function buildQuickOfflineAnswer(
  kind: "what" | "how_much" | "when" | "safe" | "organic",
  lang: LanguageCode,
  diagnosis: ScanDiagnosis | null,
  matchedCodex?: CodexProtocol | null
): string {
  const t = UI_COPY[lang];
  const safetyPrefix = t.offlineSafetyEstimate;

  if (diagnosis && !diagnosis.is_unclear && diagnosis.problem_type !== "healthy") {
    if (kind === "what") {
      return `${safetyPrefix} ${diagnosis.crop_identified} — ${diagnosis.problem_name}. ${t.activeIngredientLabel}: ${diagnosis.active_ingredient_and_brands || diagnosis.product_and_dose_range}. ${diagnosis.nafdac_note || ""}`;
    }
    if (kind === "how_much") {
      const parts = [
        diagnosis.dose_per_15l_knapsack !== "N/A"
          ? `${t.dosePer15L}: ${diagnosis.dose_per_15l_knapsack}`
          : "",
        diagnosis.dose_per_plant !== "N/A"
          ? `${t.dosePerPlant}: ${diagnosis.dose_per_plant}`
          : "",
        diagnosis.dose_per_hectare !== "N/A"
          ? `${t.dosePerHectare}: ${diagnosis.dose_per_hectare}`
          : "",
        diagnosis.farmer_measure_guide !== "N/A"
          ? `${t.farmerMeasureLabel}: ${diagnosis.farmer_measure_guide}`
          : "",
        diagnosis.estimated_cost_ngn
          ? `${t.estimatedCostLabel}: ${diagnosis.estimated_cost_ngn}`
          : "",
      ].filter(Boolean);
      return `${safetyPrefix} ${parts.join(". ")}.`;
    }
    if (kind === "when") {
      return `${safetyPrefix} ${t.applicationTiming}: ${diagnosis.application_timing}. ${t.applicationMethodLabel}: ${diagnosis.application_method}. ${t.phiLabel}: ${diagnosis.pre_harvest_interval}.`;
    }
    if (kind === "safe") {
      return `${safetyPrefix} ${t.ppeLabel}: ${diagnosis.protective_gear}. ${diagnosis.safety_warnings.join(" ")} ${t.phiLabel}: ${diagnosis.pre_harvest_interval}.`;
    }
    if (kind === "organic") {
      return `${safetyPrefix} ${t.organicAltLabel}: ${diagnosis.organic_or_cheaper_alternative || "—"}.`;
    }
  }

  if (matchedCodex) {
    if (kind === "what") {
      return `${safetyPrefix} ${matchedCodex.crop} — ${matchedCodex.problem_name[lang]}. ${matchedCodex.active_ingredient_and_brands[lang]}.`;
    }
    if (kind === "how_much") {
      return `${safetyPrefix} ${t.dosePer15L}: ${matchedCodex.dose_per_15l_knapsack[lang]}. ${t.dosePerPlant}: ${matchedCodex.dose_per_plant[lang]}. ${t.dosePerHectare}: ${matchedCodex.dose_per_hectare[lang]}. ${matchedCodex.farmer_measure_guide[lang]}.`;
    }
    if (kind === "when") {
      return `${safetyPrefix} ${t.applicationTiming}: ${matchedCodex.application_timing[lang]}. ${t.phiLabel}: ${matchedCodex.pre_harvest_interval[lang]}.`;
    }
    if (kind === "safe") {
      return `${safetyPrefix} ${t.ppeLabel}: ${matchedCodex.protective_gear[lang]}. ${matchedCodex.safety_warnings[lang].join(" ")}`;
    }
    if (kind === "organic") {
      return `${safetyPrefix} ${t.organicAltLabel}: ${matchedCodex.organic_or_cheaper_alternative[lang]}.`;
    }
  }

  return `${safetyPrefix} ${t.noProtocolYet}`;
}

export type SpeakerState = "idle" | "loading" | "playing" | "paused";

export class PacedVoicePlayer {
  private chunks: string[] = [];
  private index = 0;
  private lang: LanguageCode | "PIDGIN" = "EN";
  private isOnline = true;
  private slow = true;
  private state: SpeakerState = "idle";
  private audio: HTMLAudioElement | null = null;
  private pauseTimer: number | null = null;
  private runToken = 0;
  private onStateChange?: (state: SpeakerState) => void;
  private onVoiceNotice?: (notice: string | null) => void;

  constructor(
    onStateChange?: (state: SpeakerState) => void,
    onVoiceNotice?: (notice: string | null) => void
  ) {
    this.onStateChange = onStateChange;
    this.onVoiceNotice = onVoiceNotice;
  }

  private setState(next: SpeakerState) {
    this.state = next;
    this.onStateChange?.(next);
  }

  public getState(): SpeakerState {
    return this.state;
  }

  public setSlow(slow: boolean) {
    this.slow = slow;
    if (this.audio) {
      this.audio.playbackRate = slow ? 0.88 : 1.0;
    }
  }

  public stop() {
    this.runToken += 1;
    if (this.pauseTimer !== null) {
      window.clearTimeout(this.pauseTimer);
      this.pauseTimer = null;
    }
    if (this.audio) {
      this.audio.pause();
      this.audio.currentTime = 0;
      this.audio = null;
    }
    stopFallbackBrowser();
    this.index = 0;
    this.setState("idle");
  }

  public pause() {
    if (this.state !== "playing" && this.state !== "loading") return;
    if (this.pauseTimer !== null) {
      window.clearTimeout(this.pauseTimer);
      this.pauseTimer = null;
    }
    if (this.audio) {
      this.audio.pause();
    } else if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.pause();
    }
    this.setState("paused");
  }

  public async resume() {
    if (this.state !== "paused") return;
    if (this.audio) {
      this.setState("playing");
      try {
        await this.audio.play();
      } catch {
        this.advanceChunk(this.runToken);
      }
      return;
    }
    if (
      typeof window !== "undefined" &&
      "speechSynthesis" in window &&
      window.speechSynthesis.paused
    ) {
      this.setState("playing");
      window.speechSynthesis.resume();
      return;
    }
    this.setState("playing");
    void this.playCurrentChunk(this.runToken);
  }

  public async play(
    chunks: string[],
    lang: LanguageCode | "PIDGIN",
    isOnline: boolean,
    slow = true
  ) {
    this.stop();
    const cleaned = chunks.map((c) => c.trim()).filter(Boolean);
    if (cleaned.length === 0) return;

    this.chunks = cleaned;
    this.index = 0;
    this.lang = lang;
    this.isOnline = isOnline;
    this.slow = slow;
    this.onVoiceNotice?.(null);
    const token = this.runToken;
    await this.playCurrentChunk(token);
  }

  public async repeat() {
    if (this.chunks.length === 0) return;
    await this.play(this.chunks, this.lang, this.isOnline, this.slow);
  }

  private advanceChunk(token: number) {
    if (token !== this.runToken) return;
    this.audio = null;
    this.index += 1;
    if (this.index >= this.chunks.length) {
      this.setState("idle");
      return;
    }
    const delayMs = this.slow ? 650 : 350;
    this.pauseTimer = window.setTimeout(() => {
      this.pauseTimer = null;
      if (token === this.runToken && this.state !== "paused") {
        void this.playCurrentChunk(token);
      }
    }, delayMs);
  }

  private async playCurrentChunk(token: number) {
    if (token !== this.runToken) return;
    const chunk = this.chunks[this.index];
    if (!chunk) {
      this.setState("idle");
      return;
    }

    if (!this.isOnline) {
      this.setState("playing");
      const res = speakFallbackBrowser(chunk, this.lang, this.slow, () => {
        this.advanceChunk(token);
      });
      if (res.unavailable) {
        this.onVoiceNotice?.(
          UI_COPY[this.lang === "PIDGIN" ? "EN" : this.lang].voiceUnavailableMsg
        );
      } else if (res.fallbackUsed && this.lang !== "EN" && this.lang !== "PIDGIN") {
        this.onVoiceNotice?.(
          UI_COPY[this.lang].voiceUnavailableMsg
        );
      }
      return;
    }

    this.setState("loading");
    try {
      const res = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: chunk,
          language: this.lang,
          slow: this.slow,
        }),
      });
      if (token !== this.runToken) return;
      if (!res.ok) throw new Error("TTS failed");
      const data = (await res.json()) as {
        audioBase64?: string;
        mimeType?: string;
      };
      if (!data.audioBase64) throw new Error("Empty TTS");

      const audio = new Audio(
        `data:${data.mimeType || "audio/wav"};base64,${data.audioBase64}`
      );
      audio.playbackRate = this.slow ? 0.88 : 1.0;
      this.audio = audio;
      audio.onended = () => this.advanceChunk(token);
      audio.onerror = () => this.advanceChunk(token);
      this.setState("playing");
      await audio.play();
    } catch {
      if (token !== this.runToken) return;
      this.setState("playing");
      const res = speakFallbackBrowser(chunk, this.lang, this.slow, () => {
        this.advanceChunk(token);
      });
      if (res.unavailable || (res.fallbackUsed && this.lang !== "EN" && this.lang !== "PIDGIN")) {
        this.onVoiceNotice?.(
          UI_COPY[this.lang === "PIDGIN" ? "EN" : this.lang].voiceUnavailableMsg
        );
      }
    }
  }
}
