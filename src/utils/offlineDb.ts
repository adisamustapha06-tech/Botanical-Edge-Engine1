import type {
  QueuedOfflineScan,
  ScanRecord,
  StorageUsageInfo,
  WeeklyScanTracker,
} from "../types/bee";

const DB_NAME = "bee_offline_db_v1";
const DB_VERSION = 1;

const STORE_SCANS = "scans";
const STORE_QUEUE = "queue";
const STORE_KV = "kv";

import { WEEKLY_SCAN_LIMIT } from "./appLimits";

export const WEEKLY_LIMIT = WEEKLY_SCAN_LIMIT;
const WEEKLY_TRACKER_LS_KEY = "bee_v24_weekly_scans_v1";

let dbPromise: Promise<IDBDatabase> | null = null;

function isIndexedDbSupported(): boolean {
  return typeof window !== "undefined" && typeof indexedDB !== "undefined";
}

function openDb(): Promise<IDBDatabase> {
  if (!isIndexedDbSupported()) {
    return Promise.reject(new Error("IndexedDB not supported"));
  }
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_SCANS)) {
        const scansStore = db.createObjectStore(STORE_SCANS, { keyPath: "id" });
        scansStore.createIndex("timestamp", "timestamp", { unique: false });
      }
      if (!db.objectStoreNames.contains(STORE_QUEUE)) {
        const queueStore = db.createObjectStore(STORE_QUEUE, { keyPath: "id" });
        queueStore.createIndex("timestamp", "timestamp", { unique: false });
      }
      if (!db.objectStoreNames.contains(STORE_KV)) {
        db.createObjectStore(STORE_KV);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => {
      dbPromise = null;
      reject(req.error || new Error("Failed to open IndexedDB"));
    };
  });
  return dbPromise;
}

export async function idbGetKv<T>(key: string, fallback: T): Promise<T> {
  try {
    const db = await openDb();
    return await new Promise<T>((resolve) => {
      const tx = db.transaction(STORE_KV, "readonly");
      const req = tx.objectStore(STORE_KV).get(key);
      req.onsuccess = () => {
        resolve(req.result !== undefined ? (req.result as T) : fallback);
      };
      req.onerror = () => resolve(fallback);
    });
  } catch {
    return fallback;
  }
}

export async function idbSetKv<T>(key: string, value: T): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_KV, "readwrite");
      tx.objectStore(STORE_KV).put(value, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Non-fatal on restricted browsers
  }
}

export async function idbLoadAllScans(): Promise<ScanRecord[]> {
  try {
    const db = await openDb();
    return await new Promise<ScanRecord[]>((resolve) => {
      const tx = db.transaction(STORE_SCANS, "readonly");
      const req = tx.objectStore(STORE_SCANS).getAll();
      req.onsuccess = () => {
        const rows = (req.result as ScanRecord[]) || [];
        rows.sort(
          (a, b) =>
            new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
        );
        resolve(rows);
      };
      req.onerror = () => resolve([]);
    });
  } catch {
    return [];
  }
}

export async function idbReplaceAllScans(scans: ScanRecord[]): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_SCANS, "readwrite");
      const store = tx.objectStore(STORE_SCANS);
      store.clear();
      for (const scan of scans.slice(0, 120)) {
        store.put(scan);
      }
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Ignore quota errors gracefully
  }
}

export async function idbLoadQueue(): Promise<QueuedOfflineScan[]> {
  try {
    const db = await openDb();
    return await new Promise<QueuedOfflineScan[]>((resolve) => {
      const tx = db.transaction(STORE_QUEUE, "readonly");
      const req = tx.objectStore(STORE_QUEUE).getAll();
      req.onsuccess = () => {
        const rows = (req.result as QueuedOfflineScan[]) || [];
        rows.sort(
          (a, b) =>
            new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
        );
        resolve(rows);
      };
      req.onerror = () => resolve([]);
    });
  } catch {
    return [];
  }
}

export async function idbReplaceQueue(queue: QueuedOfflineScan[]): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_QUEUE, "readwrite");
      const store = tx.objectStore(STORE_QUEUE);
      store.clear();
      for (const item of queue) {
        store.put(item);
      }
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Ignore quota errors gracefully
  }
}

function approximateStringBytes(value?: string): number {
  if (!value) return 0;
  return value.length;
}

