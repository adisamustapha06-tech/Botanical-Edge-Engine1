import { jsPDF } from "jspdf";
import type { FarmProfile, ScanRecord } from "../types/bee";
import type {
  FarmRecordBookState,
  PlotHistoryEntry,
} from "../types/records";

export function getCurrentSeasonLabel(date = new Date()): string {
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  if (month >= 4 && month <= 10) return `${year} Wet Season`;
  return `${year} Dry Season`;
}

export function getDefaultRecordsState(farms: FarmProfile[]): FarmRecordBookState {
  return {
    extendedFarms: farms.map((f) => ({
      farmId: f.id,
      name: f.name,
      state: "Oyo",
      lga: "Akinyele",
      community: "",
      totalAreaHa: f.areaUnit === "m2" ? f.totalAreaValue / 10000 : f.totalAreaValue,
      landType: "owned",
      soilType: "Loamy",
      waterSource: "rain",
      contacts: [],
      plots: f.sectors.map((s) => ({
        sectorId: s.sectorId,
        areaHa: s.areaHa,
        currentCrop: s.crop && s.crop !== "Auto" ? s.crop : f.crop === "Auto" ? "Maize" : f.crop,
        lastCrop: "None recorded",
      })),
    })),
    cropCycles: [],
    plotHistory: [],
    soilRecords: [],
    inputs: [],
    treatments: [],
    moneyRecords: [],
    loans: [],
    labourTasks: [],
    equipment: [],
    weatherEvents: [],
    livestockEnabled: false,
    livestock: [],
    financeLock: {
      enabled: false,
      biometricEnabled: false,
    },
    autoBackupEnabled: true,
    lastBackupAt: undefined,
    lastSyncAt: undefined,
  };
}

const CROP_FAMILIES: Record<string, string> = {
  maize: "cereal",
  rice: "cereal",
  cassava: "root",
  yam: "root",
  tomato: "solanaceae",
  pepper: "solanaceae",
  plantain: "fruit",
  cocoa: "tree",
};

/**
 * Generates plain-language crop rotation suggestions for a plot based on its
 * recorded history. Always phrased honestly as a suggestion.
 */
export function generateCropRotationAdvice(
  plotHistory: PlotHistoryEntry[],
  plotId: string
): string | null {
  const entries = plotHistory
    .filter((h) => h.plotId.toLowerCase() === plotId.toLowerCase())
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  if (entries.length < 2) return null;

  const latestCrop = entries[0].crop.trim();
  const secondCrop = entries[1].crop.trim();
  const latestLower = latestCrop.toLowerCase();
  const secondLower = secondCrop.toLowerCase();

  if (latestLower === secondLower) {
    if (CROP_FAMILIES[latestLower] === "cereal") {
      return `Suggestion: ${latestCrop} was grown on ${plotId} for 2+ seasons. Consider rotating with a legume (cowpea, soybean, or groundnut) next to rebuild soil nitrogen.`;
    }
    if (CROP_FAMILIES[latestLower] === "solanaceae") {
      return `Suggestion: ${latestCrop} was grown on ${plotId} repeatedly. Rotate with maize, beans, or yam next season to lower blight and wilt pressure.`;
    }
    return `Suggestion: ${latestCrop} was grown on ${plotId} for 2+ seasons. Consider rotating with a different crop family next season to protect soil health.`;
  }

  return null;
}

export function generateFarmInsights(
  state: FarmRecordBookState,
  scans: ScanRecord[]
): string[] {
  const tips: string[] = [];
  const expenses = state.moneyRecords.filter((m) => m.type === "expense");

  if (expenses.length > 0) {
    const byCat: Record<string, number> = {};
    for (const e of expenses) {
      byCat[e.category] = (byCat[e.category] ?? 0) + e.amountNgn;
    }
    const top = Object.entries(byCat).sort((a, b) => b[1] - a[1])[0];
    if (top) {
      const label = top[0].replace("_", " ");
      tips.push(
        `Suggestion: ${label.charAt(0).toUpperCase() + label.slice(1)} is your biggest cost so far (₦${Math.round(top[1]).toLocaleString()}). Compare bulk or cooperative buying to save.`
      );
    }
  }

  const lowStock = state.inputs.filter(
    (i) => i.stockOnHand <= i.lowStockThreshold
  );
  if (lowStock.length > 0) {
    tips.push(
      `Suggestion: ${lowStock.length} input item${lowStock.length === 1 ? " is" : "s are"} running low (${lowStock[0].name}). Restock before your next spray or planting window.`
    );
  }

  const soonMs = Date.now() + 30 * 24 * 60 * 60 * 1000;
  const expiring = state.inputs.filter((i) => {
    if (!i.batchOrExpiryDate) return false;
    const t = new Date(i.batchOrExpiryDate).getTime();
    return Number.isFinite(t) && t <= soonMs && i.stockOnHand > 0;
  });
  if (expiring.length > 0) {
    tips.push(
      `Suggestion: Check expiry date for ${expiring[0].name} (${expiring[0].batchOrExpiryDate}). Never use expired farm chemicals.`
    );
  }

  const overdueLoans = state.loans.filter(
    (l) =>
      l.repaidNgn < l.amountNgn &&
      l.dueDate &&
      new Date(l.dueDate).getTime() <= Date.now() + 7 * 24 * 60 * 60 * 1000
  );
  if (overdueLoans.length > 0) {
    tips.push(
      `Suggestion: ${overdueLoans.length} credit/loan record${overdueLoans.length === 1 ? " is" : "s are"} due within 7 days. Review Money & Loans.`
    );
  }

  const activeProblems = scans.filter(
    (s) => !s.isDemo && s.status === "unresolved" && !s.diagnosis.is_unclear
  ).length;
  if (activeProblems > 0) {
    tips.push(
      `Suggestion: ${activeProblems} scan problem${activeProblems === 1 ? " is" : "s are"} still marked unresolved. Log a treatment or rescan after spraying.`
    );
  }

  if (tips.length === 0) {
    tips.push(
      "Suggestion: Add your crop cycles, purchases, and expenses to unlock automatic cost and rotation suggestions."
    );
  }

  return tips;
}

