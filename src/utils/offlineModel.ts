import type {
  CropOption,
  LanguageCode,
  OfflineModelInfo,
  ScanDiagnosis,
} from "../types/bee";
import { PATHOGEN_CODEX, codexToDiagnosis } from "../data/pathogenCodex";

export const DEFAULT_OFFLINE_MODEL_URL = "/models/bee-leaf-model/model.json";
export const DEFAULT_OFFLINE_LABELS_URL = "/models/bee-leaf-model/labels.json";

/**
 * Thresholds keep offline predictions conservative and honest.
 * Below LOW_CONFIDENCE_THRESHOLD, BEE returns "Not sure" instead of guessing.
 */
export const OFFLINE_NOT_SURE_THRESHOLD = 0.5;
export const OFFLINE_MEDIUM_CONFIDENCE_THRESHOLD = 0.72;

export interface OfflineModelPrediction {
  codexId: string | "healthy" | "unclear";
  score: number; // 0..1
  modelName: string;
  topCandidates?: Array<{ label: string; score: number }>;
}

/**
 * Plug-in interface so a trained TensorFlow.js or TFLite Web model can be
 * swapped in later without modifying any React components.
 */
export interface OfflineLeafModelAdapter {
  id: string;
  name: string;
  modelUrl: string;
  labelsCount?: number;
  isLoaded(): boolean;
  load(): Promise<OfflineModelInfo>;
  predict(
    imageDataUrl: string,
    cropSelected: CropOption
  ): Promise<OfflineModelPrediction>;
}

const OFFLINE_HONEST_NOTE: Record<LanguageCode, string> = {
  EN: "Offline result. Basic check only. Confirm when you have internet.",
  YO: "Àbájáde láìní íńtánẹ́ẹ̀tì. Àyẹ̀wò ìpìlẹ̀ nìkan. Jẹ́rìí sí i nígbà tí íńtánẹ́ẹ̀tì bá padà.",
  IG: "Nsonaazụ na-enweghị ịntanetị. Nnyocha bụ isi naanị. Kwenye ya mgbe ịntanetị lọghachiri.",
  HA: "Sakamako ba tare da intanet ba. Bincike na asali ne kawai. Tabbatar da shi idan intanet ya dawo.",
};

const OFFLINE_SAFETY_LINE: Record<LanguageCode, string> = {
  EN: "Offline estimate. Follow the product label, wear protective gear, and confirm serious cases with an extension officer.",
  YO: "Ìṣirò láìní íńtánẹ́ẹ̀tì. Tẹ̀lé àmì orí ọjà, wọ aṣọ ààbò, kí o sì bá òṣìṣẹ́ agbẹ̀ sọ̀rọ̀ fún ọ̀rọ̀ tó le.",
  IG: "Atụmatụ na-enweghị ịntanetị. Soro akara dị n'ọgwụ, yiri uwe nchedo, ma kọọrọ onye ndụmọdụ ugbo maka ihe siri ike.",
  HA: "Kiyasi ne ba tare da intanet ba. Bi umarnin jikin magani, saka kayan kariya, kuma ka tuntuɓi jami'in gona idan matsala ta yi tsanani.",
};

const NOT_SURE_TEXT: Record<LanguageCode, { title: string; reason: string }> = {
  EN: {
    title: "Not sure",
    reason:
      "Offline model confidence is low. Your photo is queued for a full online scan when internet returns. Use the Symptom Matcher below in the meantime.",
  },
  YO: {
    title: "Kò dá wa lójú",
    reason:
      "Ìgbẹ́kẹ̀lé àyẹ̀wò láìní íńtánẹ́ẹ̀tì kéré. A ti fi fọ́tò rẹ sí ìlà fún àyẹ̀wò nígbà tí íńtánẹ́ẹ̀tì bá padà. Lo àfiwé ààmì ewé ní ìsàlẹ̀.",
  },
  IG: {
    title: "Edochaghị anya",
    reason:
      "Ntụkwasị obi nnyocha na-enweghị ịntanetị dị ala. Edebara foto gị na ndekọ maka nnyocha zuru ezu mgbe ịntanetị lọghachiri. Jiri ntụnyere ihe mgbaàmà n'okpuru.",
  },
  HA: {
    title: "Ba mu da tabbas",
    reason:
      "Tabbacin binciken ba tare da intanet ba ya yi ƙasa. An ajiye hotonka don cikakken bincike idan intanet ya dawo. Yi amfani da gwajin alamomin ganye a ƙasa.",
  },
};

