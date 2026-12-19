import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type FieldValue,
} from "firebase/firestore";
import { jsPDF } from "jspdf";
import {
  db,
  handleFirestoreError,
  isOfflineFirestoreError,
  OperationType,
} from "./firebase";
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
  PlanTier,
  ScanRecord,
  TeamWorker,
  TranslationFeedback,
  WeeklyScanTracker,
} from "../types/bee";
import type { CropDossierRecord } from "../types/cropRecord";
import type { FarmRecordBookState } from "../types/records";

export interface UserAccountProfile {
  ownerId: string;
  name: string;
  phone: string;
  email: string;
  language: LanguageCode;
  farmLocation: string;
  farmSize: string;
  familyFarm: boolean;
  syncWifiOnly: boolean;
  accountRole?: "FARMER" | "BUYER";
  privacyAccepted: boolean;
  privacyAcceptedAt: string;
}

export interface ServerBillingStatus {
  plan: PlanTier;
  planExpiresAt: string | null;
  weeklyScanCount: number;
  weeklyScanWeekStart: string;
  weeklyScanResetAt: string;
  cropRecordsUsed: number;
  farmRecordsUsed: number;
  familyAllowanceEnabled: boolean;
}

export interface FullBeeCloudSnapshot {
  scans: ScanRecord[];
  cropDossiers: CropDossierRecord[];
  farms: FarmProfile[];
  workers: TeamWorker[];
  harvestListings: HarvestListing[];
  farmRecords: FarmRecordBookState | null;
  glossary: GlossaryByLanguage | null;
  feedbackLog: TranslationFeedback[];
  buyerReviews: BuyerReview[];
  buyerReports: BuyerReport[];
  groupPools: GroupSalePool[];
  harvestPrivacy: HarvestPrivacySettings | null;
  farmContext: FarmContext | null;
  language: LanguageCode | null;
  weeklyScanTracker: WeeklyScanTracker | null;
}

function sanitizeDocId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 120);
  return cleaned || `rec_${Date.now()}`;
}

function stripUndefined<T>(value: T): T {
  if (value === null || value === undefined) return value;
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefined(item)) as unknown as T;
  }
  if (typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v !== undefined) {
        out[k] = stripUndefined(v);
      }
    }
    return out as T;
  }
  return value;
}

/**
 * Compresses base64 data URL images before uploading to Firestore so farmers
 * save mobile data and stay comfortably below Firestore's 1MB document cap.
 */
async function compressImageDataUrlForCloud(
  dataUrl: string,
  maxDim = 640,
  quality = 0.6
): Promise<string | undefined> {
  if (typeof document === "undefined" || !dataUrl.startsWith("data:image/")) {
    return undefined;
  }
  if (dataUrl.length <= 95_000) return dataUrl;
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        let w = img.width;
        let h = img.height;
        if (w > maxDim || h > maxDim) {
          const ratio = Math.min(maxDim / w, maxDim / h);
          w = Math.max(1, Math.round(w * ratio));
          h = Math.max(1, Math.round(h * ratio));
        }
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(undefined);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        const compressed = canvas.toDataURL("image/jpeg", quality);
        if (compressed.length > 220_000) {
          const smaller = canvas.toDataURL("image/jpeg", 0.42);
          resolve(smaller.length <= 220_000 ? smaller : undefined);
        } else {
          resolve(compressed);
        }
      } catch {
        resolve(undefined);
      }
    };
    img.onerror = () => resolve(undefined);
    img.src = dataUrl;
  });
}

async function compressPayloadImages(
  obj: unknown
): Promise<{ cleaned: Record<string, unknown>; omittedPhoto: boolean }> {
  let omittedPhoto = false;
  async function walk(val: unknown): Promise<unknown> {
    if (typeof val === "string" && val.startsWith("data:image/")) {
      const comp = await compressImageDataUrlForCloud(val);
      if (!comp) {
        omittedPhoto = true;
        return null;
      }
      return comp;
    }
    if (Array.isArray(val)) {
      const out = [];
      for (const item of val) {
        out.push(await walk(item));
      }
      return out;
    }
    if (val && typeof val === "object") {
      const res: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
        if (v !== undefined) {
          const next = await walk(v);
          if (next !== null) res[k] = next;
        }
      }
      return res;
    }
    return val;
  }

  let cleaned = (await walk(obj)) as Record<string, unknown>;
  // Final safety cap to stay far under Firestore 1 MiB limit
  const encodedLen = JSON.stringify(cleaned).length;
  if (encodedLen > 680_000) {
    omittedPhoto = true;
    const stripAllImages = (v: unknown): unknown => {
      if (typeof v === "string" && v.startsWith("data:image/")) return null;
      if (Array.isArray(v)) return v.map(stripAllImages);
      if (v && typeof v === "object") {
        const next: Record<string, unknown> = {};
        for (const [k, inner] of Object.entries(v as Record<string, unknown>)) {
          const stripped = stripAllImages(inner);
          if (stripped !== null) next[k] = stripped;
        }
        return next;
      }
      return v;
    };
    cleaned = stripAllImages(cleaned) as Record<string, unknown>;
  }
  return { cleaned: stripUndefined(cleaned), omittedPhoto };
}

