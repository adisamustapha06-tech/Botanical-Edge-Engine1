import type { CropOption, HarvestUnit } from "./bee";

export type LandType = "owned" | "rented" | "family" | "shared";
export type WaterSource = "rain" | "well" | "borehole" | "river" | "irrigation";
export type TeamRole = "owner" | "manager" | "worker" | "partner";

export interface FarmContact {
  id: string;
  name: string;
  role: TeamRole;
  phone: string;
}

export interface ExtendedFarmDetails {
  farmId: string;
  name: string;
  state: string;
  lga: string;
  community: string;
  totalAreaHa: number;
  landType: LandType;
  soilType: string;
  waterSource: WaterSource;
  photoDataUrl?: string;
  contacts: FarmContact[];
  plots: PlotRecordMeta[];
}

export interface PlotRecordMeta {
  sectorId: string;
  areaHa: number;
  currentCrop: Exclude<CropOption, "Auto">;
  lastCrop: string;
}

export interface CropCheckIn {
  id: string;
  date: string;
  note: string;
  healthStatus: "good" | "watch" | "problem";
}

export interface CropCycleRecord {
  id: string;
  farmId: string;
  plotId: string;
  crop: Exclude<CropOption, "Auto">;
  season: string;
  plantedDate: string;
  expectedHarvestDate: string;
  status: "growing" | "harvested" | "failed";
  yieldQty?: number;
  yieldUnit?: HarvestUnit;
  isEstimate?: boolean;
  notes?: string;
  checkIns: CropCheckIn[];
}

export interface PlotHistoryEntry {
  id: string;
  farmId: string;
  plotId: string;
  season: string;
  crop: string;
  yieldText: string;
  problems: string;
  treatments: string;
  date: string;
  isEstimate?: boolean;
}

export interface SoilRecord {
  id: string;
  farmId: string;
  plotId: string;
  testDate: string;
  ph?: string;
  nitrogen?: string;
  phosphorus?: string;
  potassium?: string;
  limeOrManureAdded?: string;
  reportPhotoUrl?: string;
  notes?: string;
  isEstimate?: boolean;
}

export type InputCategory =
  | "seed"
  | "fertilizer"
  | "chemical"
  | "tool"
  | "fuel"
  | "packaging";

export interface InputPurchaseItem {
  id: string;
  farmId: string;
  category: InputCategory;
  name: string;
  supplier: string;
  purchaseDate: string;
  quantityBought: number;
  stockOnHand: number;
  unit: string;
  lowStockThreshold: number;
  priceNgn: number;
  batchOrExpiryDate?: string;
  isEstimate?: boolean;
}

export interface TreatmentUsageRecord {
  id: string;
  date: string;
  farmId: string;
  plotId: string;
  crop: string;
  inputId?: string;
  inputName: string;
  quantityUsed: number;
  unit: string;
  notes: string;
  outcome?: "Recovered" | "Improving" | "Not improving" | "Monitoring";
  isEstimate?: boolean;
}

export type MoneyCategory =
  | "seeds"
  | "fertilizer"
  | "chemicals"
  | "labour"
  | "fuel_transport"
  | "equipment"
  | "land_rent"
  | "harvest_sale"
  | "grant_support"
  | "other";

export interface MoneyRecord {
  id: string;
  type: "income" | "expense";
  date: string;
  season: string;
  category: MoneyCategory;
  farmId: string;
  plotId?: string;
  crop?: string;
  amountNgn: number;
  description: string;
  receiptPhotoUrl?: string;
  isEstimate?: boolean;
}

export interface CreditLoanRecord {
  id: string;
  direction: "borrowed" | "owed_to_me";
  counterparty: string;
  amountNgn: number;
  repaidNgn: number;
  date: string;
  dueDate: string;
  notes?: string;
  isEstimate?: boolean;
}

export interface LabourTaskRecord {
  id: string;
  farmId: string;
  plotId?: string;
  workerName: string;
  role: TeamRole;
  task: string;
  dueDate: string;
  daysWorked: number;
  wageNgn: number;
  paid: boolean;
  done: boolean;
  isEstimate?: boolean;
}

export interface EquipmentRecord {
  id: string;
  name: string;
  category: "sprayer" | "pump" | "tractor" | "wheelbarrow" | "other";
  purchaseDate: string;
  condition: "good" | "fair" | "needs_repair";
  nextServiceDate?: string;
  notes?: string;
}

export type WeatherEventType =
  | "rainfall"
  | "drought"
  | "flooding"
  | "pest_outbreak"
  | "wind"
  | "other";

export interface WeatherEventRecord {
  id: string;
  type: WeatherEventType;
  date: string;
  severity: "low" | "medium" | "high";
  affectedPlots: string[];
  description: string;
  photoDataUrl?: string;
}

export interface LivestockTreatment {
  id: string;
  date: string;
  note: string;
}

export interface LivestockGroupRecord {
  id: string;
  groupName: string;
  species: string;
  count: number;
  feedNotes: string;
  births: number;
  sales: number;
  losses: number;
  treatments: LivestockTreatment[];
}

export interface FinanceLockSettings {
  enabled: boolean;
  pinHash?: string;
  biometricEnabled?: boolean;
}

export interface FarmRecordBookState {
  extendedFarms: ExtendedFarmDetails[];
  cropCycles: CropCycleRecord[];
  plotHistory: PlotHistoryEntry[];
  soilRecords: SoilRecord[];
  inputs: InputPurchaseItem[];
  treatments: TreatmentUsageRecord[];
  moneyRecords: MoneyRecord[];
  loans: CreditLoanRecord[];
  labourTasks: LabourTaskRecord[];
  equipment: EquipmentRecord[];
  weatherEvents: WeatherEventRecord[];
  livestockEnabled: boolean;
  livestock: LivestockGroupRecord[];
  financeLock: FinanceLockSettings;
  autoBackupEnabled: boolean;
  lastBackupAt?: string;
  lastSyncAt?: string;
}
