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
} from "firebase/firestore";
import { db, handleFirestoreError, OperationType } from "./firebase";
import {
  ADMIN_EMAIL,
  type BuyerAccountProfile,
  type BuyerMatchScore,
  type BuyRequest,
  type ListingMatchScore,
  type MatchNotification,
  type NotificationKind,
  type PublicHarvestListing,
} from "../types/buyer";
import type { HarvestListing } from "../types/bee";
import type { User } from "firebase/auth";

const LOCAL_BUYER_PROFILES_KEY = "bee_v24_buyer_profiles_v1";
const LOCAL_BUY_REQUESTS_KEY = "bee_v24_buy_requests_v1";
const LOCAL_PUBLIC_LISTINGS_KEY = "bee_v24_public_listings_v1";
const LOCAL_NOTIFS_KEY = "bee_v24_match_notifications_v1";

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite(key: string, val: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch {
    // Non-fatal
  }
}

export function isVerifiedAdmin(user: User | null): boolean {
  if (!user || !user.email) return false;
  return (
    user.email.toLowerCase() === ADMIN_EMAIL.toLowerCase() &&
    user.emailVerified === true
  );
}

function normalize(val: string | undefined): string {
  return (val || "").trim().toLowerCase();
}

function cropMatches(targetCrop: string, wantedList: string[]): boolean {
  const norm = normalize(targetCrop);
  if (!norm) return false;
  return wantedList.some((c) => {
    const wc = normalize(c);
    return wc && (wc === norm || wc.includes(norm) || norm.includes(wc));
  });
}

function qualityMatches(listingQuality: string, buyerQuality: string): boolean {
  const bq = normalize(buyerQuality);
  if (!bq || bq === "any" || bq === "all") return true;
  const lq = normalize(listingQuality);
  if (!lq) return false;
  if (bq.includes("c")) return true; // accepts Grade A, B, C
  if (bq.includes("b")) return lq.includes("a") || lq.includes("b");
  return lq.includes("a");
}

function extractFirstNumber(text: string): number {
  const m = (text || "").match(/\d+(\.\d+)?/);
  return m ? Number(m[0]) : 0;
}

function normalizeToKg(qty: number, unit: string): number {
  const u = normalize(unit);
  if (u.includes("tonne") || u.includes("ton")) return qty * 1000;
  if (u.includes("bag")) return qty * 100;
  if (u.includes("basket")) return qty * 30;
  return qty;
}

function locationScore(
  stateA: string,
  lgaA: string,
  stateB: string,
  lgaB: string,
  extraArea = ""
): { points: number; reason?: string } {
  const sA = normalize(stateA);
  const sB = normalize(stateB);
  const lA = normalize(lgaA);
  const lB = normalize(lgaB);
  const area = normalize(extraArea);
  if (lA && lB && lA === lB && (!sA || !sB || sA === sB)) {
    return { points: 25, reason: `Same LGA (${lgaA})` };
  }
  if (sA && sB && sA === sB) {
    return { points: 18, reason: `Same state (${stateA})` };
  }
  if (area && ((sA && area.includes(sA)) || (lA && area.includes(lA)) || area.includes("nationwide") || area.includes("all"))) {
    return { points: 16, reason: `Serves ${stateA || "your area"}` };
  }
  return { points: 4 };
}

function dateScore(harvestDate: string, neededByDate: string): { points: number; reason?: string } {
  if (!harvestDate || !neededByDate) return { points: 6 };
  const hMs = new Date(harvestDate).getTime();
  const nMs = new Date(neededByDate).getTime();
  if (Number.isNaN(hMs) || Number.isNaN(nMs)) return { points: 6 };
  const diffDays = Math.round((nMs - hMs) / 86_400_000);
  if (diffDays >= 0 && diffDays <= 14) {
    return { points: 15, reason: "Ready before needed date" };
  }
  if (Math.abs(diffDays) <= 30) {
    return { points: 10, reason: "Close to needed date" };
  }
  return { points: 2 };
}

