export type LanguageCode = "EN" | "YO" | "IG" | "HA";

export type CropOption =
  | "Auto"
  | "Maize"
  | "Cassava"
  | "Tomato"
  | "Pepper"
  | "Yam"
  | "Rice"
  | "Cocoa"
  | "Plantain"
  | "Other";

export type ProblemType =
  | "nutrient deficiency"
  | "disease"
  | "pest"
  | "water stress"
  | "healthy"
  | "unclear";

export type ConfidenceLevel = "low" | "medium" | "high";

export type RateUnit = "mL/L" | "g/L" | "L/ha" | "kg/ha";

export type RecoveryOutcome = "Recovered" | "Improving" | "Not improving";

export type RemedyApplicationMode = "spray" | "fertilizer";

export interface ScanDiagnosis {
  crop_identified: string;
  growth_stage: string;
  problem_name: string;
  problem_type: ProblemType;
  confidence: ConfidenceLevel;
  confidence_reason: string;
  visible_symptoms: string[];
  likely_cause: string;
  possible_causes: string[];
  treatment_steps: string[];
  active_ingredient_and_brands: string;
  nafdac_note: string;
  organic_or_cheaper_alternative: string;
  product_and_dose_range: string;
  dose_per_plant: string;
  dose_per_15l_knapsack: string;
  dose_per_hectare: string;
  farmer_measure_guide: string;
  application_mode: RemedyApplicationMode;
  application_method: string;
  application_timing: string;
  pre_harvest_interval: string;
  protective_gear: string;
  safety_warnings: string[];
  estimated_cost_ngn: string;
  where_to_buy: string;
  prevention_tips: string[];
  is_unclear: boolean;
  recommended_rate_value: number;
  recommended_rate_unit: RateUnit;
  recommended_grams_per_plant: number;
  recommended_kg_per_ha: number;
  recommended_spray_volume_l_per_ha: number;
  recommended_dial_setting: number;
}

export type PlanTier = "FREE" | "PRO";

export type SubscriptionCycle = "monthly" | "seasonal" | "group";

export type AreaUnit = "ha" | "m2";

export type SectorMapStatus = "green" | "amber" | "red" | "grey";

export interface ScanRecord {
  id: string;
  timestamp: string;
  sectorId: string;
  farmId?: string;
  cropSelected: CropOption;
  language: LanguageCode;
  source: "camera" | "upload" | "demo" | "codex";
  isDemo: boolean;
  isOfflineResult?: boolean;
  offlineSource?: "on-device-model" | "symptom-matcher" | "codex";
  awaitingOnlineSync?: boolean;
  photoCleared?: boolean;
  imageDataUrl?: string;
  diagnosis: ScanDiagnosis;
  status: "unresolved" | "treated";
  treatedAt?: string;
  treatedAreaHa?: number;
  rescanOfId?: string;
  recoveryOutcome?: RecoveryOutcome;
  recoveryNote?: string;
  scannedByWorkerId?: string;
  scannedByName?: string;
  treatedByWorkerId?: string;
  treatedByName?: string;
}

export type QueueItemStatus = "waiting" | "uploading" | "failed";

export interface QueuedOfflineScan {
  id: string;
  timestamp: string;
  sectorId: string;
  farmId?: string;
  cropSelected: CropOption;
  language: LanguageCode;
  source: "camera" | "upload";
  imageBase64: string;
  mimeType: string;
  imageDataUrl: string;
  sizeBytes?: number;
  queueStatus?: QueueItemStatus;
  attempts?: number;
  lastError?: string;
  nextRetryAt?: number;
  rescanOfId?: string;
  scannedByWorkerId?: string;
  scannedByName?: string;
}

export interface WeeklyScanTracker {
  weekStartDate: string; // YYYY-MM-DD (Monday)
  resetDate: string; // YYYY-MM-DD (next Monday)
  count: number;
}

