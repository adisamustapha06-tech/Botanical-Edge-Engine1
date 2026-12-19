import { jsPDF } from "jspdf";
import type { CropOption, LanguageCode, ScanRecord } from "../types/bee";
import type { CropDossierRecord, CropTreatmentMethod } from "../types/cropRecord";
import { CROP_RECORD_COPY } from "../data/cropRecordI18n";

export function getDaysSincePlanting(plantingDate: string, endDate?: string): number {
  const start = new Date(plantingDate).getTime();
  const end = endDate ? new Date(endDate).getTime() : Date.now();
  if (!Number.isFinite(start) || !Number.isFinite(end)) return 0;
  return Math.max(0, Math.floor((end - start) / 86_400_000));
}

export function estimateGrowthStage(
  crop: Exclude<CropOption, "Auto">,
  daysSincePlanting: number
): string {
  if (daysSincePlanting <= 7) return "Germination / Emergence";
  if (crop === "Tomato" || crop === "Pepper") {
    if (daysSincePlanting <= 25) return "Seedling / Transplant";
    if (daysSincePlanting <= 50) return "Vegetative";
    if (daysSincePlanting <= 75) return "Flowering & Fruit Set";
    return "Fruiting / Harvest";
  }
  if (crop === "Cassava" || crop === "Yam") {
    if (daysSincePlanting <= 45) return "Sprouting / Early Growth";
    if (daysSincePlanting <= 120) return "Vegetative Canopy";
    if (daysSincePlanting <= 210) return "Tuber Bulking";
    return "Maturity / Harvest";
  }
  if (crop === "Cocoa" || crop === "Plantain") {
    if (daysSincePlanting <= 90) return "Establishment";
    if (daysSincePlanting <= 240) return "Vegetative Growth";
    return "Flowering / Fruiting";
  }
  // Maize, Rice, Other
  if (daysSincePlanting <= 21) return "Seedling";
  if (daysSincePlanting <= 50) return "Vegetative";
  if (daysSincePlanting <= 75) return "Flowering / Tasseling";
  return "Grain Fill / Maturity";
}

export function addDaysToDate(dateStr: string, days: number): string {
  const base = new Date(dateStr);
  if (!Number.isFinite(base.getTime())) return "";
  base.setDate(base.getDate() + Math.max(0, Math.round(days)));
  return base.toISOString().slice(0, 10);
}

/**
 * Extracts explicit pre-harvest interval days ONLY if written clearly as a number
 * in the scan's label string (e.g. "7 days", "14-day"). Never guesses.
 */
export function parsePhiDaysFromText(text?: string): number | null {
  if (!text) return null;
  const lower = text.toLowerCase();
  if (
    lower.includes("n/a") ||
    lower.includes("unknown") ||
    lower.includes("check label") ||
    lower.includes("not applicable") ||
    lower.includes("no waiting")
  ) {
    return null;
  }
  const match = lower.match(/\b(\d{1,3})\s*(?:-\s*\d{1,3}\s*)?day/);
  if (!match) return null;
  const num = Number(match[1]);
  return Number.isFinite(num) && num >= 0 && num <= 180 ? num : null;
}

/**
 * Parses active ingredient and first suggested brand from BEE's combined
 * `active_ingredient_and_brands` field without inventing products.
 */