/**
 * Automatic ranking: find matching buyers & open buy requests for a farmer's harvest listing.
 */
export function matchBuyersForListing(
  listing: {
    crop: string;
    quantity: number;
    unit: string;
    quality: string;
    state: string;
    lga: string;
    harvestDate?: string;
    expectedDate?: string;
  },
  buyerProfiles: BuyerAccountProfile[],
  buyRequests: BuyRequest[]
): BuyerMatchScore[] {
  const results: BuyerMatchScore[] = [];
  const lQtyKg = normalizeToKg(listing.quantity || 0, listing.unit || "kg");
  const hDate = listing.harvestDate || listing.expectedDate || "";

  // Match open Buy Requests first (highest signal)
  for (const req of buyRequests) {
    if (req.status !== "open") continue;
    if (!cropMatches(listing.crop, [req.crop])) continue;
    let score = 35;
    const reasons: string[] = [`Wants ${req.crop}`];

    const rQtyKg = normalizeToKg(req.quantity || 0, req.unit || "kg");
    if (rQtyKg > 0 && lQtyKg > 0) {
      if (lQtyKg >= rQtyKg * 0.5 && lQtyKg <= rQtyKg * 2.5) {
        score += 15;
        reasons.push(`Fits volume (${req.quantity} ${req.unit})`);
      } else {
        score += 6;
      }
    }

    if (qualityMatches(listing.quality, req.quality)) {
      score += 10;
      reasons.push(`Accepts ${listing.quality}`);
    }

    const loc = locationScore(listing.state, listing.lga, req.state, req.lga, req.deliveryArea);
    score += loc.points;
    if (loc.reason) reasons.push(loc.reason);

    const ds = dateScore(hDate, req.neededByDate);
    score += ds.points;
    if (ds.reason) reasons.push(ds.reason);

    if (req.buyerVerified) {
      score += 5;
      reasons.push("Verified buyer");
    }

    results.push({
      buyerId: req.ownerId,
      businessName: req.businessName,
      buyerType: req.buyerType,
      phone: req.buyerPhone,
      verified: req.buyerVerified,
      state: req.state,
      lga: req.lga,
      areasServed: req.deliveryArea,
      quantityNeeded: `${req.quantity} ${req.unit}`,
      qualityWanted: req.quality,
      score: Math.min(100, score),
      reasons,
      requestId: req.requestId,
      priceOfferedNgn: req.priceOfferedNgn,
      neededByDate: req.neededByDate,
    });
  }

  // Match Buyer Profiles even if they haven't posted a specific open request yet
  for (const bp of buyerProfiles) {
    if (!cropMatches(listing.crop, bp.cropsWanted || [])) continue;
    let score = 30;
    const reasons: string[] = [`Buys ${listing.crop}`];

    const wantedNum = extractFirstNumber(bp.quantityNeeded);
    if (wantedNum > 0 && lQtyKg > 0) {
      const bKg = normalizeToKg(wantedNum, bp.quantityNeeded);
      if (lQtyKg >= bKg * 0.4) {
        score += 15;
        reasons.push(`Volume fits (${bp.quantityNeeded})`);
      } else {
        score += 6;
      }
    } else {
      score += 8;
    }

    if (qualityMatches(listing.quality, bp.qualityWanted)) {
      score += 10;
      reasons.push(`Quality fits (${bp.qualityWanted || "Any"})`);
    }

    const loc = locationScore(listing.state, listing.lga, bp.state, bp.lga, bp.areasServed);
    score += loc.points;
    if (loc.reason) reasons.push(loc.reason);

    if (bp.verified) {
      score += 5;
      reasons.push("Verified buyer");
    }

    results.push({
      buyerId: bp.ownerId,
      businessName: bp.businessName,
      buyerType: bp.buyerType,
      phone: bp.phone,
      verified: bp.verified,
      state: bp.state,
      lga: bp.lga,
      areasServed: bp.areasServed,
      quantityNeeded: bp.quantityNeeded,
      qualityWanted: bp.qualityWanted || "Any",
      score: Math.min(100, score),
      reasons,
    });
  }

  return results
    .sort((a, b) => {
      if (b.verified !== a.verified) return b.verified ? 1 : -1;
      return b.score - a.score;
    })
    .slice(0, 25);
}

