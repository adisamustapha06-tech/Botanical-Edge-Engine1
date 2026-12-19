import "dotenv/config";
import express from "express";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { GoogleGenAI } from "@google/genai";
import type {
  FarmContext,
  GlossaryEntry,
  LanguageCode,
  RecoveryOutcome,
  ScanDiagnosis,
} from "./src/types/bee.ts";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const VISION_MODEL = "gemini-helium";
const VISION_FALLBACK_MODEL = "gemini-3.5-flash-lite";
const TRANSCRIBE_MODEL = "gemini-3.5-transcribe";
const TTS_MODEL = "gemini-3.8-flash-lite-tts";

let sharedAi: GoogleGenAI | null = null;
let sharedAudioAi: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      "GEMINI_API_KEY is not configured. Add your key in Settings > Secrets."
    );
  }
  if (!sharedAi) {
    sharedAi = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { "User-Agent": "aistudio-build" } },
    });
  }
  return sharedAi;
}

function getAudioAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      "GEMINI_API_KEY is not configured. Add your key in Settings > Secrets."
    );
  }
  if (!sharedAudioAi) {
    sharedAudioAi = new GoogleGenAI({
      apiKey,
      apiVersion: "v1beta",
      httpOptions: { headers: { "User-Agent": "aistudio-build" } },
    });
  }
  return sharedAudioAi;
}

const LANGUAGE_INSTRUCTIONS: Record<LanguageCode, string> = {
  EN: "Clear, practical Nigerian English as spoken by an agricultural extension officer. Use short sentences with one clear instruction per sentence.",
  YO: "Natural spoken Nigerian Yorùbá as a local ADP extension officer speaks to farmers. Use accurate diacritics and tone marks (ẹ, ọ, ṣ, tonal accents). Use short sentences with one instruction each. Keep familiar product names like urea, NPK, CAN, mancozeb and explain them clearly in Yorùbá.",
  IG: "Natural spoken Nigerian Igbo as a local ADP extension officer speaks to farmers. Use accurate Igbo orthography (ị, ọ, ụ, ṅ). Use short sentences with one instruction each. Keep familiar product names like urea, NPK, CAN, mancozeb and explain them clearly in Igbo.",
  HA: "Natural spoken Nigerian Hausa as a local ADP extension officer speaks to farmers. Use clear Hausa. Use short sentences with one instruction each. Keep familiar product names like urea, NPK, CAN, mancozeb and explain them clearly in Hausa.",
};

function formatGlossaryBlock(glossary?: GlossaryEntry[]): string {
  if (!glossary || glossary.length === 0) return "";
  const lines = glossary
    .slice(0, 30)
    .map((g) => `- ${g.english} => ${g.translation}`);
  return `\nMANDATORY GLOSSARY (always use these exact local terms first when they apply):\n${lines.join("\n")}`;
}

