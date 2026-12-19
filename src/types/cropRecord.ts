import type { CropOption, HarvestUnit, RecoveryOutcome } from "./bee";

export type CropWaterSource = "rain" | "well" | "borehole" | "river";

export type CropActivityType =
  | "land_preparation"
  | "planting"
  | "weeding"
  | "watering"
  | "fertilizer"
  | "pruning"
  | "other";

export type CropTreatmentMethod =
  | "broadcast"
  | "side-dress"
  | "ring"
  | "foliar"
  | "spray";

export type CropHarvestQuality = "Grade A" | "Grade B" | "Grade C";

export type OfflineSyncState = "synced" | "pending";

export interface CropActivityEntry {
  id: string;
  date: string;
  type: CropActivityType;
  notes: string;
  syncStatus: OfflineSyncState;
}

export interface CropWeeklyCheckIn {
  id: string;
  date: string;
  note: string;
  photoDataUrl?: string;
  syncStatus: OfflineSyncState;
}

export interface CropTreatmentEntry {
  id: string;
  date: string;
  problemName: string;
  growthStage: string;
  activeIngredient: string;
  brandUsed: string;
  quantity: number;
  unit: string;
  method: CropTreatmentMethod;
  areaTreated: string;
  notes: string;
  /** Number of days from product label. Undefined/null means unknown (never guessed). */
  phiDays?: number | null;
  /** Computed only when phiDays is explicitly entered from the label. */
  safeHarvestDate?: string;
  fromScanId?: string;
  outcome?: RecoveryOutcome;
  followUpDate?: string;
  followUpNote?: string;
  beforePhotoDataUrl?: string;
  afterPhotoDataUrl?: string;
  syncStatus: OfflineSyncState;
}

export interface CropHarvestDetails {
  harvestDate: string;
  quantity: number;
  unit: HarvestUnit;
  quality: CropHarvestQuality;
  notes?: string;
}

export interface CropDossierRecord {
  id: string;
  crop: Exclude<CropOption, "Auto">;
  variety?: string;
  farmId: string;
  farmName: string;
  sectorId: string;
  plantingDate: string;
  sizeMode: "area" | "plants";
  sizeValue: number;
  areaUnit?: "ha" | "m2";
  seedSource: string;
  soilType: string;
  waterSource: CropWaterSource;
  coverPhotoDataUrl?: string;
  manualGrowthStage?: string;
  status: "active" | "harvested";
  activities: CropActivityEntry[];
  checkIns: CropWeeklyCheckIn[];
  treatments: CropTreatmentEntry[];
  linkedScanIds: string[];
  harvest?: CropHarvestDetails;
  createdAt: string;
  updatedAt: string;
  lastBackupAt?: string;
  syncStatus: OfflineSyncState;
  createdByWorkerName?: string;
}