/**
 * Automatic ranking: find nearby matching farmer harvest listings for a buyer profile / requests.
 */
export function matchListingsForBuyer(
  buyer: BuyerAccountProfile,
  myRequests: BuyRequest[],
  listings: PublicHarvestListing[]
): ListingMatchScore[] {
  const openReqs = myRequests.filter((r) => r.status === "open");
  const allWantedCrops = Array.from(
    new Set([...(buyer.cropsWanted || []), ...openReqs.map((r) => r.crop)])
  );
  const results: ListingMatchScore[] = [];

  for (const item of listings) {
    if (item.status !== "open" || item.ownerId === buyer.ownerId) continue;
    if (!cropMatches(item.crop, allWantedCrops)) continue;

    let score = 35;
    const reasons: string[] = [`Matches ${item.crop}`];

    const matchingReq = openReqs.find((r) => cropMatches(item.crop, [r.crop]));
    const wantedQuality = matchingReq?.quality || buyer.qualityWanted || "Any";
    if (qualityMatches(item.quality, wantedQuality)) {
      score += 15;
      reasons.push(`${item.quality}`);
    }

    const loc = locationScore(
      item.state,
      item.lga,
      matchingReq?.state || buyer.state,
      matchingReq?.lga || buyer.lga,
      matchingReq?.deliveryArea || buyer.areasServed
    );
    score += loc.points;
    if (loc.reason) reasons.push(loc.reason);

    if (matchingReq) {
      const ds = dateScore(item.harvestDate, matchingReq.neededByDate);
      score += ds.points;
      if (ds.reason) reasons.push(ds.reason);
      score += 10;
      reasons.push("Matches your buy request");
    } else {
      score += 8;
    }

    results.push({
      listing: item,
      score: Math.min(100, score),
      reasons,
    });
  }

  return results.sort((a, b) => b.score - a.score).slice(0, 30);
}

// --- Contact link builders (never share farmer phone unless contactShared === true) ---
export function buildTelHref(phone: string): string {
  return `tel:${(phone || "").replace(/[^\d+]/g, "")}`;
}

export function buildSmsHref(phone: string, message: string): string {
  const clean = (phone || "").replace(/[^\d+]/g, "");
  return `sms:${clean}?body=${encodeURIComponent(message)}`;
}

export function buildWhatsAppHref(phone: string, message: string): string {
  let digits = (phone || "").replace(/\D/g, "");
  if (digits.startsWith("0") && digits.length === 11) {
    digits = `234${digits.slice(1)}`;
  }
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function maybeSendBrowserNotification(title: string, body: string): void {
  try {
    if (typeof window === "undefined" || !("Notification" in window)) return;
    if (Notification.permission === "granted") {
      new Notification(title, { body });
    }
  } catch {
    // Non-fatal
  }
}

export async function requestNotificationPermission(): Promise<NotificationPermission | "unsupported"> {
  try {
    if (typeof window === "undefined" || !("Notification" in window)) {
      return "unsupported";
    }
    return await Notification.requestPermission();
  } catch {
    return "denied";
  }
}

// --- Firestore CRUD with local fallback ---
function cleanId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 120) || `id_${Date.now()}`;
}

