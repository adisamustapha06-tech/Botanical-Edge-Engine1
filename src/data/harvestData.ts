import type {
  BuyerProfile,
  CropOption,
  CropStorageGuide,
  DemandAlert,
  GroupSalePool,
  HarvestHealthFlag,
  HarvestUnit,
  PriceGuideEntry,
  ScanRecord,
  StorageWarehouse,
} from "../types/bee";

export const NIGERIAN_STATES: string[] = [
  "Oyo",
  "Ogun",
  "Lagos",
  "Ondo",
  "Kano",
  "Kaduna",
  "Benue",
  "Niger",
  "Plateau",
  "Enugu",
  "Anambra",
  "Abia",
  "Cross River",
  "Kwara",
];

export const SAMPLE_LGAS_BY_STATE: Record<string, string[]> = {
  Oyo: ["Ibadan North", "Ogbomoso North", "Oyo East", "Iseyin", "Akinyele"],
  Ogun: ["Abeokuta South", "Ijebu Ode", "Shagamu", "Ifo", "Yewa South"],
  Lagos: ["Ikorodu", "Epe", "Badagry", "Alimosho"],
  Ondo: ["Akure South", "Ondo West", "Owo", "Idanre"],
  Kano: ["Dawakin Kudu", "Wudil", "Bichi", "Kano Municipal"],
  Kaduna: ["Zaria", "Giwa", "Kachia", "Chikun"],
  Benue: ["Makurdi", "Gboko", "Otukpo", "Katsina-Ala"],
  Niger: ["Minna", "Bida", "Kontagora", "Suleja"],
  Plateau: ["Jos South", "Bokkos", "Mangu", "Pankshin"],
  Enugu: ["Nsukka", "Enugu East", "Udi", "Awgu"],
  Anambra: ["Awka South", "Onitsha North", "Orumba North", "Ayamelum"],
  Abia: ["Umuahia North", "Aba South", "Bende", "Ikwuano"],
  "Cross River": ["Ikom", "Calabar Municipal", "Ogoja", "Akamkpa"],
  Kwara: ["Ilorin West", "Offa", "Edu", "Moro"],
};

export const HARVEST_CROP_OPTIONS: Array<Exclude<CropOption, "Auto">> = [
  "Maize",
  "Cassava",
  "Tomato",
  "Pepper",
  "Yam",
  "Rice",
  "Cocoa",
  "Plantain",
  "Other",
];

export const HARVEST_UNIT_TO_KG: Record<HarvestUnit, number> = {
  kg: 1,
  bags: 100, // Standard ~100 kg grain/produce bag
  tonnes: 1000,
  baskets: 30, // Approx. ~30 kg tomato/pepper basket
};

export const HARVEST_UNIT_LABELS: Record<HarvestUnit, string> = {
  kg: "kg",
  bags: "bags (~100 kg)",
  tonnes: "tonnes (1,000 kg)",
  baskets: "baskets (~30 kg)",
};

export function convertQuantityToKg(quantity: number, unit: HarvestUnit): number {
  const safe = Number.isFinite(quantity) && quantity > 0 ? quantity : 0;
  return Math.round(safe * HARVEST_UNIT_TO_KG[unit]);
}

export function formatNgn(amount: number): string {
  return `₦${Math.round(amount).toLocaleString("en-NG")}`;
}

/**
 * Inspects real (non-demo) scans for the selected crop and surfaces honest
 * health & treatment notes — never hides a known problem.
 */
export function deriveScanHealthFlags(
  scans: ScanRecord[],
  crop: Exclude<CropOption, "Auto">
): HarvestHealthFlag[] {
  const relevant = scans
    .filter((s) => !s.isDemo && s.source !== "codex")
    .filter(
      (s) =>
        s.diagnosis.crop_identified.toLowerCase() === crop.toLowerCase() ||
        s.cropSelected.toLowerCase() === crop.toLowerCase()
    )
    .slice(0, 4);

  return relevant.map((scan) => {
    const d = scan.diagnosis;
    const pType = d.problem_type;
    const date = new Date(scan.timestamp).toLocaleDateString();

    if (pType === "healthy") {
      return {
        scanId: scan.id,
        label: `Scanned healthy (${scan.sectorId})`,
        severity: "recovered" as const,
        date,
      };
    }

    if (scan.recoveryOutcome === "Recovered") {
      return {
        scanId: scan.id,
        label: `Treated for ${pType} (${d.problem_name}), recovered`,
        severity: "recovered" as const,
        date,
      };
    }

    if (scan.status === "treated") {
      const outcomeNote =
        scan.recoveryOutcome === "Improving"
          ? "improving"
          : "treated (confirm recovery)";
      return {
        scanId: scan.id,
        label: `Treated for ${pType} (${d.problem_name}), ${outcomeNote}`,
        severity: "info" as const,
        date,
      };
    }

    return {
      scanId: scan.id,
      label: `Known issue: ${pType} (${d.problem_name}) — not yet marked recovered`,
      severity: "warning" as const,
      date,
    };
  });
}