const DIAGNOSIS_SCHEMA = {
  type: "object",
  properties: {
    crop_identified: { type: "string" },
    growth_stage: { type: "string" },
    problem_name: { type: "string" },
    problem_type: {
      type: "string",
      enum: [
        "nutrient deficiency",
        "disease",
        "pest",
        "water stress",
        "healthy",
        "unclear",
      ],
    },
    confidence: {
      type: "string",
      enum: ["low", "medium", "high"],
    },
    confidence_reason: { type: "string" },
    visible_symptoms: {
      type: "array",
      items: { type: "string" },
    },
    likely_cause: { type: "string" },
    possible_causes: {
      type: "array",
      items: { type: "string" },
    },
    treatment_steps: {
      type: "array",
      items: { type: "string" },
    },
    active_ingredient_and_brands: { type: "string" },
    nafdac_note: { type: "string" },
    organic_or_cheaper_alternative: { type: "string" },
    product_and_dose_range: { type: "string" },
    dose_per_plant: { type: "string" },
    dose_per_15l_knapsack: { type: "string" },
    dose_per_hectare: { type: "string" },
    farmer_measure_guide: { type: "string" },
    application_mode: {
      type: "string",
      enum: ["spray", "fertilizer"],
    },
    application_method: { type: "string" },
    application_timing: { type: "string" },
    pre_harvest_interval: { type: "string" },
    protective_gear: { type: "string" },
    safety_warnings: {
      type: "array",
      items: { type: "string" },
    },
    estimated_cost_ngn: { type: "string" },
    where_to_buy: { type: "string" },
    prevention_tips: {
      type: "array",
      items: { type: "string" },
    },
    is_unclear: { type: "boolean" },
    recommended_rate_value: { type: "number" },
    recommended_rate_unit: {
      type: "string",
      enum: ["mL/L", "g/L", "L/ha", "kg/ha"],
    },
    recommended_grams_per_plant: { type: "number" },
    recommended_kg_per_ha: { type: "number" },
    recommended_spray_volume_l_per_ha: { type: "number" },
    recommended_dial_setting: { type: "integer" },
  },
  required: [
    "crop_identified",
    "growth_stage",
    "problem_name",
    "problem_type",
    "confidence",
    "confidence_reason",
    "visible_symptoms",
    "likely_cause",
    "possible_causes",
    "treatment_steps",
    "active_ingredient_and_brands",
    "nafdac_note",
    "organic_or_cheaper_alternative",
    "product_and_dose_range",
    "dose_per_plant",
    "dose_per_15l_knapsack",
    "dose_per_hectare",
    "farmer_measure_guide",
    "application_mode",
    "application_method",
    "application_timing",
    "pre_harvest_interval",
    "protective_gear",
    "safety_warnings",
    "estimated_cost_ngn",
    "where_to_buy",
    "prevention_tips",
    "is_unclear",
    "recommended_rate_value",
    "recommended_rate_unit",
    "recommended_grams_per_plant",
    "recommended_kg_per_ha",
    "recommended_spray_volume_l_per_ha",
    "recommended_dial_setting",
  ],
};

function stripCodeFences(raw: string): string {
  const trimmed = raw.trim();
  const fenced = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  if (fenced) return fenced[1].trim();
  return trimmed
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "")
    .trim();
}

function parseJsonSafely<T>(rawText: string): T {
  const cleaned = stripCodeFences(rawText);
  try {
    return JSON.parse(cleaned) as T;
  } catch {
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    if (start !== -1 && end > start) {
      return JSON.parse(cleaned.slice(start, end + 1)) as T;
    }
    throw new Error(
      `Model returned unreadable JSON. First 200 chars: ${cleaned.slice(0, 200)}`
    );
  }
}

async function createInteractionWithFallback(
  ai: GoogleGenAI,
  params: Parameters<GoogleGenAI["interactions"]["create"]>[0]
) {
  try {
    return await ai.interactions.create({
      ...params,
      model: VISION_MODEL,
    });
  } catch (err) {
    const raw = err instanceof Error ? err.message : String(err);
    const shouldFallback =
      raw.includes("429") ||
      raw.includes("RESOURCE_EXHAUSTED") ||
      raw.includes("503") ||
      raw.includes("404") ||
      raw.includes("NOT_FOUND");
    if (!shouldFallback) throw err;
    console.warn(
      `[BEE API Fallback] ${VISION_MODEL} failed (${raw.slice(0, 140)}). Retrying with ${VISION_FALLBACK_MODEL}.`
    );
    return await ai.interactions.create({
      ...params,
      model: VISION_FALLBACK_MODEL,
    });
  }
}

function formatApiError(err: unknown): { status: number; message: string } {
  console.error("[BEE API Error]", err);
  const raw = err instanceof Error ? err.message : String(err);
  const snippet = raw.replace(/\s+/g, " ").slice(0, 200);
  if (raw.includes("GEMINI_API_KEY") || raw.toLowerCase().includes("api key not set")) {
    return {
      status: 500,
      message: "No API key configured. Please add GEMINI_API_KEY in Settings > Secrets.",
    };
  }
  if (
    raw.includes("PERMISSION_DENIED") ||
    raw.includes("API_KEY_INVALID") ||
    raw.includes("403")
  ) {
    return {
      status: 403,
      message: `API key was rejected (HTTP 403). Check GEMINI_API_KEY in Settings > Secrets. Details: ${snippet}`,
    };
  }
  if (raw.includes("RESOURCE_EXHAUSTED") || raw.includes("429")) {
    return {
      status: 429,
      message: `Rate limit reached (HTTP 429). Please wait a moment and try again. Details: ${snippet}`,
    };
  }
  if (raw.includes("404") || raw.includes("NOT_FOUND")) {
    return {
      status: 404,
      message: `Gemini model not found (HTTP 404). Details: ${snippet}`,
    };
  }
  if (raw.toLowerCase().includes("fetch") || raw.toLowerCase().includes("network") || raw.toLowerCase().includes("enotfound")) {
    return {
      status: 503,
      message: `No internet connection to reach Gemini. Details: ${snippet}`,
    };
  }
  return { status: 500, message: snippet || "API error while scanning image." };
}