export async function saveBuyerProfile(
  uid: string,
  profile: Omit<BuyerAccountProfile, "ownerId" | "verified" | "verifiedAt" | "adminNote">
): Promise<BuyerAccountProfile> {
  const ref = doc(db, "buyers", uid);
  let existingVerified = false;
  let existingVerifiedAt: string | undefined;
  let exists = false;
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      exists = true;
      const d = snap.data();
      existingVerified = Boolean(d.verified);
      existingVerifiedAt = typeof d.verifiedAt === "string" ? d.verifiedAt : undefined;
    }
  } catch {
    // Proceed offline/optimistic
  }

  const saved: BuyerAccountProfile = {
    ownerId: uid,
    name: profile.name.slice(0, 120),
    businessName: profile.businessName.slice(0, 160),
    buyerType: profile.buyerType.slice(0, 60),
    state: profile.state.slice(0, 80),
    lga: profile.lga.slice(0, 80),
    areasServed: profile.areasServed.slice(0, 240),
    phone: profile.phone.slice(0, 40),
    cropsWanted: profile.cropsWanted.slice(0, 20),
    quantityNeeded: profile.quantityNeeded.slice(0, 80),
    qualityWanted: (profile.qualityWanted || "Any").slice(0, 40),
    verified: exists ? existingVerified : false,
    ...(existingVerifiedAt ? { verifiedAt: existingVerifiedAt } : {}),
    updatedAtMs: Date.now(),
  };

  // Update local cache
  const local = safeRead<BuyerAccountProfile[]>(LOCAL_BUYER_PROFILES_KEY, []);
  safeWrite(LOCAL_BUYER_PROFILES_KEY, [saved, ...local.filter((b) => b.ownerId !== uid)]);

  try {
    if (exists) {
      await updateDoc(ref, {
        name: saved.name,
        businessName: saved.businessName,
        buyerType: saved.buyerType,
        state: saved.state,
        lga: saved.lga,
        areasServed: saved.areasServed,
        phone: saved.phone,
        cropsWanted: saved.cropsWanted,
        quantityNeeded: saved.quantityNeeded,
        qualityWanted: saved.qualityWanted,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ownerId: uid,
        name: saved.name,
        businessName: saved.businessName,
        buyerType: saved.buyerType,
        state: saved.state,
        lga: saved.lga,
        areasServed: saved.areasServed,
        phone: saved.phone,
        cropsWanted: saved.cropsWanted,
        quantityNeeded: saved.quantityNeeded,
        qualityWanted: saved.qualityWanted,
        verified: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, exists ? OperationType.UPDATE : OperationType.CREATE, `buyers/${uid}`);
  }
  return saved;
}

export async function fetchBuyerProfile(uid: string): Promise<BuyerAccountProfile | null> {
  try {
    const snap = await getDoc(doc(db, "buyers", uid));
    if (snap.exists()) {
      const d = snap.data();
      return {
        ownerId: String(d.ownerId || uid),
        name: String(d.name || ""),
        businessName: String(d.businessName || ""),
        buyerType: String(d.buyerType || "market_trader"),
        state: String(d.state || ""),
        lga: String(d.lga || ""),
        areasServed: String(d.areasServed || ""),
        phone: String(d.phone || ""),
        cropsWanted: Array.isArray(d.cropsWanted) ? d.cropsWanted.map(String) : [],
        quantityNeeded: String(d.quantityNeeded || ""),
        qualityWanted: String(d.qualityWanted || "Any"),
        verified: Boolean(d.verified),
        verifiedAt: typeof d.verifiedAt === "string" ? d.verifiedAt : undefined,
        adminNote: typeof d.adminNote === "string" ? d.adminNote : undefined,
      };
    }
  } catch {
    // Fallback to local
  }
  const local = safeRead<BuyerAccountProfile[]>(LOCAL_BUYER_PROFILES_KEY, []);
  return local.find((b) => b.ownerId === uid) || null;
}

export async function listAllBuyerProfiles(): Promise<BuyerAccountProfile[]> {
  try {
    const snap = await getDocs(query(collection(db, "buyers"), limit(150)));
    const items: BuyerAccountProfile[] = snap.docs.map((docSnap) => {
      const d = docSnap.data();
      return {
        ownerId: String(d.ownerId || docSnap.id),
        name: String(d.name || ""),
        businessName: String(d.businessName || ""),
        buyerType: String(d.buyerType || "market_trader"),
        state: String(d.state || ""),
        lga: String(d.lga || ""),
        areasServed: String(d.areasServed || ""),
        phone: String(d.phone || ""),
        cropsWanted: Array.isArray(d.cropsWanted) ? d.cropsWanted.map(String) : [],
        quantityNeeded: String(d.quantityNeeded || ""),
        qualityWanted: String(d.qualityWanted || "Any"),
        verified: Boolean(d.verified),
        verifiedAt: typeof d.verifiedAt === "string" ? d.verifiedAt : undefined,
        adminNote: typeof d.adminNote === "string" ? d.adminNote : undefined,
      };
    });
    safeWrite(LOCAL_BUYER_PROFILES_KEY, items);
    return items;
  } catch {
    return safeRead<BuyerAccountProfile[]>(LOCAL_BUYER_PROFILES_KEY, []);
  }
}

export async function setBuyerVerificationByAdmin(
  adminUid: string,
  buyerId: string,
  verified: boolean,
  adminNote = ""
): Promise<void> {
  const ref = doc(db, "buyers", buyerId);
  const nowIso = new Date().toISOString();
  await updateDoc(ref, {
    verified,
    verifiedAt: verified ? nowIso : "",
    adminNote: adminNote.slice(0, 300),
    updatedAt: serverTimestamp(),
  });
  await sendMatchNotification({
    senderId: adminUid,
    recipientId: buyerId,
    kind: verified ? "BUYER_VERIFIED" : "BUYER_REVOKED",
    title: verified
      ? "Your buyer account is now Verified"
      : "Your buyer verification was removed",
    body: verified
      ? "Farmers will now see a Verified badge on your business profile and buy requests."
      : adminNote || "Your account is currently shown as Not yet verified.",
  });
}

export async function createBuyRequest(req: Omit<BuyRequest, "requestId" | "createdAtMs">): Promise<BuyRequest> {
  const requestId = cleanId(`req_${req.ownerId.slice(0, 8)}_${Date.now()}`);
  const full: BuyRequest = {
    ...req,
    requestId,
    createdAtMs: Date.now(),
  };
  const local = safeRead<BuyRequest[]>(LOCAL_BUY_REQUESTS_KEY, []);
  safeWrite(LOCAL_BUY_REQUESTS_KEY, [full, ...local]);

  try {
    await setDoc(doc(db, "buyRequests", requestId), {
      ownerId: full.ownerId,
      requestId: full.requestId,
      businessName: full.businessName.slice(0, 160),
      buyerType: full.buyerType.slice(0, 60),
      buyerVerified: Boolean(full.buyerVerified),
      buyerPhone: full.buyerPhone.slice(0, 40),
      crop: full.crop.slice(0, 80),
      quantity: Math.max(1, Number(full.quantity) || 1),
      unit: full.unit.slice(0, 30),
      quality: full.quality.slice(0, 40),
      state: full.state.slice(0, 80),
      lga: full.lga.slice(0, 80),
      deliveryArea: full.deliveryArea.slice(0, 180),
      ...(full.priceOfferedNgn && full.priceOfferedNgn > 0
        ? { priceOfferedNgn: full.priceOfferedNgn }
        : {}),
      neededByDate: full.neededByDate.slice(0, 30),
      ...(full.notes ? { notes: full.notes.slice(0, 400) } : {}),
      status: full.status,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `buyRequests/${requestId}`);
  }
  return full;
}

export async function listOpenBuyRequests(): Promise<BuyRequest[]> {
  try {
    const snap = await getDocs(query(collection(db, "buyRequests"), limit(150)));
    const items: BuyRequest[] = snap.docs.map((docSnap) => {
      const d = docSnap.data();
      return {
        requestId: String(d.requestId || docSnap.id),
        ownerId: String(d.ownerId || ""),
        businessName: String(d.businessName || ""),
        buyerType: String(d.buyerType || ""),
        buyerVerified: Boolean(d.buyerVerified),
        buyerPhone: String(d.buyerPhone || ""),
        crop: String(d.crop || ""),
        quantity: Number(d.quantity || 0),
        unit: String(d.unit || "kg"),
        quality: String(d.quality || "Any"),
        state: String(d.state || ""),
        lga: String(d.lga || ""),
        deliveryArea: String(d.deliveryArea || ""),
        priceOfferedNgn: typeof d.priceOfferedNgn === "number" ? d.priceOfferedNgn : undefined,
        neededByDate: String(d.neededByDate || ""),
        notes: typeof d.notes === "string" ? d.notes : undefined,
        status: d.status === "closed" ? "closed" : "open",
      };
    });
    safeWrite(LOCAL_BUY_REQUESTS_KEY, items);
    return items;
  } catch {
    return safeRead<BuyRequest[]>(LOCAL_BUY_REQUESTS_KEY, []);
  }
}

export async function closeOrDeleteBuyRequest(requestId: string): Promise<void> {
  const local = safeRead<BuyRequest[]>(LOCAL_BUY_REQUESTS_KEY, []);
  safeWrite(LOCAL_BUY_REQUESTS_KEY, local.filter((r) => r.requestId !== requestId));
  try {
    await deleteDoc(doc(db, "buyRequests", requestId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `buyRequests/${requestId}`);
  }
}

export async function publishHarvestListingPublicly(
  uid: string,
  farmerLabel: string,
  listing: HarvestListing,
  contactShared: boolean,
  farmerPhone: string
): Promise<PublicHarvestListing> {
  const listingId = cleanId(listing.id);
  const pub: PublicHarvestListing = {
    listingId,
    ownerId: uid,
    farmerLabel: (farmerLabel || "Farmer").slice(0, 120),
    crop: String(listing.crop || "").slice(0, 80),
    quantity: Math.max(1, Number(listing.quantity) || 1),
    unit: String(listing.unit || "kg").slice(0, 30),
    quality: `Grade ${listing.qualityGrade || "B"}`.slice(0, 40),
    harvestDate: String(listing.harvestDate || "").slice(0, 30),
    state: String(listing.state || "").slice(0, 80),
    lga: String(listing.lga || "").slice(0, 80),
    community: String(listing.community || "").slice(0, 120),
    askingPriceNgn:
      listing.askingPriceNgn && listing.askingPriceNgn > 0
        ? listing.askingPriceNgn
        : undefined,
    healthNote:
      listing.healthFlags && listing.healthFlags.length > 0
        ? listing.healthFlags
            .map((f) => f.label)
            .join(", ")
            .slice(0, 240)
        : undefined,
    contactShared,
    contactPhone: contactShared ? (farmerPhone || "").slice(0, 40) : "",
    status: listing.status === "sold" ? "sold" : "open",
    createdAtMs: Date.now(),
  };

  const local = safeRead<PublicHarvestListing[]>(LOCAL_PUBLIC_LISTINGS_KEY, []);
  safeWrite(LOCAL_PUBLIC_LISTINGS_KEY, [pub, ...local.filter((x) => x.listingId !== listingId)]);

  try {
    const ref = doc(db, "publicListings", listingId);
    const snap = await getDoc(ref);
    const payload = {
      ownerId: uid,
      listingId,
      farmerLabel: pub.farmerLabel,
      crop: pub.crop,
      quantity: pub.quantity,
      unit: pub.unit,
      quality: pub.quality,
      harvestDate: pub.harvestDate,
      state: pub.state,
      lga: pub.lga,
      community: pub.community,
      ...(pub.askingPriceNgn ? { askingPriceNgn: pub.askingPriceNgn } : {}),
      ...(pub.healthNote ? { healthNote: pub.healthNote } : {}),
      contactShared: pub.contactShared,
      contactPhone: pub.contactPhone,
      status: pub.status,
      updatedAt: serverTimestamp(),
    };
    if (snap.exists()) {
      await updateDoc(ref, payload);
    } else {
      await setDoc(ref, { ...payload, createdAt: serverTimestamp() });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `publicListings/${listingId}`);
  }
  return pub;
}

export async function listPublicHarvestListings(): Promise<PublicHarvestListing[]> {
  try {
    const snap = await getDocs(query(collection(db, "publicListings"), limit(150)));
    const items: PublicHarvestListing[] = snap.docs.map((docSnap) => {
      const d = docSnap.data();
      return {
        listingId: String(d.listingId || docSnap.id),
        ownerId: String(d.ownerId || ""),
        farmerLabel: String(d.farmerLabel || "Farmer"),
        crop: String(d.crop || ""),
        quantity: Number(d.quantity || 0),
        unit: String(d.unit || "kg"),
        quality: String(d.quality || "Grade B"),
        harvestDate: String(d.harvestDate || ""),
        state: String(d.state || ""),
        lga: String(d.lga || ""),
        community: String(d.community || ""),
        askingPriceNgn: typeof d.askingPriceNgn === "number" ? d.askingPriceNgn : undefined,
        healthNote: typeof d.healthNote === "string" ? d.healthNote : undefined,
        contactShared: Boolean(d.contactShared),
        contactPhone: Boolean(d.contactShared) ? String(d.contactPhone || "") : "",
        status: d.status === "sold" ? "sold" : d.status === "withdrawn" ? "withdrawn" : "open",
      };
    });
    safeWrite(LOCAL_PUBLIC_LISTINGS_KEY, items);
    return items;
  } catch {
    return safeRead<PublicHarvestListing[]>(LOCAL_PUBLIC_LISTINGS_KEY, []);
  }
}

export async function sendMatchNotification(input: {
  senderId: string;
  recipientId: string;
  kind: NotificationKind;
  title: string;
  body: string;
  crop?: string;
  location?: string;
  contactPhone?: string;
}): Promise<void> {
  const notifId = cleanId(`ntf_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`);
  try {
    await setDoc(doc(db, "users", input.recipientId, "notifications", notifId), {
      notifId,
      senderId: input.senderId,
      recipientId: input.recipientId,
      kind: input.kind,
      title: input.title.slice(0, 160),
      body: input.body.slice(0, 400),
      ...(input.crop ? { crop: input.crop.slice(0, 80) } : {}),
      ...(input.location ? { location: input.location.slice(0, 160) } : {}),
      ...(input.contactPhone ? { contactPhone: input.contactPhone.slice(0, 40) } : {}),
      read: false,
      createdAt: serverTimestamp(),
    });
  } catch {
    // Offline or recipient permission fallback: don't block farmer flow
  }
}

export async function listMyNotifications(uid: string): Promise<MatchNotification[]> {
  try {
    const snap = await getDocs(
      query(
        collection(db, "users", uid, "notifications"),
        where("recipientId", "==", uid),
        limit(60)
      )
    );
    const items: MatchNotification[] = snap.docs
      .map((docSnap) => {
        const d = docSnap.data();
        return {
          notifId: String(d.notifId || docSnap.id),
          senderId: String(d.senderId || ""),
          recipientId: String(d.recipientId || uid),
          kind: (d.kind || "BUYER_MATCH") as NotificationKind,
          title: String(d.title || ""),
          body: String(d.body || ""),
          crop: typeof d.crop === "string" ? d.crop : undefined,
          location: typeof d.location === "string" ? d.location : undefined,
          contactPhone: typeof d.contactPhone === "string" ? d.contactPhone : undefined,
          read: Boolean(d.read),
          createdAtMs: d.createdAt?.toMillis ? d.createdAt.toMillis() : Date.now(),
        };
      })
      .sort((a, b) => (b.createdAtMs || 0) - (a.createdAtMs || 0));
    safeWrite(`${LOCAL_NOTIFS_KEY}_${uid}`, items);
    return items;
  } catch {
    return safeRead<MatchNotification[]>(`${LOCAL_NOTIFS_KEY}_${uid}`, []);
  }
}

export async function markNotificationRead(uid: string, notifId: string): Promise<void> {
  const local = safeRead<MatchNotification[]>(`${LOCAL_NOTIFS_KEY}_${uid}`, []);
  safeWrite(
    `${LOCAL_NOTIFS_KEY}_${uid}`,
    local.map((n) => (n.notifId === notifId ? { ...n, read: true } : n))
  );
  try {
    await updateDoc(doc(db, "users", uid, "notifications", notifId), {
      read: true,
    });
  } catch {
    // Non-fatal
  }
}
