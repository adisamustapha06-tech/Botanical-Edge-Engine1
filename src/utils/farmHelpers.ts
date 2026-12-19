import type {
  AreaUnit,
  FarmProfile,
  LanguageCode,
  ScanRecord,
  SectorMapStatus,
  SubscriptionCycle,
} from "../types/bee";

export interface NigerianAgroRegion {
  key: string;
  label: string;
  lat: number;
  lon: number;
}

export const NIGERIAN_AGRO_REGIONS: NigerianAgroRegion[] = [
  { key: "south-west", label: "South-West (Ibadan / Oyo / Ogun)", lat: 7.3775, lon: 3.947 },
  { key: "south-east", label: "South-East (Enugu / Anambra / Imo)", lat: 6.4584, lon: 7.5464 },
  { key: "south-south", label: "South-South (Benin / Delta / Rivers)", lat: 6.335, lon: 5.6037 },
  { key: "middle-belt", label: "Middle Belt (Makurdi / Benue / Nasarawa)", lat: 7.7322, lon: 8.5391 },
  { key: "north-west", label: "North-West (Kano / Kaduna / Katsina)", lat: 12.0022, lon: 8.592 },
  { key: "north-east", label: "North-East (Jos / Bauchi / Gombe)", lat: 9.8965, lon: 8.8583 },
];

export interface ProPricingTier {
  cycle: SubscriptionCycle;
  priceNgn: string;
  periodLabel: Record<LanguageCode, string>;
  audience: Record<LanguageCode, string>;
  highlights: Record<LanguageCode, string[]>;
}

export const PRO_PRICING_TIERS: ProPricingTier[] = [
  {
    cycle: "monthly",
    priceNgn: "₦2,500",
    periodLabel: {
      EN: "per month",
      YO: "lósù kọ̀ọ̀kan",
      IG: "kwa ọnwa",
      HA: "a kowane wata",
    },
    audience: {
      EN: "For growing farms testing full sector mapping",
      YO: "Fún oko tó ń dàgbà tí ó fẹ́ máàpù kíkún",
      IG: "Maka ubi na-eto eto chọrọ maapụ zuru ezu",
      HA: "Don gonaki masu tasowa masu son taswira",
    },
    highlights: {
      EN: [
        "Unlimited weekly leaf scans",
        "Farm Map & multiple farms",
        "PDF season report & trend charts",
      ],
      YO: [
        "Àyẹ̀wò ewé láìní òpin lọ́sọ̀ọ̀sẹ̀",
        "Máàpù oko & oko púpọ̀",
        "Ìròyìn PDF & àwòrán ìlọsíwájú",
      ],
      IG: [
        "Nnyocha akwụkwọ enweghị oke kwa izu",
        "Maapụ ubi & ọtụtụ ubi",
        "Akụkọ oge PDF & chaatị usoro",
      ],
      HA: [
        "Binciken ganye mara iyaka kowane mako",
        "Taswirar gona & gonaki da yawa",
        "Rahoton PDF & jadawalin cigaba",
      ],
    },
  },
  {
    cycle: "seasonal",
    priceNgn: "₦8,000",
    periodLabel: {
      EN: "per 4-month season",
      YO: "fún ìgbà oṣù 4",
      IG: "maka oge ọnwa 4",
      HA: "na kaka (watanni 4)",
    },
    audience: {
      EN: "Best value for planting to harvest",
      YO: "Ó dára jù lọ láti ìgbìn dé ìkórè",
      IG: "Kachasị mma site na ọkụkụ ruo owuwe ihe ubi",
      HA: "Mafi kyau daga shuka har zuwa girbi",
    },
    highlights: {
      EN: [
        "Unlimited scans & weather outbreak alerts",
        "Multiple farms & team access",
        "Save ₦2,000 vs. monthly billing",
      ],
      YO: [
        "Àyẹ̀wò láìní òpin & ìkìlọ̀ ojú-ọjọ́",
        "Oko púpọ̀ & ẹgbẹ́ òṣìṣẹ́",
        "Fipamọ́ ₦2,000 ju ìsanwó oṣooṣù",
      ],
      IG: [
        "Nnyocha enweghị oke & ịdọ aka na ntị ihu igwe",
        "Ọtụtụ ubi & ndị ọrụ",
        "Chekwaa ₦2,000 karịa nke ọnwa",
      ],
      HA: [
        "Bincike mara iyaka & gargaɗin yanayi",
        "Gonaki da yawa & ma'aikata",
        "Adana ₦2,000 fiye da biyan wata",
      ],
    },
  },
  {
    cycle: "group",
    priceNgn: "₦25,000",
    periodLabel: {
      EN: "per season · cooperative group",
      YO: "fún ìgbà kan · ẹgbẹ́ àgbẹ̀",
      IG: "maka oge · otu ndị ọrụ ugbo",
      HA: "na kaka · ƙungiyar manoma",
    },
    audience: {
      EN: "For cooperatives, agro-dealers & extension teams",
      YO: "Fún ẹgbẹ́ àgbẹ̀, olùtajà oògùn & òṣìṣẹ́ agbẹ̀",
      IG: "Maka otu ndị ọrụ ugbo & ndị ndụmọdụ ubi",
      HA: "Don ƙungiyoyin manoma da masu ba da shawara",
    },
    highlights: {
      EN: [
        "Unlimited farms, workers & sector logs",
        "Full worker accountability & PDF exports",
        "Priority outbreak alerts across regions",
      ],
      YO: [
        "Oko, òṣìṣẹ́ & àkọsílẹ̀ láìní òpin",
        "Ìtọ́pa iṣẹ́ òṣìṣẹ́ & ìròyìn PDF",
        "Ìkìlọ̀ àjàkálẹ̀ ní gbogbo agbègbè",
      ],
      IG: [
        "Ubi, ndị ọrụ & ndekọ enweghị oke",
        "Ndekọ ọrụ ndị otu & mbupụ PDF",
        "Ịdọ aka na ntị ntiwapụ n'akụkụ niile",
      ],
      HA: [
        "Gonaki, ma'aikata & rajista mara iyaka",
        "Bibiyar aikin ma'aikata & rahoton PDF",
        "Gargaɗin annoba a yankuna da yawa",
      ],
    },
  },
];