async function createServer() {
  const app = express();
  app.use(express.json({ limit: "14mb" }));

  app.get("/api/health", (_req, res) => {
    res.json({
      ok: true,
      model: VISION_MODEL,
      fallbackModel: VISION_FALLBACK_MODEL,
      hasApiKey: Boolean(process.env.GEMINI_API_KEY),
    });
  });


  app.post("/api/scan-leaf", async (req, res) => {
    try {
      const body = req.body as {
        imageBase64?: string;
        mimeType?: string;
        cropSelected?: string;
        sectorId?: string;
        language?: LanguageCode;
        glossary?: GlossaryEntry[];
        previousDiagnosis?: ScanDiagnosis;
      };

      if (!body.imageBase64 || typeof body.imageBase64 !== "string") {
        res.status(400).json({ error: "Captured or uploaded image data is required." });
        return;
      }

      const mimeType =
        typeof body.mimeType === "string" && body.mimeType.startsWith("image/")
          ? body.mimeType
          : "image/jpeg";
      const cropSelected = (body.cropSelected || "Auto").trim();
      const sectorId = (body.sectorId || "SEC-01").trim();
      const language: LanguageCode =
        body.language === "YO" ||
        body.language === "IG" ||
        body.language === "HA"
          ? body.language
          : "EN";

      const targetLangStyle = LANGUAGE_INSTRUCTIONS[language];
      const glossaryBlock = formatGlossaryBlock(body.glossary);
      const ai = getAiClient();

      const systemInstruction = [
        "You are BEE, an experienced Nigerian crop doctor and ADP agricultural extension officer.",
        "Examine ONLY the actual image provided. Never invent symptoms not visible in the photo.",
        "IMAGE QUALITY GATE: If the image is blurry, dark, out of focus, or does NOT show a plant, leaf, stem, or fruit, set is_unclear = true, problem_type = 'unclear', problem_name = 'Unclear image, retake the photo', confidence = 'low', and do NOT guess.",
        "HEALTHY GATE: If the plant foliage is clearly healthy without disease, pest damage, or nutrient deficiency, set problem_type = 'healthy', problem_name = 'Healthy', recommended_rate_value = 0, recommended_grams_per_plant = 0, recommended_kg_per_ha = 0, and give routine preventive care.",
        "NIGERIAN REMEDY & NAFDAC RULES:",
        "1. Name the ACTIVE INGREDIENT first, then 1 to 3 example brands commonly sold in Nigerian agro-dealer shops written as 'e.g. ...'. Never give one product as the only option.",
        "2. Only recommend products registered with NAFDAC and NOT banned in Nigeria (strictly forbid Paraquat, Carbofuran, Endosulfan, Atrazine, DDT, Lindane, Monocrotophos, Chlorpyrifos). If unsure, give the active ingredient and put 'Confirm NAFDAC registration before buying.' in nafdac_note.",
        "3. Always include one cheaper or organic alternative (compost, poultry manure, wood ash, neem extract).",
        "NUTRIENT DEFICIENCY RULES (N, P, K, Mg, Fe, Zn, Ca):",
        "- Nitrogen: urea (46% N), CAN, NPK 20-10-10.",
        "- Phosphorus: SSP (single super phosphate), NPK 15-15-15.",
        "- Potassium: MOP (muriate of potash), sulphate of potash, NPK 15-15-15.",
        "- Magnesium: Epsom salt (magnesium sulphate), dolomite.",
        "- Calcium: lime or gypsum.",
        "- Iron and Zinc: chelated iron, zinc sulphate, foliar micronutrient feeds.",
        "- For soil-applied granular fertilizers, set application_mode = 'fertilizer', give dose_per_plant AND dose_per_hectare, recommended_grams_per_plant (numeric g/plant), recommended_kg_per_ha (numeric kg/ha), application_method (broadcast, side-dress, ring, or foliar), timing by growth stage, and an explicit warning in safety_warnings to keep fertilizer off stems and leaves.",
        "- For foliar micronutrient feeds (Fe, Zn, foliar Mg) or disease/pest cures, set application_mode = 'spray' and populate recommended_rate_value, recommended_rate_unit, and recommended_dial_setting (1-5).",
        "DISEASE & PEST RULES:",
        "- Use active ingredients common in Nigeria (mancozeb, metalaxyl + mancozeb, copper fungicides, lambda-cyhalothrin, cypermethrin, imidacloprid, emamectin benzoate, glyphosate for weeds).",
        "- Show dose_per_15l_knapsack AND dose_per_hectare based on the label rate, plus pre_harvest_interval, protective_gear, and a warning to keep children and animals away.",
        "LOCAL USABILITY:",
        "- In farmer_measure_guide, use units a farmer can measure (kg, grams, bottle cap, milk tin) and include a note to use a proper measure for chemicals.",
        "- In estimated_cost_ngn, give an estimated cost in Naira (₦) marked 'estimate, prices vary by market'.",
        "- In where_to_buy, state 'Where to get it: licensed agro-dealer or ADP extension office'.",
        "LOW CONFIDENCE GATE: When confidence is 'low' (and is_unclear is false), list 2-3 possible_causes and recommend a soil test or an ADP extension officer.",
        `LANGUAGE & STYLE: Write all human-readable text in ${targetLangStyle}`,
        glossaryBlock,
      ].join(" ");

      const promptText = [
        `Field Sector ID: ${sectorId}`,
        `Crop Selected: ${cropSelected} (${
          cropSelected === "Auto"
            ? "Identify the crop from the image"
            : "Verify whether the photo matches this crop"
        })`,
        "Return the structured JSON diagnosis.",
      ].join("\n");

      const interaction = await createInteractionWithFallback(ai, {
        model: VISION_MODEL,
        system_instruction: systemInstruction,
        input: [
          {
            type: "image",
            mime_type: mimeType,
            data: body.imageBase64,
          },
          {
            type: "text",
            text: promptText,
          },
        ],
        generation_config: {
          thinking_level: "medium",
        },
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: DIAGNOSIS_SCHEMA,
        },
        store: false,
      });

      const rawText = (interaction as { output_text?: string }).output_text?.trim();
      if (!rawText) {
        res.status(502).json({
          error: "Vision model returned an empty response. Please retake or retry.",
        });
        return;
      }

      const diagnosis = parseJsonSafely<ScanDiagnosis>(rawText);

      let recoveryOutcome: RecoveryOutcome | undefined;
      let recoveryNote: string | undefined;

      if (body.previousDiagnosis && !diagnosis.is_unclear) {
        const cmpInteraction = await createInteractionWithFallback(ai, {
          model: VISION_MODEL,
          system_instruction: [
            `Compare the previous crop diagnosis before treatment with the new rescan diagnosis after treatment. Classify outcome as exactly one of: 'Recovered', 'Improving', or 'Not improving'. Write a short 1-2 sentence explanation in ${targetLangStyle}`,
            glossaryBlock,
          ].join(" "),
          input: JSON.stringify({
            before: {
              crop: body.previousDiagnosis.crop_identified,
              problem: body.previousDiagnosis.problem_name,
              type: body.previousDiagnosis.problem_type,
              symptoms: body.previousDiagnosis.visible_symptoms,
            },
            after: {
              crop: diagnosis.crop_identified,
              problem: diagnosis.problem_name,
              type: diagnosis.problem_type,
              symptoms: diagnosis.visible_symptoms,
            },
          }),
          generation_config: { thinking_level: "low" },
          response_format: {
            type: "text",
            mime_type: "application/json",
            schema: {
              type: "object",
              properties: {
                outcome: {
                  type: "string",
                  enum: ["Recovered", "Improving", "Not improving"],
                },
                note: { type: "string" },
              },
              required: ["outcome", "note"],
            },
          },
          store: false,
        });

        const cmpRaw = (cmpInteraction as { output_text?: string }).output_text?.trim();
        if (cmpRaw) {
          const parsedCmp = parseJsonSafely<{
            outcome: RecoveryOutcome;
            note: string;
          }>(cmpRaw);
          recoveryOutcome = parsedCmp.outcome;
          recoveryNote = parsedCmp.note;
        }
      }

      res.json({ diagnosis, recoveryOutcome, recoveryNote });
    } catch (err) {
      const mapped = formatApiError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  app.post("/api/translate-diagnosis", async (req, res) => {
    try {
      const body = req.body as {
        diagnosis?: ScanDiagnosis;
        targetLanguage?: LanguageCode;
        glossary?: GlossaryEntry[];
      };
      if (!body.diagnosis || !body.targetLanguage) {
        res.status(400).json({ error: "Diagnosis payload and targetLanguage are required." });
        return;
      }
      const targetStyle = LANGUAGE_INSTRUCTIONS[body.targetLanguage] ?? LANGUAGE_INSTRUCTIONS.EN;
      const glossaryBlock = formatGlossaryBlock(body.glossary);
      const ai = getAiClient();

      const interaction = await createInteractionWithFallback(ai, {
        model: VISION_MODEL,
        system_instruction: [
          `Rewrite all human-readable text fields in this Nigerian crop diagnosis JSON in ${targetStyle}`,
          "Preserve all numeric values, Naira (₦) amounts, active ingredients, Nigerian example brands, NAFDAC verification notes, units, and exact enum fields (problem_type, confidence, application_mode, recommended_rate_unit, is_unclear, recommended_rate_value, recommended_grams_per_plant, recommended_kg_per_ha, recommended_spray_volume_l_per_ha, recommended_dial_setting).",
          glossaryBlock,
        ].join(" "),
        input: JSON.stringify(body.diagnosis),
        generation_config: { thinking_level: "low" },
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: DIAGNOSIS_SCHEMA,
        },
        store: false,
      });

      const rawText = (interaction as { output_text?: string }).output_text?.trim();
      if (!rawText) {
        res.status(502).json({ error: "Empty translation response." });
        return;
      }

      res.json({ diagnosis: parseJsonSafely<ScanDiagnosis>(rawText) });
    } catch (err) {
      const mapped = formatApiError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  app.post("/api/simplify", async (req, res) => {
    try {
      const body = req.body as {
        diagnosis?: ScanDiagnosis;
        language?: LanguageCode;
        farmContext?: FarmContext;
        glossary?: GlossaryEntry[];
      };
      if (!body.diagnosis) {
        res.status(400).json({ error: "Active diagnosis is required." });
        return;
      }
      const language: LanguageCode =
        body.language === "YO" || body.language === "IG" || body.language === "HA"
          ? body.language
          : "EN";
      const targetStyle = LANGUAGE_INSTRUCTIONS[language];
      const glossaryBlock = formatGlossaryBlock(body.glossary);
      const ai = getAiClient();

      const interaction = await createInteractionWithFallback(ai, {
        model: VISION_MODEL,
        system_instruction: [
          `Explain this crop diagnosis and treatment very simply to a Nigerian farmer in ${targetStyle}`,
          "Use everyday local examples: bottle cap (~5 mL / 5 g), milk tin (~155 g / 160 mL), and 15-litre knapsack.",
          "CRITICAL: Never change or invent any dose—state the exact same doses and units shown in the diagnosis.",
          "Use very short sentences, one action per sentence.",
          "Begin with the safety reminder before stating chemical doses.",
          glossaryBlock,
        ].join(" "),
        input: JSON.stringify({
          diagnosis: body.diagnosis,
          farmContext: body.farmContext,
        }),
        generation_config: { thinking_level: "low" },
        store: false,
      });

      res.json({
        simpleText:
          (interaction as { output_text?: string }).output_text?.trim() ||
          "Unable to simplify result.",
      });
    } catch (err) {
      const mapped = formatApiError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  app.post("/api/transcribe-voice", async (req, res) => {
    try {
      const body = req.body as {
        audioBase64?: string;
        mimeType?: string;
      };
      if (!body.audioBase64) {
        res.status(400).json({ error: "Audio clip is required." });
        return;
      }
      const audioAi = getAudioAiClient();
      const interaction = await audioAi.interactions.create({
        model: TRANSCRIBE_MODEL,
        input: [
          {
            type: "audio",
            data: body.audioBase64,
            mime_type: body.mimeType || "audio/webm",
          },
          {
            type: "text",
            text: "Transcribe accurately what the farmer said. The speaker may be speaking English, Nigerian-accented English, Nigerian Pidgin, Yoruba, Igbo, or Hausa. Return only the exact spoken words.",
          },
        ],
        store: false,
      });

      const transcript = interaction.output_text?.trim() || "";
      res.json({ transcript });
    } catch (err) {
      const mapped = formatApiError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  app.post("/api/ask-bee", async (req, res) => {
    try {
      const body = req.body as {
        question?: string;
        toggleLanguage?: LanguageCode;
        preferSpokenLanguage?: boolean;
        activeScan?: {
          sectorId: string;
          diagnosis: ScanDiagnosis;
          status: string;
        } | null;
        farmContext?: FarmContext;
        glossary?: GlossaryEntry[];
        history?: Array<{ role: "farmer" | "bee"; text: string }>;
      };

      if (!body.question || !body.question.trim()) {
        res.status(400).json({ error: "Ask a farming question first." });
        return;
      }

      const toggleLang: LanguageCode =
        body.toggleLanguage === "YO" ||
        body.toggleLanguage === "IG" ||
        body.toggleLanguage === "HA"
          ? body.toggleLanguage
          : "EN";

      const glossaryBlock = formatGlossaryBlock(body.glossary);
      const ai = getAiClient();

      const systemInstruction = [
        "You are BEE, a friendly Nigerian crop doctor and local ADP extension officer helping a farmer by voice.",
        body.preferSpokenLanguage
          ? `Detect the language of the farmer's question (English, Nigerian Pidgin, Yoruba, Igbo, or Hausa) and reply in that SAME language. If the question language is unclear, reply in ${LANGUAGE_INSTRUCTIONS[toggleLang]}`
          : `Reply in ${LANGUAGE_INSTRUCTIONS[toggleLang]}`,
        "Use short, clear sentences suitable for reading aloud.",
        "TOPIC GUARD: If the question is NOT about farming, crops, soil, pests, diseases, agro-inputs, farm costs, or rescanning, politely decline in 1-2 short sentences and redirect the farmer to ask about their crops or scan.",
        "DOSE CONSISTENCY RULE (CRITICAL): Never speak or state a dose that differs from the exact doses provided in activeScan.diagnosis. If quoting a chemical or fertilizer dose, quote the exact on-screen dose AND remind them to follow the product label, wear protective gear, and keep children and animals away.",
        "Support follow-up questions about cost in Naira, cheaper/organic alternatives, failed treatment, and rescanning after treatment.",
        glossaryBlock,
      ].join(" ");

      const prompt = JSON.stringify({
        question: body.question.trim(),
        currentScan: body.activeScan ?? null,
        farmContext: body.farmContext ?? null,
        recentConversation: (body.history ?? []).slice(-6),
      });

      const interaction = await createInteractionWithFallback(ai, {
        model: VISION_MODEL,
        system_instruction: systemInstruction,
        input: prompt,
        generation_config: { thinking_level: "low" },
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: {
            type: "object",
            properties: {
              detectedLanguage: {
                type: "string",
                enum: ["EN", "YO", "IG", "HA", "PIDGIN"],
              },
              reply: { type: "string" },
            },
            required: ["detectedLanguage", "reply"],
          },
        },
        store: false,
      });

      const raw = (interaction as { output_text?: string }).output_text?.trim();
      if (!raw) {
        res.status(502).json({ error: "BEE did not return a response." });
        return;
      }

      res.json(parseJsonSafely(raw));
    } catch (err) {
      const mapped = formatApiError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  app.post("/api/tts", async (req, res) => {
    try {
      const body = req.body as {
        text?: string;
        language?: LanguageCode | "PIDGIN";
        slow?: boolean;
      };
      if (!body.text || typeof body.text !== "string" || !body.text.trim()) {
        res.status(400).json({ error: "Text is required for voice synthesis." });
        return;
      }

      const langKey: LanguageCode =
        body.language === "YO" ||
        body.language === "IG" ||
        body.language === "HA"
          ? body.language
          : "EN";

      const langDirective: Record<LanguageCode, string> = {
        EN: "en-NG",
        YO: "yo-NG",
        IG: "ig-NG",
        HA: "ha-NG",
      };

      const pacingNote = body.slow
        ? "Speak slowly, calmly, and clearly with brief pauses between steps so a farmer can follow easily."
        : "Speak calmly and clearly with natural pauses between steps.";

      const stylePrompt: Record<LanguageCode, string> = {
        EN: `Nigerian agricultural extension officer speaking clear English. ${pacingNote}`,
        YO: `Nigerian Yoruba agricultural extension officer speaking accurate Yoruba with clear tone. ${pacingNote}`,
        IG: `Nigerian Igbo agricultural extension officer speaking accurate Igbo clearly. ${pacingNote}`,
        HA: `Nigerian Hausa agricultural extension officer speaking accurate Hausa clearly. ${pacingNote}`,
      };

      const audioAi = getAudioAiClient();
      const interaction = await audioAi.interactions.create({
        model: TTS_MODEL,
        input: [
          {
            type: "text",
            text: body.text.slice(0, 2800),
            annotations: [
              {
                type: "speech_metadata",
                style: stylePrompt[langKey],
              },
            ],
          },
        ],
        response_format: { type: "audio" },
        generation_config: {
          speech_config: [
            {
              language: langDirective[langKey],
              voice: "Kore",
            },
          ],
        },
        store: false,
      });

      const audio = interaction.output_audio;
      if (!audio?.data) {
        res.status(502).json({ error: "Voice model returned no audio output." });
        return;
      }

      res.json({
        audioBase64: audio.data,
        mimeType: audio.mime_type || "audio/wav",
      });
    } catch (err) {
      const mapped = formatApiError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  app.post("/api/weather-outbreak-alerts", async (req, res) => {
    try {
      const body = req.body as {
        regionKey?: string;
        crop?: string;
        activeThreats?: string[];
        language?: LanguageCode;
      };

      const REGION_COORDS: Record<
        string,
        { label: string; lat: number; lon: number }
      > = {
        "south-west": { label: "South-West Nigeria", lat: 7.3775, lon: 3.947 },
        "south-east": { label: "South-East Nigeria", lat: 6.4584, lon: 7.5464 },
        "south-south": { label: "South-South Nigeria", lat: 6.335, lon: 5.6037 },
        "middle-belt": { label: "Middle Belt Nigeria", lat: 7.7322, lon: 8.5391 },
        "north-west": { label: "North-West Nigeria", lat: 12.0022, lon: 8.592 },
        "north-east": { label: "North-East Nigeria", lat: 9.8965, lon: 8.8583 },
      };

      const region =
        REGION_COORDS[body.regionKey || "south-west"] ??
        REGION_COORDS["south-west"];
      const crop = (body.crop || "Maize").trim();
      const threats = Array.isArray(body.activeThreats)
        ? body.activeThreats.slice(0, 6)
        : [];
      const language: LanguageCode =
        body.language === "YO" ||
        body.language === "IG" ||
        body.language === "HA"
          ? body.language
          : "EN";

      let maxTemp = 31;
      let maxRainProb = 45;
      let maxHumidity = 76;
      let sourceType: "live-weather" | "field-rule" = "field-rule";

      try {
        const meteoUrl = `https://api.open-meteo.com/v1/forecast?latitude=${region.lat}&longitude=${region.lon}&daily=temperature_2m_max,precipitation_probability_max&hourly=relative_humidity_2m&forecast_days=3&timezone=Africa%2FLagos`;
        const weatherResp = await fetch(meteoUrl, {
          signal: AbortSignal.timeout(4500),
        });
        if (weatherResp.ok) {
          const w = (await weatherResp.json()) as {
            daily?: {
              temperature_2m_max?: number[];
              precipitation_probability_max?: number[];
            };
            hourly?: { relative_humidity_2m?: number[] };
          };
          if (w.daily?.temperature_2m_max?.length) {
            maxTemp = Math.max(...w.daily.temperature_2m_max);
          }
          if (w.daily?.precipitation_probability_max?.length) {
            maxRainProb = Math.max(...w.daily.precipitation_probability_max);
          }
          if (w.hourly?.relative_humidity_2m?.length) {
            maxHumidity = Math.max(...w.hourly.relative_humidity_2m.slice(0, 48));
          }
          sourceType = "live-weather";
        }
      } catch {
        // Fallback cleanly to regional seasonal rules if offline or network blocked
      }

      const weatherLine = `${region.label}: ${Math.round(maxTemp)}°C max · ${Math.round(maxHumidity)}% humidity · ${Math.round(maxRainProb)}% rain chance (3-day)`;

      const alerts: Array<{
        id: string;
        severity: "low" | "medium" | "high";
        title: string;
        summary: string;
        recommendedAction: string;
        weatherLine: string;
        source: "live-weather" | "field-rule";
      }> = [];

      const humidRisk = maxHumidity >= 78 || maxRainProb >= 55;
      const hotDryRisk = maxTemp >= 34 && maxRainProb < 30;

      if (humidRisk) {
        alerts.push({
          id: "alert_fungal_humidity",
          severity: "high",
          title:
            language === "YO"
              ? `Ìkìlọ̀ Àrùn Ewé fún ${crop} (Ọ̀rinrin Púpọ̀)`
              : language === "IG"
                ? `Ịdọ Aka Na Ntị Ọrịa Akwụkwọ maka ${crop}`
                : language === "HA"
                  ? `Gargaɗin Cutar Ganye ga ${crop} (Danshi Mai Yawa)`
                  : `High Humidity Fungal & Blight Risk (${crop})`,
          summary: `Humidity near ${Math.round(maxHumidity)}% and ${Math.round(maxRainProb)}% rain probability favour leaf blight, downy mildew, and cocoa black pod.`,
          recommendedAction:
            "Inspect lower leaves early morning. Spray only between rains (avoid wash-off) and widen plant spacing/drainage.",
          weatherLine,
          source: sourceType,
        });
      }

      if (hotDryRisk) {
        alerts.push({
          id: "alert_pest_dry",
          severity: "medium",
          title:
            language === "YO"
              ? `Ìkìlọ̀ Kòkòrò & Ìgbẹ̀ fún ${crop}`
              : language === "IG"
                ? `Ịdọ Aka Na Ntị Ahụhụ & Okpomọkụ (${crop})`
                : language === "HA"
                  ? `Gargaɗin Kwari da Zafi ga ${crop}`
                  : `Warm Dry Spell Pest & Aphid Pressure (${crop})`,
          summary: `Daytime highs near ${Math.round(maxTemp)}°C favour Fall Armyworm, whiteflies, thrips, and mosaic vectors.`,
          recommendedAction:
            "Scout maize whorls and leaf undersides at dawn. Use neem extract early or spot-spray infested sectors only.",
          weatherLine,
          source: sourceType,
        });
      }

      if (threats.length > 0) {
        alerts.push({
          id: "alert_biolog_spread",
          severity: "high",
          title:
            language === "YO"
              ? "Ìtànkálẹ̀ Ìṣòro Láti Àkọsílẹ̀ Oko"
              : language === "IG"
                ? "Ọrịa Dị n'Ubi Nwere Ike Ịgbasa"
                : language === "HA"
                  ? "Matsalar da ke Aiki na Iya Yaɗuwa"
                  : `Active Sector Outbreak Watch (${threats[0]})`,
          summary: `Unresolved threat logged on your farm (${threats.join(", ")}). Neighbouring sectors should be scouted within 48 hours.`,
          recommendedAction:
            "Check adjacent sectors on the Farm Map and spot-treat affected sectors first to avoid blanket spraying.",
          weatherLine,
          source: sourceType,
        });
      }

      if (alerts.length === 0) {
        alerts.push({
          id: "alert_routine_scout",
          severity: "low",
          title:
            language === "YO"
              ? `Ìtọ́ni Ojú-Ọjọ́ Déédéé fún ${crop}`
              : language === "IG"
                ? `Ọnọdụ Ihu Igwe Dị Mma maka ${crop}`
                : language === "HA"
                  ? `Yanayi Mai Kyau ga ${crop}`
                  : `Moderate Field Risk (${crop})`,
          summary: `Forecast shows balanced field conditions (${Math.round(maxTemp)}°C, ${Math.round(maxRainProb)}% rain chance).`,
          recommendedAction:
            "Continue routine twice-weekly scouting and apply fertilizers/sprays early morning or late afternoon.",
          weatherLine,
          source: sourceType,
        });
      }

      res.json({ alerts, weatherLine, source: sourceType });
    } catch (err) {
      const mapped = formatApiError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get("/{*path}", (_req, res) => {
        res.sendFile(path.join(distPath, "index.html"));
      });
    }
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`BEE v2.4 server running on http://0.0.0.0:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error("Failed to start BEE v2.4 server:", err);
  process.exit(1);
});