export interface StorageUsageInfo {
  usedBytes: number;
  quotaBytes: number | null;
  photosBytes: number;
  queueBytes: number;
  scanCount: number;
  photoCount: number;
  queueCount: number;
}

export interface OfflineModelInfo {
  status: "checking" | "ready" | "not_installed" | "error";
  modelUrl: string;
  modelName?: string;
  labelsCount?: number;
  message: string;
}

export interface CodexLocalizedText {
  EN: string;
  YO: string;
  IG: string;
  HA: string;
}

export interface CodexLocalizedList {
  EN: string[];
  YO: string[];
  IG: string[];
  HA: string[];
}

export interface CodexProtocol {
  id: string;
  crop: Exclude<CropOption, "Auto" | "Other">;
  problem_type: Exclude<ProblemType, "healthy" | "unclear">;
  application_mode: RemedyApplicationMode;
  problem_name: CodexLocalizedText;
  growth_stage: CodexLocalizedText;
  visible_symptoms: CodexLocalizedList;
  likely_cause: CodexLocalizedText;
  treatment_steps: CodexLocalizedList;
  active_ingredient_and_brands: CodexLocalizedText;
  nafdac_note: CodexLocalizedText;
  organic_or_cheaper_alternative: CodexLocalizedText;
  product_and_dose_range: CodexLocalizedText;
  dose_per_plant: CodexLocalizedText;
  dose_per_15l_knapsack: CodexLocalizedText;
  dose_per_hectare: CodexLocalizedText;
  farmer_measure_guide: CodexLocalizedText;
  application_method: CodexLocalizedText;
  application_timing: CodexLocalizedText;
  pre_harvest_interval: CodexLocalizedText;
  protective_gear: CodexLocalizedText;
  safety_warnings: CodexLocalizedList;
  estimated_cost_ngn: CodexLocalizedText;
  where_to_buy: CodexLocalizedText;
  prevention_tips: CodexLocalizedList;
  recommended_rate_value: number;
  recommended_rate_unit: RateUnit;
  recommended_grams_per_plant: number;
  recommended_kg_per_ha: number;
  recommended_spray_volume_l_per_ha: number;
  recommended_dial_setting: number;
}

export interface GlossaryEntry {
  id: string;
  termKey: string;
  english: string;
  translation: string;
  category: "symptom" | "nutrient" | "dose" | "warning";
}

export type GlossaryByLanguage = Record<LanguageCode, GlossaryEntry[]>;

export interface TranslationFeedback {
  id: string;
  timestamp: string;
  language: LanguageCode;
  scanId: string;
  problemName: string;
  note: string;
}

export interface FarmContext {
  farmAreaHa: number;
  sectorAreaHa: number;
  numberOfPlants: number;
  growthStage: string;
}

export interface FarmSectorDef {
  sectorId: string;
  areaHa: number;
  crop?: CropOption;
}

export interface FarmProfile {
  id: string;
  name: string;
  totalAreaValue: number;
  areaUnit: AreaUnit;
  crop: CropOption;
  plantingDate: string;
  regionKey: string;
  gridCols: number;
  gridRows: number;
  sectors: FarmSectorDef[];
  cellAssignments: Record<string, string>;
  createdAt: string;
}

export interface TeamWorker {
  id: string;
  name: string;
  phone: string;
  assignedSectorIds: string[];
  createdAt: string;
}

export interface OutbreakAlert {
  id: string;
  severity: "low" | "medium" | "high";
  title: string;
  summary: string;
  recommendedAction: string;
  weatherLine: string;
  source: "live-weather" | "field-rule";
}

export type HarvestUnit = "kg" | "bags" | "tonnes" | "baskets";

export type HarvestQualityGrade = "A" | "B" | "C";

export type BuyerType =
  | "Market Trader"
  | "Aggregator"
  | "Processor"
  | "Cooperative"
  | "Feed Mill"
  | "Exporter"
  | "Warehouse"
  | "Institutional Buyer";