/**
 * Clearly labelled SAMPLE DATA buyers representing all 8 requested buyer categories.
 * Real buyers will come from a verified buyer database.
 */
export const SAMPLE_BUYERS: BuyerProfile[] = [
  {
    id: "buyer_bodija_trader",
    name: "Iya Risi Market Traders",
    type: "Market Trader",
    cropsWanted: ["Tomato", "Pepper", "Yam", "Plantain"],
    areaServed: "Ibadan & Oyo East",
    state: "Oyo",
    distanceKm: 12,
    usualQuantityLabel: "10–60 baskets / 150–1,800 kg",
    minKg: 150,
    maxKg: 1800,
    offeredPriceMinNgn: 480,
    offeredPriceMaxNgn: 620,
    priceUnitLabel: "kg",
    rating: 4.5,
    reviewCount: 28,
    verified: true,
    bulkBuyerOnly: false,
    phone: "+2348030000101",
    whatsapp: "2348030000101",
    isSample: true,
  },
  {
    id: "buyer_akinyele_agg",
    name: "Akinyele Agro Aggregators",
    type: "Aggregator",
    cropsWanted: ["Maize", "Cassava", "Yam", "Rice"],
    areaServed: "Oyo, Ogun & Kwara",
    state: "Oyo",
    distanceKm: 24,
    usualQuantityLabel: "20–200 bags / 2–20 tonnes",
    minKg: 500,
    maxKg: 20000,
    offeredPriceMinNgn: 66000,
    offeredPriceMaxNgn: 74000,
    priceUnitLabel: "bag",
    rating: 4.7,
    reviewCount: 41,
    verified: true,
    bulkBuyerOnly: false,
    phone: "+2348030000102",
    whatsapp: "2348030000102",
    isSample: true,
  },
  {
    id: "buyer_greenmill_proc",
    name: "Ogun Foods Processing Ltd",
    type: "Processor",
    cropsWanted: ["Cassava", "Tomato", "Pepper", "Maize"],
    areaServed: "Ogun, Oyo & Lagos",
    state: "Ogun",
    distanceKm: 58,
    usualQuantityLabel: "5–40 tonnes weekly",
    minKg: 2000,
    maxKg: 40000,
    offeredPriceMinNgn: 520,
    offeredPriceMaxNgn: 650,
    priceUnitLabel: "kg",
    rating: 4.8,
    reviewCount: 19,
    verified: true,
    bulkBuyerOnly: true,
    phone: "+2348030000103",
    whatsapp: "2348030000103",
    isSample: true,
  },
  {
    id: "buyer_unity_coop",
    name: "Farmers Unity Produce Coop",
    type: "Cooperative",
    cropsWanted: ["Maize", "Cassava", "Cocoa", "Plantain"],
    areaServed: "Iseyin, Oyo & Ondo",
    state: "Oyo",
    distanceKm: 31,
    usualQuantityLabel: "5–80 bags / 500–8,000 kg",
    minKg: 300,
    maxKg: 8000,
    offeredPriceMinNgn: 64000,
    offeredPriceMaxNgn: 71000,
    priceUnitLabel: "bag",
    rating: 4.4,
    reviewCount: 16,
    verified: false,
    bulkBuyerOnly: false,
    phone: "+2348030000104",
    whatsapp: "2348030000104",
    isSample: true,
  },
  {
    id: "buyer_sunrise_feed",
    name: "Savannah Feed Mill Hub",
    type: "Feed Mill",
    cropsWanted: ["Maize", "Cassava"],
    areaServed: "Kano, Kaduna, Niger & Oyo",
    state: "Kaduna",
    distanceKm: 95,
    usualQuantityLabel: "10–50 tonnes",
    minKg: 3000,
    maxKg: 50000,
    offeredPriceMinNgn: 68000,
    offeredPriceMaxNgn: 76000,
    priceUnitLabel: "bag",
    rating: 4.6,
    reviewCount: 34,
    verified: true,
    bulkBuyerOnly: true,
    phone: "+2348030000105",
    whatsapp: "2348030000105",
    isSample: true,
  },
  {
    id: "buyer_coast_export",
    name: "Atlantic Bean & Crop Exporters",
    type: "Exporter",
    cropsWanted: ["Cocoa", "Yam", "Pepper"],
    areaServed: "Ondo, Cross River & Lagos",
    state: "Ondo",
    distanceKm: 138,
    usualQuantityLabel: "2–30 tonnes (export grade)",
    minKg: 1000,
    maxKg: 30000,
    offeredPriceMinNgn: 710,
    offeredPriceMaxNgn: 860,
    priceUnitLabel: "kg",
    rating: 4.9,
    reviewCount: 12,
    verified: true,
    bulkBuyerOnly: true,
    phone: "+2348030000106",
    whatsapp: "2348030000106",
    isSample: true,
  },
  {
    id: "buyer_benue_warehouse",
    name: "Middle Belt Grain Warehouse",
    type: "Warehouse",
    cropsWanted: ["Rice", "Maize", "Yam"],
    areaServed: "Benue, Niger & Plateau",
    state: "Benue",
    distanceKm: 44,
    usualQuantityLabel: "10–150 bags (receipt storage or buy)",
    minKg: 400,
    maxKg: 15000,
    offeredPriceMinNgn: 72000,
    offeredPriceMaxNgn: 82000,
    priceUnitLabel: "bag",
    rating: 4.3,
    reviewCount: 9,
    verified: false,
    bulkBuyerOnly: false,
    phone: "+2348030000107",
    whatsapp: "2348030000107",
    isSample: true,
  },
  {
    id: "buyer_civic_inst",
    name: "School & Hospital Supply Desk",
    type: "Institutional Buyer",
    cropsWanted: ["Rice", "Yam", "Tomato", "Plantain", "Maize"],
    areaServed: "Lagos, Ogun & Enugu",
    state: "Lagos",
    distanceKm: 67,
    usualQuantityLabel: "1–15 tonnes scheduled delivery",
    minKg: 800,
    maxKg: 15000,
    offeredPriceMinNgn: 560,
    offeredPriceMaxNgn: 690,
    priceUnitLabel: "kg",
    rating: 4.6,
    reviewCount: 14,
    verified: true,
    bulkBuyerOnly: true,
    phone: "+2348030000108",
    whatsapp: "2348030000108",
    isSample: true,
  },
];