let customAdapter: OfflineLeafModelAdapter | null = null;
let cachedModelInfo: OfflineModelInfo = {
  status: "not_installed",
  modelUrl: DEFAULT_OFFLINE_MODEL_URL,
  message:
    "No trained on-device model file is installed yet. Offline photos are queued for Gemini when online, and you can use the visual Symptom Matcher.",
};

/**
 * Registers a custom TensorFlow.js or TFLite Web model adapter at runtime.
 */
export function registerOfflineModelAdapter(
  adapter: OfflineLeafModelAdapter | null
): void {
  customAdapter = adapter;
  if (!adapter) {
    cachedModelInfo = {
      status: "not_installed",
      modelUrl: DEFAULT_OFFLINE_MODEL_URL,
      message:
        "No trained on-device model file is installed yet. Offline photos are queued for Gemini when online, and you can use the visual Symptom Matcher.",
    };
  }
}

export function getOfflineModelInfo(): OfflineModelInfo {
  return cachedModelInfo;
}

/**
 * Probes for a swappable TensorFlow.js model JSON at /models/bee-leaf-model/model.json.
 * Keeping this lightweight avoids bloating the install bundle on low-end phones.
 */
export async function probeOfflineModel(): Promise<OfflineModelInfo> {
  if (customAdapter) {
    try {
      const info = customAdapter.isLoaded()
        ? {
            status: "ready" as const,
            modelUrl: customAdapter.modelUrl,
            modelName: customAdapter.name,
            labelsCount: customAdapter.labelsCount,
            message: `On-device model loaded: ${customAdapter.name}`,
          }
        : await customAdapter.load();
      cachedModelInfo = info;
      return info;
    } catch (err) {
      cachedModelInfo = {
        status: "error",
        modelUrl: customAdapter.modelUrl,
        message:
          err instanceof Error
            ? err.message
            : "Could not load registered on-device model.",
      };
      return cachedModelInfo;
    }
  }

  try {
    const res = await fetch(DEFAULT_OFFLINE_MODEL_URL, {
      method: "GET",
      cache: "force-cache",
    });
    const contentType = res.headers.get("content-type") || "";
    if (!res.ok || !contentType.includes("json")) {
      cachedModelInfo = {
        status: "not_installed",
        modelUrl: DEFAULT_OFFLINE_MODEL_URL,
        message:
          "No trained model file installed yet (/models/bee-leaf-model/model.json). Offline photos are saved to the sync queue and you can match leaf symptoms visually.",
      };
      return cachedModelInfo;
    }

    const topology = (await res.json()) as {
      format?: string;
      modelTopology?: unknown;
    };
    if (!topology || (!topology.format && !topology.modelTopology)) {
      cachedModelInfo = {
        status: "not_installed",
        modelUrl: DEFAULT_OFFLINE_MODEL_URL,
        message:
          "Model slot is empty. Drop a trained TFJS model into /public/models/bee-leaf-model/ to enable on-device image classification.",
      };
      return cachedModelInfo;
    }

    let labels: string[] = [];
    try {
      const labelsRes = await fetch(DEFAULT_OFFLINE_LABELS_URL, {
        cache: "force-cache",
      });
      if (labelsRes.ok) {
        labels = (await labelsRes.json()) as string[];
      }
    } catch {
      // Optional labels file
    }

    cachedModelInfo = {
      status: "not_installed",
      modelUrl: DEFAULT_OFFLINE_MODEL_URL,
      modelName: topology.format || "TFJS model detected",
      labelsCount: labels.length,
      message:
        "Model files detected. Register a TensorFlow.js/TFLite runtime adapter with registerOfflineModelAdapter() to activate on-device inference.",
    };
    return cachedModelInfo;
  } catch {
    cachedModelInfo = {
      status: "not_installed",
      modelUrl: DEFAULT_OFFLINE_MODEL_URL,
      message:
        "No trained model file installed yet. Offline photos are saved to the sync queue and matched with the offline Crop Problem Codex.",
    };
    return cachedModelInfo;
  }
}

export function isOfflineModelReady(): boolean {
  return Boolean(customAdapter && customAdapter.isLoaded());
}

/**
 * Runs on-device inference only when a real trained adapter is registered and loaded.
 * Never fabricates guesses when no model is installed.
 */