export interface SamplePreviewSector {
  sectorId: string;
  crop: string;
  status: SectorMapStatus;
  statusLabel: Record<LanguageCode, string>;
  problem: Record<LanguageCode, string>;
  areaHa: number;
  cells: Array<[number, number]>;
}

export const SAMPLE_FARM_PREVIEW_SECTORS: SamplePreviewSector[] = [
  {
    sectorId: "SEC-A1",
    crop: "Maize",
    status: "green",
    statusLabel: {
      EN: "Healthy",
      YO: "Ó Wà Lálàáfíà",
      IG: "Ọ Dị Mma",
      HA: "Lafiyayye",
    },
    problem: {
      EN: "Healthy foliage (Recovered)",
      YO: "Ewé dáa (Ó ti sàn)",
      IG: "Akwụkwọ dị mma (Agbakeela)",
      HA: "Ganye lafiyayye (Ya warke)",
    },
    areaHa: 1.0,
    cells: [
      [0, 0],
      [0, 1],
      [1, 0],
      [1, 1],
    ],
  },
  {
    sectorId: "SEC-A2",
    crop: "Maize",
    status: "red",
    statusLabel: {
      EN: "Active Problem",
      YO: "Ìṣòro Wà Lọ́wọ́",
      IG: "Nsogbu Dị Ugbu A",
      HA: "Matsala tana Aiki",
    },
    problem: {
      EN: "Fall Armyworm · ₦7,500 est.",
      YO: "Kòkòrò Fall Armyworm · ₦7,500",
      IG: "Ahụhụ Fall Armyworm · ₦7,500",
      HA: "Tsutsar Fall Armyworm · ₦7,500",
    },
    areaHa: 0.75,
    cells: [
      [0, 2],
      [0, 3],
      [1, 2],
    ],
  },
  {
    sectorId: "SEC-B1",
    crop: "Tomato",
    status: "amber",
    statusLabel: {
      EN: "Improving",
      YO: "Ó Ń Sàn",
      IG: "Na-aka Mma",
      HA: "Yana Samun Sauƙi",
    },
    problem: {
      EN: "Early Blight (Treated · Improving)",
      YO: "Àrùn Early Blight (A tọ́jú rẹ̀)",
      IG: "Ọrịa Early Blight (A gwọọla)",
      HA: "Cutar Early Blight (An magance)",
    },
    areaHa: 0.75,
    cells: [
      [1, 3],
      [2, 0],
      [2, 1],
    ],
  },
  {
    sectorId: "SEC-B2",
    crop: "Cassava",
    status: "grey",
    statusLabel: {
      EN: "Not Scanned",
      YO: "Kò Tíì Yẹ̀ Wò",
      IG: "Enyochabeghị",
      HA: "Ba a Bincika Ba",
    },
    problem: {
      EN: "Awaiting first field scan",
      YO: "Ń dúró de àyẹ̀wò àkọ́kọ́",
      IG: "Na-eche nnyocha mbụ",
      HA: "Ana jiran bincike na farko",
    },
    areaHa: 0.5,
    cells: [
      [2, 2],
      [2, 3],
    ],
  },
];

export function getTodayDateKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function toHectares(value: number, unit: AreaUnit): number {
  if (!Number.isFinite(value) || value <= 0) return 0;
  return unit === "ha" ? value : value / 10000;
}

