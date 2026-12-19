import type {
  BuyerReport,
  BuyerReview,
  FarmContext,
  FarmProfile,
  GlossaryByLanguage,
  GroupSalePool,
  HarvestListing,
  HarvestPrivacySettings,
  LanguageCode,
  ScanRecord,
  TeamWorker,
  TranslationFeedback,
  WeeklyScanTracker,
} from "../types/bee";
import type { CropDossierRecord } from "../types/cropRecord";
import type { FarmRecordBookState } from "../types/records";
import type { LocalUserProfile } from "./localProfile";
import type { BuyRequestItem, HarvestOrder } from "./localMarketplace";

export interface LocalBeeBackupPayload {
  schemaVersion: number;
  exportedAt: string;
  profile: LocalUserProfile | null;
  language: LanguageCode;
  scans: ScanRecord[];
  cropDossiers: CropDossierRecord[];
  farms: FarmProfile[];
  workers: TeamWorker[];
  harvestListings: HarvestListing[];
  buyRequests: BuyRequestItem[];
  orders: HarvestOrder[];
  farmRecords: FarmRecordBookState | null;
  glossary: GlossaryByLanguage | null;
  feedbackLog: TranslationFeedback[];
  buyerReviews: BuyerReview[];
  buyerReports: BuyerReport[];
  groupPools: GroupSalePool[];
  harvestPrivacy: HarvestPrivacySettings | null;
  farmContext: FarmContext | null;
  weeklyScanTracker: WeeklyScanTracker | null;
}

export function exportAllBeeDataJson(payload: Omit<LocalBeeBackupPayload, "schemaVersion" | "exportedAt">): void {
  const full: LocalBeeBackupPayload = {
    schemaVersion: 2,
    exportedAt: new Date().toISOString(),
    ...payload,
  };
  const json = JSON.stringify(full, null, 2);
  const blob = new Blob([json], { type: "application/json;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  try {
    const a = document.createElement("a");
    a.href = url;
    a.download = `bee-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  } finally {
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}

export function parseAndValidateBeeBackup(rawText: string): LocalBeeBackupPayload {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    throw new Error("This file is not valid JSON. Please pick a BEE backup file.");
  }
  if (!parsed || typeof parsed !== "object") {
    throw new Error("Backup file is empty or invalid.");
  }
  const obj = parsed as Partial<LocalBeeBackupPayload>;
  return {
    schemaVersion: typeof obj.schemaVersion === "number" ? obj.schemaVersion : 1,
    exportedAt: typeof obj.exportedAt === "string" ? obj.exportedAt : new Date().toISOString(),
    profile: obj.profile && typeof obj.profile === "object" ? obj.profile : null,
    language:
      obj.language === "YO" || obj.language === "IG" || obj.language === "HA"
        ? obj.language
        : "EN",
    scans: Array.isArray(obj.scans) ? obj.scans : [],
    cropDossiers: Array.isArray(obj.cropDossiers) ? obj.cropDossiers : [],
    farms: Array.isArray(obj.farms) ? obj.farms : [],
    workers: Array.isArray(obj.workers) ? obj.workers : [],
    harvestListings: Array.isArray(obj.harvestListings) ? obj.harvestListings : [],
    buyRequests: Array.isArray(obj.buyRequests) ? obj.buyRequests : [],
    orders: Array.isArray(obj.orders) ? obj.orders : [],
    farmRecords: obj.farmRecords && typeof obj.farmRecords === "object" ? obj.farmRecords : null,
    glossary: obj.glossary && typeof obj.glossary === "object" ? obj.glossary : null,
    feedbackLog: Array.isArray(obj.feedbackLog) ? obj.feedbackLog : [],
    buyerReviews: Array.isArray(obj.buyerReviews) ? obj.buyerReviews : [],
    buyerReports: Array.isArray(obj.buyerReports) ? obj.buyerReports : [],
    groupPools: Array.isArray(obj.groupPools) ? obj.groupPools : [],
    harvestPrivacy: obj.harvestPrivacy && typeof obj.harvestPrivacy === "object" ? obj.harvestPrivacy : null,
    farmContext: obj.farmContext && typeof obj.farmContext === "object" ? obj.farmContext : null,
    weeklyScanTracker: obj.weeklyScanTracker && typeof obj.weeklyScanTracker === "object" ? obj.weeklyScanTracker : null,
  };
}
