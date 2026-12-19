import { jsPDF } from "jspdf";
import type {
  FarmProfile,
  LanguageCode,
  ScanRecord,
  TeamWorker,
} from "../types/bee";
import {
  computeFarmSummaryStats,
  formatAreaPair,
  getSectorScans,
} from "./farmHelpers";

export function exportSeasonReportPdf(params: {
  farm: FarmProfile;
  scans: ScanRecord[];
  workers: TeamWorker[];
  language: LanguageCode;
}): void {
  const { farm, scans, workers } = params;
  const stats = computeFarmSummaryStats(farm, scans);
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 42;
  let y = 48;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - 48) {
      doc.addPage();
      y = 48;
    }
  };

  // Header
  doc.setFillColor(7, 13, 10);
  doc.rect(0, 0, pageWidth, 86, "F");
  doc.setTextColor(16, 185, 129);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.text("BEE v2.4 · BOTANICAL EDGE ENGINE · SEASON REPORT", margin, 32);

  doc.setTextColor(236, 253, 245);
  doc.setFontSize(18);
  doc.text(farm.name || "Farm Season Report", margin, 56);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(167, 243, 208);
  doc.text(
    `Generated: ${new Date().toLocaleString()} · Planting Date: ${farm.plantingDate || "Not set"} · Primary Crop: ${farm.crop}`,
    margin,
    74
  );

  y = 112;

  // Farm Totals Section
  doc.setTextColor(15, 23, 42);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("Farm Totals & Performance", margin, y);
  y += 18;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  const summaryLines = [
    `Total Farm Area: ${formatAreaPair(stats.totalFarmHa, farm.areaUnit)}`,
    `Area Scanned: ${formatAreaPair(stats.areaScannedHa, farm.areaUnit)}`,
    `Area With Active Problems: ${formatAreaPair(stats.areaWithProblemsHa, farm.areaUnit)}`,
    `Estimated Input Cost: NGN ${stats.estimatedInputCostNgn.toLocaleString()} (estimate, prices vary by market)`,
    `Recovery Rate: ${
      stats.recoveryRatePercent === null
        ? "No follow-up rescans yet"
        : `${stats.recoveryRatePercent.toFixed(0)}% (${stats.rescansRecovered}/${stats.rescansTotal} rescans recovered)`
    }`,
  ];

  for (const line of summaryLines) {
    ensureSpace(16);
    doc.text(line, margin, y);
    y += 16;
  }

  y += 10;

  // Sector Breakdown
  ensureSpace(40);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("Sector Status & Inputs Used", margin, y);
  y += 18;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  if (farm.sectors.length === 0) {
    doc.text("No sectors added to this farm yet.", margin, y);
    y += 16;
  } else {
    for (const sector of farm.sectors) {
      ensureSpace(44);
      const secScans = getSectorScans(scans, sector.sectorId);
      const status = stats.sectorStatuses[sector.sectorId] || "grey";
      const statusWord =
        status === "green"
          ? "Healthy"
          : status === "amber"
            ? "Improving / Low Risk"
            : status === "red"
              ? "Active Problem"
              : "Not Scanned";
      const latest = secScans[0];
      const assignedWorker = workers.find((w) =>
        w.assignedSectorIds.includes(sector.sectorId)
      );

      doc.setFont("helvetica", "bold");
      doc.text(
        `${sector.sectorId} (${sector.crop || farm.crop}, ${sector.areaHa.toFixed(2)} ha) — ${statusWord}`,
        margin,
        y
      );
      y += 14;
      doc.setFont("helvetica", "normal");

      const detail = latest
        ? `Latest: ${latest.diagnosis.problem_name} | Status: ${latest.status} | Qty: ${
            latest.diagnosis.application_mode === "fertilizer"
              ? latest.diagnosis.dose_per_hectare || latest.diagnosis.dose_per_plant
              : latest.diagnosis.dose_per_15l_knapsack || latest.diagnosis.dose_per_hectare
          }`
        : "No field scans recorded yet.";
      const wrappedDetail = doc.splitTextToSize(detail, pageWidth - margin * 2);
      doc.text(wrappedDetail, margin + 8, y);
      y += wrappedDetail.length * 12;

      if (assignedWorker || latest?.scannedByName || latest?.treatedByName) {
        const teamLine = [
          assignedWorker ? `Assigned: ${assignedWorker.name}` : "",
          latest?.scannedByName ? `Scanned by: ${latest.scannedByName}` : "",
          latest?.treatedByName ? `Treated by: ${latest.treatedByName}` : "",
        ]
          .filter(Boolean)
          .join(" · ");
        if (teamLine) {
          doc.text(teamLine, margin + 8, y);
          y += 12;
        }
      }
      y += 6;
    }
  }

  y += 10;

  // Team Roster
  ensureSpace(40);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("Field Team Activity", margin, y);
  y += 18;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  if (workers.length === 0) {
    doc.text("No team workers added yet.", margin, y);
    y += 16;
  } else {
    for (const worker of workers) {
      ensureSpace(20);
      const scannedCount = scans.filter(
        (s) => !s.isDemo && s.scannedByWorkerId === worker.id
      ).length;
      const treatedCount = scans.filter(
        (s) => !s.isDemo && s.treatedByWorkerId === worker.id
      ).length;
      const line = `${worker.name}${worker.phone ? ` (${worker.phone})` : ""} — Sectors: ${
        worker.assignedSectorIds.join(", ") || "None"
      } · Scans: ${scannedCount} · Treatments: ${treatedCount}`;
      const wrapped = doc.splitTextToSize(line, pageWidth - margin * 2);
      doc.text(wrapped, margin, y);
      y += wrapped.length * 13;
    }
  }

  y += 12;
  ensureSpace(36);
  doc.setDrawColor(200, 210, 205);
  doc.line(margin, y, pageWidth - margin, y);
  y += 14;
  doc.setFontSize(8.5);
  doc.setTextColor(90, 100, 95);
  const safetyNotice = doc.splitTextToSize(
    "SAFETY NOTICE: AI estimate. Follow the product label, wear protective gear, keep children and animals away, confirm NAFDAC registration before buying, and confirm serious cases with an ADP extension officer.",
    pageWidth - margin * 2
  );
  doc.text(safetyNotice, margin, y);

  const safeSlug = (farm.name || "farm")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  const datePart = new Date().toISOString().slice(0, 10);
  doc.save(`bee-season-report-${safeSlug || "farm"}-${datePart}.pdf`);
}