export function formatAreaPair(areaHa: number, primaryUnit: AreaUnit = "ha"): string {
  if (!Number.isFinite(areaHa) || areaHa <= 0) {
    return primaryUnit === "ha" ? "0.00 ha" : "0 m²";
  }
  if (primaryUnit === "m2") {
    const m2 = Math.round(areaHa * 10000);
    return `${m2.toLocaleString()} m² (${areaHa.toFixed(2)} ha)`;
  }
  return `${areaHa.toFixed(2)} ha`;
}

/**
 * Extracts a numeric Naira estimate from strings such as
 * "₦4,500 - ₦7,500 (estimate, prices vary by market)" or "NGN 12000".
 */
export function parseEstimatedNgnCost(text?: string): number {
  if (!text) return 0;
  const cleaned = text.replace(/,/g, "");
  const matches = cleaned.match(/\d+(?:\.\d+)?/g);
  if (!matches || matches.length === 0) return 0;
  const values = matches
    .map((m) => Number(m))
    .filter((n) => Number.isFinite(n) && n >= 100 && n <= 10000000);
  if (values.length === 0) return 0;
  if (values.length === 1) return values[0];
  return Math.round((values[0] + values[1]) / 2);
}

export function getSectorScans(scans: ScanRecord[], sectorId: string): ScanRecord[] {
  const normalized = sectorId.trim().toUpperCase();
  return scans
    .filter((s) => !s.isDemo && s.sectorId.trim().toUpperCase() === normalized)
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
}

export function computeSectorStatus(sectorScans: ScanRecord[]): SectorMapStatus {
  if (sectorScans.length === 0) return "grey";
  const latest = sectorScans[0];
  if (latest.diagnosis.is_unclear) return "amber";
  if (
    latest.diagnosis.problem_type === "healthy" ||
    latest.recoveryOutcome === "Recovered"
  ) {
    return "green";
  }
  if (latest.recoveryOutcome === "Not improving") {
    return "red";
  }
  if (
    latest.recoveryOutcome === "Improving" ||
    latest.status === "treated" ||
    latest.diagnosis.confidence === "low"
  ) {
    return "amber";
  }
  return "red";
}

export function computeFarmSummaryStats(
  farm: FarmProfile,
  scans: ScanRecord[]
): {
  totalFarmHa: number;
  areaScannedHa: number;
  areaWithProblemsHa: number;
  estimatedInputCostNgn: number;
  recoveryRatePercent: number | null;
  rescansTotal: number;
  rescansRecovered: number;
  sectorStatuses: Record<string, SectorMapStatus>;
} {
  const totalFarmHa = toHectares(farm.totalAreaValue, farm.areaUnit);
  const sectorCount = Math.max(1, farm.sectors.length);
  const fallbackSectorHa = totalFarmHa > 0 ? totalFarmHa / sectorCount : 0.25;

  let areaScannedHa = 0;
  let areaWithProblemsHa = 0;
  let estimatedInputCostNgn = 0;
  const sectorStatuses: Record<string, SectorMapStatus> = {};

  const matchedScanIds = new Set<string>();

  for (const sector of farm.sectors) {
    const secScans = getSectorScans(scans, sector.sectorId);
    const status = computeSectorStatus(secScans);
    sectorStatuses[sector.sectorId] = status;

    const secArea = sector.areaHa > 0 ? sector.areaHa : fallbackSectorHa;
    if (secScans.length > 0) {
      areaScannedHa += secArea;
      const latest = secScans[0];
      if (status === "red") {
        areaWithProblemsHa += secArea;
      }
      for (const s of secScans) {
        if (!matchedScanIds.has(s.id)) {
          matchedScanIds.add(s.id);
          if (
            !s.diagnosis.is_unclear &&
            s.diagnosis.problem_type !== "healthy"
          ) {
            estimatedInputCostNgn += parseEstimatedNgnCost(
              s.diagnosis.estimated_cost_ngn
            );
          }
        }
      }
      if (latest.treatedAreaHa && latest.treatedAreaHa > secArea) {
        // Keep sector cap realistic
      }
    }
  }

  const farmScanList = scans.filter(
    (s) =>
      !s.isDemo &&
      (s.farmId === farm.id ||
        farm.sectors.some(
          (sec) => sec.sectorId.toUpperCase() === s.sectorId.toUpperCase()
        ))
  );
  const rescans = farmScanList.filter((s) => Boolean(s.recoveryOutcome));
  const rescansRecovered = rescans.filter(
    (s) => s.recoveryOutcome === "Recovered"
  ).length;
  const recoveryRatePercent =
    rescans.length > 0 ? (rescansRecovered / rescans.length) * 100 : null;

  return {
    totalFarmHa,
    areaScannedHa: Math.min(totalFarmHa || areaScannedHa, areaScannedHa),
    areaWithProblemsHa: Math.min(
      totalFarmHa || areaWithProblemsHa,
      areaWithProblemsHa
    ),
    estimatedInputCostNgn,
    recoveryRatePercent,
    rescansTotal: rescans.length,
    rescansRecovered,
    sectorStatuses,
  };
}
