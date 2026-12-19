import type { LanguageCode } from "../types/bee";
import type { CropActivityType, CropTreatmentMethod, CropWaterSource } from "../types/cropRecord";

export interface CropRecordStrings {
  tabLabel: string;
  title: string;
  subtitle: string;
  activeCropsTab: string;
  pastCropsTab: string;
  newRecordBtn: string;
  cancelBtn: string;
  saveBtn: string;
  deleteBtn: string;
  confirmDelete: string;
  backupNow: string;
  restore: string;
  listen: string;
  freeLimitNote: string;
  upgradeProBtn: string;
  dayLabel: string;
  daysLabel: string;
  stageLabel: string;
  varietyLabel: string;
  farmLabel: string;
  sectorLabel: string;
  plantingDateLabel: string;
  sizeModeArea: string;
  sizeModePlants: string;
  seedSourceLabel: string;
  soilTypeLabel: string;
  waterSourceLabel: string;
  photoLabel: string;
  searchPlaceholder: string;
  noActiveRecords: string;
  noPastRecords: string;
  backToList: string;
  sectionTimeline: string;
  sectionCheckIns: string;
  sectionTreatments: string;
  sectionGallery: string;
  sectionReport: string;
  addActivityBtn: string;
  activityTypeLabel: string;
  notesLabel: string;
  dateLabel: string;
  addCheckInBtn: string;
  voiceNoteBtn: string;
  stopVoiceBtn: string;
  offlineVoiceHint: string;
  autoAttachedScansLabel: string;
  treatmentSummaryTitle: string;
  problemsFoundLabel: string;
  productsUsedLabel: string;
  totalQtyLabel: string;
  outcomesLabel: string;
  useLastScanBtn: string;
  noMatchingScanNote: string;
  problemNameLabel: string;
  activeIngredientLabel: string;
  brandUsedLabel: string;
  quantityLabel: string;
  unitLabel: string;
  methodLabel: string;
  areaTreatedLabel: string;
  phiLabel: string;
  phiUnknownPlaceholder: string;
  phiWarningPrefix: string;
  phiMissingWarning: string;
  addTreatmentBtn: string;
  followUpResultLabel: string;
  beforePhotoLabel: string;
  afterPhotoLabel: string;
  saveOutcomeBtn: string;
  compiledReportTitle: string;
  exportPdfBtn: string;
  shareBtn: string;
  printBtn: string;
  harvestCloseTitle: string;
  harvestDateLabel: string;
  harvestQtyLabel: string;
  harvestQualityLabel: string;
  closeHarvestBtn: string;
  reopenRecordBtn: string;
  pendingSyncBadge: string;
  syncedBadge: string;
  harvestedBadge: string;
  activeBadge: string;
  noPhiRecorded: string;
  activities: Record<CropActivityType, string>;
  waterSources: Record<CropWaterSource, string>;
  methods: Record<CropTreatmentMethod, string>;
  reportLabels: {
    cropDetails: string;
    growingTimeline: string;
    problemsFound: string;
    chemicalsAndFertilizers: string;
    outcomes: string;
    preHarvestDates: string;
    harvestSummary: string;
    noneRecorded: string;
  };
}

