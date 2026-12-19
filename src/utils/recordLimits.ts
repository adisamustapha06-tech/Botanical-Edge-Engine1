import { idbGetKv, idbSetKv } from "./offlineDb";
import {
  FAMILY_RECORD_EXTRA_ALLOWANCE,
  FREE_CROP_RECORD_LIMIT,
  FREE_FARM_RECORD_LIMIT,
} from "./appLimits";

export { FREE_CROP_RECORD_LIMIT, FREE_FARM_RECORD_LIMIT };
export const FAMILY_FARM_EXTRA_ALLOWANCE = FAMILY_RECORD_EXTRA_ALLOWANCE;

export type RecordUsageType = "crop" | "farm";

interface StoredRecordUsageBucket {
  used: number;
  familyAllowanceEnabled: boolean;
  /** Deduplication list so entries synced from another device never count twice. */
  countedIds: string[];
  updatedAt: string;
}

interface StoredRecordUsageState {
  crop: StoredRecordUsageBucket;
  farm: StoredRecordUsageBucket;
}

export interface RecordUsageSnapshot {
  type: RecordUsageType;
  used: number;
  baseLimit: number;
  familyAllowance: number;
  familyAllowanceEnabled: boolean;
  limit: number;
  remaining: number;
  isReached: boolean;
}

/** Future server-account adapter shape for moving usage tracking server-side. */
export interface RecordUsageStoreAdapter {
  getRecordUsage(type: RecordUsageType): RecordUsageSnapshot;
  canAddRecord(type: RecordUsageType, isPro?: boolean): boolean;
  recordAdded(type: RecordUsageType, entryId?: string): RecordUsageSnapshot;
}

const STORAGE_KEY = "bee_v24_record_usage_limits_v1";
const MAX_TRACKED_IDS = 1200;

function emptyBucket(): StoredRecordUsageBucket {
  return {
    used: 0,
    familyAllowanceEnabled: false,
    countedIds: [],
    updatedAt: new Date().toISOString(),
  };
}

function emptyState(): StoredRecordUsageState {
  return {
    crop: emptyBucket(),
    farm: emptyBucket(),
  };
}

function getBaseLimit(type: RecordUsageType): number {
  return type === "crop" ? FREE_CROP_RECORD_LIMIT : FREE_FARM_RECORD_LIMIT;
}

function readStateSync(): StoredRecordUsageState {
  try {
    if (typeof localStorage === "undefined") return emptyState();
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyState();
    const parsed = JSON.parse(raw) as Partial<StoredRecordUsageState>;
    return {
      crop: {
        used: Math.max(0, Math.floor(Number(parsed.crop?.used) || 0)),
        familyAllowanceEnabled: Boolean(parsed.crop?.familyAllowanceEnabled),
        countedIds: Array.isArray(parsed.crop?.countedIds)
          ? parsed.crop!.countedIds.filter((x): x is string => typeof x === "string")
          : [],
        updatedAt: parsed.crop?.updatedAt || new Date().toISOString(),
      },
      farm: {
        used: Math.max(0, Math.floor(Number(parsed.farm?.used) || 0)),
        familyAllowanceEnabled: Boolean(parsed.farm?.familyAllowanceEnabled),
        countedIds: Array.isArray(parsed.farm?.countedIds)
          ? parsed.farm!.countedIds.filter((x): x is string => typeof x === "string")
          : [],
        updatedAt: parsed.farm?.updatedAt || new Date().toISOString(),
      },
    };
  } catch {
    return emptyState();
  }
}

function writeState(state: StoredRecordUsageState): void {
  try {
    if (typeof localStorage !== "undefined") {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    }
  } catch {
    // Non-fatal on restricted storage browsers
  }
  try {
    void idbSetKv(STORAGE_KEY, state);
  } catch {
    // Non-fatal if IndexedDB is unavailable
  }
}

/**
 * Hydrates record usage counters from IndexedDB on app startup, keeping the
 * highest count per bucket so refreshing/closing never loses or resets usage.
 */
