import type { CropOption, LanguageCode, ScanDiagnosis } from "../types/bee";
import { PATHOGEN_CODEX, codexToDiagnosis } from "./pathogenCodex";

export interface DemoSampleItem {
  id: string;
  label: Record<LanguageCode, string>;
  crop: CropOption;
  sectorId: string;
  svgPreview: string;
  buildDiagnosis: (lang: LanguageCode) => ScanDiagnosis;
}

function makeLeafSvg(bgHex: string, leafHex: string, spotHex: string, mode: "spots" | "yellowing" | "healthy"): string {
  const details =
    mode === "spots"
      ? `<circle cx="115" cy="70" r="10" fill="${spotHex}" opacity="0.85"/><circle cx="145" cy="95" r="13" fill="${spotHex}" opacity="0.8"/><circle cx="95" cy="105" r="8" fill="${spotHex}" opacity="0.75"/>`
      : mode === "yellowing"
        ? `<path d="M120 32 L152 118 L120 132 L88 118 Z" fill="${spotHex}" opacity="0.65"/>`
        : `<path d="M120 32 L120 142" stroke="#6ee7b7" stroke-width="2" opacity="0.6"/>`;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 160">
    <rect width="240" height="160" fill="${bgHex}"/>
    <path d="M120 20 C168 42 178 96 120 142 C62 96 72 42 120 20 Z" fill="${leafHex}" stroke="#065f46" stroke-width="2"/>
    <path d="M120 26 L120 142 M120 55 L92 75 M120 75 L148 95 M120 98 L94 114" stroke="#064e3b" stroke-width="2" fill="none" opacity="0.65"/>
    ${details}
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const DEMO_SAMPLES: DemoSampleItem[] = [
  {
    id: "demo-maize-n",
    label: {
      EN: "Maize · Nitrogen Deficiency",
      YO: "Àgbàdo · Àìtó Nitrogen",
      IG: "Ọka · Ụkọ Nitrogen",
      HA: "Masara · Karancin Nitrogen",
    },
    crop: "Maize",
    sectorId: "DEMO-SEC-01",
    svgPreview: makeLeafSvg("#0c1812", "#4d7c0f", "#eab308", "yellowing"),
    buildDiagnosis: (lang) =>
      codexToDiagnosis(
        PATHOGEN_CODEX.find((p) => p.id === "maize-nitrogen")!,
        lang
      ),
  },
  {
    id: "demo-tomato-blight",
    label: {
      EN: "Tomato · Early Blight",
      YO: "Tòmátì · Early Blight",
      IG: "Tomato · Early Blight",
      HA: "Tumatir · Early Blight",
    },
    crop: "Tomato",
    sectorId: "DEMO-SEC-02",
    svgPreview: makeLeafSvg("#0c1812", "#15803d", "#451a03", "spots"),
    buildDiagnosis: (lang) =>
      codexToDiagnosis(
        PATHOGEN_CODEX.find((p) => p.id === "tomato-blight")!,
        lang
      ),
  },
  {
    id: "demo-cocoa-healthy",
    label: {
      EN: "Cocoa · Healthy Canopy",
      YO: "Kòkó · Ewé Àlàáfíà",
      IG: "Koko · Akwụkwọ Dị Mma",
      HA: "Koko · Ganye Lafiyayye",
    },
    crop: "Cocoa",
    sectorId: "DEMO-SEC-03",
    svgPreview: makeLeafSvg("#0c1812", "#059669", "#34d399", "healthy"),
    buildDiagnosis: (lang) => ({
      crop_identified: "Cocoa",
      growth_stage:
        lang === "EN"
          ? "Mature Bearing Canopy"
          : lang === "YO"
            ? "Ìgbà Èso"
            : lang === "IG"
              ? "Ọkwa Mkpụrụ"
              : "Matakin Girma",
      problem_name:
        lang === "EN"
          ? "Healthy"
          : lang === "YO"
            ? "Healthy (Ó Wà Lálàáfíà)"
            : lang === "IG"
              ? "Healthy (Ọ Dị Mma)"
              : "Healthy (Lafiyayye)",
      problem_type: "healthy",
      confidence: "high",
      confidence_reason:
        lang === "EN"
          ? "Uniform chlorophyll tone with no lesions, chlorosis, or pest feeding."
          : lang === "YO"
            ? "Àwọ̀ ewéko déédéé láìsí àbàwọ́n tàbí kòkòrò."
            : lang === "IG"
              ? "Akwụkwọ ndụ zuru oke n'enweghị ntụpọ ma ọ bụ ahụhụ."
              : "Kalar kore mai kyau ba tare da tabo ko kwari ba.",
      visible_symptoms:
        lang === "EN"
          ? ["Intact glossy leaf lamina", "No necrotic lesions or interveinal chlorosis"]
          : lang === "YO"
            ? ["Ewé dán dáadáa", "Kò sí àbàwọ́n dúdú tàbí pípọ́n"]
            : lang === "IG"
              ? ["Akwụkwọ dị ọcha ma sie ike", "Enweghị ntụpọ ojii"]
              : ["Ganye mai kyau", "Babu tabo ko rawaya"],
      likely_cause:
        lang === "EN"
          ? "No active pathogen or nutrient deficiency observed."
          : lang === "YO"
            ? "Kò sí àrùn tàbí àìtó èròjà kankan."
            : lang === "IG"
              ? "Ọ dịghị ọrịa ma ọ bụ ụkọ nri hụrụ."
              : "Ba a ga wata cuta ko karancin sinadarai ba.",
      possible_causes: [],
      treatment_steps:
        lang === "EN"
          ? ["No chemical spray required. Maintain routine orchard scouting every 14 days."]
          : lang === "YO"
            ? ["Kò nílò fífọ́n oògùn. Máa ṣàyẹ̀wò ní ọ̀sẹ̀ méjì-méjì."]
            : lang === "IG"
              ? ["Ọ dịghị mkpa ịgba ọgwụ. Na-enyocha ubi kwa izu abụọ."]
              : ["Ba a buƙatar feshi. A ci gaba da duba gona duk mako biyu."],
      active_ingredient_and_brands: "None required",
      nafdac_note: "No agro-chemical purchase required.",
      organic_or_cheaper_alternative: "Routine compost mulching around tree base.",
      product_and_dose_range:
        lang === "EN"
          ? "None required (0 mL/L)"
          : lang === "YO"
            ? "Kò nílò oògùn (0 mL/L)"
            : lang === "IG"
              ? "Ọ dịghị mkpa (0 mL/L)"
              : "Ba a buƙata (0 mL/L)",
      dose_per_plant: "N/A",
      dose_per_15l_knapsack: "N/A",
      dose_per_hectare: "N/A",
      farmer_measure_guide: "N/A",
      application_mode: "spray",
      application_method: "Routine inspection only",
      application_timing:
        lang === "EN"
          ? "Continue standard pruning and sanitation."
          : lang === "YO"
            ? "Máa tẹ̀síwájú pẹ̀lú ìmọ́tótó oko."
            : lang === "IG"
              ? "Gaa n'ihu na nlekọta ubi."
              : "Ci gaba da tsaftace gona.",
      pre_harvest_interval: "N/A",
      protective_gear: "Standard farm gloves and boots during pruning.",
      safety_warnings: [],
      estimated_cost_ngn: "₦0 (estimate, prices vary by market)",
      where_to_buy: "Where to get it: licensed agro-dealer or ADP extension office.",
      prevention_tips:
        lang === "EN"
          ? ["Maintain canopy airflow and remove fallen diseased pods."]
          : lang === "YO"
            ? ["Jẹ́ kí afẹ́fẹ́ máa fẹ́ láàárín igi kòkó."]
            : lang === "IG"
              ? ["Debe ikuku ka ọ na-efe n'etiti osisi koko."]
              : ["A bar iska tana shiga tsakanin itatuwan koko."],
      is_unclear: false,
      recommended_rate_value: 0,
      recommended_rate_unit: "mL/L",
      recommended_grams_per_plant: 0,
      recommended_kg_per_ha: 0,
      recommended_spray_volume_l_per_ha: 200,
      recommended_dial_setting: 3,
    }),
  },
];