function getRecordTimestamp(item: unknown): number {
  if (!item || typeof item !== "object") return Date.now();
  const r = item as Record<string, unknown>;
  for (const field of [
    "updatedAt",
    "syncedAt",
    "treatedAt",
    "createdAt",
    "timestamp",
  ]) {
    const val = r[field];
    if (typeof val === "number" && Number.isFinite(val) && val > 0) return val;
    if (typeof val === "string") {
      const parsed = Date.parse(val);
      if (Number.isFinite(parsed) && parsed > 0) return parsed;
    }
  }
  return Date.now();
}

export function mergeArraysNewestWins<T extends { id: string }>(
  localItems: T[],
  cloudItems: T[]
): T[] {
  const map = new Map<string, T>();
  for (const item of cloudItems) {
    if (item?.id) map.set(item.id, item);
  }
  for (const local of localItems) {
    if (!local?.id) continue;
    const existing = map.get(local.id);
    if (!existing) {
      map.set(local.id, local);
    } else {
      const localTs = getRecordTimestamp(local);
      const cloudTs = getRecordTimestamp(existing);
      map.set(local.id, localTs >= cloudTs ? local : existing);
    }
  }
  return Array.from(map.values()).sort(
    (a, b) => getRecordTimestamp(b) - getRecordTimestamp(a)
  );
}

// --- Profile CRUD ---
export async function fetchUserProfile(
  uid: string
): Promise<UserAccountProfile | null> {
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, "users", uid));
    if (!snap.exists()) return null;
    const data = snap.data() as Record<string, unknown>;
    return {
      ownerId: uid,
      name: typeof data.name === "string" ? data.name : "",
      phone: typeof data.phone === "string" ? data.phone : "",
      email: typeof data.email === "string" ? data.email : "",
      language:
        data.language === "YO" ||
        data.language === "IG" ||
        data.language === "HA"
          ? data.language
          : "EN",
      farmLocation:
        typeof data.farmLocation === "string" ? data.farmLocation : "",
      farmSize: typeof data.farmSize === "string" ? data.farmSize : "",
      familyFarm: Boolean(data.familyFarm),
      syncWifiOnly: Boolean(data.syncWifiOnly),
      privacyAccepted: Boolean(data.privacyAccepted),
      privacyAcceptedAt:
        typeof data.privacyAcceptedAt === "string"
          ? data.privacyAcceptedAt
          : "",
    };
  } catch (err) {
    if (isOfflineFirestoreError(err)) return null;
    handleFirestoreError(err, OperationType.GET, path);
  }
}