export async function hashPinCode(pin: string): Promise<string> {
  const clean = pin.trim();
  if (
    typeof crypto !== "undefined" &&
    crypto.subtle &&
    typeof TextEncoder !== "undefined"
  ) {
    try {
      const data = new TextEncoder().encode(`bee_farm_lock_v1:${clean}`);
      const digest = await crypto.subtle.digest("SHA-256", data);
      return Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");
    } catch {
      // Fallback below
    }
  }
  return `fb_${clean.split("").reduce((h, c) => ((h * 31 + c.charCodeAt(0)) >>> 0), 7)}`;
}

export function exportSeasonSummaryPdf(
  state: FarmRecordBookState,
  farmName: string,
  periodLabel: string
): void {
  const doc = new jsPDF();
  let y = 18;
  doc.setFontSize(16);
  doc.text(`BEE Farm Records — Season Summary`, 14, y);
  y += 8;
  doc.setFontSize(11);
  doc.text(`Farm: ${farmName}   |   Period: ${periodLabel}`, 14, y);
  y += 6;
  doc.text(`Generated: ${new Date().toLocaleDateString()}`, 14, y);
  y += 10;

  const totalIn = state.moneyRecords
    .filter((m) => m.type === "income")
    .reduce((s, m) => s + m.amountNgn, 0);
  const totalOut = state.moneyRecords
    .filter((m) => m.type === "expense")
    .reduce((s, m) => s + m.amountNgn, 0);
  const profit = totalIn - totalOut;

  doc.setFontSize(12);
  doc.text("Financial Overview", 14, y);
  y += 7;
  doc.setFontSize(10);
  doc.text(`Total Income: NGN ${Math.round(totalIn).toLocaleString()}`, 16, y);
  y += 6;
  doc.text(`Total Expenses: NGN ${Math.round(totalOut).toLocaleString()}`, 16, y);
  y += 6;
  doc.text(`Profit / Loss: NGN ${Math.round(profit).toLocaleString()}`, 16, y);
  y += 10;

  doc.setFontSize(12);
  doc.text(`Crop Cycles (${state.cropCycles.length})`, 14, y);
  y += 7;
  doc.setFontSize(10);
  if (state.cropCycles.length === 0) {
    doc.text("No crop cycles logged yet.", 16, y);
    y += 6;
  } else {
    for (const c of state.cropCycles.slice(0, 12)) {
      doc.text(
        `- ${c.crop} (${c.plotId}, ${c.season}) | ${c.status}${c.yieldQty ? ` | Yield: ${c.yieldQty} ${c.yieldUnit || ""}` : ""}`,
        16,
        y
      );
      y += 6;
      if (y > 270) {
        doc.addPage();
        y = 18;
      }
    }
  }

  y += 4;
  doc.setFontSize(12);
  doc.text(`Treatments Recorded (${state.treatments.length})`, 14, y);
  y += 7;
  doc.setFontSize(10);
  for (const tr of state.treatments.slice(0, 10)) {
    doc.text(
      `- ${tr.date}: ${tr.inputName} (${tr.quantityUsed} ${tr.unit}) on ${tr.plotId} — ${tr.crop}`,
      16,
      y
    );
    y += 6;
    if (y > 270) {
      doc.addPage();
      y = 18;
    }
  }

  doc.save(`bee-season-summary-${new Date().toISOString().slice(0, 10)}.pdf`);
}