/**
 * Sample price guide estimates. Intentionally leaves some crop/state pairs
 * without data so the app honestly explains when no data is available.
 */
export const PRICE_GUIDE_DATA: PriceGuideEntry[] = [
  {
    crop: "Maize",
    state: "Oyo",
    unitLabel: "bag (100 kg)",
    minNgn: 65000,
    maxNgn: 74000,
    lastUpdated: "2026-12-10",
    note: "Dry yellow or white maize (moisture below 13%).",
    isSample: true,
  },
  {
    crop: "Maize",
    state: "Kaduna",
    unitLabel: "bag (100 kg)",
    minNgn: 62000,
    maxNgn: 71000,
    lastUpdated: "2026-12-10",
    note: "Farm-gate price usually lower than town depot price.",
    isSample: true,
  },
  {
    crop: "Maize",
    state: "Kano",
    unitLabel: "bag (100 kg)",
    minNgn: 63000,
    maxNgn: 73000,
    lastUpdated: "2026-12-08",
    note: "Dawanau market reference range.",
    isSample: true,
  },
  {
    crop: "Cassava",
    state: "Oyo",
    unitLabel: "kg",
    minNgn: 140,
    maxNgn: 210,
    lastUpdated: "2026-12-11",
    note: "Fresh roots sold to garri or starch processors.",
    isSample: true,
  },
  {
    crop: "Cassava",
    state: "Ogun",
    unitLabel: "kg",
    minNgn: 155,
    maxNgn: 230,
    lastUpdated: "2026-12-11",
    note: "Higher starch content earns top end of the range.",
    isSample: true,
  },
  {
    crop: "Tomato",
    state: "Oyo",
    unitLabel: "kg",
    minNgn: 450,
    maxNgn: 780,
    lastUpdated: "2026-12-12",
    note: "Changes fast between dry and rainy seasons.",
    isSample: true,
  },
  {
    crop: "Tomato",
    state: "Kano",
    unitLabel: "kg",
    minNgn: 380,
    maxNgn: 640,
    lastUpdated: "2026-12-12",
    note: "Firm Grade A baskets command higher prices.",
    isSample: true,
  },
  {
    crop: "Pepper",
    state: "Oyo",
    unitLabel: "kg",
    minNgn: 700,
    maxNgn: 1150,
    lastUpdated: "2026-12-09",
    note: "Fresh ata rodo / tatashe reference range.",
    isSample: true,
  },
  {
    crop: "Yam",
    state: "Benue",
    unitLabel: "kg",
    minNgn: 480,
    maxNgn: 690,
    lastUpdated: "2026-12-09",
    note: "Clean, bruise-free tubers keep better value.",
    isSample: true,
  },
  {
    crop: "Rice",
    state: "Niger",
    unitLabel: "bag (100 kg)",
    minNgn: 78000,
    maxNgn: 92000,
    lastUpdated: "2026-12-07",
    note: "Paddy price before milling.",
    isSample: true,
  },
  {
    crop: "Cocoa",
    state: "Ondo",
    unitLabel: "kg",
    minNgn: 7800,
    maxNgn: 9400,
    lastUpdated: "2026-12-12",
    note: "Properly fermented, sun-dried beans.",
    isSample: true,
  },
  {
    crop: "Plantain",
    state: "Ogun",
    unitLabel: "kg",
    minNgn: 420,
    maxNgn: 610,
    lastUpdated: "2026-12-10",
    note: "Mature green bunches fetch better transport value.",
    isSample: true,
  },
];