export const CROP_RECORD_COPY: Record<LanguageCode, CropRecordStrings> = {
  EN: {
    tabLabel: "TAB 06 // CROP RECORD",
    title: "Crop Record",
    subtitle:
      "One complete record per crop: how it was grown, every check-in, and every fertilizer or chemical used.",
    activeCropsTab: "Active crops",
    pastCropsTab: "Past crops",
    newRecordBtn: "Start a crop record",
    cancelBtn: "Cancel",
    saveBtn: "Save record",
    deleteBtn: "Delete",
    confirmDelete: "Delete this record permanently?",
    backupNow: "Back up now",
    restore: "Restore",
    listen: "Listen",
    freeLimitNote: "FREE plan: 150 free crop records. PDF export, backup, safety warnings, and delete are always free.",
    upgradeProBtn: "Upgrade to PRO",
    dayLabel: "Day",
    daysLabel: "days since planting",
    stageLabel: "Growth stage",
    varietyLabel: "Variety (optional)",
    farmLabel: "Farm",
    sectorLabel: "Sector ID",
    plantingDateLabel: "Planting date",
    sizeModeArea: "Area",
    sizeModePlants: "Number of plants",
    seedSourceLabel: "Seed source",
    soilTypeLabel: "Soil type",
    waterSourceLabel: "Water source",
    photoLabel: "Photo",
    searchPlaceholder: "Search crop, variety, sector, product, or problem...",
    noActiveRecords: "No active crop records yet. Tap \"Start a crop record\" to begin.",
    noPastRecords: "No harvested past crops yet.",
    backToList: "All crop records",
    sectionTimeline: "Growing timeline",
    sectionCheckIns: "Weekly check-ins",
    sectionTreatments: "Chemical & treatment record",
    sectionGallery: "Growth photo gallery",
    sectionReport: "Crop Report",
    addActivityBtn: "Add activity",
    activityTypeLabel: "Activity type",
    notesLabel: "Notes",
    dateLabel: "Date",
    addCheckInBtn: "Save check-in",
    voiceNoteBtn: "Speak note",
    stopVoiceBtn: "Stop recording",
    offlineVoiceHint: "Offline: type your short note below.",
    autoAttachedScansLabel: "Attached Optical Scanner results",
    treatmentSummaryTitle: "Treatment summary",
    problemsFoundLabel: "Problems found",
    productsUsedLabel: "Products used",
    totalQtyLabel: "Total quantities",
    outcomesLabel: "Outcomes",
    useLastScanBtn: "Use the treatment recommended in my last scan",
    noMatchingScanNote: "No recent problem scan found for this crop/sector yet.",
    problemNameLabel: "Problem or deficiency name",
    activeIngredientLabel: "Product active ingredient",
    brandUsedLabel: "Brand used",
    quantityLabel: "Quantity used",
    unitLabel: "Unit",
    methodLabel: "Method",
    areaTreatedLabel: "Area treated",
    phiLabel: "Pre-harvest interval from label (days)",
    phiUnknownPlaceholder: "Leave blank if unknown",
    phiWarningPrefix: "Do not harvest before",
    phiMissingWarning:
      "Pre-harvest interval is unknown. Check the product label and enter the days before harvesting. Never guess it.",
    addTreatmentBtn: "Save treatment entry",
    followUpResultLabel: "Follow-up result",
    beforePhotoLabel: "Before photo",
    afterPhotoLabel: "After photo",
    saveOutcomeBtn: "Update outcome",
    compiledReportTitle: "Compiled Crop Report",
    exportPdfBtn: "Export PDF",
    shareBtn: "Share",
    printBtn: "Print",
    harvestCloseTitle: "Record harvest & close",
    harvestDateLabel: "Harvest date",
    harvestQtyLabel: "Quantity harvested",
    harvestQualityLabel: "Quality",
    closeHarvestBtn: "Save harvest & close record",
    reopenRecordBtn: "Reopen record",
    pendingSyncBadge: "Saved offline · pending sync",
    syncedBadge: "Synced",
    harvestedBadge: "Harvested",
    activeBadge: "Active",
    noPhiRecorded: "Unknown — check product label before harvest",
    activities: {
      land_preparation: "Land preparation",
      planting: "Planting",
      weeding: "Weeding",
      watering: "Watering or irrigation",
      fertilizer: "Fertilizer application",
      pruning: "Pruning",
      other: "Other activity",
    },
    waterSources: {
      rain: "Rain",
      well: "Well",
      borehole: "Borehole",
      river: "River",
    },
    methods: {
      broadcast: "Broadcast",
      "side-dress": "Side-dress",
      ring: "Ring",
      foliar: "Foliar",
      spray: "Spray",
    },
    reportLabels: {
      cropDetails: "Crop details",
      growingTimeline: "How the crop was grown",
      problemsFound: "Problems and deficiencies found",
      chemicalsAndFertilizers: "Chemicals and fertilizers used",
      outcomes: "Treatment outcomes",
      preHarvestDates: "Pre-harvest safety dates",
      harvestSummary: "Harvest summary",
      noneRecorded: "None recorded yet.",
    },
  },
  YO: {
    tabLabel: "TAB 06 // ÀKỌSÍLẸ̀ IRÚGBÌN",
    title: "Àkọsílẹ̀ Irúgbìn",
    subtitle:
      "Àkọsílẹ̀ kan pàtó fún irúgbìn kọ̀ọ̀kan: bí o ṣe gbìn ín àti gbogbo ajílẹ̀ tàbí oògùn tí o lò.",
    activeCropsTab: "Àwọn irúgbìn lọ́wọ́lọ́wọ́",
    pastCropsTab: "Àwọn irúgbìn tó kọjá",
    newRecordBtn: "Bẹ̀rẹ̀ àkọsílẹ̀ irúgbìn",
    cancelBtn: "Fagilé",
    saveBtn: "Fi àkọsílẹ̀ pamọ́",
    deleteBtn: "Pa rẹ́",
    confirmDelete: "Ṣé kí á pa àkọsílẹ̀ yìí rẹ́ pátápátá?",
    backupNow: "Ṣe àfipamọ́ báyìí",
    restore: "Dá pada",
    listen: "Gbọ́",
    freeLimitNote: "Ètò Ọ̀FẸ́: àkọsílẹ̀ irúgbìn ọ̀fẹ́ 150. Ṣíṣe PDF, backup àti pípa rẹ́ jẹ́ ọ̀fẹ́ nígbà gbogbo.",
    upgradeProBtn: "Lọ sí PRO",
    dayLabel: "Ọjọ́",
    daysLabel: "ọjọ́ lẹ́yìn gbígbin",
    stageLabel: "Ìpele ìdàgbàsókè",
    varietyLabel: "Irú / Oríṣi (tí ó bá wà)",
    farmLabel: "Oko",
    sectorLabel: "Nọ́mbà apá oko (Sector)",
    plantingDateLabel: "Ọjọ́ gbígbin",
    sizeModeArea: "Ìwọ̀n ilẹ̀",
    sizeModePlants: "Iye ohun ọ̀gbìn",
    seedSourceLabel: "Ibùdó irúgbìn",
    soilTypeLabel: "Irú ilẹ̀",
    waterSourceLabel: "Orísun omi",
    photoLabel: "Àwòrán",
    searchPlaceholder: "Wá irúgbìn, oríṣi, apá oko, oògùn tàbí ìṣòro...",
    noActiveRecords: "Kò sí àkọsílẹ̀ irúgbìn lọ́wọ́lọ́wọ́ síbẹ̀. Tẹ \"Bẹ̀rẹ̀ àkọsílẹ̀ irúgbìn\".",
    noPastRecords: "Kò sí irúgbìn tí a ti kórè síbẹ̀.",
    backToList: "Gbogbo àkọsílẹ̀",
    sectionTimeline: "Àkójọ iṣẹ́ oko",
    sectionCheckIns: "Àyẹ̀wò ọ̀sọ̀ọ̀sẹ̀",
    sectionTreatments: "Àkọsílẹ̀ oògùn àti ìtọ́jú",
    sectionGallery: "Àkójọ àwòrán ìdàgbàsókè",
    sectionReport: "Ìròyìn Irúgbìn",
    addActivityBtn: "Fi iṣẹ́ kún un",
    activityTypeLabel: "Irú iṣẹ́",
    notesLabel: "Àkíyèsí",
    dateLabel: "Ọjọ́",
    addCheckInBtn: "Fi àyẹ̀wò pamọ́",
    voiceNoteBtn: "Sọ àkíyèsí",
    stopVoiceBtn: "Dúró gbígbọ́",
    offlineVoiceHint: "Kò sí íntánẹ́ẹ̀tì: kọ àkíyèsí kúkúrú sí ìsàlẹ̀.",
    autoAttachedScansLabel: "Àwọn èsì àyẹ̀wò kámẹ́rà",
    treatmentSummaryTitle: "Àkójọ ìtọ́jú",
    problemsFoundLabel: "Àwọn ìṣòro tí a rí",
    productsUsedLabel: "Àwọn oògùn/ajílẹ̀ tí a lò",
    totalQtyLabel: "Àpapọ̀ ìwọ̀n",
    outcomesLabel: "Àwọn èsì",
    useLastScanBtn: "Lo ìtọ́jú tí àyẹ̀wò mi tó kẹ́yìn dámọ̀ràn",
    noMatchingScanNote: "Kò sí àyẹ̀wò ìṣòro tuntun fún irúgbìn/apá oko yìí.",
    problemNameLabel: "Orúkọ ìṣòro tàbí àìtó èròjà",
    activeIngredientLabel: "Èròjà pàtàkì oògùn",
    brandUsedLabel: "Orúkọ ọjà (Brand)",
    quantityLabel: "Ìwọ̀n tí a lò",
    unitLabel: "Ìwọ̀n (Unit)",
    methodLabel: "Ọ̀nà lílò",
    areaTreatedLabel: "Àgbègbè tí a tọ́jú",
    phiLabel: "Ọjọ́ ìdúró kí a tó kórè láti orí àkọsílẹ̀ ọjà",
    phiUnknownPlaceholder: "Fi sílẹ̀ bí kò bá dá ọ lójú",
    phiWarningPrefix: "Má ṣe kórè ṣáájú",
    phiMissingWarning:
      "A kò mọ ọjọ́ ìdúró kí a tó kórè. Wo orí ìwé ọjà náà kí o kọ ọjọ́ rẹ̀ síbẹ̀. Má ṣe fojú sọ́.",
    addTreatmentBtn: "Fi ìtọ́jú pamọ́",
    followUpResultLabel: "Èsì àyẹ̀wò àtẹ̀lé",
    beforePhotoLabel: "Àwòrán ṣáájú",
    afterPhotoLabel: "Àwòrán lẹ́yìn",
    saveOutcomeBtn: "Ṣe àtúnṣe èsì",
    compiledReportTitle: "Ìròyìn Irúgbìn Kíkún",
    exportPdfBtn: "Gbe jáde PDF",
    shareBtn: "Pín",
    printBtn: "Tẹ̀ jáde",
    harvestCloseTitle: "Kọ ìkórè kí o pa àkọsílẹ̀ dé",
    harvestDateLabel: "Ọjọ́ ìkórè",
    harvestQtyLabel: "Ìwọ̀n tí a kórè",
    harvestQualityLabel: "Ìdá (Quality)",
    closeHarvestBtn: "Fi ìkórè pamọ́ kí o pa dé",
    reopenRecordBtn: "Tú àkọsílẹ̀ ṣí",
    pendingSyncBadge: "Fipamọ́ láìsí íntánẹ́ẹ̀tì",
    syncedBadge: "Ti darapọ̀",
    harvestedBadge: "Ti kórè",
    activeBadge: "Lọ́wọ́lọ́wọ́",
    noPhiRecorded: "A kò mọ — wo orí àkọsílẹ̀ ọjà kí o tó kórè",
    activities: {
      land_preparation: "Ìpèsè ilẹ̀",
      planting: "Gbígbin",
      weeding: "Ìfọ́korí / Ìyọko",
      watering: "Bíbomi rin / Omi",
      fertilizer: "Fífún ajílẹ̀",
      pruning: "Ìgé ẹ̀ka (Pruning)",
      other: "Iṣẹ́ mìíràn",
    },
    waterSources: {
      rain: "Òjò",
      well: "Kànga",
      borehole: "Bọ́họ̀lù",
      river: "Odò",
    },
    methods: {
      broadcast: "Fífọ́n (Broadcast)",
      "side-dress": "Sí ẹ̀gbẹ́ (Side-dress)",
      ring: "Yíká (Ring)",
      foliar: "Sórí ewé (Foliar)",
      spray: "Fífọ́n oògùn (Spray)",
    },
    reportLabels: {
      cropDetails: "Àlàyé irúgbìn",
      growingTimeline: "Bí a ṣe gbìn ín",
      problemsFound: "Àwọn ìṣòro tí a rí",
      chemicalsAndFertilizers: "Oògùn àti ajílẹ̀ tí a lò",
      outcomes: "Àwọn èsì ìtọ́jú",
      preHarvestDates: "Ọjọ́ ààbò ṣáájú ìkórè",
      harvestSummary: "Àkójọ ìkórè",
      noneRecorded: "Kò sí ohun tí a kọ sílẹ̀ síbẹ̀.",
    },
  },
  IG: {
    tabLabel: "TAB 06 // NDEKỌ IHE ỌKỤKỤ",
    title: "Ndekọ Ihe Ọkụkụ",
    subtitle:
      "Otu ndekọ maka ihe ọkụkụ ọ bụla: otú e si kụọ ya na fatịlaịza ma ọ bụ ọgwụ ọ bụla e jiri mee ihe.",
    activeCropsTab: "Ihe ọkụkụ dị ugbu a",
    pastCropsTab: "Ihe ọkụkụ gara aga",
    newRecordBtn: "Malite ndekọ ihe ọkụkụ",
    cancelBtn: "Kagbuo",
    saveBtn: "Chekwaa ndekọ",
    deleteBtn: "Hichapụ",
    confirmDelete: "Hichapụ ndekọ a kpamkpam?",
    backupNow: "Chekwaa ndabere ugbu a",
    restore: "Weghachite",
    listen: "Gee ntị",
    freeLimitNote: "Atụmatụ EFU: ndekọ ihe ọkụkụ efu 150. Mbupụ PDF, backup na ihichapụ bụ n'efu mgbe niile.",
    upgradeProBtn: "Kwalite na PRO",
    dayLabel: "Ụbọchị",
    daysLabel: "ụbọchị kemgbe a kụrụ",
    stageLabel: "Ọkwa uto",
    varietyLabel: "Ụdị (ọ bụrụ na o dị)",
    farmLabel: "Ubi",
    sectorLabel: "Sector ID",
    plantingDateLabel: "Ụbọchị ịkụ",
    sizeModeArea: "Mpaghara ala",
    sizeModePlants: "Ọnụ ọgụgụ osisi",
    seedSourceLabel: "Ebe e si nweta mkpụrụ",
    soilTypeLabel: "Ụdị ala",
    waterSourceLabel: "Ebe mmiri si abịa",
    photoLabel: "Foto",
    searchPlaceholder: "Chọọ ihe ọkụkụ, sector, ọgwụ ma ọ bụ nsogbu...",
    noActiveRecords: "Enwebeghị ndekọ ihe ọkụkụ. Pịa \"Malite ndekọ ihe ọkụkụ\".",
    noPastRecords: "Enwebeghị ihe ọkụkụ e ghwere.",
    backToList: "Ndekọ niile",
    sectionTimeline: "Usoro ọrụ ubi",
    sectionCheckIns: "Nlele kwa izu",
    sectionTreatments: "Ndekọ ọgwụ na ọgwụgwọ",
    sectionGallery: "Foto uto osisi",
    sectionReport: "Akụkọ Ihe Ọkụkụ",
    addActivityBtn: "Tinye ọrụ",
    activityTypeLabel: "Ụdị ọrụ",
    notesLabel: "Ihe edeturu",
    dateLabel: "Ụbọchị",
    addCheckInBtn: "Chekwaa nlele",
    voiceNoteBtn: "Kwuo okwu",
    stopVoiceBtn: "Kwụsị ịdekọ",
    offlineVoiceHint: "Enweghị ịntanetị: dee obere ihe edeturu n'okpuru.",
    autoAttachedScansLabel: "Nsonaazụ nyocha kamera",
    treatmentSummaryTitle: "Nchịkọta ọgwụgwọ",
    problemsFoundLabel: "Nsogbu a chọtara",
    productsUsedLabel: "Ọgwụ / fatịlaịza e jiri",
    totalQtyLabel: "Ngụkọta ole e jiri",
    outcomesLabel: "Nsonaazụ",
    useLastScanBtn: "Jiri ọgwụgwọ nyocha ikpeazụ m kwadoro",
    noMatchingScanNote: "Enwebeghị nyocha nsogbu maka ihe ọkụkụ/sector a.",
    problemNameLabel: "Aha nsogbu ma ọ bụ ụkọ nri",
    activeIngredientLabel: "Ọgwụ bụ isi (Active ingredient)",
    brandUsedLabel: "Aha ngwaahịa (Brand)",
    quantityLabel: "Ole e jiri",
    unitLabel: "Unit",
    methodLabel: "Ụzọ e si tinye",
    areaTreatedLabel: "Mpaghara e ghwere ọgwụ",
    phiLabel: "Ụbọchị ichere tupu owuwe ihe ubi (site na akara ngwaahịa)",
    phiUnknownPlaceholder: "Hapụ oghere ma ọ bụrụ na amaghị",
    phiWarningPrefix: "Eghwela tupu",
    phiMissingWarning:
      "Amaghị ụbọchị ichere tupu owuwe ihe ubi. Lelee akara ngwaahịa ahụ ma tinye ụbọchị ya. Echela n'echiche.",
    addTreatmentBtn: "Chekwaa ọgwụgwọ",
    followUpResultLabel: "Nsonaazụ nlele ọzọ",
    beforePhotoLabel: "Foto tupu",
    afterPhotoLabel: "Foto mgbe e mesịrị",
    saveOutcomeBtn: "Melite nsonaazụ",
    compiledReportTitle: "Akụkọ Ihe Ọkụkụ Zuru Ezu",
    exportPdfBtn: "Bupụ PDF",
    shareBtn: "Kekọrịta",
    printBtn: "Bipụta",
    harvestCloseTitle: "Dekọọ owuwe ihe ubi & mechie",
    harvestDateLabel: "Ụbọchị owuwe ihe ubi",
    harvestQtyLabel: "Ole e ghwere",
    harvestQualityLabel: "Ọdịmma (Quality)",
    closeHarvestBtn: "Chekwaa owuwe ihe ubi & mechie",
    reopenRecordBtn: "Mepee ndekọ ọzọ",
    pendingSyncBadge: "Echekwara na ngwaọrụ · na-eche sync",
    syncedBadge: "E jikọtara",
    harvestedBadge: "E ghwela",
    activeBadge: "Na-arụ ọrụ",
    noPhiRecorded: "Amaghị — lelee akara ngwaahịa tupu owuwe",
    activities: {
      land_preparation: "Nkwadebe ala",
      planting: "Ịkụ mkpụrụ",
      weeding: "Ịkụ ahịhịa",
      watering: "Ịgba mmiri",
      fertilizer: "Itinye fatịlaịza",
      pruning: "Ịkpụcha alaka",
      other: "Ọrụ ọzọ",
    },
    waterSources: {
      rain: "Mmiri ozuzo",
      well: "Olulu mmiri",
      borehole: "Bọhọl",
      river: "Osimiri",
    },
    methods: {
      broadcast: "Ịgbasa (Broadcast)",
      "side-dress": "N'akụkụ (Side-dress)",
      ring: "Gburugburu (Ring)",
      foliar: "N'akwụkwọ (Foliar)",
      spray: "Ịfesa ọgwụ (Spray)",
    },
    reportLabels: {
      cropDetails: "Nkọwa ihe ọkụkụ",
      growingTimeline: "Otú e si zụlite ya",
      problemsFound: "Nsogbu a chọtara",
      chemicalsAndFertilizers: "Ọgwụ na fatịlaịza e jiri",
      outcomes: "Nsonaazụ ọgwụgwọ",
      preHarvestDates: "Ụbọchị nchekwa tupu owuwe",
      harvestSummary: "Nchịkọta owuwe ihe ubi",
      noneRecorded: "Enwebeghị ihe edekọrọ.",
    },
  },
  HA: {
    tabLabel: "TAB 06 // BAYANAN AMFANIN GONA",
    title: "Bayanan Amfanin Gona",
    subtitle:
      "Bayanai guda ɗaya ga kowane amfanin gona: yadda aka shuka shi da kowane taki ko magani da aka yi amfani da shi.",
    activeCropsTab: "Amfanin gona na yanzu",
    pastCropsTab: "Amfanin gona da suka wuce",
    newRecordBtn: "Fara rikodin amfanin gona",
    cancelBtn: "Soke",
    saveBtn: "Ajiye rikodin",
    deleteBtn: "Goge",
    confirmDelete: "A goge wannan rikodin gaba ɗaya?",
    backupNow: "Ajiye madadi yanzu",
    restore: "Dawo da shi",
    listen: "Saurara",
    freeLimitNote: "Tsarin KYAUTA: rikodin amfanin gona kyauta 150. Fitar da PDF, backup da gogewa kyauta ne kullum.",
    upgradeProBtn: "Haɓaka zuwa PRO",
    dayLabel: "Rana",
    daysLabel: "kwanaki bayan shuki",
    stageLabel: "Matakin girma",
    varietyLabel: "Nau'i (ba dole ba)",
    farmLabel: "Gona",
    sectorLabel: "Sector ID",
    plantingDateLabel: "Ranar shuki",
    sizeModeArea: "Fadin ƙasa",
    sizeModePlants: "Adadin tsiro",
    seedSourceLabel: "Inda aka samo iri",
    soilTypeLabel: "Nau'in ƙasa",
    waterSourceLabel: "Tushen ruwa",
    photoLabel: "Hoto",
    searchPlaceholder: "Nemo amfanin gona, sector, magani ko matsala...",
    noActiveRecords: "Babu rikodin amfanin gona tukuna. Danna \"Fara rikodin amfanin gona\".",
    noPastRecords: "Babu amfanin gona da aka girbe tukuna.",
    backToList: "Dukkan rikododi",
    sectionTimeline: "Jerin ayyukan noma",
    sectionCheckIns: "Binciken mako-mako",
    sectionTreatments: "Rikodin magani da kulawa",
    sectionGallery: "Hotunan girma",
    sectionReport: "Rahoton Amfanin Gona",
    addActivityBtn: "Ƙara aiki",
    activityTypeLabel: "Nau'in aiki",
    notesLabel: "Bayani",
    dateLabel: "Rana",
    addCheckInBtn: "Ajiye bincike",
    voiceNoteBtn: "Fadi bayani",
    stopVoiceBtn: "Dakatar da rikodi",
    offlineVoiceHint: "Babu intanet: rubuta gajeren bayani a ƙasa.",
    autoAttachedScansLabel: "Sakamakon binciken kyamara",
    treatmentSummaryTitle: "Taƙaitaccen magani",
    problemsFoundLabel: "Matsalolin da aka gano",
    productsUsedLabel: "Magani/taki da aka yi amfani",
    totalQtyLabel: "Jimillar adadi",
    outcomesLabel: "Sakamako",
    useLastScanBtn: "Yi amfani da maganin da bincikena na ƙarshe ya ba da shawara",
    noMatchingScanNote: "Babu sabon binciken matsala ga wannan amfanin gona/sector.",
    problemNameLabel: "Sunan matsala ko ƙarancin sinadari",
    activeIngredientLabel: "Sinadarin magani (Active ingredient)",
    brandUsedLabel: "Sunan kamfani (Brand)",
    quantityLabel: "Adadin da aka yi amfani",
    unitLabel: "Ma'auni",
    methodLabel: "Hanyar amfani",
    areaTreatedLabel: "Fadin da aka yi wa magani",
    phiLabel: "Kwanakin jira kafin girbi daga takardar magani",
    phiUnknownPlaceholder: "Bar fanko idan ba a sani ba",
    phiWarningPrefix: "Kada a girbe kafin",
    phiMissingWarning:
      "Ba a san kwanakin jira kafin girbi ba. Duba takardar magani ka rubuta adadin kwanakin. Kada ka yi hasashe.",
    addTreatmentBtn: "Ajiye rikodin magani",
    followUpResultLabel: "Sakamakon sake dubawa",
    beforePhotoLabel: "Hoto kafin",
    afterPhotoLabel: "Hoto bayan",
    saveOutcomeBtn: "Sabunta sakamako",
    compiledReportTitle: "Cikakken Rahoton Amfanin Gona",
    exportPdfBtn: "Fitar da PDF",
    shareBtn: "Raba",
    printBtn: "Buga",
    harvestCloseTitle: "Rikodin girbi & rufe",
    harvestDateLabel: "Ranar girbi",
    harvestQtyLabel: "Adadin da aka girbe",
    harvestQualityLabel: "Inganci (Quality)",
    closeHarvestBtn: "Ajiye girbi & rufe rikodi",
    reopenRecordBtn: "Sake buɗe rikodi",
    pendingSyncBadge: "An ajiye offline · yana jiran sync",
    syncedBadge: "An haɗa",
    harvestedBadge: "An girbe",
    activeBadge: "Yana gudana",
    noPhiRecorded: "Ba a sani ba — duba takardar magani kafin girbi",
    activities: {
      land_preparation: "Shirin ƙasa",
      planting: "Shuki",
      weeding: "Noma / ciyawa",
      watering: "Ban ruwa",
      fertilizer: "Sanya taki",
      pruning: "Yanke rassa",
      other: "Wani aiki",
    },
    waterSources: {
      rain: "Ruwan sama",
      well: "Rijiya",
      borehole: "Burtsatse",
      river: "Kogi",
    },
    methods: {
      broadcast: "Watsawa (Broadcast)",
      "side-dress": "A gefe (Side-dress)",
      ring: "Zagaye (Ring)",
      foliar: "A ganye (Foliar)",
      spray: "Feshin magani (Spray)",
    },
    reportLabels: {
      cropDetails: "Cikakken bayanin amfanin gona",
      growingTimeline: "Yadda aka noma shi",
      problemsFound: "Matsalolin da aka gano",
      chemicalsAndFertilizers: "Magani da taki da aka yi amfani",
      outcomes: "Sakamakon magani",
      preHarvestDates: "Ranakin aminci kafin girbi",
      harvestSummary: "Taƙaitaccen girbi",
      noneRecorded: "Babu wani bayani tukuna.",
    },
  },
};