export async function runOfflineModelDiagnosis(
  imageDataUrl: string,
  cropSelected: CropOption,
  language: LanguageCode
): Promise<ScanDiagnosis | null> {
  if (!customAdapter || !customAdapter.isLoaded()) {
    return null;
  }

  const pred = await customAdapter.predict(imageDataUrl, cropSelected);
  const notSure = NOT_SURE_TEXT[language];

  if (pred.codexId === "unclear" || pred.score < OFFLINE_NOT_SURE_THRESHOLD) {
    return {
      crop_identified: cropSelected === "Auto" ? "Unknown crop" : cropSelected,
      growth_stage: "Unknown",
      problem_name: notSure.title,
      problem_type: "unclear",
      confidence: "low",
      confidence_reason: `${OFFLINE_HONEST_NOTE[language]} (${Math.round(
        pred.score * 100
      )}%). ${notSure.reason}`,
      visible_symptoms: [],
      likely_cause: notSure.reason,
      possible_causes: (pred.topCandidates || [])
        .slice(0, 3)
        .map((c) => `${c.label} (${Math.round(c.score * 100)}%)`),
      treatment_steps: [],
      active_ingredient_and_brands: "",
      nafdac_note: "",
      organic_or_cheaper_alternative: "",
      product_and_dose_range: "",
      dose_per_plant: "N/A",
      dose_per_15l_knapsack: "N/A",
      dose_per_hectare: "N/A",
      farmer_measure_guide: "N/A",
      application_mode: "spray",
      application_method: "N/A",
      application_timing: "N/A",
      pre_harvest_interval: "N/A",
      protective_gear: "N/A",
      safety_warnings: [OFFLINE_SAFETY_LINE[language]],
      estimated_cost_ngn: "",
      where_to_buy: "",
      prevention_tips: [],
      is_unclear: true,
      recommended_rate_value: 0,
      recommended_rate_unit: "mL/L",
      recommended_grams_per_plant: 0,
      recommended_kg_per_ha: 0,
      recommended_spray_volume_l_per_ha: 200,
      recommended_dial_setting: 3,
    };
  }

  if (pred.codexId === "healthy") {
    return {
      crop_identified: cropSelected === "Auto" ? "Crop leaf" : cropSelected,
      growth_stage: "Field stage",
      problem_name: "Healthy (Offline check)",
      problem_type: "healthy",
      confidence: pred.score >= OFFLINE_MEDIUM_CONFIDENCE_THRESHOLD ? "medium" : "low",
      confidence_reason: `${OFFLINE_HONEST_NOTE[language]} (${Math.round(
        pred.score * 100
      )}%).`,
      visible_symptoms: ["Leaf appears generally green without strong lesion signals."],
      likely_cause: "No obvious problem detected by basic offline check.",
      possible_causes: [],
      treatment_steps: [
        "No spray needed from this basic check.",
        "Confirm with an online scan when network returns.",
      ],
      active_ingredient_and_brands: "",
      nafdac_note: "",
      organic_or_cheaper_alternative: "",
      product_and_dose_range: "",
      dose_per_plant: "N/A",
      dose_per_15l_knapsack: "N/A",
      dose_per_hectare: "N/A",
      farmer_measure_guide: "N/A",
      application_mode: "spray",
      application_method: "N/A",
      application_timing: "N/A",
      pre_harvest_interval: "N/A",
      protective_gear: "N/A",
      safety_warnings: [OFFLINE_SAFETY_LINE[language]],
      estimated_cost_ngn: "",
      where_to_buy: "",
      prevention_tips: ["Keep scouting weekly and confirm with internet if symptoms spread."],
      is_unclear: false,
      recommended_rate_value: 0,
      recommended_rate_unit: "mL/L",
      recommended_grams_per_plant: 0,
      recommended_kg_per_ha: 0,
      recommended_spray_volume_l_per_ha: 200,
      recommended_dial_setting: 3,
    };
  }

  const matched = PATHOGEN_CODEX.find((p) => p.id === pred.codexId);
  if (!matched) return null;

  const base = codexToDiagnosis(matched, language);
  return {
    ...base,
    // Never present an offline result as "high" / certain.
    confidence:
      pred.score >= OFFLINE_MEDIUM_CONFIDENCE_THRESHOLD ? "medium" : "low",
    confidence_reason: `${OFFLINE_HONEST_NOTE[language]} (${Math.round(
      pred.score * 100
    )}% · ${pred.modelName}).`,
    possible_causes: (pred.topCandidates || [])
      .slice(0, 3)
      .map((c) => `${c.label} (${Math.round(c.score * 100)}%)`),
    safety_warnings: [
      OFFLINE_SAFETY_LINE[language],
      ...(base.safety_warnings || []),
    ],
  };
}