export function splitIngredientAndBrand(raw?: string): {
  activeIngredient: string;
  brandUsed: string;
} {
  if (!raw || raw === "N/A") return { activeIngredient: "", brandUsed: "" };
  const parts = raw.split(/\be\.g\.?\b|\(/i);
  const activeIngredient = (parts[0] || raw).replace(/[,:;.\s]+$/, "").trim();
  const rest = (parts[1] || "").replace(/[()]/g, "").trim();
  const brandUsed = rest.split(",")[0]?.trim() || "";
  return { activeIngredient, brandUsed };
}

export function mapMethodFromScan(raw?: string): CropTreatmentMethod {
  const s = (raw || "").toLowerCase();
  if (s.includes("broadcast")) return "broadcast";
  if (s.includes("side")) return "side-dress";
  if (s.includes("ring")) return "ring";
  if (s.includes("foliar")) return "foliar";
  return "spray";
}

export function findLatestProblemScanForRecord(
  record: CropDossierRecord,
  scans: ScanRecord[]
): ScanRecord | null {
  const realScans = scans.filter(
    (s) =>
      !s.isDemo &&
      s.source !== "codex" &&
      !s.diagnosis.is_unclear &&
      s.diagnosis.problem_type !== "healthy"
  );
  const exact = realScans.find(
    (s) =>
      s.sectorId.toLowerCase() === record.sectorId.toLowerCase() &&
      (s.diagnosis.crop_identified.toLowerCase() === record.crop.toLowerCase() ||
        s.cropSelected.toLowerCase() === record.crop.toLowerCase())
  );
  if (exact) return exact;
  return (
    realScans.find(
      (s) =>
        s.diagnosis.crop_identified.toLowerCase() === record.crop.toLowerCase() ||
        s.cropSelected.toLowerCase() === record.crop.toLowerCase()
    ) ?? null
  );
}

export function buildTreatmentSummary(record: CropDossierRecord) {
  const problems = Array.from(
    new Set(record.treatments.map((t) => t.problemName.trim()).filter(Boolean))
  );
  const products = Array.from(
    new Set(
      record.treatments
        .map((t) => t.brandUsed || t.activeIngredient)
        .filter(Boolean)
    )
  );
  const qtyByProduct = new Map<string, number>();
  for (const t of record.treatments) {
    const key = `${t.brandUsed || t.activeIngredient} (${t.unit})`;
    qtyByProduct.set(key, +( (qtyByProduct.get(key) ?? 0) + t.quantity ).toFixed(2));
  }
  const outcomes = {
    recovered: record.treatments.filter((t) => t.outcome === "Recovered").length,
    improving: record.treatments.filter((t) => t.outcome === "Improving").length,
    notImproving: record.treatments.filter((t) => t.outcome === "Not improving").length,
    monitoring: record.treatments.filter((t) => !t.outcome).length,
  };
  return {
    problems,
    products,
    totalQuantities: Array.from(qtyByProduct.entries()),
    outcomes,
  };
}

export function buildPlainReportText(
  record: CropDossierRecord,
  language: LanguageCode
): string {
  const copy = CROP_RECORD_COPY[language];
  const days = getDaysSincePlanting(record.plantingDate, record.harvest?.harvestDate);
  const stage = record.manualGrowthStage || estimateGrowthStage(record.crop, days);
  const lines: string[] = [
    `${copy.compiledReportTitle}: ${record.crop}${record.variety ? ` (${record.variety})` : ""}`,
    `${copy.farmLabel}: ${record.farmName} | ${copy.sectorLabel}: ${record.sectorId}`,
    `${copy.plantingDateLabel}: ${record.plantingDate} (${copy.dayLabel} ${days}) | ${copy.stageLabel}: ${stage}`,
    `${copy.sizeModeArea}/${copy.sizeModePlants}: ${record.sizeValue} ${record.sizeMode === "area" ? record.areaUnit || "ha" : "plants"}`,
    `${copy.seedSourceLabel}: ${record.seedSource || "-"} | ${copy.soilTypeLabel}: ${record.soilType || "-"} | ${copy.waterSourceLabel}: ${copy.waterSources[record.waterSource]}`,
    "",
    `--- ${copy.reportLabels.growingTimeline} ---`,
  ];

  if (record.activities.length === 0) {
    lines.push(copy.reportLabels.noneRecorded);
  } else {
    for (const a of record.activities) {
      lines.push(`• ${a.date} - ${copy.activities[a.type]}: ${a.notes || "-"}`);
    }
  }

  lines.push("", `--- ${copy.reportLabels.chemicalsAndFertilizers} ---`);
  if (record.treatments.length === 0) {
    lines.push(copy.reportLabels.noneRecorded);
  } else {
    for (const tr of record.treatments) {
      const phiLine = tr.safeHarvestDate
        ? `${copy.phiWarningPrefix} ${tr.safeHarvestDate} (${tr.phiDays}d)`
        : copy.noPhiRecorded;
      lines.push(
        `• ${tr.date} | ${tr.problemName} | ${tr.activeIngredient}${tr.brandUsed ? ` (${tr.brandUsed})` : ""} | ${tr.quantity} ${tr.unit} (${copy.methods[tr.method]}) | ${tr.outcome || "Monitoring"} | ${phiLine}`
      );
    }
  }

  if (record.harvest) {
    lines.push(
      "",
      `--- ${copy.reportLabels.harvestSummary} ---`,
      `${copy.harvestDateLabel}: ${record.harvest.harvestDate} | ${copy.harvestQtyLabel}: ${record.harvest.quantity} ${record.harvest.unit} | ${copy.harvestQualityLabel}: ${record.harvest.quality}`
    );
  }
  return lines.join("\n");
}

export function exportCropReportPdf(
  record: CropDossierRecord,
  language: LanguageCode
): void {
  const copy = CROP_RECORD_COPY[language];
  const doc = new jsPDF();
  const text = buildPlainReportText(record, language);
  const lines = doc.splitTextToSize(text, 180) as string[];
  let y = 18;
  doc.setFontSize(14);
  doc.text(`BEE - ${copy.compiledReportTitle}`, 14, y);
  y += 10;
  doc.setFontSize(10);
  for (const line of lines) {
    if (y > 278) {
      doc.addPage();
      y = 18;
    }
    doc.text(line, 14, y);
    y += 6;
  }
  doc.save(
    `bee-crop-record-${record.crop.toLowerCase()}-${record.sectorId.toLowerCase()}-${new Date().toISOString().slice(0, 10)}.pdf`
  );
}

export function downloadCropRecordsBackup(records: CropDossierRecord[]): void {
  const payload = {
    app: "BEE Crop Records",
    exportedAt: new Date().toISOString(),
    records,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `bee-crop-records-backup-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export function parseCropRecordsBackup(raw: string): CropDossierRecord[] | null {
  try {
    const parsed = JSON.parse(raw) as
      | { records?: CropDossierRecord[] }
      | CropDossierRecord[];
    const list = Array.isArray(parsed) ? parsed : parsed.records;
    if (!Array.isArray(list)) return null;
    if (list.some((item) => !item || typeof item.id !== "string" || !item.crop)) {
      return null;
    }
    return list;
  } catch {
    return null;
  }
}