export async function estimateBeeStorageUsage(
  scans: ScanRecord[],
  queue: QueuedOfflineScan[]
): Promise<StorageUsageInfo> {
  let photosBytes = 0;
  let photoCount = 0;
  for (const s of scans) {
    if (s.imageDataUrl && !s.isDemo) {
      photosBytes += approximateStringBytes(s.imageDataUrl);
      photoCount += 1;
    }
  }

  let queueBytes = 0;
  for (const q of queue) {
    queueBytes += q.sizeBytes ?? approximateStringBytes(q.imageDataUrl);
  }

  const approxRecordsBytes = JSON.stringify(
    scans.map((s) => ({ ...s, imageDataUrl: undefined }))
  ).length;

  let usedBytes = photosBytes + queueBytes + approxRecordsBytes + 60_000;
  let quotaBytes: number | null = null;

  if (
    typeof navigator !== "undefined" &&
    navigator.storage &&
    typeof navigator.storage.estimate === "function"
  ) {
    try {
      const est = await navigator.storage.estimate();
      if (typeof est.usage === "number" && est.usage > 0) {
        usedBytes = Math.max(usedBytes, est.usage);
      }
      if (typeof est.quota === "number" && est.quota > 0) {
        quotaBytes = est.quota;
      }
    } catch {
      // Fallback to calculated approximation
    }
  }

  return {
    usedBytes,
    quotaBytes,
    photosBytes,
    queueBytes,
    scanCount: scans.filter((s) => !s.isDemo).length,
    photoCount,
    queueCount: queue.length,
  };
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 KB";
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(0)} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

/**
 * Strips photo thumbnails from older scan records while keeping all text
 * diagnoses, sector IDs, dates, and Bio-Log records intact.
 */
export function stripOldScanPhotos(
  scans: ScanRecord[],
  keepNewestCount = 5
): ScanRecord[] {
  let kept = 0;
  return scans.map((scan) => {
    if (scan.isDemo || !scan.imageDataUrl) return scan;
    kept += 1;
    if (kept <= keepNewestCount) return scan;
    return {
      ...scan,
      imageDataUrl: undefined,
      photoCleared: true,
    };
  });
}

const WAT_OFFSET_MS = 60 * 60 * 1000; // Nigeria WAT (UTC+1, no DST)

function toUtcDateKey(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, "0");
  const d = String(date.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/**
 * Computes Monday 12:00 am to next Monday 12:00 am weekly window in Nigerian time (WAT, UTC+1).
 * Calculated purely from the current timestamp so resets work even if the app stayed closed all week.
 */
export function getCurrentWeeklyWindow(now = new Date()): {
  weekStartDate: string;
  resetDate: string;
} {
  const watNow = new Date(now.getTime() + WAT_OFFSET_MS);
  const y = watNow.getUTCFullYear();
  const m = watNow.getUTCMonth();
  const d = watNow.getUTCDate();
  const day = watNow.getUTCDay(); // 0=Sun, 1=Mon..6=Sat in WAT
  const diffToMonday = day === 0 ? -6 : 1 - day;
  const monday = new Date(Date.UTC(y, m, d + diffToMonday));
  const nextMonday = new Date(Date.UTC(y, m, d + diffToMonday + 7));

  return {
    weekStartDate: toUtcDateKey(monday),
    resetDate: toUtcDateKey(nextMonday),
  };
}

export function normalizeWeeklyTracker(
  saved: WeeklyScanTracker | null | undefined,
  now = new Date()
): WeeklyScanTracker {
  const current = getCurrentWeeklyWindow(now);
  if (!saved || saved.weekStartDate !== current.weekStartDate) {
    return {
      weekStartDate: current.weekStartDate,
      resetDate: current.resetDate,
      count: 0,
    };
  }
  return {
    weekStartDate: saved.weekStartDate,
    resetDate: current.resetDate,
    count: Math.max(0, Math.floor(Number(saved.count) || 0)),
  };
}

export function loadWeeklyTrackerSync(): WeeklyScanTracker {
  try {
    if (typeof localStorage === "undefined") {
      return normalizeWeeklyTracker(null);
    }
    const raw = localStorage.getItem(WEEKLY_TRACKER_LS_KEY);
    if (!raw) return normalizeWeeklyTracker(null);
    const parsed = JSON.parse(raw) as WeeklyScanTracker;
    return normalizeWeeklyTracker(parsed);
  } catch {
    return normalizeWeeklyTracker(null);
  }
}

export function saveWeeklyTrackerSync(tracker: WeeklyScanTracker): void {
  try {
    if (typeof localStorage === "undefined") return;
    localStorage.setItem(WEEKLY_TRACKER_LS_KEY, JSON.stringify(tracker));
  } catch {
    // Ignore storage errors on restricted browsers
  }
}

export function formatResetDateLabel(dateKey: string): string {
  const parts = dateKey.split("-").map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return dateKey;
  const d = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
  return d.toLocaleDateString(undefined, {
    timeZone: "UTC",
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

/**
 * Detects whether the device appears to be on a cellular / metered connection.
 */
export function isOnMobileDataConnection(): boolean {
  if (typeof navigator === "undefined") return false;
  const nav = navigator as unknown as {
    connection?: { type?: string; saveData?: boolean; effectiveType?: string };
  };
  const conn = nav.connection;
  if (!conn) return false;
  if (conn.saveData) return true;
  if (conn.type === "cellular") return true;
  if (conn.type === "wifi" || conn.type === "ethernet") return false;
  if (conn.effectiveType === "2g" || conn.effectiveType === "slow-2g") {
    return true;
  }
  return false;
}
