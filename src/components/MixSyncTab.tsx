import React, { useEffect, useMemo, useState } from "react";
import { BookOpen, Calculator, Flag, Gauge } from "lucide-react";
import { UI_COPY, formatProblemType } from "../data/i18n";
import { PATHOGEN_CODEX, codexToDiagnosis } from "../data/pathogenCodex";
import type {
  CodexProtocol,
  CropOption,
  FarmContext,
  GlossaryByLanguage,
  LanguageCode,
  RateUnit,
  RemedyApplicationMode,
  ScanRecord,
} from "../types/bee";
import { buildSpeechChunks } from "../utils/voice";
import { SafetyBanner } from "./SafetyBanner";
import { VoiceButton } from "./VoiceButton";
import { AskBeeAssistant } from "./AskBeeAssistant";
import { SymptomMatcher } from "./SymptomMatcher";

interface MixSyncTabProps {
  language: LanguageCode;
  isOnline: boolean;
  activeScan: ScanRecord | null;
  farmContext: FarmContext;
  onChangeFarmContext: (next: FarmContext) => void;
  onLoadCodexProtocol: (protocol: CodexProtocol) => void;
  glossary: GlossaryByLanguage;
  onReportTranslation: (scanId: string, problemName: string, note: string) => void;
}

const DIAL_PROFILES: Record<
  number,
  { psi: string; micron: string; flow: string; mode: string }
> = {
  1: { psi: "15 PSI (1.0 bar)", micron: "350–450 µm", flow: "0.45 L/min", mode: "Root / Soil Drench" },
  2: { psi: "22 PSI (1.5 bar)", micron: "260–340 µm", flow: "0.60 L/min", mode: "Whorl / Heavy Contact" },
  3: { psi: "30 PSI (2.1 bar)", micron: "180–250 µm", flow: "0.75 L/min", mode: "Standard Foliar Spray" },
  4: { psi: "40 PSI (2.8 bar)", micron: "120–175 µm", flow: "0.90 L/min", mode: "Fine Canopy Mist" },
  5: { psi: "50 PSI (3.4 bar)", micron: "80–120 µm", flow: "1.05 L/min", mode: "Ultra-Fine Systemic / Foliar Feed" },
};

const CODEX_CROPS: Array<CodexProtocol["crop"] | "All"> = [
  "All",
  "Maize",
  "Cassava",
  "Tomato",
  "Pepper",
  "Yam",
  "Rice",
  "Cocoa",
  "Plantain",
];

