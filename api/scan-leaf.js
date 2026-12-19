import { GoogleGenAI } from "@google/genai";

const VISION_MODEL = "gemini-helium";
const VISION_FALLBACK_MODEL = "gemini-3.5-flash-lite";

const LANGUAGE_INSTRUCTIONS = {
  EN: "Clear, practical Nigerian English as spoken by an agricultural extension officer. Use short sentences with one clear instruction per sentence.",
  YO: "Natural spoken Nigerian Yorùbá as a local ADP extension officer speaks to farmers. Use accurate diacritics and tone marks (ẹ, ọ, ṣ, tonal accents). Use short sentences with one instruction each. Keep familiar product names like urea, NPK, CAN, mancozeb and explain them clearly in Yorùbá.",
  IG: "Natural spoken Nigerian Igbo as a local ADP extension officer speaks to farmers. Use accurate Igbo orthography (ị, ọ, ụ, ṅ). Use short sentences with one instruction each. Keep familiar product names like urea, NPK, CAN, mancozeb and explain them clearly in Igbo.",
  HA: "Natural spoken Nigerian Hausa as a local ADP extension officer speaks to farmers. Use clear Hausa. Use short sentences with one instruction each. Keep familiar product names like urea, NPK, CAN, mancozeb and explain them clearly in Hausa.",
};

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

function formatGlossaryBlock(glossary) {
  if (!Array.isArray(glossary) || glossary.length === 0) return "";
  const lines = glossary
    .slice(0, 30)
    .filter((g) => g && typeof g.english === "string" && typeof g.translation === "string")
    .map((g) => `- ${g.english} => ${g.translation}`);
  if (lines.length === 0) return "";
  return `\nMANDATORY GLOSSARY (always use these exact local terms first when they apply):\n${lines.join("\n")}`;
}

function stripCodeFences(raw) {
  const trimmed = String(raw || "").trim();
  const fenced = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  if (fenced) return fenced[1].trim();
  return trimmed
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "")
    .trim();
}

function parseJsonSafely(rawText) {
  const cleaned = stripCodeFences(rawText);
  try {
    return JSON.parse(cleaned);
  } catch {
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    if (start !== -1 && end > start) {
      return JSON.parse(cleaned.slice(start, end + 1));
    }
    throw new Error(
      `Model returned unreadable JSON. First 200 chars: ${cleaned.slice(0, 200)}`
    );
  }
}

async function createInteractionWithFallback(ai, params) {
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
      `[BEE Vercel API Fallback] ${VISION_MODEL} failed (${raw.slice(0, 140)}). Retrying with ${VISION_FALLBACK_MODEL}.`
    );
    return await ai.interactions.create({
      ...params,
      model: VISION_FALLBACK_MODEL,
    });
  }
}

function formatApiError(err) {
  console.error("[BEE Vercel API Error]", err);
  const raw = err instanceof Error ? err.message : String(err);
  const snippet = raw.replace(/\s+/g, " ").slice(0, 200);
  if (
    raw.includes("GEMINI_API_KEY") ||
    raw.toLowerCase().includes("api key not set")
  ) {
    return {
      status: 500,
      message:
        "No API key configured. Please add GEMINI_API_KEY in Vercel Project Settings > Environment Variables.",
    };
  }
  if (
    raw.includes("PERMISSION_DENIED") ||
    raw.includes("API_KEY_INVALID") ||
    raw.includes("403")
  ) {
    return {
      status: 403,
      message: `API key was rejected (HTTP 403). Check GEMINI_API_KEY in Vercel Environment Variables. Details: ${snippet}`,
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
  if (
    raw.toLowerCase().includes("fetch") ||
    raw.toLowerCase().includes("network") ||
    raw.toLowerCase().includes("enotfound")
  ) {
    return {
      status: 503,
      message: `No internet connection to reach Gemini. Details: ${snippet}`,
    };
  }
  return {
    status: 500,
    message: snippet || "API error while scanning image.",
  };
}

function readBody(req) {
  if (!req.body) return {};
  if (typeof req.body === "string") {
    try {
      return JSON.parse(req.body);
    } catch {
      return null;
    }
  }
  if (typeof req.body === "object") return req.body;
  return {};
}

export default async function handler(req, res) {
  res.setHeader("Content-Type", "application/json; charset=utf-8");

  if (req.method === "OPTIONS") {
    res.setHeader("Allow", "POST, OPTIONS");
    return res.status(204).end();
  }

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST, OPTIONS");
    return res.status(405).json({
      error: `Method ${req.method} not allowed. Use POST /api/scan-leaf.`,
    });
  }

  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({
        error:
          "No API key configured. Please add GEMINI_API_KEY in Vercel Project Settings > Environment Variables.",
      });
    }

    const body = readBody(req);
    if (!body) {
      return res.status(400).json({
        error: "Invalid JSON request body.",
      });
    }

    if (!body.imageBase64 || typeof body.imageBase64 !== "string") {
      return res.status(400).json({
        error: "Captured or uploaded image data is required.",
      });
    }

    const mimeType =
      typeof body.mimeType === "string" && body.mimeType.startsWith("image/")
        ? body.mimeType
        : "image/jpeg";
    const cropSelected = String(body.cropSelected || "Auto").trim();
    const sectorId = String(body.sectorId || "SEC-01").trim();
    const language =
      body.language === "YO" ||
      body.language === "IG" ||
      body.language === "HA"
        ? body.language
        : "EN";

    const targetLangStyle = LANGUAGE_INSTRUCTIONS[language];
    const glossaryBlock = formatGlossaryBlock(body.glossary);

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { "User-Agent": "aistudio-build" } },
    });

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

    const rawText =
      typeof interaction?.output_text === "string"
        ? interaction.output_text.trim()
        : "";
    if (!rawText) {
      return res.status(502).json({
        error: "Vision model returned an empty response. Please retake or retry.",
      });
    }

    const diagnosis = parseJsonSafely(rawText);

    let recoveryOutcome;
    let recoveryNote;

    if (body.previousDiagnosis && !diagnosis.is_unclear) {
      const cmpInteraction = await createInteractionWithFallback(ai, {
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

      const cmpRaw =
        typeof cmpInteraction?.output_text === "string"
          ? cmpInteraction.output_text.trim()
          : "";
      if (cmpRaw) {
        const parsedCmp = parseJsonSafely(cmpRaw);
        recoveryOutcome = parsedCmp.outcome;
        recoveryNote = parsedCmp.note;
      }
    }

    return res.status(200).json({ diagnosis, recoveryOutcome, recoveryNote });
  } catch (err) {
    const mapped = formatApiError(err);
    return res.status(mapped.status).json({ error: mapped.message });
  }
}
