export interface BrowseHarvestCardItem {
  id: string;
  isSample: boolean;
  crop: string;
  quantity: number;
  reservedQuantity: number;
  unit: string;
  qualityGrade: "A" | "B" | "C";
  state: string;
  lga: string;
  community: string;
  harvestDate: string;
  askingPricePerUnitNgn: number;
  farmerFirstName: string;
  farmerPhone: string;
  photoDataUrl: string;
  notes?: string;
}

function makeCropIllustration(
  label: string,
  bgTop: string,
  bgBot: string,
  accent: string,
  shape: "cob" | "root" | "tomato" | "pepper" | "yam" | "rice" | "cocoa" | "plantain"
): string {
  const artwork: Record<typeof shape, string> = {
    cob: `<ellipse cx="160" cy="108" rx="28" ry="62" fill="#facc15" stroke="#ca8a04" stroke-width="3"/><path d="M132 108 Q160 175 188 108 L180 155 Q160 182 140 155 Z" fill="#15803d"/><path d="M142 68 L178 68 M136 90 L184 90 M135 112 L185 112 M140 134 L180 134" stroke="#a16207" stroke-width="2" opacity="0.5"/>`,
    root: `<ellipse cx="122" cy="115" rx="52" ry="18" transform="rotate(-18 122 115)" fill="#a16207" stroke="#713f12" stroke-width="3"/><ellipse cx="190" cy="126" rx="54" ry="19" transform="rotate(14 190 126)" fill="#b45309" stroke="#78350f" stroke-width="3"/><ellipse cx="155" cy="95" rx="46" ry="14" transform="rotate(-4 155 95)" fill="#d6d3d1" stroke="#78716c" stroke-width="2"/>`,
    tomato: `<circle cx="132" cy="116" r="36" fill="#dc2626" stroke="#991b1b" stroke-width="3"/><circle cx="188" cy="108" r="32" fill="#ef4444" stroke="#991b1b" stroke-width="3"/><path d="M122 82 L132 72 L142 82 M179 78 L188 68 L197 78" stroke="#16a34a" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="120" cy="104" r="7" fill="#fca5a5" opacity="0.55"/>`,
    pepper: `<path d="M115 80 C145 70 152 130 130 154 C112 132 98 98 115 80 Z" fill="#dc2626" stroke="#7f1d1d" stroke-width="3"/><path d="M175 74 C210 70 218 130 190 156 C168 134 158 92 175 74 Z" fill="#ef4444" stroke="#7f1d1d" stroke-width="3"/><path d="M124 79 L126 62 M186 73 L188 56" stroke="#16a34a" stroke-width="5" stroke-linecap="round"/>`,
    yam: `<ellipse cx="160" cy="112" rx="76" ry="32" transform="rotate(-8 160 112)" fill="#78350f" stroke="#451a03" stroke-width="4"/><path d="M106 108 L116 116 M138 96 L146 104 M172 118 L180 124 M200 100 L208 106" stroke="#a16207" stroke-width="3" stroke-linecap="round"/>`,
    rice: `<rect x="96" y="72" width="128" height="86" rx="18" fill="#fef3c7" stroke="#d97706" stroke-width="3"/><text x="160" y="122" text-anchor="middle" font-family="sans-serif" font-size="19" font-weight="700" fill="#92400e">50 KG</text>`,
    cocoa: `<ellipse cx="160" cy="110" rx="44" ry="58" transform="rotate(20 160 110)" fill="#d97706" stroke="#78350f" stroke-width="4"/><path d="M138 66 Q160 110 146 158 M168 58 Q186 110 162 162" stroke="#92400e" stroke-width="3" fill="none"/>`,
    plantain: `<path d="M110 144 Q142 84 210 66 Q178 118 110 144 Z" fill="#84cc16" stroke="#3f6212" stroke-width="3"/><path d="M116 154 Q158 102 222 86 Q190 132 116 154 Z" fill="#a3e635" stroke="#3f6212" stroke-width="3"/><path d="M126 164 Q168 122 226 112 Q196 148 126 164 Z" fill="#facc15" stroke="#854d0e" stroke-width="3"/>`,
  };
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${bgTop}"/>
        <stop offset="100%" stop-color="${bgBot}"/>
      </linearGradient>
    </defs>
    <rect width="320" height="200" fill="url(#g)"/>
    <circle cx="160" cy="108" r="78" fill="${accent}" opacity="0.14"/>
    ${artwork[shape]}
    <text x="16" y="186" font-family="sans-serif" font-size="13" font-weight="700" fill="#ecfdf5" opacity="0.9">${label}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const SAMPLE_HARVEST_LISTINGS: BrowseHarvestCardItem[] = [
  {
    id: "sample_maize_01",
    isSample: true,
    crop: "Maize",
    quantity: 45,
    reservedQuantity: 0,
    unit: "bags",
    qualityGrade: "A",
    state: "Oyo",
    lga: "Akinyele",
    community: "Moniya",
    harvestDate: "2026-12-22",
    askingPricePerUnitNgn: 48000,
    farmerFirstName: "Tunde",
    farmerPhone: "+2348030001101",
    photoDataUrl: makeCropIllustration("Dry Yellow Maize · 100kg bags", "#14291b", "#09150d", "#eab308", "cob"),
    notes: "Sun-dried yellow maize, well winnowed and bagged. SAMPLE DATA.",
  },
  {
    id: "sample_cassava_02",
    isSample: true,
    crop: "Cassava",
    quantity: 12,
    reservedQuantity: 0,
    unit: "tonnes",
    qualityGrade: "A",
    state: "Ogun",
    lga: "Abeokuta North",
    community: "Odeda",
    harvestDate: "2026-12-20",
    askingPricePerUnitNgn: 145000,
    farmerFirstName: "Funmi",
    farmerPhone: "+2348030001102",
    photoDataUrl: makeCropIllustration("Fresh Cassava Roots · TME 419", "#1f2419", "#0c1209", "#d97706", "root"),
    notes: "High starch variety ready for garri or flour processing. SAMPLE DATA.",
  },
  {
    id: "sample_tomato_03",
    isSample: true,
    crop: "Tomato",
    quantity: 80,
    reservedQuantity: 0,
    unit: "baskets",
    qualityGrade: "B",
    state: "Kano",
    lga: "Kura",
    community: "Karfi",
    harvestDate: "2026-12-21",
    askingPricePerUnitNgn: 26000,
    farmerFirstName: "Musa",
    farmerPhone: "+2348030001103",
    photoDataUrl: makeCropIllustration("Firm Red Tomatoes · Basket", "#2b1313", "#120707", "#ef4444", "tomato"),
    notes: "Harvested early morning for longer travel shelf life. SAMPLE DATA.",
  },
  {
    id: "sample_pepper_04",
    isSample: true,
    crop: "Pepper",
    quantity: 35,
    reservedQuantity: 0,
    unit: "baskets",
    qualityGrade: "A",
    state: "Kaduna",
    lga: "Zaria",
    community: "Kufena",
    harvestDate: "2026-12-23",
    askingPricePerUnitNgn: 32000,
    farmerFirstName: "Amina",
    farmerPhone: "+2348030001104",
    photoDataUrl: makeCropIllustration("Fresh Tatashe / Ata Rodo", "#2a1210", "#120605", "#dc2626", "pepper"),
    notes: "Bright red, sorted into clean raffia baskets. SAMPLE DATA.",
  },
  {
    id: "sample_yam_05",
    isSample: true,
    crop: "Yam",
    quantity: 300,
    reservedQuantity: 0,
    unit: "tubers",
    qualityGrade: "A",
    state: "Benue",
    lga: "Makurdi",
    community: "Wurukum",
    harvestDate: "2026-12-24",
    askingPricePerUnitNgn: 2800,
    farmerFirstName: "Terhemba",
    farmerPhone: "+2348030001105",
    photoDataUrl: makeCropIllustration("Big Benue Yam Tubers", "#241b11", "#100b07", "#b45309", "yam"),
    notes: "Well-cured ware yams stored in cool shade. SAMPLE DATA.",
  },
  {
    id: "sample_rice_06",
    isSample: true,
    crop: "Rice",
    quantity: 60,
    reservedQuantity: 0,
    unit: "bags",
    qualityGrade: "A",
    state: "Kebbi",
    lga: "Argungu",
    community: "Kangiwa",
    harvestDate: "2026-12-25",
    askingPricePerUnitNgn: 62000,
    farmerFirstName: "Ibrahim",
    farmerPhone: "+2348030001106",
    photoDataUrl: makeCropIllustration("Parboiled Paddy / Milled Rice", "#262213", "#110f08", "#eab308", "rice"),
    notes: "Low-moisture clean grains, stone-free milling. SAMPLE DATA.",
  },
  {
    id: "sample_cocoa_07",
    isSample: true,
    crop: "Cocoa",
    quantity: 18,
    reservedQuantity: 0,
    unit: "bags",
    qualityGrade: "A",
    state: "Ondo",
    lga: "Idanre",
    community: "Alade",
    harvestDate: "2026-12-26",
    askingPricePerUnitNgn: 420000,
    farmerFirstName: "Adeyemi",
    farmerPhone: "+2348030001107",
    photoDataUrl: makeCropIllustration("Fermented Dry Cocoa Beans", "#291c0e", "#120c05", "#d97706", "cocoa"),
    notes: "Fermented 6 days and sun-dried on raised mats. SAMPLE DATA.",
  },
  {
    id: "sample_plantain_08",
    isSample: true,
    crop: "Plantain",
    quantity: 95,
    reservedQuantity: 0,
    unit: "bunches",
    qualityGrade: "B",
    state: "Edo",
    lga: "Ovia North-East",
    community: "Okada",
    harvestDate: "2026-12-21",
    askingPricePerUnitNgn: 5500,
    farmerFirstName: "Chidi",
    farmerPhone: "+2348030001108",
    photoDataUrl: makeCropIllustration("Mature Green Plantain Bunches", "#182911", "#0a1207", "#84cc16", "plantain"),
    notes: "Firm green bunches suitable for wholesale transport. SAMPLE DATA.",
  },
];