export function MixSyncTab({
  language,
  isOnline,
  activeScan,
  farmContext,
  onChangeFarmContext,
  onLoadCodexProtocol,
  glossary,
  onReportTranslation,
}: MixSyncTabProps) {
  const t = UI_COPY[language];

  const [mode, setMode] = useState<RemedyApplicationMode>("spray");
  const [knapsackLitres, setKnapsackLitres] = useState<number>(15);
  const [rateValue, setRateValue] = useState<number>(2.5);
  const [rateUnit, setRateUnit] = useState<RateUnit>("g/L");
  const [sprayVolumeLPerHa, setSprayVolumeLPerHa] = useState<number>(200);
  const [dialSetting, setDialSetting] = useState<number>(3);

  const [gramsPerPlant, setGramsPerPlant] = useState<number>(10);
  const [kgPerHa, setKgPerHa] = useState<number>(110);

  const [codexCropFilter, setCodexCropFilter] = useState<CropOption | "All">("All");
  const [reportOpen, setReportOpen] = useState(false);
  const [reportNote, setReportNote] = useState("");
  const [reportSaved, setReportSaved] = useState(false);

  useEffect(() => {
    if (!activeScan) return;
    const d = activeScan.diagnosis;
    setMode(d.application_mode || "spray");

    if (d.recommended_rate_value > 0) {
      setRateValue(d.recommended_rate_value);
      setRateUnit(d.recommended_rate_unit);
    } else {
      setRateValue(0);
    }
    if (d.recommended_spray_volume_l_per_ha > 0) {
      setSprayVolumeLPerHa(d.recommended_spray_volume_l_per_ha);
    }
    if (d.recommended_dial_setting >= 1 && d.recommended_dial_setting <= 5) {
      setDialSetting(d.recommended_dial_setting);
    }
    if (d.recommended_grams_per_plant > 0) {
      setGramsPerPlant(d.recommended_grams_per_plant);
    }
    if (d.recommended_kg_per_ha > 0) {
      setKgPerHa(d.recommended_kg_per_ha);
    }
    if (d.growth_stage && d.growth_stage !== "Unknown") {
      onChangeFarmContext({ ...farmContext, growthStage: d.growth_stage });
    }
  }, [activeScan?.id]);

  const sprayCalc = useMemo(() => {
    const safeTank = Math.max(1, knapsackLitres || 15);
    const safeArea = Math.max(0.01, farmContext.sectorAreaHa || 0.25);
    const safeVolumePerHa = Math.max(20, sprayVolumeLPerHa || 200);
    const safeRate = Math.max(0, rateValue || 0);

    const totalSprayLitres = safeArea * safeVolumePerHa;
    const exactTanks = totalSprayLitres / safeTank;
    const wholeTanks = Math.ceil(exactTanks);

    let productPerTank = 0;
    let productUnit = "mL";
    let totalProduct = 0;
    const steps: string[] = [];

    steps.push(
      `1. Total water needed = ${safeArea.toFixed(2)} ha × ${safeVolumePerHa} L/ha = ${totalSprayLitres.toFixed(1)} L.`
    );
    steps.push(
      `2. Number of ${safeTank} L knapsacks = ${totalSprayLitres.toFixed(1)} L ÷ ${safeTank} L = ${exactTanks.toFixed(2)} tanks (${wholeTanks} fills).`
    );

    if (rateUnit === "mL/L" || rateUnit === "g/L") {
      productUnit = rateUnit === "mL/L" ? "mL" : "g";
      productPerTank = safeRate * safeTank;
      totalProduct = safeRate * totalSprayLitres;
      steps.push(
        `3. Quantity per ${safeTank} L tank = ${safeRate} ${rateUnit} × ${safeTank} L = ${productPerTank.toFixed(1)} ${productUnit}.`
      );
      steps.push(
        `4. Total product for ${safeArea.toFixed(2)} ha = ${safeRate} ${rateUnit} × ${totalSprayLitres.toFixed(1)} L = ${totalProduct.toFixed(1)} ${productUnit}.`
      );
    } else {
      const baseUnit = rateUnit === "L/ha" ? "mL" : "g";
      productUnit = baseUnit;
      totalProduct = safeRate * safeArea * 1000;
      productPerTank = exactTanks > 0 ? totalProduct / exactTanks : 0;
      steps.push(
        `3. Total product for ${safeArea.toFixed(2)} ha = ${safeRate} ${rateUnit} × ${safeArea.toFixed(2)} ha = ${(safeRate * safeArea).toFixed(2)} ${rateUnit === "L/ha" ? "L" : "kg"} (${totalProduct.toFixed(0)} ${productUnit}).`
      );
      steps.push(
        `4. Quantity per ${safeTank} L tank = ${totalProduct.toFixed(0)} ${productUnit} ÷ ${exactTanks.toFixed(2)} tanks = ${productPerTank.toFixed(1)} ${productUnit}.`
      );
    }

    const bottleCaps = productPerTank / 5;
    const milkTins = productPerTank / 155;
    const localApprox =
      productPerTank <= 0
        ? "0"
        : productPerTank < 100
          ? `≈ ${bottleCaps.toFixed(1)} bottle caps`
          : `≈ ${milkTins.toFixed(2)} milk tins (${bottleCaps.toFixed(0)} bottle caps)`;

    const dial = DIAL_PROFILES[dialSetting] ?? DIAL_PROFILES[3];
    steps.push(
      `5. Local measure: ${productPerTank.toFixed(1)} ${productUnit}/tank (${localApprox}). Use a proper graduated measure for chemicals.`
    );
    steps.push(
      `6. Set BEE Micro-Compressor Dial to Level ${dialSetting} (${dial.psi}, ${dial.micron}, ${dial.mode}).`
    );

    return {
      totalSprayLitres,
      exactTanks,
      wholeTanks,
      productPerTank,
      productUnit,
      totalProduct,
      localApprox,
      steps,
      dial,
    };
  }, [knapsackLitres, farmContext.sectorAreaHa, sprayVolumeLPerHa, rateValue, rateUnit, dialSetting]);

  const fertCalc = useMemo(() => {
    const safeArea = Math.max(0.01, farmContext.sectorAreaHa || 0.25);
    const safePlants = Math.max(1, farmContext.numberOfPlants || 1000);
    const safeGPerPlant = Math.max(0, gramsPerPlant || 0);
    const safeKgPerHa = Math.max(0, kgPerHa || 0);

    const totalByPlantsKg = (safePlants * safeGPerPlant) / 1000;
    const totalByAreaKg = safeArea * safeKgPerHa;
    const bagsByArea = totalByAreaKg / 50;
    const bagsByPlants = totalByPlantsKg / 50;

    const bottleCapsPerPlant = safeGPerPlant / 5;
    const plantsPerMilkTin = safeGPerPlant > 0 ? 155 / safeGPerPlant : 0;

    const steps = [
      `1. Growth stage: ${farmContext.growthStage || activeScan?.diagnosis.growth_stage || "Vegetative"}.`,
      `2. By plant count: ${safePlants.toLocaleString()} plants × ${safeGPerPlant} g/plant = ${(safePlants * safeGPerPlant).toLocaleString()} g = ${totalByPlantsKg.toFixed(2)} kg (${bagsByPlants.toFixed(2)} bags of 50 kg).`,
      `3. By treated area: ${safeArea.toFixed(2)} ha × ${safeKgPerHa} kg/ha = ${totalByAreaKg.toFixed(2)} kg (${bagsByArea.toFixed(2)} bags of 50 kg).`,
      `4. Farmer measure per plant: ${safeGPerPlant} g ≈ ${bottleCapsPerPlant.toFixed(1)} level bottle caps. 1 level milk tin (155 g) covers about ${plantsPerMilkTin.toFixed(0)} plants.`,
      `5. Safety rule: Keep granular fertilizer 5–15 cm off the stem and leaves so it does not burn the crop.`,
    ];

    return {
      totalByPlantsKg,
      totalByAreaKg,
      bagsByArea,
      bagsByPlants,
      bottleCapsPerPlant,
      plantsPerMilkTin,
      steps,
    };
  }, [farmContext, gramsPerPlant, kgPerHa, activeScan?.diagnosis.growth_stage]);

  const filteredCodex = useMemo(() => {
    if (codexCropFilter === "All") return PATHOGEN_CODEX;
    return PATHOGEN_CODEX.filter((item) => item.crop === codexCropFilter);
  }, [codexCropFilter]);

  const mixSpeechChunks = useMemo(() => {
    const chunks: string[] = [];
    chunks.push(t.safetyWarning);
    if (activeScan) {
      chunks.push(
        `${activeScan.diagnosis.crop_identified}. ${activeScan.diagnosis.problem_name}. ${activeScan.diagnosis.active_ingredient_and_brands}.`
      );
    }
    if (mode === "spray") {
      const doseTxt = `${sprayCalc.productPerTank.toFixed(1)} ${sprayCalc.productUnit} (${sprayCalc.localApprox}) in ${knapsackLitres} litres`;
      chunks.push(
        `${t.mixPerTank}: ${doseTxt}. ${doseTxt}. ${t.tanksNeeded}: ${sprayCalc.exactTanks.toFixed(2)} tanks. ${t.dialSetting}: Level ${dialSetting}, ${sprayCalc.dial.mode}.`
      );
    } else {
      const plantTxt = `${gramsPerPlant} grams per plant (${fertCalc.bottleCapsPerPlant.toFixed(1)} bottle caps)`;
      const haTxt = `${fertCalc.totalByAreaKg.toFixed(1)} kilograms (${fertCalc.bagsByArea.toFixed(2)} bags of 50 kg)`;
      chunks.push(
        `${t.dosePerPlant}: ${plantTxt}. ${plantTxt}. ${t.totalFertilizerNeeded}: ${haTxt}. ${haTxt}.`
      );
    }
    if (activeScan?.diagnosis.estimated_cost_ngn) {
      chunks.push(
        `${t.estimatedCostLabel}: ${activeScan.diagnosis.estimated_cost_ngn}. ${activeScan.diagnosis.where_to_buy}.`
      );
    }
    return chunks;
  }, [activeScan, mode, sprayCalc, fertCalc, knapsackLitres, dialSetting, gramsPerPlant, t]);

  const activeStepsText = useMemo(
    () => (mode === "spray" ? sprayCalc.steps : fertCalc.steps).join(" "),
    [mode, sprayCalc.steps, fertCalc.steps]
  );

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start">
        {/* Left: Active Protocol & Farm/Tank Inputs */}
        <section className="space-y-4 rounded-xl border border-emerald-900/60 bg-[#0d1712] p-5 lg:col-span-6">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-emerald-900/60 pb-3.5">
            <div>
              <h2 className="font-display text-lg font-bold text-emerald-50">
                {t.syncTitle}
              </h2>
              <p className="mt-0.5 text-xs text-emerald-200/75">
                {t.syncSubtitle}
              </p>
            </div>
            <VoiceButton
              chunks={mixSpeechChunks}
              language={language}
              isOnline={isOnline}
            />
          </div>

          {activeScan ? (
            <div className="space-y-2.5 rounded-lg border border-emerald-700/60 bg-[#070d0a] p-4 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-emerald-400">
                    {t.activeProtocol} · {activeScan.sectorId} ·{" "}
                    {activeScan.isDemo
                      ? t.demoSampleBadge
                      : activeScan.source === "codex"
                        ? "CODEX"
                        : "LIVE SCAN"}
                  </span>
                  <h3 className="mt-1 text-sm font-bold text-emerald-50">
                    {activeScan.diagnosis.crop_identified} —{" "}
                    {activeScan.diagnosis.problem_name}
                  </h3>
                </div>
                <VoiceButton
                  text={`${activeScan.diagnosis.crop_identified}: ${activeScan.diagnosis.problem_name}. ${activeScan.diagnosis.active_ingredient_and_brands}. ${activeScan.diagnosis.estimated_cost_ngn}`}
                  language={language}
                  isOnline={isOnline}
                  compact
                />
              </div>

              <p className="text-emerald-100/90">
                {activeScan.diagnosis.active_ingredient_and_brands}
              </p>

              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                {activeScan.diagnosis.estimated_cost_ngn && (
                  <span className="font-mono font-bold text-amber-300 tabular-nums">
                    {t.estimatedCostLabel}: {activeScan.diagnosis.estimated_cost_ngn}
                  </span>
                )}
                {activeScan.diagnosis.where_to_buy && (
                  <span className="text-emerald-200/75">
                    {activeScan.diagnosis.where_to_buy}
                  </span>
                )}
              </div>

              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => setReportOpen((p) => !p)}
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-emerald-900 bg-[#0d1712] px-2.5 py-1 text-[11px] font-medium text-emerald-300/90 hover:bg-emerald-950"
                >
                  <Flag className="h-3 w-3 text-amber-400" />
                  {t.reportBadTranslationBtn}
                </button>
                {reportSaved && (
                  <span className="ml-2.5 text-[11px] font-semibold text-emerald-400">
                    {t.feedbackSavedMsg}
                  </span>
                )}
                {reportOpen && (
                  <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                    <input
                      type="text"
                      value={reportNote}
                      onChange={(e) => setReportNote(e.target.value)}
                      placeholder={t.reportPlaceholder}
                      className="min-h-[38px] flex-1 rounded-lg border border-emerald-900/80 bg-[#0d1712] px-3 py-1.5 text-xs text-emerald-50 placeholder:text-emerald-700 focus:border-emerald-500 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!reportNote.trim()) return;
                        onReportTranslation(
                          activeScan.id,
                          activeScan.diagnosis.problem_name,
                          reportNote.trim()
                        );
                        setReportNote("");
                        setReportOpen(false);
                        setReportSaved(true);
                      }}
                      className="min-h-[38px] rounded-lg bg-amber-400 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-amber-300 whitespace-nowrap"
                    >
                      {t.submitFeedbackBtn}
                    </button>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="rounded-lg border border-dashed border-emerald-900/70 bg-[#070d0a] p-4 text-xs text-emerald-200/75">
              {t.noProtocolYet}
            </div>
          )}

          {/* Spray vs Fertilizer Mode Switch */}
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setMode("spray")}
              className={`min-h-[42px] rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                mode === "spray"
                  ? "border-emerald-400 bg-emerald-500 text-slate-950"
                  : "border-emerald-900/70 bg-[#070d0a] text-emerald-200 hover:bg-emerald-950"
              }`}
            >
              {t.sprayModeBadge}
            </button>
            <button
              type="button"
              onClick={() => setMode("fertilizer")}
              className={`min-h-[42px] rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                mode === "fertilizer"
                  ? "border-emerald-400 bg-emerald-500 text-slate-950"
                  : "border-emerald-900/70 bg-[#070d0a] text-emerald-200 hover:bg-emerald-950"
              }`}
            >
              {t.fertilizerModeBadge}
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="sector-area-input"
                className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-emerald-300/80"
              >
                {t.sectorAreaLabel}
              </label>
              <input
                id="sector-area-input"
                type="number"
                min={0.01}
                step={0.05}
                value={farmContext.sectorAreaHa}
                onChange={(e) =>
                  onChangeFarmContext({
                    ...farmContext,
                    sectorAreaHa: Math.max(0.01, Number(e.target.value)),
                  })
                }
                className="mt-1.5 min-h-[42px] w-full rounded-lg border border-emerald-900/80 bg-[#070d0a] px-3 py-2 font-mono text-sm text-emerald-50 tabular-nums focus:border-emerald-500 focus:outline-none"
              />
              <span className="mt-1 block font-mono text-[11px] text-emerald-300/70 tabular-nums">
                = {(farmContext.sectorAreaHa * 10000).toLocaleString()} m²
              </span>
            </div>

            <div>
              <label
                htmlFor="farm-area-input"
                className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-emerald-300/80"
              >
                {t.totalFarmAreaLabel}
              </label>
              <input
                id="farm-area-input"
                type="number"
                min={0.1}
                step={0.1}
                value={farmContext.farmAreaHa}
                onChange={(e) =>
                  onChangeFarmContext({
                    ...farmContext,
                    farmAreaHa: Math.max(0.1, Number(e.target.value)),
                  })
                }
                className="mt-1.5 min-h-[42px] w-full rounded-lg border border-emerald-900/80 bg-[#070d0a] px-3 py-2 font-mono text-sm text-emerald-50 tabular-nums focus:border-emerald-500 focus:outline-none"
              />
              <span className="mt-1 block font-mono text-[11px] text-emerald-300/70 tabular-nums">
                = {(farmContext.farmAreaHa * 10000).toLocaleString()} m²
              </span>
            </div>

            <div>
              <label
                htmlFor="plants-count-input"
                className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-emerald-300/80"
              >
                {t.numberOfPlantsLabel}
              </label>
              <input
                id="plants-count-input"
                type="number"
                min={1}
                step={50}
                value={farmContext.numberOfPlants}
                onChange={(e) =>
                  onChangeFarmContext({
                    ...farmContext,
                    numberOfPlants: Math.max(1, Number(e.target.value)),
                  })
                }
                className="mt-1.5 min-h-[42px] w-full rounded-lg border border-emerald-900/80 bg-[#070d0a] px-3 py-2 font-mono text-sm text-emerald-50 tabular-nums focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="growth-stage-input"
                className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-emerald-300/80"
              >
                {t.growthStageInputLabel}
              </label>
              <input
                id="growth-stage-input"
                type="text"
                value={farmContext.growthStage}
                onChange={(e) =>
                  onChangeFarmContext({
                    ...farmContext,
                    growthStage: e.target.value,
                  })
                }
                placeholder="Vegetative / Flowering"
                className="mt-1.5 min-h-[42px] w-full rounded-lg border border-emerald-900/80 bg-[#070d0a] px-3 py-2 text-sm text-emerald-50 focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          {mode === "spray" ? (
            <div className="space-y-3 border-t border-emerald-900/60 pt-3">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="knapsack-size-input"
                    className="font-mono text-[11px] font-semibold uppercase tracking-wider text-emerald-300/80"
                  >
                    {t.knapsackSizeLabel}
                  </label>
                  <div className="flex gap-1.5">
                    {[15, 16, 20].map((size) => (
                      <button
                        key={size}
                        type="button"
                        onClick={() => setKnapsackLitres(size)}
                        className={`rounded px-2.5 py-1 font-mono text-[11px] font-bold tabular-nums transition-colors ${
                          knapsackLitres === size
                            ? "bg-emerald-500 text-slate-950"
                            : "border border-emerald-900 bg-[#070d0a] text-emerald-200 hover:bg-emerald-950"
                        }`}
                      >
                        {size}L
                      </button>
                    ))}
                  </div>
                </div>
                <input
                  id="knapsack-size-input"
                  type="number"
                  min={1}
                  step={0.5}
                  value={knapsackLitres}
                  onChange={(e) => setKnapsackLitres(Number(e.target.value))}
                  className="mt-1.5 min-h-[42px] w-full rounded-lg border border-emerald-900/80 bg-[#070d0a] px-3 py-2 font-mono text-sm text-emerald-50 tabular-nums focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="label-rate-input"
                    className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-emerald-300/80"
                  >
                    {t.labelRateLabel}
                  </label>
                  <div className="mt-1.5 flex gap-2">
                    <input
                      id="label-rate-input"
                      type="number"
                      min={0}
                      step={0.1}
                      value={rateValue}
                      onChange={(e) => setRateValue(Number(e.target.value))}
                      className="min-h-[42px] w-full rounded-lg border border-emerald-900/80 bg-[#070d0a] px-3 py-2 font-mono text-sm text-emerald-50 tabular-nums focus:border-emerald-500 focus:outline-none"
                    />
                    <select
                      aria-label="Rate unit"
                      value={rateUnit}
                      onChange={(e) => setRateUnit(e.target.value as RateUnit)}
                      className="min-h-[42px] rounded-lg border border-emerald-900/80 bg-[#070d0a] px-2.5 py-2 font-mono text-xs text-emerald-100 focus:border-emerald-500 focus:outline-none shrink-0"
                    >
                      <option value="mL/L">mL/L</option>
                      <option value="g/L">g/L</option>
                      <option value="L/ha">L/ha</option>
                      <option value="kg/ha">kg/ha</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="spray-volume-input"
                    className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-emerald-300/80"
                  >
                    {t.sprayVolumeLabel}
                  </label>
                  <input
                    id="spray-volume-input"
                    type="number"
                    min={20}
                    step={10}
                    value={sprayVolumeLPerHa}
                    onChange={(e) =>
                      setSprayVolumeLPerHa(Number(e.target.value))
                    }
                    className="mt-1.5 min-h-[42px] w-full rounded-lg border border-emerald-900/80 bg-[#070d0a] px-3 py-2 font-mono text-sm text-emerald-50 tabular-nums focus:border-emerald-500 focus:outline-none"
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 border-t border-emerald-900/60 pt-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="grams-per-plant-input"
                  className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-emerald-300/80"
                >
                  {t.fertilizerRatePerPlantLabel}
                </label>
                <input
                  id="grams-per-plant-input"
                  type="number"
                  min={0}
                  step={1}
                  value={gramsPerPlant}
                  onChange={(e) => setGramsPerPlant(Number(e.target.value))}
                  className="mt-1.5 min-h-[42px] w-full rounded-lg border border-emerald-900/80 bg-[#070d0a] px-3 py-2 font-mono text-sm text-emerald-50 tabular-nums focus:border-emerald-500 focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="kg-per-ha-input"
                  className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-emerald-300/80"
                >
                  {t.fertilizerRatePerHaLabel}
                </label>
                <input
                  id="kg-per-ha-input"
                  type="number"
                  min={0}
                  step={5}
                  value={kgPerHa}
                  onChange={(e) => setKgPerHa(Number(e.target.value))}
                  className="mt-1.5 min-h-[42px] w-full rounded-lg border border-emerald-900/80 bg-[#070d0a] px-3 py-2 font-mono text-sm text-emerald-50 tabular-nums focus:border-emerald-500 focus:outline-none"
                />
              </div>
            </div>
          )}
        </section>

        {/* Right: Calculated Outputs, BEE Micro-Compressor Dial, Calculation Steps & Ask BEE */}
        <section className="space-y-4 rounded-xl border border-emerald-900/60 bg-[#0d1712] p-5 lg:col-span-6">
          {mode === "spray" ? (
            <>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-emerald-600/50 bg-[#070d0a] p-4">
                  <div className="font-mono text-[11px] uppercase tracking-wider text-emerald-300/80">
                    {t.mixPerTank}
                  </div>
                  <div className="mt-1.5 font-mono text-2xl font-bold text-emerald-400 tabular-nums">
                    {sprayCalc.productPerTank.toFixed(1)}{" "}
                    <span className="text-base">{sprayCalc.productUnit}</span>
                  </div>
                  <div className="mt-1 text-xs text-emerald-200/80 tabular-nums">
                    + {knapsackLitres} L ({sprayCalc.localApprox})
                  </div>
                </div>

                <div className="rounded-xl border border-emerald-600/50 bg-[#070d0a] p-4">
                  <div className="font-mono text-[11px] uppercase tracking-wider text-emerald-300/80">
                    {t.tanksNeeded}
                  </div>
                  <div className="mt-1.5 font-mono text-2xl font-bold text-emerald-50 tabular-nums">
                    {sprayCalc.exactTanks.toFixed(2)}{" "}
                    <span className="text-sm font-normal text-emerald-300">
                      ({sprayCalc.wholeTanks} fills)
                    </span>
                  </div>
                  <div className="mt-1 text-xs text-emerald-200/80 tabular-nums">
                    {sprayCalc.totalSprayLitres.toFixed(1)} L total water
                  </div>
                </div>
              </div>

              {/* BEE Micro-Compressor Dial 1-5 */}
              <div className="space-y-3 rounded-xl border border-emerald-900/70 bg-[#070d0a] p-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-emerald-100">
                    <Gauge className="h-4 w-4 text-amber-400" />
                    <span>{t.dialSetting}</span>
                  </div>
                  <span className="rounded bg-amber-500/20 px-2.5 py-0.5 font-mono text-xs font-bold text-amber-300 tabular-nums">
                    DIAL {dialSetting} / 5
                  </span>
                </div>

                <div className="grid grid-cols-5 gap-2">
                  {[1, 2, 3, 4, 5].map((level) => (
                    <button
                      key={level}
                      type="button"
                      onClick={() => setDialSetting(level)}
                      className={`min-h-[44px] rounded-lg border font-mono text-sm font-bold tabular-nums transition-colors ${
                        dialSetting === level
                          ? "border-amber-400 bg-amber-400 text-slate-950"
                          : "border-emerald-900/70 bg-[#0d1712] text-emerald-200 hover:bg-emerald-950"
                      }`}
                    >
                      {level}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-3 gap-2 border-t border-emerald-900/60 pt-2.5 text-xs">
                  <div>
                    <div className="font-mono text-[10px] text-emerald-300/70">
                      PRESSURE
                    </div>
                    <div className="font-semibold text-emerald-100">
                      {sprayCalc.dial.psi}
                    </div>
                  </div>
                  <div>
                    <div className="font-mono text-[10px] text-emerald-300/70">
                      DROPLETS
                    </div>
                    <div className="font-semibold text-emerald-100">
                      {sprayCalc.dial.micron}
                    </div>
                  </div>
                  <div>
                    <div className="font-mono text-[10px] text-emerald-300/70">
                      FLOW
                    </div>
                    <div className="font-semibold text-emerald-100">
                      {sprayCalc.dial.flow}
                    </div>
                  </div>
                </div>
                <div className="text-xs font-semibold text-emerald-300">
                  {sprayCalc.dial.mode}
                </div>
              </div>
            </>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-emerald-600/50 bg-[#070d0a] p-4">
                <div className="font-mono text-[11px] uppercase tracking-wider text-emerald-300/80">
                  {t.dosePerPlant}
                </div>
                <div className="mt-1.5 font-mono text-2xl font-bold text-emerald-400 tabular-nums">
                  {gramsPerPlant} g
                </div>
                <div className="mt-1 text-xs text-emerald-200/80 tabular-nums">
                  ≈ {fertCalc.bottleCapsPerPlant.toFixed(1)} bottle caps ·{" "}
                  {fertCalc.totalByPlantsKg.toFixed(1)} kg (
                  {farmContext.numberOfPlants.toLocaleString()} plants)
                </div>
              </div>

              <div className="rounded-xl border border-emerald-600/50 bg-[#070d0a] p-4">
                <div className="font-mono text-[11px] uppercase tracking-wider text-emerald-300/80">
                  {t.totalFertilizerNeeded} ({farmContext.sectorAreaHa.toFixed(2)}{" "}
                  ha)
                </div>
                <div className="mt-1.5 font-mono text-2xl font-bold text-emerald-50 tabular-nums">
                  {fertCalc.totalByAreaKg.toFixed(1)} kg
                </div>
                <div className="mt-1 font-mono text-xs text-amber-300 tabular-nums">
                  = {fertCalc.bagsByArea.toFixed(2)} × {t.bagsNeededLabel}
                </div>
              </div>
            </div>
          )}

          <div className="rounded-lg border border-amber-500/30 bg-amber-950/25 px-3.5 py-2.5 text-xs leading-relaxed text-amber-100">
            {t.localMeasureNote}
          </div>

          <div className="space-y-2.5 rounded-xl border border-emerald-900/60 bg-[#070d0a] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-emerald-300">
                <Calculator className="h-4 w-4 text-emerald-400" />
                <span>{t.calculationSteps}</span>
              </div>
              <VoiceButton
                text={activeStepsText}
                language={language}
                isOnline={isOnline}
                compact
              />
            </div>
            <div className="space-y-1.5 font-mono text-xs leading-relaxed text-emerald-100/90 tabular-nums">
              {(mode === "spray" ? sprayCalc.steps : fertCalc.steps).map(
                (step, idx) => (
                  <div key={idx}>{step}</div>
                )
              )}
            </div>
          </div>

          <SafetyBanner language={language} />

          <AskBeeAssistant
            language={language}
            isOnline={isOnline}
            activeScan={activeScan}
            farmContext={farmContext}
            glossary={glossary}
            compactHeader
          />
        </section>
      </div>

      {/* Offline Crop Problem Codex */}
      <section
        id="crop-problem-codex-section"
        className="space-y-4 rounded-xl border border-emerald-900/60 bg-[#0d1712] p-5"
      >
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-emerald-400" />
              <h3 className="font-display text-base font-bold text-emerald-50">
                {t.codexTitle}
              </h3>
            </div>
            <p className="mt-0.5 text-xs text-emerald-200/75">
              {t.codexSubtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {CODEX_CROPS.map((crop) => (
              <button
                key={crop}
                type="button"
                onClick={() => setCodexCropFilter(crop)}
                className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                  codexCropFilter === crop
                    ? "border-emerald-400 bg-emerald-500 text-slate-950"
                    : "border-emerald-900/70 bg-[#070d0a] text-emerald-200 hover:bg-emerald-950"
                }`}
              >
                {crop}
              </button>
            ))}
          </div>
        </div>

        <SymptomMatcher
          language={language}
          isOnline={isOnline}
          onSelectProtocol={onLoadCodexProtocol}
        />

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filteredCodex.map((protocol) => {
            const chunks = buildSpeechChunks(
              codexToDiagnosis(protocol, language),
              language
            );
            return (
              <div
                key={protocol.id}
                className="flex flex-col justify-between space-y-3 rounded-xl border border-emerald-900/60 bg-[#070d0a] p-4"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                    <span>
                      {protocol.crop} ·{" "}
                      {protocol.application_mode === "fertilizer"
                        ? t.fertilizerModeBadge
                        : t.sprayModeBadge}
                    </span>
                    <span className="text-amber-300">
                      {formatProblemType(protocol.problem_type, language)}
                    </span>
                  </div>

                  <h4 className="font-display text-sm font-bold text-emerald-50">
                    {protocol.problem_name[language]}
                  </h4>

                  <p className="text-xs leading-relaxed text-emerald-100/90">
                    {protocol.active_ingredient_and_brands[language]}
                  </p>

                  <div className="space-y-1 font-mono text-[11px] text-emerald-200/85 tabular-nums">
                    <div>
                      {t.dosePerPlant}: {protocol.dose_per_plant[language]}
                    </div>
                    <div>
                      {t.dosePerHectare}: {protocol.dose_per_hectare[language]}
                    </div>
                    {protocol.application_mode === "spray" && (
                      <div>
                        {t.dosePer15L}: {protocol.dose_per_15l_knapsack[language]}
                      </div>
                    )}
                  </div>

                  <div className="text-xs text-emerald-200/80">
                    <span className="font-semibold text-emerald-400">
                      {t.organicAltLabel}:
                    </span>{" "}
                    {protocol.organic_or_cheaper_alternative[language]}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px]">
                    <span className="font-mono font-bold text-amber-300 tabular-nums">
                      {protocol.estimated_cost_ngn[language]}
                    </span>
                    <span className="text-emerald-300/75">
                      {protocol.where_to_buy[language]}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-emerald-900/60 pt-3">
                  <VoiceButton
                    chunks={chunks}
                    language={language}
                    isOnline={isOnline}
                    compact
                  />
                  <button
                    type="button"
                    onClick={() => onLoadCodexProtocol(protocol)}
                    className="inline-flex min-h-[38px] items-center rounded-lg bg-emerald-500 px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400 whitespace-nowrap"
                  >
                    {t.loadProtocolBtn}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <SafetyBanner language={language} />
      </section>
    </div>
  );
}