export function exportBankStatementPdf(
  state: FarmRecordBookState,
  farmName: string,
  periodLabel: string
): void {
  const doc = new jsPDF();
  let y = 18;
  doc.setFontSize(15);
  doc.text("Farm Financial Statement (Bank / Co-op / Grant Copy)", 14, y);
  y += 8;
  doc.setFontSize(10);
  doc.text(`Farm: ${farmName}  |  Period: ${periodLabel}  |  Date: ${new Date().toLocaleDateString()}`, 14, y);
  y += 10;

  const totalIn = state.moneyRecords
    .filter((m) => m.type === "income")
    .reduce((s, m) => s + m.amountNgn, 0);
  const totalOut = state.moneyRecords
    .filter((m) => m.type === "expense")
    .reduce((s, m) => s + m.amountNgn, 0);
  const borrowedBal = state.loans
    .filter((l) => l.direction === "borrowed")
    .reduce((s, l) => s + Math.max(0, l.amountNgn - l.repaidNgn), 0);
  const owedToMe = state.loans
    .filter((l) => l.direction === "owed_to_me")
    .reduce((s, l) => s + Math.max(0, l.amountNgn - l.repaidNgn), 0);

  doc.text(`Income: NGN ${Math.round(totalIn).toLocaleString()}`, 14, y);
  doc.text(`Expenses: NGN ${Math.round(totalOut).toLocaleString()}`, 80, y);
  doc.text(`Net: NGN ${Math.round(totalIn - totalOut).toLocaleString()}`, 146, y);
  y += 7;
  doc.text(`Loans Owed: NGN ${Math.round(borrowedBal).toLocaleString()}`, 14, y);
  doc.text(`Receivables (Buyers Owe): NGN ${Math.round(owedToMe).toLocaleString()}`, 80, y);
  y += 10;

  doc.setFontSize(11);
  doc.text("Ledger Entries", 14, y);
  y += 6;
  doc.setFontSize(9);
  for (const m of state.moneyRecords.slice(0, 40)) {
    const line = `${m.date} | ${m.type.toUpperCase()} | ${m.category} | ${m.crop || "-"} | NGN ${Math.round(m.amountNgn).toLocaleString()}${m.isEstimate ? " (est)" : ""} | ${m.description}`;
    doc.text(line.slice(0, 105), 14, y);
    y += 5;
    if (y > 275) {
      doc.addPage();
      y = 18;
    }
  }

  y += 6;
  doc.setFontSize(8);
  doc.text(
    "Note: Self-recorded farmer ledger generated offline by BEE. Verify receipts for formal credit underwriting.",
    14,
    Math.min(y, 285)
  );
  doc.save(`bee-bank-statement-${new Date().toISOString().slice(0, 10)}.pdf`);
}

export function exportRecordsCsv(state: FarmRecordBookState): void {
  const lines: string[] = [
    "Section,Date,Type/Category,Plot/Crop,Description,Amount/Qty,Unit,Estimate",
  ];
  for (const m of state.moneyRecords) {
    lines.push(
      `Money,${m.date},${m.type}:${m.category},${m.plotId || ""} ${m.crop || ""},"${(m.description || "").replace(/"/g, '""')}",${m.amountNgn},NGN,${m.isEstimate ? "yes" : "no"}`
    );
  }
  for (const i of state.inputs) {
    lines.push(
      `Input,${i.purchaseDate},${i.category},${i.name},"Supplier: ${i.supplier}",${i.stockOnHand},${i.unit},${i.isEstimate ? "yes" : "no"}`
    );
  }
  for (const c of state.cropCycles) {
    lines.push(
      `Crop,${c.plantedDate},${c.status},${c.plotId} ${c.crop},"${c.season}",${c.yieldQty ?? ""},${c.yieldUnit ?? ""},${c.isEstimate ? "yes" : "no"}`
    );
  }
  for (const l of state.loans) {
    lines.push(
      `Loan,${l.date},${l.direction},${l.counterparty},"Due ${l.dueDate}",${l.amountNgn - l.repaidNgn},NGN balance,${l.isEstimate ? "yes" : "no"}`
    );
  }

  const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `bee-farm-records-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export function downloadBackupJson(state: FarmRecordBookState): void {
  const payload = {
    app: "BEE v2.4 Farm Records",
    exportedAt: new Date().toISOString(),
    data: state,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `bee-records-backup-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export function parseBackupJson(text: string): FarmRecordBookState | null {
  try {
    const parsed = JSON.parse(text) as { data?: FarmRecordBookState } | FarmRecordBookState;
    const candidate = "data" in parsed && parsed.data ? parsed.data : (parsed as FarmRecordBookState);
    if (!candidate || !Array.isArray(candidate.moneyRecords) || !Array.isArray(candidate.cropCycles)) {
      return null;
    }
    return candidate;
  } catch {
    return null;
  }
}