export type HarvestListingStatus = "waiting_sync" | "posted" | "sold";

export interface HarvestHealthFlag {
  scanId: string;
  label: string;
  severity: "info" | "warning" | "recovered";
  date: string;
}

export interface HarvestListing {
  id: string;
  createdAt: string;
  syncedAt?: string;
  crop: Exclude<CropOption, "Auto">;
  quantity: number;
  unit: HarvestUnit;
  quantityKg: number;
  qualityGrade: HarvestQualityGrade;
  harvestDate: string;
  state: string;
  lga: string;
  community: string;
  photoDataUrl?: string;
  askingPriceNgn?: number;
  askingPricePer?: "kg" | "bag" | "tonne" | "basket" | "total";
  notes?: string;
  healthFlags: HarvestHealthFlag[];
  isFeatured: boolean;
  shareLocation: boolean;
  status: HarvestListingStatus;
  soldPriceNgn?: number;
  soldToBuyerId?: string;
  soldAt?: string;
  groupId?: string;
}

export interface BuyerProfile {
  id: string;
  name: string;
  type: BuyerType;
  cropsWanted: Array<Exclude<CropOption, "Auto" | "Other">>;
  areaServed: string;
  state: string;
  distanceKm: number;
  usualQuantityLabel: string;
  minKg: number;
  maxKg: number;
  offeredPriceMinNgn: number;
  offeredPriceMaxNgn: number;
  priceUnitLabel: "kg" | "bag";
  rating: number;
  reviewCount: number;
  verified: boolean;
  bulkBuyerOnly: boolean;
  phone: string;
  whatsapp: string;
  isSample: boolean;
}

export interface BuyerReview {
  id: string;
  buyerId: string;
  buyerName: string;
  rating: number;
  comment: string;
  createdAt: string;
  saleListingId?: string;
}

export interface BuyerReport {
  id: string;
  buyerId: string;
  buyerName: string;
  reason: string;
  details: string;
  createdAt: string;
}

export interface PriceGuideEntry {
  crop: Exclude<CropOption, "Auto" | "Other">;
  state: string;
  unitLabel: "kg" | "bag (100 kg)";
  minNgn: number;
  maxNgn: number;
  lastUpdated: string;
  note: string;
  isSample: boolean;
}

export interface GroupSaleMember {
  id: string;
  farmerName: string;
  quantityKg: number;
  unitLabel: string;
  community: string;
  isYou?: boolean;
}

export interface GroupSalePool {
  id: string;
  title: string;
  crop: Exclude<CropOption, "Auto" | "Other">;
  state: string;
  lga: string;
  targetKg: number;
  qualityGrade: HarvestQualityGrade;
  createdAt: string;
  members: GroupSaleMember[];
  status: "open" | "locked" | "sold";
  isSample: boolean;
}

export interface CropStorageGuide {
  crop: Exclude<CropOption, "Auto" | "Other">;
  sellQuickly: boolean;
  shelfLife: string;
  sellQuicklyNote: string;
  storageTips: string[];
  spoilageWarnings: string[];
}

export interface StorageWarehouse {
  id: string;
  name: string;
  type: "Warehouse" | "Cold Room" | "Drying Hub" | "Silo";
  state: string;
  lga: string;
  distanceKm: number;
  cropsAccepted: string[];
  capacityNote: string;
  verified: boolean;
  isSample: boolean;
}

export interface DemandAlert {
  id: string;
  crop: Exclude<CropOption, "Auto" | "Other">;
  state: string;
  buyerType: BuyerType;
  message: string;
  targetKg: number;
  createdAt: string;
  isSample: boolean;
}

export interface HarvestPrivacySettings {
  farmerPhone: string;
  farmerName: string;
  locationPermissionGranted: boolean;
  sharedPhoneBuyerIds: string[];
}
