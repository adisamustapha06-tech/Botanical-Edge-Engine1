import type { LanguageCode } from "../types/bee";

/**
 * SINGLE SOURCE OF TRUTH FOR ALL APP LIMITS.
 * There are exactly three free limits across all of BEE:
 *  1. WEEKLY_SCAN_LIMIT = 150 real scans per week (resets Monday 00:00 WAT, UTC+1)
 *  2. FREE_CROP_RECORD_LIMIT = 150 free crop record additions in total
 *  3. FREE_FARM_RECORD_LIMIT = 150 free farm record additions in total (separate)
 */
export const WEEKLY_SCAN_LIMIT = 150;
export const FREE_CROP_RECORD_LIMIT = 150;
export const FREE_FARM_RECORD_LIMIT = 150;

/** Extra smallholder allowance granted when "I farm for my family" is enabled. */
export const FAMILY_SCAN_EXTRA_ALLOWANCE = 50;
export const FAMILY_RECORD_EXTRA_ALLOWANCE = 50;

export const PLAN_SUMMARY_COPY: Record<LanguageCode, string> = {
  EN: "150 free scans every week, 150 free crop records, 150 free farm records. Everything else is free.",
  YO: "Àyẹ̀wò ọ̀fẹ́ 150 lọ́sọ̀ọ̀sẹ̀, àkọsílẹ̀ irúgbìn ọ̀fẹ́ 150, àkọsílẹ̀ oko ọ̀fẹ́ 150. Gbogbo ohun mìíràn jẹ́ ọ̀fẹ́.",
  IG: "Nnyocha efu 150 kwa izu, ndekọ ihe ọkụkụ efu 150, ndekọ ubi efu 150. Ihe ndị ọzọ niile bụ n'efu.",
  HA: "Bincike kyauta 150 kowane mako, rikodin shuki kyauta 150, rikodin gona kyauta 150. Sauran komai kyauta ne.",
};

export const FAMILY_SCAN_KEY = "bee_v24_family_scan_allowance_v1";

export function isFamilyScanAllowanceEnabled(): boolean {
  try {
    return localStorage.getItem(FAMILY_SCAN_KEY) === "1";
  } catch {
    return false;
  }
}

export function enableFamilyScanAllowance(): void {
  try {
    localStorage.setItem(FAMILY_SCAN_KEY, "1");
  } catch {
    // Non-fatal
  }
}

export function getEffectiveWeeklyScanLimit(): number {
  return (
    WEEKLY_SCAN_LIMIT +
    (isFamilyScanAllowanceEnabled() ? FAMILY_SCAN_EXTRA_ALLOWANCE : 0)
  );
}