export const CROP_STORAGE_GUIDES: CropStorageGuide[] = [
  {
    crop: "Maize",
    sellQuickly: false,
    shelfLife: "6–12 months when dried well",
    sellQuicklyNote: "No rush if grains are fully dry and sealed from rain and pests.",
    storageTips: [
      "Sun-dry kernels until they crack cleanly when bitten (under 13% moisture).",
      "Store in airtight hermetic bags (e.g. PICS bags) to stop weevils without harsh chemicals.",
      "Stack bags on wooden pallets, away from damp walls and direct floor contact.",
    ],
    spoilageWarnings: [
      "Damp maize grows mould and aflatoxin fast — buyers will reject or cut price.",
      "Check bags every 2 weeks for warm spots or tiny holes.",
    ],
  },
  {
    crop: "Cassava",
    sellQuickly: true,
    shelfLife: "24–48 hours fresh after harvest",
    sellQuicklyNote: "Sell or process within 24–48 hours. Fresh roots turn blue/black quickly.",
    storageTips: [
      "Harvest only what a buyer or processor is ready to take that same day.",
      "Keep tubers shaded and cool; avoid bruising during loading.",
      "If no buyer is ready, peel and process into garri, flour, or wet chips quickly.",
    ],
    spoilageWarnings: [
      "Do not leave harvested roots in direct sun or wet mud overnight.",
      "Deep cuts during harvest speed up rotting inside 24 hours.",
    ],
  },
  {
    crop: "Tomato",
    sellQuickly: true,
    shelfLife: "2–4 days at room temperature",
    sellQuicklyNote: "Sell quickly! Soft ripe tomatoes lose weight and spoil in 2–4 days.",
    storageTips: [
      "Pick early in the morning when fruits are cool and firm.",
      "Use ventilated plastic crates instead of woven baskets to cut crushing losses.",
      "Keep crates under shade and separate soft/cracked fruits before loading.",
    ],
    spoilageWarnings: [
      "One leaking tomato spoils the whole crate during hot afternoons.",
      "Stacking heavy bags on top of tomatoes crushes Grade A fruit into Grade C.",
    ],
  },
  {
    crop: "Pepper",
    sellQuickly: true,
    shelfLife: "3–5 days fresh (months if dried)",
    sellQuicklyNote: "Sell fresh pepper within 3–5 days, or sun-dry excess before it rots.",
    storageTips: [
      "Harvest dry after morning dew evaporates.",
      "Pack loosely in airy mesh bags or shallow crates in a cool, shaded place.",
      "Spread extra harvest thinly on clean raised tarpaulins if drying for later sale.",
    ],
    spoilageWarnings: [
      "Sealed nylon sacks trap sweat and cause slimy rot overnight.",
    ],
  },
  {
    crop: "Yam",
    sellQuickly: false,
    shelfLife: "2–5 months in a shaded barn",
    sellQuicklyNote: "Stores well if tubers are unbruised and kept dry with good airflow.",
    storageTips: [
      "Cure freshly dug tubers in shade for 3–5 days so small scrapes heal.",
      "Tie or rack tubers upright in a shaded, airy yam barn off the ground.",
      "Sort out bruised or cut tubers to sell or eat first.",
    ],
    spoilageWarnings: [
      "Waterlogged or tightly piled yams rot quickly from the bottom up.",
    ],
  },
  {
    crop: "Rice",
    sellQuickly: false,
    shelfLife: "6–12 months as dry paddy",
    sellQuicklyNote: "Safe to hold for better prices once paddy is clean and well dried.",
    storageTips: [
      "Dry paddy on clean tarpaulins (not bare road) to keep stones out.",
      "Winnow chaff and store in double-lined dry sacks raised off concrete floors.",
      "Keep store dark, cool, and sealed against rats and birds.",
    ],
    spoilageWarnings: [
      "Wet paddy heats up inside bags, yellowing the grain and cutting mill price.",
    ],
  },
  {
    crop: "Cocoa",
    sellQuickly: false,
    shelfLife: "6–12 months properly dried",
    sellQuicklyNote: "Hold safely in jute bags off the floor until grading and sale.",
    storageTips: [
      "Ferment 5–7 days and sun-dry evenly until beans snap cleanly with brown inside.",
      "Bag in clean jute sacks (never airtight plastic that traps moisture).",
      "Keep away from smoke, fuel, or strong-smelling chemicals.",
    ],
    spoilageWarnings: [
      "Under-dried beans grow white mould and get downgraded by exporters.",
    ],
  },
  {
    crop: "Plantain",
    sellQuickly: true,
    shelfLife: "4–7 days green (2 days ripe)",
    sellQuicklyNote: "Sell quickly once harvested mature-green so bunches do not ripen in transit.",
    storageTips: [
      "Harvest bunches while firm and green if shipping to distant markets.",
      "Pad bunches with dry plantain leaves to prevent black scuff marks.",
      "Keep out of direct afternoon sun and hang bunches instead of piling them.",
    ],
    spoilageWarnings: [
      "Stacked bunches ripen unevenly and bruise easily.",
    ],
  },
];

