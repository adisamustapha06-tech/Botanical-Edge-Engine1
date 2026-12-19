import type { LanguageCode } from "../types/bee";
import type { AccountRole } from "../types/buyer";

export interface LocalUserProfile {
  id: string;
  role: AccountRole;
  name: string;
  phone: string;
  language: LanguageCode;
  // Farmer fields
  farmLocation: string;
  familyFarm: boolean;
  // Buyer fields
  businessName: string;
  buyerType: string;
  location: string;
  areasServed: string;
  cropsWanted: string[];
  // Meta
  isGuest: boolean;
  createdAt: string;
  updatedAt: string;
}

const PROFILE_STORAGE_KEY = "bee_v24_local_profile_v2";
const ONBOARDED_KEY = "bee_v24_local_onboarded_v2";

export function loadLocalProfile(): LocalUserProfile | null {
  try {
    const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<LocalUserProfile>;
    if (!parsed || typeof parsed !== "object") return null;
    return {
      id: typeof parsed.id === "string" && parsed.id ? parsed.id : `local_${Date.now()}`,
      role: parsed.role === "BUYER" ? "BUYER" : "FARMER",
      name: typeof parsed.name === "string" ? parsed.name : "",
      phone: typeof parsed.phone === "string" ? parsed.phone : "",
      language:
        parsed.language === "YO" ||
        parsed.language === "IG" ||
        parsed.language === "HA"
          ? parsed.language
          : "EN",
      farmLocation: typeof parsed.farmLocation === "string" ? parsed.farmLocation : "",
      familyFarm: Boolean(parsed.familyFarm),
      businessName: typeof parsed.businessName === "string" ? parsed.businessName : "",
      buyerType: typeof parsed.buyerType === "string" && parsed.buyerType ? parsed.buyerType : "market_trader",
      location: typeof parsed.location === "string" ? parsed.location : "",
      areasServed: typeof parsed.areasServed === "string" ? parsed.areasServed : "",
      cropsWanted: Array.isArray(parsed.cropsWanted)
        ? parsed.cropsWanted.map(String).filter(Boolean)
        : ["Maize"],
      isGuest: Boolean(parsed.isGuest),
      createdAt: typeof parsed.createdAt === "string" ? parsed.createdAt : new Date().toISOString(),
      updatedAt: typeof parsed.updatedAt === "string" ? parsed.updatedAt : new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export function saveLocalProfile(profile: LocalUserProfile): LocalUserProfile {
  const next: LocalUserProfile = {
    ...profile,
    updatedAt: new Date().toISOString(),
  };
  try {
    localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(next));
    localStorage.setItem(ONBOARDED_KEY, "1");
  } catch {
    // Storage quota/private-mode safe fallback — state still updates in memory
  }
  return next;
}

export function hasCompletedOnboarding(): boolean {
  try {
    return localStorage.getItem(ONBOARDED_KEY) === "1" || Boolean(localStorage.getItem(PROFILE_STORAGE_KEY));
  } catch {
    return false;
  }
}

export function clearLocalProfile(): void {
  try {
    localStorage.removeItem(PROFILE_STORAGE_KEY);
    localStorage.removeItem(ONBOARDED_KEY);
  } catch {
    // Non-fatal
  }
}

export function createGuestProfile(
  role: AccountRole,
  language: LanguageCode
): LocalUserProfile {
  const now = new Date().toISOString();
  return saveLocalProfile({
    id: `guest_${Date.now()}`,
    role,
    name: role === "BUYER" ? "Guest Buyer" : "Guest Farmer",
    phone: "",
    language,
    farmLocation: "",
    familyFarm: false,
    businessName: "",
    buyerType: "market_trader",
    location: "",
    areasServed: "",
    cropsWanted: ["Maize", "Cassava"],
    isGuest: true,
    createdAt: now,
    updatedAt: now,
  });
}