export async function saveUserProfile(
  profile: UserAccountProfile
): Promise<void> {
  const uid = profile.ownerId;
  const path = `users/${uid}`;
  const ref = doc(db, "users", uid);
  const payload = {
    name: profile.name.slice(0, 120),
    phone: profile.phone.slice(0, 40),
    email: profile.email.slice(0, 180),
    language: profile.language,
    farmLocation: profile.farmLocation.slice(0, 200),
    farmSize: profile.farmSize.slice(0, 80),
    familyFarm: Boolean(profile.familyFarm),
    syncWifiOnly: Boolean(profile.syncWifiOnly),
    privacyAccepted: Boolean(profile.privacyAccepted),
    privacyAcceptedAt: profile.privacyAcceptedAt.slice(0, 40),
    updatedAt: serverTimestamp() as FieldValue,
  };
  try {
    const existing = await getDoc(ref);
    if (existing.exists()) {
      await updateDoc(ref, payload);
    } else {
      await setDoc(ref, {
        ownerId: uid,
        ...payload,
        createdAt: serverTimestamp() as FieldValue,
      });
    }
  } catch (err) {
    if (isOfflineFirestoreError(err)) throw err;
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

/**
 * Reads server-managed plan, expiry date, and usage counters.
 * This document is strictly read-only to clients in firestore.rules.
 */
export async function fetchServerBillingStatus(
  uid: string
): Promise<ServerBillingStatus | null> {
  const path = `users/${uid}/billing/status`;
  try {
    const snap = await getDoc(doc(db, "users", uid, "billing", "status"));
    if (!snap.exists()) return null;
    const d = snap.data() as Record<string, unknown>;
    return {
      plan: d.plan === "PRO" ? "PRO" : "FREE",
      planExpiresAt:
        typeof d.planExpiresAt === "string" && d.planExpiresAt
          ? d.planExpiresAt
          : null,
      weeklyScanCount: Math.max(0, Number(d.weeklyScanCount) || 0),
      weeklyScanWeekStart:
        typeof d.weeklyScanWeekStart === "string" ? d.weeklyScanWeekStart : "",
      weeklyScanResetAt:
        typeof d.weeklyScanResetAt === "string" ? d.weeklyScanResetAt : "",
      cropRecordsUsed: Math.max(0, Number(d.cropRecordsUsed) || 0),
      farmRecordsUsed: Math.max(0, Number(d.farmRecordsUsed) || 0),
      familyAllowanceEnabled: Boolean(d.familyAllowanceEnabled),
    };
  } catch {
    return null;
  }
}

// --- Sync Record Helpers ---
async function writeSyncRecord(
  uid: string,
  subcollection: string,
  rawId: string,
  dataObj: unknown,
  deleted = false
): Promise<void> {
  const recordId = sanitizeDocId(rawId);
  const path = `users/${uid}/${subcollection}/${recordId}`;
  const ref = doc(db, "users", uid, subcollection, recordId);
  const { cleaned, omittedPhoto } = await compressPayloadImages(dataObj);
  const clientUpdatedAt = Math.max(Date.now(), getRecordTimestamp(dataObj));

  try {
    const existing = await getDoc(ref);
    if (existing.exists()) {
      const prevTs = Number(existing.data()?.clientUpdatedAt) || 0;
      if (prevTs > clientUpdatedAt) return; // Cloud copy is newer — keep newest change
      await updateDoc(ref, {
        payload: cleaned,
        clientUpdatedAt,
        deleted,
        photoOmittedForCloud: omittedPhoto,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ownerId: uid,
        recordId,
        payload: cleaned,
        clientUpdatedAt,
        deleted,
        photoOmittedForCloud: omittedPhoto,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    if (isOfflineFirestoreError(err)) throw err;
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

async function listSyncRecords<T>(
  uid: string,
  subcollection: string,
  maxItems = 120
): Promise<T[]> {
  const path = `users/${uid}/${subcollection}`;
  try {
    const q = query(
      collection(db, "users", uid, subcollection),
      where("ownerId", "==", uid),
      limit(maxItems)
    );
    const snap = await getDocs(q);
    const out: T[] = [];
    for (const d of snap.docs) {
      const row = d.data() as Record<string, unknown>;
      if (row.deleted === true) continue;
      if (row.payload && typeof row.payload === "object") {
        out.push(row.payload as T);
      }
    }
    return out;
  } catch (err) {
    if (isOfflineFirestoreError(err)) return [];
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function pushSnapshotToCloud(
  uid: string,
  snapshot: FullBeeCloudSnapshot
): Promise<void> {
  // Push recent scans (cap at 60 most recent per sync sweep for fast mobile saves)
  for (const scan of snapshot.scans.slice(0, 60)) {
    await writeSyncRecord(uid, "scans", scan.id, scan);
  }
  for (const dossier of snapshot.cropDossiers.slice(0, 60)) {
    await writeSyncRecord(uid, "cropRecords", dossier.id, dossier);
  }
  for (const farm of snapshot.farms.slice(0, 20)) {
    await writeSyncRecord(uid, "farms", farm.id, farm);
  }
  for (const worker of snapshot.workers.slice(0, 50)) {
    await writeSyncRecord(uid, "workers", worker.id, worker);
  }
  for (const listing of snapshot.harvestListings.slice(0, 60)) {
    await writeSyncRecord(uid, "listings", listing.id, listing);
  }
  if (snapshot.farmRecords) {
    await writeSyncRecord(uid, "state", "farm_records", snapshot.farmRecords);
  }
  if (snapshot.glossary) {
    await writeSyncRecord(uid, "state", "glossary", snapshot.glossary);
  }
  await writeSyncRecord(uid, "state", "settings", {
    updatedAt: new Date().toISOString(),
    language: snapshot.language || "EN",
    farmContext: snapshot.farmContext,
    harvestPrivacy: snapshot.harvestPrivacy,
    weeklyScanTracker: snapshot.weeklyScanTracker,
  });
  await writeSyncRecord(uid, "state", "harvest_extras", {
    updatedAt: new Date().toISOString(),
    buyerReviews: snapshot.buyerReviews.slice(0, 50),
    buyerReports: snapshot.buyerReports.slice(0, 30),
    groupPools: snapshot.groupPools.slice(0, 30),
  });
  if (snapshot.feedbackLog.length > 0) {
    await writeSyncRecord(uid, "state", "feedback", {
      updatedAt: new Date().toISOString(),
      items: snapshot.feedbackLog.slice(0, 50),
    });
  }
}

export async function pullSnapshotFromCloud(
  uid: string
): Promise<Partial<FullBeeCloudSnapshot>> {
  const [scans, cropDossiers, farms, workers, harvestListings, stateDocs] =
    await Promise.all([
      listSyncRecords<ScanRecord>(uid, "scans", 120),
      listSyncRecords<CropDossierRecord>(uid, "cropRecords", 100),
      listSyncRecords<FarmProfile>(uid, "farms", 30),
      listSyncRecords<TeamWorker>(uid, "workers", 60),
      listSyncRecords<HarvestListing>(uid, "listings", 100),
      listSyncRecords<Record<string, unknown>>(uid, "state", 20),
    ]);

  const result: Partial<FullBeeCloudSnapshot> = {
    scans,
    cropDossiers,
    farms,
    workers,
    harvestListings,
  };

  for (const s of stateDocs) {
    if (s && Array.isArray((s as { cropCycles?: unknown }).cropCycles)) {
      result.farmRecords = s as unknown as FarmRecordBookState;
    } else if (
      s &&
      "EN" in s &&
      "YO" in s &&
      "IG" in s &&
      "HA" in s
    ) {
      result.glossary = s as unknown as GlossaryByLanguage;
    } else if (s && "buyerReviews" in s && "groupPools" in s) {
      result.buyerReviews = (s.buyerReviews as BuyerReview[]) || [];
      result.buyerReports = (s.buyerReports as BuyerReport[]) || [];
      result.groupPools = (s.groupPools as GroupSalePool[]) || [];
    } else if (s && "farmContext" in s && "language" in s) {
      if (
        s.language === "EN" ||
        s.language === "YO" ||
        s.language === "IG" ||
        s.language === "HA"
      ) {
        result.language = s.language;
      }
      if (s.farmContext) result.farmContext = s.farmContext as FarmContext;
      if (s.harvestPrivacy) {
        result.harvestPrivacy = s.harvestPrivacy as HarvestPrivacySettings;
      }
      if (s.weeklyScanTracker) {
        result.weeklyScanTracker = s.weeklyScanTracker as WeeklyScanTracker;
      }
    } else if (s && Array.isArray((s as { items?: unknown }).items)) {
      result.feedbackLog = (s as { items: TranslationFeedback[] }).items;
    }
  }

  return result;
}

/** Deletes all user-owned cloud documents under `/users/{uid}`. */
export async function deleteAllUserCloudData(uid: string): Promise<void> {
  const subcollections = [
    "scans",
    "cropRecords",
    "farms",
    "workers",
    "listings",
    "state",
  ];
  for (const sub of subcollections) {
    const path = `users/${uid}/${sub}`;
    try {
      const q = query(
        collection(db, "users", uid, sub),
        where("ownerId", "==", uid),
        limit(250)
      );
      const snap = await getDocs(q);
      for (const d of snap.docs) {
        await deleteDoc(d.ref);
      }
    } catch (err) {
      if (isOfflineFirestoreError(err)) throw err;
      handleFirestoreError(err, OperationType.DELETE, path);
    }
  }
  try {
    await deleteDoc(doc(db, "users", uid));
  } catch (err) {
    if (isOfflineFirestoreError(err)) throw err;
    handleFirestoreError(err, OperationType.DELETE, `users/${uid}`);
  }
}

// --- Full Data Exports (PDF, CSV Spreadsheet, JSON Backup) ---
export function exportAllDataJson(
  profile: UserAccountProfile | null,
  snapshot: FullBeeCloudSnapshot
): void {
  const payload = {
    exportedAt: new Date().toISOString(),
    app: "BEE v2.4",
    profile,
    ...snapshot,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `bee-all-my-data-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function exportAllDataCsv(snapshot: FullBeeCloudSnapshot): void {
  const esc = (v: unknown) =>
    `"${String(v ?? "").replace(/"/g, '""').replace(/\r?\n/g, " ")}"`;
  const rows: string[] = [
    ["Section", "Date", "Sector/Plot", "Crop", "Problem/Title", "Details"].join(
      ","
    ),
  ];

  for (const s of snapshot.scans) {
    rows.push(
      [
        "Scan",
        s.timestamp.slice(0, 10),
        s.sectorId,
        s.diagnosis.crop_identified,
        s.diagnosis.problem_name,
        s.status,
      ]
        .map(esc)
        .join(",")
    );
  }
  for (const c of snapshot.cropDossiers) {
    rows.push(
      [
        "Crop Record",
        c.plantingDate,
        c.sectorId,
        c.crop,
        `${c.activities.length} activities / ${c.treatments.length} treatments`,
        c.status,
      ]
        .map(esc)
        .join(",")
    );
  }
  for (const m of snapshot.farmRecords?.moneyRecords || []) {
    rows.push(
      [
        `Money (${m.type})`,
        m.date,
        m.plotId || "",
        m.crop || "",
        m.description,
        `NGN ${m.amountNgn}`,
      ]
        .map(esc)
        .join(",")
    );
  }
  for (const l of snapshot.harvestListings) {
    rows.push(
      [
        "Harvest Listing",
        l.harvestDate,
        l.lga,
        l.crop,
        `${l.quantity} ${l.unit} (Grade ${l.qualityGrade})`,
        l.status,
      ]
        .map(esc)
        .join(",")
    );
  }

  const blob = new Blob([rows.join("\n")], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `bee-all-my-data-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function exportAllDataPdf(
  profile: UserAccountProfile | null,
  snapshot: FullBeeCloudSnapshot
): void {
  const pdf = new jsPDF({ unit: "pt", format: "a4" });
  let y = 48;
  const line = (text: string, bold = false, size = 11) => {
    if (y > 780) {
      pdf.addPage();
      y = 48;
    }
    pdf.setFont("helvetica", bold ? "bold" : "normal");
    pdf.setFontSize(size);
    const wrapped = pdf.splitTextToSize(text, 500) as string[];
    pdf.text(wrapped, 48, y);
    y += wrapped.length * (size + 4) + 4;
  };

  line("BEE v2.4 - Complete Farmer Data Export", true, 18);
  line(`Exported: ${new Date().toLocaleString()}`, false, 10);
  if (profile) {
    line(
      `Farmer: ${profile.name || "Not set"} | Phone: ${profile.phone || "Not set"} | Location: ${profile.farmLocation || "Not set"}`,
      false,
      10
    );
  }
  y += 8;

  line(`Farms: ${snapshot.farms.length}`, true, 13);
  for (const f of snapshot.farms.slice(0, 10)) {
    line(`- ${f.name} (${f.crop}, ${f.totalAreaValue} ${f.areaUnit})`);
  }
  y += 6;

  line(`Crop Leaf Scans: ${snapshot.scans.length}`, true, 13);
  for (const s of snapshot.scans.slice(0, 30)) {
    line(
      `- ${s.timestamp.slice(0, 10)} | ${s.sectorId} | ${s.diagnosis.crop_identified}: ${s.diagnosis.problem_name} (${s.status})`
    );
  }
  y += 6;

  line(`Crop Records: ${snapshot.cropDossiers.length}`, true, 13);
  for (const c of snapshot.cropDossiers.slice(0, 25)) {
    line(
      `- ${c.crop} (${c.sectorId}) | Planted ${c.plantingDate} | ${c.treatments.length} treatments | ${c.status}`
    );
  }
  y += 6;

  line(
    `Harvest Listings: ${snapshot.harvestListings.length} | Money Entries: ${snapshot.farmRecords?.moneyRecords.length || 0}`,
    true,
    13
  );
  pdf.save(`bee-all-my-data-${new Date().toISOString().slice(0, 10)}.pdf`);
}