export const SAMPLE_WAREHOUSES: StorageWarehouse[] = [
  {
    id: "wh_ibadan_hub",
    name: "Ibadan Produce Storage Hub",
    type: "Warehouse",
    state: "Oyo",
    lga: "Akinyele",
    distanceKm: 18,
    cropsAccepted: ["Maize", "Rice", "Yam", "Cocoa"],
    capacityNote: "Short-term bag storage with dry pallets",
    verified: true,
    isSample: true,
  },
  {
    id: "wh_ogun_cold",
    name: "Shagamu Fresh Cold Room",
    type: "Cold Room",
    state: "Ogun",
    lga: "Shagamu",
    distanceKm: 42,
    cropsAccepted: ["Tomato", "Pepper", "Plantain"],
    capacityNote: "Solar cooling crates available daily",
    verified: true,
    isSample: true,
  },
  {
    id: "wh_benue_silo",
    name: "Gboko Grain Drying & Silo Center",
    type: "Drying Hub",
    state: "Benue",
    lga: "Gboko",
    distanceKm: 36,
    cropsAccepted: ["Maize", "Rice"],
    capacityNote: "Moisture testing and tarpaulin drying",
    verified: false,
    isSample: true,
  },
  {
    id: "wh_kano_silo",
    name: "Dawakin Community Grain Store",
    type: "Silo",
    state: "Kano",
    lga: "Dawakin Kudu",
    distanceKm: 22,
    cropsAccepted: ["Maize", "Rice", "Pepper"],
    capacityNote: "Hermetic bag storage space for co-ops",
    verified: true,
    isSample: true,
  },
];