export async function hydrateRecordUsageFromIdb(): Promise<void> {
  try {
    const idbState = await idbGetKv<Partial<StoredRecordUsageState> | null>(
      STORAGE_KEY,
      null
    );
    if (!idbState) return;
    const lsState = readStateSync();
    const merged: StoredRecordUsageState = {
      crop: {
        used: Math.max(lsState.crop.used, Math.floor(Number(idbState.crop?.used) || 0)),
        familyAllowanceEnabled:
          lsState.crop.familyAllowanceEnabled ||
          Boolean(idbState.crop?.familyAllowanceEnabled),
        countedIds: Array.from(
          new Set([
            ...lsState.crop.countedIds,
            ...(Array.isArray(idbState.crop?.countedIds) ? idbState.crop!.countedIds : []),
          ])
        ).slice(-MAX_TRACKED_IDS),
        updatedAt: new Date().toISOString(),
      },
      farm: {
        used: Math.max(lsState.farm.used, Math.floor(Number(idbState.farm?.used) || 0)),
        familyAllowanceEnabled:
          lsState.farm.familyAllowanceEnabled ||
          Boolean(idbState.farm?.familyAllowanceEnabled),
        countedIds: Array.from(
          new Set([
            ...lsState.farm.countedIds,
            ...(Array.isArray(idbState.farm?.countedIds) ? idbState.farm!.countedIds : []),
          ])
        ).slice(-MAX_TRACKED_IDS),
        updatedAt: new Date().toISOString(),
      },
    };
    writeState(merged);
  } catch {
    // Ignore storage errors gracefully
  }
}

function toSnapshot(
  type: RecordUsageType,
  bucket: StoredRecordUsageBucket
): RecordUsageSnapshot {
  const baseLimit = getBaseLimit(type);
  const familyAllowance = bucket.familyAllowanceEnabled
    ? FAMILY_FARM_EXTRA_ALLOWANCE
    : 0;
  const limit = baseLimit + familyAllowance;
  const used = Math.max(0, bucket.used);
  const remaining = Math.max(0, limit - used);
  return {
    type,
    used,
    baseLimit,
    familyAllowance,
    familyAllowanceEnabled: bucket.familyAllowanceEnabled,
    limit,
    remaining,
    isReached: remaining <= 0,
  };
}

/** Returns current saved usage snapshot for "crop" or "farm" records. */
export function getRecordUsage(type: RecordUsageType): RecordUsageSnapshot {
  const state = readStateSync();
  return toSnapshot(type, state[type]);
}

/** Checks whether the farmer may add a new record right now. */
export function canAddRecord(type: RecordUsageType, isPro = false): boolean {
  if (isPro) return true;
  return !getRecordUsage(type).isReached;
}

/**
 * Increments the saved usage counter by 1 after a successful save.
 * Pass `entryId` so entries synced from another device are never counted twice.
 * Deleting a record never calls this or reduces the count.
 */
export function recordAdded(
  type: RecordUsageType,
  entryId?: string
): RecordUsageSnapshot {
  const state = readStateSync();
  const bucket = state[type];

  if (entryId && bucket.countedIds.includes(entryId)) {
    return toSnapshot(type, bucket);
  }

  const nextBucket: StoredRecordUsageBucket = {
    used: bucket.used + 1,
    familyAllowanceEnabled: bucket.familyAllowanceEnabled,
    countedIds: entryId
      ? [...bucket.countedIds, entryId].slice(-MAX_TRACKED_IDS)
      : bucket.countedIds,
    updatedAt: new Date().toISOString(),
  };

  writeState({ ...state, [type]: nextBucket });
  return toSnapshot(type, nextBucket);
}

/** Enables the extra free record allowance for family / smallholder farmers. */
export function grantFamilyFarmAllowance(
  type: RecordUsageType
): RecordUsageSnapshot {
  const state = readStateSync();
  const bucket = state[type];
  if (bucket.familyAllowanceEnabled) {
    return toSnapshot(type, bucket);
  }
  const nextBucket: StoredRecordUsageBucket = {
    ...bucket,
    familyAllowanceEnabled: true,
    updatedAt: new Date().toISOString(),
  };
  writeState({ ...state, [type]: nextBucket });
  return toSnapshot(type, nextBucket);
}