export const DEFAULT_GROUP_POOLS: GroupSalePool[] = [
  {
    id: "grp_oyo_maize",
    title: "Iseyin Maize Bulk Pool",
    crop: "Maize",
    state: "Oyo",
    lga: "Iseyin",
    targetKg: 5000,
    qualityGrade: "A",
    createdAt: "2026-12-12",
    status: "open",
    isSample: true,
    members: [
      {
        id: "m1",
        farmerName: "Adeyemi O.",
        quantityKg: 1200,
        unitLabel: "12 bags",
        community: "Koso",
      },
      {
        id: "m2",
        farmerName: "Bisi T.",
        quantityKg: 800,
        unitLabel: "8 bags",
        community: "Ado-Awaye",
      },
      {
        id: "m3",
        farmerName: "Musa A.",
        quantityKg: 1000,
        unitLabel: "10 bags",
        community: "Otu",
      },
    ],
  },
  {
    id: "grp_kano_tomato",
    title: "Kadawa Tomato Crate Pool",
    crop: "Tomato",
    state: "Kano",
    lga: "Dawakin Kudu",
    targetKg: 1500,
    qualityGrade: "A",
    createdAt: "2026-12-15",
    status: "open",
    isSample: true,
    members: [
      {
        id: "m4",
        farmerName: "Sani K.",
        quantityKg: 450,
        unitLabel: "15 baskets",
        community: "Garun Malam",
      },
      {
        id: "m5",
        farmerName: "Amina Y.",
        quantityKg: 300,
        unitLabel: "10 baskets",
        community: "Kura",
      },
    ],
  },
  {
    id: "grp_ondo_cocoa",
    title: "Idanre Cocoa Co-op Lot",
    crop: "Cocoa",
    state: "Ondo",
    lga: "Idanre",
    targetKg: 2000,
    qualityGrade: "A",
    createdAt: "2026-12-10",
    status: "open",
    isSample: true,
    members: [
      {
        id: "m6",
        farmerName: "Tunde F.",
        quantityKg: 600,
        unitLabel: "600 kg",
        community: "Alade",
      },
      {
        id: "m7",
        farmerName: "Efe O.",
        quantityKg: 500,
        unitLabel: "500 kg",
        community: "Atosin",
      },
    ],
  },
];

export const SAMPLE_DEMAND_ALERTS: DemandAlert[] = [
  {
    id: "da_1",
    crop: "Maize",
    state: "Oyo",
    buyerType: "Feed Mill",
    message: "Feed mills requesting dry yellow maize (under 13% moisture) this week.",
    targetKg: 10000,
    createdAt: "2026-12-17",
    isSample: true,
  },
  {
    id: "da_2",
    crop: "Tomato",
    state: "Ogun",
    buyerType: "Processor",
    message: "Paste processor scheduling crate pickups along Shagamu–Ibadan corridor.",
    targetKg: 4000,
    createdAt: "2026-12-16",
    isSample: true,
  },
  {
    id: "da_3",
    crop: "Cocoa",
    state: "Ondo",
    buyerType: "Exporter",
    message: "Export desk looking for Grade A fermented cocoa beans for January lot.",
    targetKg: 8000,
    createdAt: "2026-12-15",
    isSample: true,
  },
];

export const QUALITY_GRADE_GUIDE: Record<
  "A" | "B" | "C",
  { title: string; summary: string; bestFor: string }
> = {
  A: {
    title: "Grade A — Best market quality",
    summary: "Even size, bright colour, firm, dry, no holes, rot, or bruises.",
    bestFor: "Exporters, processors, institutional buyers & top market price.",
  },
  B: {
    title: "Grade B — Standard quality",
    summary: "Mixed size or small marks, still sound, clean, and safe to sell.",
    bestFor: "Market traders, aggregators, cooperatives & feed mills.",
  },
  C: {
    title: "Grade C — Quick / local sale",
    summary: "Soft, cracked, misshapen, or light damage; still usable immediately.",
    bestFor: "Same-day local markets, home processing (garri, paste, drying).",
  },
};
