import type {
  ConfidenceLevel,
  CropOption,
  LanguageCode,
  ProblemType,
  RecoveryOutcome,
} from "../types/bee";

export interface UIStrings {
  appSubtitle: string;
  tabScanner: string;
  tabSync: string;
  tabBioLog: string;
  onlineLabel: string;
  offlineLabel: string;
  queuedScansLabel: string;
  syncQueueBtn: string;
  syncingBtn: string;
  safetyWarning: string;
  cropSelectorLabel: string;
  sectorIdLabel: string;
  liveCameraBtn: string;
  stopCameraBtn: string;
  captureScanBtn: string;
  uploadPhotoBtn: string;
  analyzingLabel: string;
  quickDeckTitle: string;
  demoSampleBadge: string;
  unclearTitle: string;
  unclearHint: string;
  healthyLabel: string;
  lowConfidenceAdvice: string;
  possibleCausesTitle: string;
  diagnosisSectionTitle: string;
  treatmentSectionTitle: string;
  quantitySectionTitle: string;
  cropIdentified: string;
  growthStage: string;
  problemType: string;
  confidenceLabel: string;
  visibleSymptoms: string;
  likelyCause: string;
  treatmentSteps: string;
  activeIngredientLabel: string;
  nafdacVerifyLabel: string;
  organicAltLabel: string;
  productAndDose: string;
  dosePerPlant: string;
  dosePer15L: string;
  dosePerHectare: string;
  farmerMeasureLabel: string;
  applicationMethodLabel: string;
  applicationTiming: string;
  phiLabel: string;
  ppeLabel: string;
  warningsLabel: string;
  estimatedCostLabel: string;
  whereToGetLabel: string;
  preventionTips: string;
  sendToMixSync: string;
  readAloud: string;
  pauseAudio: string;
  resumeAudio: string;
  repeatAudio: string;
  stopAudio: string;
  loadingAudio: string;
  slowSpeedLabel: string;
  normalSpeedLabel: string;
  handsFreeBtn: string;
  explainSimpleBtn: string;
  simplifyingLabel: string;
  simpleExplanationTitle: string;
  askBeeTitle: string;
  askBeeBtn: string;
  stopRecordingBtn: string;
  listeningLabel: string;
  transcribingLabel: string;
  thinkingReplyLabel: string;
  whatBeeHeardLabel: string;
  readBackBtn: string;
  sendQuestionBtn: string;
  typeQuestionPlaceholder: string;
  voiceReplyLabel: string;
  spokenLanguageLabel: string;
  errMicDenied: string;
  errMicUnavailable: string;
  offlineLimitedVoiceNote: string;
  errNoInternet: string;
  errCameraDenied: string;
  errCameraUnavailable: string;
  errApiFailed: string;
  offlineFallbackHint: string;
  openCodexBtn: string;
  syncTitle: string;
  syncSubtitle: string;
  activeProtocol: string;
  noProtocolYet: string;
  knapsackSizeLabel: string;
  sectorAreaLabel: string;
  totalFarmAreaLabel: string;
  numberOfPlantsLabel: string;
  growthStageInputLabel: string;
  labelRateLabel: string;
  fertilizerRatePerPlantLabel: string;
  fertilizerRatePerHaLabel: string;
  sprayVolumeLabel: string;
  sprayModeBadge: string;
  fertilizerModeBadge: string;
  mixPerTank: string;
  tanksNeeded: string;
  totalFertilizerNeeded: string;
  bagsNeededLabel: string;
  dialSetting: string;
  calculationSteps: string;
  localMeasureNote: string;
  codexTitle: string;
  codexSubtitle: string;
  loadProtocolBtn: string;
  bioLogTitle: string;
  bioLogSubtitle: string;
  totalRealScans: string;
  activeThreats: string;
  estChemicalSaved: string;
  recoveryRateLabel: string;
  tapFormulaHint: string;
  formulaTitle: string;
  markTreatedBtn: string;
  rescanAfterBtn: string;
  rescanBannerTitle: string;
  cancelRescanBtn: string;
  recoveryComparisonTitle: string;
  treatedStatus: string;
  unresolvedStatus: string;
  noRealScansTitle: string;
  noRealScansDesc: string;
  clearBioLog: string;
  glossaryBtn: string;
  glossaryTitle: string;
  glossarySubtitle: string;
  addTermBtn: string;
  resetGlossaryBtn: string;
  reportBadTranslationBtn: string;
  reportPlaceholder: string;
  submitFeedbackBtn: string;
  feedbackSavedMsg: string;
  tabFarmMap: string;
  planFreeLabel: string;
  planProLabel: string;
  upgradeToProBtn: string;
  scansLeftThisWeekOfPrefix: string;
  resetsOnMondayLabel: string;
  gentleLowScansReminder: string;
  urgentLowScansReminder: string;
  unlimitedScansLabel: string;
  weeklyLimitReachedTitle: string;
  weeklyLimitReachedDesc: string;
  codexStillWorksBanner: string;
  freeForSubsistenceTitle: string;
  freeForSubsistenceDesc: string;
  upgradeTitle: string;
  upgradeSubtitle: string;
  sampleMapPreviewBadge: string;
  sampleMapPreviewTitle: string;
  planCompareFreeTitle: string;
  planCompareProTitle: string;
  billingMonthlyTitle: string;
  billingSeasonalTitle: string;
  billingGroupTitle: string;
  paymentPlaceholderTitle: string;
  paymentPlaceholderDesc: string;
  paystackBtn: string;
  flutterwaveBtn: string;
  paymentSlotNotice: string;
  previewProBtn: string;
  switchToFreeBtn: string;
  closeBtn: string;
  farmMapTitle: string;
  farmMapSubtitle: string;
  newFarmBtn: string;
  createFarmTitle: string;
  farmNameLabel: string;
  farmAreaInputLabel: string;
  areaUnitHa: string;
  areaUnitM2: string;
  plantingDateLabel: string;
  regionLabel: string;
  saveFarmBtn: string;
  gridMapTitle: string;
  gridMapHelp: string;
  addSectorLabel: string;
  activeBrushSectorLabel: string;
  eraseCellLabel: string;
  statusHealthyLabel: string;
  statusImprovingLabel: string;
  statusProblemLabel: string;
  statusUnscannedLabel: string;
  areaScannedLabel: string;
  areaWithProblemsLabel: string;
  estInputCostNgnLabel: string;
  costEstimateTag: string;
  exportPdfBtn: string;
  sectorInspectorTitle: string;
  tapSectorPrompt: string;
  latestProblemLabel: string;
  quantityUsedLabel: string;
  sectorHistoryLabel: string;
  teamTitle: string;
  teamSubtitle: string;
  workerNameLabel: string;
  workerPhoneLabel: string;
  assignSectorsLabel: string;
  addWorkerBtn: string;
  activeWorkerLabel: string;
  unassignedWorker: string;
  scannedByLabel: string;
  treatedByLabel: string;
  trendChartsTitle: string;
  trendChartsSubtitle: string;
  weatherAlertsTitle: string;
  refreshAlertsBtn: string;
  noWeatherAlerts: string;
  tabHome: string;
  goodMorning: string;
  goodAfternoon: string;
  goodEvening: string;
  defaultFarmerName: string;
  editNameBtn: string;
  saveNameBtn: string;
  farmerNamePlaceholder: string;
  homeSubtitle: string;
  homeScanMyCrop: string;
  homeScanMyCropDesc: string;
  homeAskBeeVoice: string;
  homeAskBeeVoiceDesc: string;
  homeMyFarm: string;
  homeMyFarmDesc: string;
  homeSummaryTitle: string;
  homeScansDone: string;
  homeCropsRecovering: string;
  homeNeedsAttention: string;
  homeAllHealthy: string;
  textSizeLabel: string;
  sizeNormal: string;
  sizeLarge: string;
  sizeXLarge: string;
  themeLabel: string;
  themeLight: string;
  themeDark: string;
  themeHighContrast: string;
  themeClassic: string;
  stepWord: string;
  ofWord: string;
  step1Title: string;
  step2Title: string;
  step3Title: string;
  step4Title: string;
  nextBtn: string;
  backBtn: string;
  cameraGuideTip: string;
  scanAnotherBtn: string;
  seeTreatmentBtn: string;
  problemSummaryTitle: string;
  doseSummaryTitle: string;
  safetySummaryTitle: string;
  demoSamplesBtn: string;
  statusUnclearWord: string;
  installBeeBtn: string;
  installNote: string;
  installIosTitle: string;
  installIosSteps: string;
  offlineReadyLabel: string;
  syncingLabel: string;
  waitingForNetworkLabel: string;
  scanReadySingular: string;
  scansReadySuffix: string;
  pauseOnMobileDataLabel: string;
  pausedMobileDataMsg: string;
  storageManagerBtn: string;
  storageTitle: string;
  storageUsedLabel: string;
  photosStoredLabel: string;
  clearOldPhotosBtn: string;
  photosClearedMsg: string;
  offlineResultBanner: string;
  offlineSafetyEstimate: string;
  notSureLabel: string;
  symptomMatcherTitle: string;
  symptomMatcherSubtitle: string;
  tapCropFirst: string;
  tapLeafPicture: string;
  voiceUnavailableMsg: string;
  showTextOnScreenLabel: string;
  quickQWhat: string;
  quickQHowMuch: string;
  quickQWhen: string;
  quickQSafe: string;
  quickQOrganic: string;
  voiceInputNeedsInternet: string;
  resetsOnLabel: string;
  scansLeftThisWeekSuffix: string;
  onDeviceModelTitle: string;
  modelNotInstalledLabel: string;
  modelReadyLabel: string;
  recheckModelBtn: string;
  tabSell: string;
  sellTitle: string;
  sellSubtitle: string;
  sampleDataBadge: string;
  sampleBuyersNote: string;
  sellSafetyCardText: string;
  shareMyContactBtn: string;
  contactSharedLabel: string;
  reportBuyerBtn: string;
  rateReviewBtn: string;
  waitingSyncBadge: string;
  postedBadge: string;
  soldBadge: string;
  listingSavedOfflineMsg: string;
  listingPostedMsg: string;
  listingsPostedSuffix: string;
  noPriceDataTitle: string;
  noPriceDataAdvice: string;
  priceEstimateNotice: string;
  deleteDataBtn: string;
  paymentPlaceholderLabel: string;
  tabFarmRecords: string;
  recordsTitle: string;
  recordsSubtitle: string;
  searchAllRecordsPlaceholder: string;
  backupNowBtn: string;
  restoreBtn: string;
  estimateLabel: string;
  suggestionBadge: string;
}

export const UI_COPY: Record<LanguageCode, UIStrings> = {
  EN: {
    appSubtitle: "Crop Doctor for Nigerian Farmers",
    tabScanner: "TAB 01 // OPTICAL SCANNER",
    tabSync: "TAB 02 // MIX & BEE SYNC",
    tabBioLog: "TAB 03 // SECTOR BIO-LOG",
    onlineLabel: "Online",
    offlineLabel: "Offline Mode",
    queuedScansLabel: "Queued scans",
    syncQueueBtn: "Sync Queued Scans",
    syncingBtn: "Syncing Queue...",
    safetyWarning:
      "AI estimate. Follow the product label, wear protective gear, keep children and animals away, and confirm serious cases with an extension officer.",
    cropSelectorLabel: "Crop",
    sectorIdLabel: "Sector ID",
    liveCameraBtn: "Live Camera Scan",
    stopCameraBtn: "Stop Camera",
    captureScanBtn: "Capture & Scan",
    uploadPhotoBtn: "Upload Photo",
    analyzingLabel: "Analyzing leaf image...",
    quickDeckTitle: "Quick-Deck Samples",
    demoSampleBadge: "DEMO SAMPLE",
    unclearTitle: "Unclear image, retake the photo",
    unclearHint:
      "Hold the phone steady in bright daylight. Fill the screen with one leaf. Avoid shadows or shaking.",
    healthyLabel: "Healthy",
    lowConfidenceAdvice:
      "Confidence is low. Check these 2 to 3 possible causes. Confirm with a soil test or an ADP extension officer before treating.",
    possibleCausesTitle: "Possible Causes",
    diagnosisSectionTitle: "Diagnosis",
    treatmentSectionTitle: "Treatment",
    quantitySectionTitle: "Quantity",
    cropIdentified: "Crop",
    growthStage: "Growth Stage",
    problemType: "Problem Type",
    confidenceLabel: "Confidence",
    visibleSymptoms: "Visible Symptoms",
    likelyCause: "Likely Cause",
    treatmentSteps: "Treatment Steps",
    activeIngredientLabel: "Active Ingredient & Nigerian Brands",
    nafdacVerifyLabel: "NAFDAC Check",
    organicAltLabel: "Cheaper / Organic Option",
    productAndDose: "Product & Dose Range",
    dosePerPlant: "Quantity per Plant",
    dosePer15L: "Quantity per 15-Litre Knapsack",
    dosePerHectare: "Quantity per Hectare",
    farmerMeasureLabel: "Farmer Measure (Bottle Cap / Milk Tin)",
    applicationMethodLabel: "How to Apply",
    applicationTiming: "Best Time to Apply",
    phiLabel: "Wait Before Harvest (PHI)",
    ppeLabel: "Protective Gear Needed",
    warningsLabel: "Safety Warnings",
    estimatedCostLabel: "Estimated Cost (Naira)",
    whereToGetLabel: "Where to Get It",
    preventionTips: "Prevention Tips",
    sendToMixSync: "Calculate Quantity in Mix & BEE Sync",
    readAloud: "Listen",
    pauseAudio: "Pause",
    resumeAudio: "Resume",
    repeatAudio: "Repeat",
    stopAudio: "Stop",
    loadingAudio: "Loading Voice...",
    slowSpeedLabel: "Slower",
    normalSpeedLabel: "Normal",
    handsFreeBtn: "Hands-Free Mode",
    explainSimpleBtn: "Explain more simply",
    simplifyingLabel: "Making explanation simpler...",
    simpleExplanationTitle: "Simple Farmer Guide",
    askBeeTitle: "Ask BEE (Voice Crop Helper)",
    askBeeBtn: "Ask BEE",
    stopRecordingBtn: "Tap to Finish Speaking",
    listeningLabel: "Listening... speak now in English, Pidgin, Yorùbá, Igbo, or Hausa",
    transcribingLabel: "Listening to your voice...",
    thinkingReplyLabel: "BEE is preparing your answer...",
    whatBeeHeardLabel: "What BEE heard (you can edit)",
    readBackBtn: "Read back",
    sendQuestionBtn: "Ask",
    typeQuestionPlaceholder: "Or type your farming question here...",
    voiceReplyLabel: "BEE Answer",
    spokenLanguageLabel: "Spoken language",
    errMicDenied:
      "Microphone permission denied. Enable microphone access in browser settings, or type your question below.",
    errMicUnavailable:
      "Microphone is not available on this device. Type your question in the box below.",
    offlineLimitedVoiceNote:
      "Offline mode: limited answer from the offline Crop Problem Codex using device speech.",
    errNoInternet:
      "No internet connection. Your scan is queued and will run when internet returns. Use the offline Crop Problem Codex below.",
    errCameraDenied:
      "Camera permission denied. Allow camera access in your browser settings or upload a photo.",
    errCameraUnavailable:
      "Camera unavailable on this device. Use Upload Leaf Photo instead.",
    errApiFailed:
      "Could not complete analysis. Check your internet and try again.",
    offlineFallbackHint: "Open Crop Problem Codex (Works Offline)",
    openCodexBtn: "Open Crop Problem Codex",
    syncTitle: "Quantity Calculator & BEE Micro-Compressor Sync",
    syncSubtitle:
      "Auto-loaded from your latest scan or the offline Nigerian Crop Problem Codex.",
    activeProtocol: "Active Diagnosis",
    noProtocolYet:
      "Scan a leaf or load an entry from the offline Crop Problem Codex below.",
    knapsackSizeLabel: "Knapsack Tank Size (Litres)",
    sectorAreaLabel: "Area to Treat (ha)",
    totalFarmAreaLabel: "Total Farm Area (ha)",
    numberOfPlantsLabel: "Number of Plants",
    growthStageInputLabel: "Growth Stage",
    labelRateLabel: "Spray Label Rate",
    fertilizerRatePerPlantLabel: "Fertilizer Dose per Plant (g)",
    fertilizerRatePerHaLabel: "Fertilizer Rate per Hectare (kg/ha)",
    sprayVolumeLabel: "Water Volume (L/ha)",
    sprayModeBadge: "Spray Treatment Mode (Knapsack)",
    fertilizerModeBadge: "Soil Fertilizer Mode (Per Plant & Per Hectare)",
    mixPerTank: "Quantity per Tank",
    tanksNeeded: "Tanks Needed",
    totalFertilizerNeeded: "Total Fertilizer Needed",
    bagsNeededLabel: "50 kg Bags",
    dialSetting: "BEE Micro-Compressor Dial",
    calculationSteps: "Calculation Steps",
    localMeasureNote:
      "Bottle cap = about 5 mL or 5 g. Milk tin = about 160 mL or 155 g. Always use a proper graduated measure for chemicals.",
    codexTitle: "Crop Problem Codex (Offline Nigeria Guide)",
    codexSubtitle:
      "Deficiency, pest, and disease guides for Maize, Cassava, Tomato, Pepper, Yam, Rice, Cocoa, and Plantain. Works offline.",
    loadProtocolBtn: "Use This Guide",
    bioLogTitle: "Sector Bio-Log & Recovery Tracker",
    bioLogSubtitle:
      "Real field scans, active problems, chemical savings, and follow-up recovery rate.",
    totalRealScans: "Real Scans",
    activeThreats: "Active Threats",
    estChemicalSaved: "Est. Chemical Saved",
    recoveryRateLabel: "Recovery Rate",
    tapFormulaHint: "Tap to see formula",
    formulaTitle: "Chemical Savings Formula (Treated Area vs. Full Farm Spray)",
    markTreatedBtn: "Mark as Treated",
    rescanAfterBtn: "Rescan after treatment",
    rescanBannerTitle: "Rescanning after treatment for:",
    cancelRescanBtn: "Cancel Rescan",
    recoveryComparisonTitle: "After-Treatment Check",
    treatedStatus: "Treated",
    unresolvedStatus: "Unresolved",
    noRealScansTitle: "No real scans recorded yet",
    noRealScansDesc:
      "Go to TAB 01 and scan or upload a real leaf photo. Demo samples are not logged here.",
    clearBioLog: "Clear Log",
    glossaryBtn: "Glossary",
    glossaryTitle: "Local Language Glossary",
    glossarySubtitle:
      "Edit local words for symptoms, nutrients, doses, and warnings. BEE always uses these terms first.",
    addTermBtn: "Add Term",
    resetGlossaryBtn: "Reset Defaults",
    reportBadTranslationBtn: "Report bad translation",
    reportPlaceholder: "Tell us which word or sentence sounds wrong...",
    submitFeedbackBtn: "Save Report",
    feedbackSavedMsg: "Saved. Thank you for helping improve local translations.",
    tabFarmMap: "TAB 04 // FARM MAP",
    planFreeLabel: "FREE PLAN",
    planProLabel: "PRO",
    upgradeToProBtn: "Upgrade to PRO",
    scansLeftThisWeekOfPrefix: "of 150 free scans left this week",
    resetsOnMondayLabel: "Resets on Monday",
    gentleLowScansReminder: "Gentle reminder: you are getting low on free scans this week. They reset on Monday.",
    urgentLowScansReminder: "Almost out of free scans this week! Upgrade to PRO for unlimited weekly scans, or wait until Monday.",
    unlimitedScansLabel: "Pro plan · Unlimited weekly scans",
    weeklyLimitReachedTitle: "You have used your free scans for this week. They return on Monday.",
    weeklyLimitReachedDesc:
      "Your scan history, Bio-Log, offline Crop Problem Codex, safety warnings, and voice help for saved results are all still available. Upgrade to PRO for unlimited weekly scans with plans in Naira.",
    codexStillWorksBanner:
      "Your offline Crop Problem Codex, history, safety warnings, and voice help always work without limit.",
    freeForSubsistenceTitle: "Free forever for subsistence farmers",
    freeForSubsistenceDesc:
      "Smallholder and subsistence farmers keep the Free plan permanently: 150 free scans every week, Nigerian remedies, voice in 4 languages, safety warnings, and unlimited offline Codex.",
    upgradeTitle: "Upgrade to BEE Pro",
    upgradeSubtitle:
      "Built for commercial growers, farm managers, and cooperatives needing multi-farm mapping, teams, and season tracking.",
    sampleMapPreviewBadge: "Sample preview",
    sampleMapPreviewTitle: "Farm map preview (Sample data)",
    planCompareFreeTitle: "Free — Permanent for smallholders (<2 ha)",
    planCompareProTitle: "Pro — Full farm operations & teams",
    billingMonthlyTitle: "Monthly plan",
    billingSeasonalTitle: "Seasonal plan (4 months)",
    billingGroupTitle: "Group / Cooperative",
    paymentPlaceholderTitle: "Nigerian payment gateway (Placeholder)",
    paymentPlaceholderDesc:
      "Paystack and Flutterwave checkout integration will connect here. No card numbers or sensitive details are collected on this page.",
    paystackBtn: "Pay with Paystack (Placeholder)",
    flutterwaveBtn: "Pay with Flutterwave (Placeholder)",
    paymentSlotNotice:
      "Checkout gateway not yet live. You can preview Pro features now or stay on the permanent Free plan.",
    previewProBtn: "Preview Pro features",
    switchToFreeBtn: "Switch to Free plan",
    closeBtn: "Close",
    farmMapTitle: "Farm map, sectors & operations",
    farmMapSubtitle:
      "Manage multiple farms, place sectors on the grid, inspect scan status, track team work, and export season PDF reports.",
    newFarmBtn: "Add farm",
    createFarmTitle: "Create or add a farm",
    farmNameLabel: "Farm name",
    farmAreaInputLabel: "Total area",
    areaUnitHa: "Hectares (ha)",
    areaUnitM2: "Square metres (m²)",
    plantingDateLabel: "Planting date",
    regionLabel: "Nigerian agro-zone",
    saveFarmBtn: "Create farm",
    gridMapTitle: "Interactive farm sector grid",
    gridMapHelp:
      "Select a Sector ID below and tap cells on the grid to place or remove that sector. Tap any placed sector to inspect its history.",
    addSectorLabel: "Add Sector ID",
    activeBrushSectorLabel: "Selected sector",
    eraseCellLabel: "Clear cell",
    statusHealthyLabel: "Healthy",
    statusImprovingLabel: "Improving",
    statusProblemLabel: "Problem",
    statusUnscannedLabel: "Not scanned",
    areaScannedLabel: "Area scanned",
    areaWithProblemsLabel: "Area with problems",
    estInputCostNgnLabel: "Est. input cost (₦)",
    costEstimateTag: "estimate, prices vary by market",
    exportPdfBtn: "Export season report",
    sectorInspectorTitle: "Sector inspector",
    tapSectorPrompt: "Tap any sector cell on the grid to inspect scans, treatment status, and quantities.",
    latestProblemLabel: "Latest problem",
    quantityUsedLabel: "Quantity / rate used",
    sectorHistoryLabel: "Sector scan history",
    teamTitle: "Field team & worker assignment",
    teamSubtitle: "Add workers by name or phone, assign sectors, and record who scanned or treated each field.",
    workerNameLabel: "Worker name",
    workerPhoneLabel: "Phone number",
    assignSectorsLabel: "Assign sectors",
    addWorkerBtn: "Add worker",
    activeWorkerLabel: "Active worker",
    unassignedWorker: "Farm owner (Default)",
    scannedByLabel: "Scanned by",
    treatedByLabel: "Treated by",
    trendChartsTitle: "Season trend charts",
    trendChartsSubtitle: "Daily scan activity vs. treated and recovered checks across your farm.",
    weatherAlertsTitle: "Weather & outbreak alerts",
    refreshAlertsBtn: "Refresh alerts",
    noWeatherAlerts: "Create or select a farm to load Nigerian weather and outbreak advisories.",
    tabHome: "Home",
    goodMorning: "Good morning",
    goodAfternoon: "Good afternoon",
    goodEvening: "Good evening",
    defaultFarmerName: "Farmer",
    editNameBtn: "Change name",
    saveNameBtn: "Save name",
    farmerNamePlaceholder: "Enter your name",
    homeSubtitle: "What would you like to do today?",
    homeScanMyCrop: "Scan my crop",
    homeScanMyCropDesc: "Check a leaf photo step by step",
    homeAskBeeVoice: "Ask BEE by voice",
    homeAskBeeVoiceDesc: "Speak in English, Pidgin, Yorùbá, Igbo, or Hausa",
    homeMyFarm: "My farm",
    homeMyFarmDesc: "See your farm map, scan log, and treatments",
    homeSummaryTitle: "Your farm summary",
    homeScansDone: "Scans done",
    homeCropsRecovering: "Crops recovering",
    homeNeedsAttention: "Problems needing attention",
    homeAllHealthy: "No active problems needing attention right now.",
    textSizeLabel: "Text size",
    sizeNormal: "Normal",
    sizeLarge: "Large",
    sizeXLarge: "Extra large",
    themeLabel: "Theme",
    themeLight: "Light",
    themeDark: "Dark",
    themeHighContrast: "High contrast",
    themeClassic: "Classic",
    stepWord: "Step",
    ofWord: "of",
    step1Title: "Pick the crop",
    step2Title: "Take the photo",
    step3Title: "See the result",
    step4Title: "Get the treatment and quantity",
    nextBtn: "Next",
    backBtn: "Back",
    cameraGuideTip: "Hold the leaf in daylight inside the leaf outline",
    scanAnotherBtn: "Scan another crop",
    seeTreatmentBtn: "Get treatment and quantity",
    problemSummaryTitle: "What is wrong",
    doseSummaryTitle: "How much to use",
    safetySummaryTitle: "Safety warning",
    demoSamplesBtn: "Try a practice sample photo",
    statusUnclearWord: "Unclear photo",
    installBeeBtn: "Install BEE",
    installNote: "Install once. Works without internet.",
    installIosTitle: "Install BEE on iPhone / iPad",
    installIosSteps:
      "1. Tap the Share button in Safari. 2. Tap Add to Home Screen. Install once. Works without internet.",
    offlineReadyLabel: "Offline ready",
    syncingLabel: "Syncing",
    waitingForNetworkLabel: "Waiting for network",
    scanReadySingular: "1 scan is ready.",
    scansReadySuffix: "scans are ready.",
    pauseOnMobileDataLabel: "Pause syncing on mobile data",
    pausedMobileDataMsg: "Sync paused on mobile data. Tap Sync to upload now.",
    storageManagerBtn: "Offline & Storage",
    storageTitle: "Offline Storage & Sync Settings",
    storageUsedLabel: "Storage used on device",
    photosStoredLabel: "Saved leaf photos",
    clearOldPhotosBtn: "Clear old photos",
    photosClearedMsg: "Old photos cleared. All diagnoses and Bio-Log records are kept.",
    offlineResultBanner: "Offline result. Basic check only. Confirm when you have internet.",
    offlineSafetyEstimate:
      "Offline estimate. Follow the product label, wear protective gear, and confirm serious cases with an extension officer.",
    notSureLabel: "Not sure",
    symptomMatcherTitle: "Visual Symptom Matcher (Works Offline)",
    symptomMatcherSubtitle:
      "Tap your crop, then tap the leaf picture that looks closest to yours.",
    tapCropFirst: "1. Tap your crop",
    tapLeafPicture: "2. Tap the matching leaf picture",
    voiceUnavailableMsg:
      "Voice for this language is not installed on this phone. Showing readable text on screen.",
    showTextOnScreenLabel: "Text on screen",
    quickQWhat: "What should I use?",
    quickQHowMuch: "How much?",
    quickQWhen: "When?",
    quickQSafe: "Safety gear?",
    quickQOrganic: "Organic option?",
    voiceInputNeedsInternet:
      "Voice input needs internet. Tap a quick question below offline.",
    resetsOnLabel: "Resets",
    scansLeftThisWeekSuffix: "free scans left this week",
    onDeviceModelTitle: "On-device leaf model",
    modelNotInstalledLabel: "No trained model loaded yet (using queue + Symptom Matcher)",
    modelReadyLabel: "On-device model ready",
    recheckModelBtn: "Check model",
    tabSell: "TAB 05 // SELL MY HARVEST",
    sellTitle: "Sell My Harvest",
    sellSubtitle: "List your harvest, match buyers, check market estimates, and join group sales.",
    sampleDataBadge: "SAMPLE DATA",
    sampleBuyersNote: "Demo buyers shown below. Real buyers will come from a verified buyer database.",
    sellSafetyCardText: "Meet in public places or markets, check the buyer before sending goods, never pay money to receive money, and report suspicious buyers.",
    shareMyContactBtn: "Share my contact",
    contactSharedLabel: "Contact shared",
    reportBuyerBtn: "Report this buyer",
    rateReviewBtn: "Rate & review",
    waitingSyncBadge: "Waiting for network",
    postedBadge: "Posted",
    soldBadge: "Sold",
    listingSavedOfflineMsg: "Saved offline. Will post automatically when internet returns.",
    listingPostedMsg: "1 harvest listing is now posted.",
    listingsPostedSuffix: "harvest listings are now posted.",
    noPriceDataTitle: "No price data available for this crop and state yet",
    noPriceDataAdvice: "Ask 2 or 3 traders at your local market, check weighing scale prices (per kg or 100 kg bag), and compare farm-gate vs town market prices before agreeing.",
    priceEstimateNotice: "Estimate. Prices vary by market and season.",
    deleteDataBtn: "Delete my harvest data",
    paymentPlaceholderLabel: "No payment is processed inside this page. Paystack / Flutterwave escrow integration can be connected later.",
    tabFarmRecords: "TAB 07 // FARM RECORDS",
    recordsTitle: "Farm Records Book",
    recordsSubtitle: "Whole-farm history: plots, crop cycles, soil, inputs, money, loans, workers, equipment, weather, and livestock.",
    searchAllRecordsPlaceholder: "Search all records (crop, plot, input, expense, worker, event)...",
    backupNowBtn: "Back up now",
    restoreBtn: "Restore",
    estimateLabel: "Estimate (approx.)",
    suggestionBadge: "Suggestion",
  },
  YO: {
    appSubtitle: "Dókítà ohun ọ̀gbìn fún àgbẹ̀ Nàìjíríà",
    tabScanner: "TAB 01 // ṢÀYẸ̀WÒ EWÉ",
    tabSync: "TAB 02 // ÌṢIRÒ OÒGÙN",
    tabBioLog: "TAB 03 // ÀKỌSÍLẸ̀ OKO",
    onlineLabel: "Lórí íńtánẹ́ẹ̀tì",
    offlineLabel: "Láìsí íńtánẹ́ẹ̀tì",
    queuedScansLabel: "Àyẹ̀wò tó ń dúró",
    syncQueueBtn: "Firánṣẹ́ àyẹ̀wò tó dúró",
    syncingBtn: "Ó ń fìránṣẹ́...",
    safetyWarning:
      "Ìṣirò AI ni èyí. Tẹ̀lé ìtọ́ni lórí àmì ọjà. Wọ aṣọ ààbò. Pa ọmọdé àti ẹranko mọ́ jìnnà. Bá òṣìṣẹ́ agbẹ̀ fìdí àrùn tó le múlẹ̀.",
    cropSelectorLabel: "Ohun ọ̀gbìn",
    sectorIdLabel: "Àmì ilẹ̀ (Sector ID)",
    liveCameraBtn: "Live Camera Scan (Ṣí Kámẹ́rà)",
    stopCameraBtn: "Pa Kámẹ́rà",
    captureScanBtn: "Ya Fọ́tò & Ṣàyẹ̀wò",
    uploadPhotoBtn: "Gbe Fọ́tò Wọlé",
    analyzingLabel: "Ó ń ṣàyẹ̀wò àwòrán ewé...",
    quickDeckTitle: "Àpẹẹrẹ Àyẹ̀wò Kíákíá",
    demoSampleBadge: "DEMO SAMPLE",
    unclearTitle: "Unclear image, retake the photo (Àwòrán kò ṣe kedere, tún ya)",
    unclearHint:
      "Dúró gbọnin níbi ìmọ́lẹ̀ ọ̀sán. Jẹ́ kí ewé kan kún ojú kámẹ́rà. Yẹra fún òjìji.",
    healthyLabel: "Healthy (Ó Wà Lálàáfíà)",
    lowConfidenceAdvice:
      "Ìdánilójú kéré. Wo àwọn ìdí 2 sí 3 wọ̀nyí. Ṣe àyẹ̀wò ilẹ̀ tàbí bá òṣìṣẹ́ ADP sọ̀rọ̀ kí o tó bẹ̀rẹ̀ ìtọ́jú.",
    possibleCausesTitle: "Àwọn Ìdí Tó Ṣeéṣe",
    diagnosisSectionTitle: "Diagnosis (Àbájáde Àyẹ̀wò)",
    treatmentSectionTitle: "Treatment (Ìtọ́jú)",
    quantitySectionTitle: "Quantity (Ìwọ̀n)",
    cropIdentified: "Ohun Ọ̀gbìn",
    growthStage: "Ìpele Ìdàgbàsókè",
    problemType: "Irú Ìṣòro",
    confidenceLabel: "Ìdánilójú",
    visibleSymptoms: "Àmì Tó Hàn Lórí Ewé",
    likelyCause: "Ohun Tó Fà Á",
    treatmentSteps: "Àwọn Ìgbésẹ̀ Ìtọ́jú",
    activeIngredientLabel: "Èròjà Pàtàkì & Orúkọ Ọjà ní Nàìjíríà",
    nafdacVerifyLabel: "Ìfìdí-múlẹ̀ NAFDAC",
    organicAltLabel: "Ọ̀nà Àdánidá Tó Pọ̀wọ́",
    productAndDose: "Oògùn àti Ìwọ̀n",
    dosePerPlant: "Ìwọ̀n fún Igi Kan",
    dosePer15L: "Ìwọ̀n fún Àpò 15-Lítà",
    dosePerHectare: "Ìwọ̀n fún Hẹ́kítà Kan",
    farmerMeasureLabel: "Ìwọ̀n Àgbẹ̀ (Ìdérí Ìgò / Agolo Mílìkì)",
    applicationMethodLabel: "Ọ̀nà Ìlò",
    applicationTiming: "Àkókò Lílò Tó Dára",
    phiLabel: "Ọjọ́ Ìdádúró Kí O Tó Kórè (PHI)",
    ppeLabel: "Aṣọ Ààbò Tó Yẹ",
    warningsLabel: "Àwọn Ìkìlọ̀ Ààbò",
    estimatedCostLabel: "Ìṣirò Owó (Naira)",
    whereToGetLabel: "Ibi Tí O Lè Ti Rà Á",
    preventionTips: "Ìdènà Lọ́jọ́ Iwájú",
    sendToMixSync: "Ṣírò Ìwọ̀n ní Mix & BEE Sync",
    readAloud: "Listen (Gbọ́ Lóhùn)",
    pauseAudio: "Dúró Díẹ̀",
    resumeAudio: "Tẹ̀síwájú",
    repeatAudio: "Tún Ka",
    stopAudio: "Dá Dúró",
    loadingAudio: "Ń Múra Ohùn...",
    slowSpeedLabel: "Pẹ̀lú Pẹ̀lú",
    normalSpeedLabel: "Déédéé",
    handsFreeBtn: "Hands-Free Mode",
    explainSimpleBtn: "Explain more simply (Ṣàlàyé lọ́nà tó rọrùn)",
    simplifyingLabel: "Ó ń ṣàlàyé lọ́nà tó rọrùn...",
    simpleExplanationTitle: "Àlàyé Tó Rọrùn fún Àgbẹ̀",
    askBeeTitle: "Ask BEE (Olùrànlọ́wọ́ Ohùn Àgbẹ̀)",
    askBeeBtn: "Ask BEE (Béèrè Lọ́wọ́ BEE)",
    stopRecordingBtn: "Tẹ̀ ẹ́ Nígbà Tí O Bá Parí Ọ̀rọ̀",
    listeningLabel: "Mo ń gbọ́... sọ̀rọ̀ ní Yorùbá, English, Pidgin, Igbo tàbí Hausa",
    transcribingLabel: "Ó ń kọ ohùn rẹ sílẹ̀...",
    thinkingReplyLabel: "BEE ń mú ìdáhùn bọ̀...",
    whatBeeHeardLabel: "Ohun tí BEE gbọ́ (o lè tún un ṣe)",
    readBackBtn: "Ka Sókè",
    sendQuestionBtn: "Béèrè",
    typeQuestionPlaceholder: "Tàbí kọ ìbéèrè oko rẹ síbí...",
    voiceReplyLabel: "Ìdáhùn BEE",
    spokenLanguageLabel: "Èdè tí o sọ",
    errMicDenied:
      "A kọ̀ láti fún makirofooni ní àṣẹ. Gba makirofooni láàyè nínú ètò browser rẹ, tàbí kọ ìbéèrè rẹ sí ìsàlẹ̀.",
    errMicUnavailable:
      "Kò sí makirofooni lórí ẹ̀rọ yìí. Kọ ìbéèrè rẹ sí àpótí ìsàlẹ̀.",
    offlineLimitedVoiceNote:
      "Láìsí íńtánẹ́ẹ̀tì: ìdáhùn kúkúrú láti inú Crop Problem Codex pẹ̀lú ohùn ẹ̀rọ.",
    errNoInternet:
      "Kò sí íńtánẹ́ẹ̀tì. A ti fi àyẹ̀wò rẹ sí ìlà. Lo Crop Problem Codex ní ìsàlẹ̀.",
    errCameraDenied:
      "A kọ̀ láti fún kámẹ́rà ní àṣẹ. Gba kámẹ́rà láàyè tàbí gbe fọ́tò wọlé.",
    errCameraUnavailable:
      "Kò rí kámẹ́rà lórí ẹ̀rọ yìí. Lo ìgbe-fọ́tò wọlé.",
    errApiFailed:
      "Àyẹ̀wò kò ṣeéṣe. Ṣàyẹ̀wò íńtánẹ́ẹ̀tì rẹ kí o tún gbìyànjú.",
    offlineFallbackHint: "Ṣí Crop Problem Codex (Ó ń ṣiṣẹ́ láìsí íńtánẹ́ẹ̀tì)",
    openCodexBtn: "Ṣí Crop Problem Codex",
    syncTitle: "Ìṣirò Ìwọ̀n & BEE Micro-Compressor Sync",
    syncSubtitle:
      "A gbé e wọlé láti inú àyẹ̀wò tuntun rẹ tàbí Crop Problem Codex Nàìjíríà.",
    activeProtocol: "Àbájáde Tó Ń Lọ",
    noProtocolYet:
      "Ṣàyẹ̀wò ewé tàbí yan ètò láti inú Crop Problem Codex ní ìsàlẹ̀.",
    knapsackSizeLabel: "Ìwọ̀n Àpò Ìfọ́nká (Lítà)",
    sectorAreaLabel: "Ìwọ̀n Ilẹ̀ Tá A Fẹ́ Tọ́jú (ha)",
    totalFarmAreaLabel: "Àpapọ̀ Ìwọ̀n Oko (ha)",
    numberOfPlantsLabel: "Iye Ohun Ọ̀gbìn",
    growthStageInputLabel: "Ìpele Ìdàgbàsókè",
    labelRateLabel: "Ìwọ̀n Oògùn Lórí Àmì",
    fertilizerRatePerPlantLabel: "Ìwọ̀n Ajílẹ̀ fún Igi Kan (g)",
    fertilizerRatePerHaLabel: "Ìwọ̀n Ajílẹ̀ fún Hẹ́kítà (kg/ha)",
    sprayVolumeLabel: "Ìwọ̀n Omi (L/ha)",
    sprayModeBadge: "Ìlànà Fífọ́n Oògùn (Àpò Ìfọ́nká)",
    fertilizerModeBadge: "Ìlànà Ajílẹ̀ Ilẹ̀ (Fún Igi Kan & Hẹ́kítà)",
    mixPerTank: "Ìwọ̀n nínú Táǹkì Kan",
    tanksNeeded: "Iye Táǹkì Tá A Nílò",
    totalFertilizerNeeded: "Àpapọ̀ Ajílẹ̀ Tá A Nílò",
    bagsNeededLabel: "Àpò 50 kg",
    dialSetting: "Ètò BEE Micro-Compressor",
    calculationSteps: "Àwọn Ìgbésẹ̀ Ìṣirò",
    localMeasureNote:
      "Ìdérí ìgò = 5 mL tàbí 5 g. Agolo mílìkì = 160 mL tàbí 155 g. Máa lo ìwọ̀n gidi fún kẹ́míkà.",
    codexTitle: "Crop Problem Codex (Ìtọ́ni Nàìjíríà Láìsí Íńtánẹ́ẹ̀tì)",
    codexSubtitle:
      "Ìtọ́jú àìtó èròjà ilẹ̀, kòkòrò, àti àrùn fún Àgbàdo, Gbágùúdá, Tòmátì, Ata, Iṣu, Ìrẹsì, Kòkó, àti Ọ̀gẹ̀dẹ̀.",
    loadProtocolBtn: "Lo Ètò Yìí",
    bioLogTitle: "Àkọsílẹ̀ Ilẹ̀ & Ìwòsàn Ohun Ọ̀gbìn",
    bioLogSubtitle:
      "Àkọsílẹ̀ àyẹ̀wò gidi, ewu tó ṣì wà, oògùn tá a fipamọ́, àti ìwọ̀n ìwòsàn.",
    totalRealScans: "Àyẹ̀wò Gidi",
    activeThreats: "Ewu Tó Ṣì Wà",
    estChemicalSaved: "Oògùn Tá A Fipamọ́",
    recoveryRateLabel: "Ìwọ̀n Ìwòsàn",
    tapFormulaHint: "Tẹ̀ ẹ́ láti rí ìṣirò",
    formulaTitle: "Ìṣirò Ìfipamọ́ Oògùn",
    markTreatedBtn: "Sàmì pé A Ti Tọ́jú Rẹ̀",
    rescanAfterBtn: "Tún ṣàyẹ̀wò lẹ́yìn ìtọ́jú",
    rescanBannerTitle: "Títún ṣàyẹ̀wò lẹ́yìn ìtọ́jú fún:",
    cancelRescanBtn: "Fagilé Àtún-ṣàyẹ̀wò",
    recoveryComparisonTitle: "Ìyẹ̀wò Lẹ́yìn Ìtọ́jú",
    treatedStatus: "A Ti Tọ́jú Rẹ̀",
    unresolvedStatus: "Kò Tíì Parí",
    noRealScansTitle: "Kò tíì sí àyẹ̀wò gidi kankan",
    noRealScansDesc:
      "Lọ sí TAB 01 kí o ya fọ́tò ewé gidi. A kì í fi àpẹẹrẹ demo síbí.",
    clearBioLog: "Pa Àkọsílẹ̀ Rẹ́",
    glossaryBtn: "Ìtumọ̀ Ọ̀rọ̀",
    glossaryTitle: "Àkójọ Ọ̀rọ̀ Èdè Ìbílẹ̀ (Glossary)",
    glossarySubtitle:
      "Ṣàtúnṣe àwọn ọ̀rọ̀ èdè ìbílẹ̀ fún àmì àrùn, èròjà ilẹ̀, ìwọ̀n, àti ìkìlọ̀.",
    addTermBtn: "Fi Ọ̀rọ̀ Kún Un",
    resetGlossaryBtn: "Padà sí Àkọ́kọ́",
    reportBadTranslationBtn: "Ròyìn ìtumọ̀ tí kò dára",
    reportPlaceholder: "Kọ ọ̀rọ̀ tàbí gbólóhùn tí kò tọ́ síbí...",
    submitFeedbackBtn: "Fi Ìròyìn Pamọ́",
    feedbackSavedMsg: "A ti fi pamọ́. O ṣé fún ìrànlọ́wọ́ rẹ.",
    tabFarmMap: "TAB 04 // MÁÀPÙ OKO",
    planFreeLabel: "FREE PLAN",
    planProLabel: "PRO",
    upgradeToProBtn: "Upgrade to PRO",
    scansLeftThisWeekOfPrefix: "nínú àyẹ̀wò ọ̀fẹ́ 150 tó kù lọ́sẹ̀ yìí",
    resetsOnMondayLabel: "Á tún bẹ̀rẹ̀ ní ọjọ́ Ajé (Monday)",
    gentleLowScansReminder: "Ìránnilétí: àyẹ̀wò ọ̀fẹ́ rẹ fún ọ̀sẹ̀ yìí ti fẹ́ tán. Wọ́n á padà ní ọjọ́ Ajé (Monday).",
    urgentLowScansReminder: "Àyẹ̀wò ọ̀fẹ́ ọ̀sẹ̀ yìí ti fẹ́ parí! Yí sí PRO fún àyẹ̀wò láìní òpin, tàbí dúró di ọjọ́ Ajé.",
    unlimitedScansLabel: "Ètò Pro · Àyẹ̀wò láìní òpin lọ́sọ̀ọ̀sẹ̀",
    weeklyLimitReachedTitle: "O ti lo àwọn àyẹ̀wò ọ̀fẹ́ rẹ tán fún ọ̀sẹ̀ yìí. Wọ́n á padà ní ọjọ́ Ajé.",
    weeklyLimitReachedDesc:
      "Ìtàn àyẹ̀wò rẹ, Bio-Log, Crop Problem Codex láìsí íńtánẹ́ẹ̀tì, ìkìlọ̀ ààbò, àti ìrànlọ́wọ́ ohùn fún àbájáde rẹ ṣì ń ṣiṣẹ́. Yí sí PRO ní Naira fún àyẹ̀wò láìní òpin.",
    codexStillWorksBanner:
      "Crop Problem Codex láìsí íńtánẹ́ẹ̀tì, ìtàn, ìkìlọ̀ ààbò, àti ohùn ṣì ń ṣiṣẹ́ láìní òpin.",
    freeForSubsistenceTitle: "Ọ̀fẹ́ títí láé fún àgbẹ̀ kékeré",
    freeForSubsistenceDesc:
      "Àwọn àgbẹ̀ kékeré yóò máa lo ètò ọ̀fẹ́ títí láé: àyẹ̀wò ọ̀fẹ́ 150 lọ́sọ̀ọ̀sẹ̀, oògùn Nàìjíríà, ohùn ní èdè 4, ìkìlọ̀ ààbò, àti Codex láìní òpin.",
    upgradeTitle: "Yí sí BEE Pro",
    upgradeSubtitle:
      "Fún àgbẹ̀ ńlá, olùṣàkóso oko, àti ẹgbẹ́ àgbẹ̀ tó nílò máàpù oko púpọ̀, ẹgbẹ́ òṣìṣẹ́, àti ìròyìn ìgbà.",
    sampleMapPreviewBadge: "Àpẹẹrẹ máàpù",
    sampleMapPreviewTitle: "Àpẹẹrẹ máàpù oko",
    planCompareFreeTitle: "Ètò ọ̀fẹ́ — Fún oko kékeré (<2 ha)",
    planCompareProTitle: "Ètò Pro — Ìṣàkóso oko púpọ̀ & ẹgbẹ́",
    billingMonthlyTitle: "Ètò oṣooṣù",
    billingSeasonalTitle: "Ètò ìgbà ọ̀gbìn (oṣù 4)",
    billingGroupTitle: "Ètò ẹgbẹ́ àgbẹ̀",
    paymentPlaceholderTitle: "Ìsanwó Nàìjíríà (Ibùdó ìsopọ̀)",
    paymentPlaceholderDesc:
      "A ó so Paystack àti Flutterwave mọ́ ibí lọ́jọ́ iwájú. A kì í gba nọ́ńbà káàdì lórí ojú-ìwé yìí.",
    paystackBtn: "San pẹ̀lú Paystack (Placeholder)",
    flutterwaveBtn: "San pẹ̀lú Flutterwave (Placeholder)",
    paymentSlotNotice:
      "Ìsanwó kò tíì bẹ̀rẹ̀ lórí ìkànnì. O lè dán Pro wò tàbí kí o wà lórí ètò ọ̀fẹ́ títí láé.",
    previewProBtn: "Dán ètò Pro wò",
    switchToFreeBtn: "Padà sí ètò ọ̀fẹ́",
    closeBtn: "Padé",
    farmMapTitle: "Máàpù oko, àwọn ìpín ilẹ̀ & ìṣàkóso",
    farmMapSubtitle:
      "Ṣàkóso oko púpọ̀, pín ilẹ̀ sórí máàpù, yẹ ipò àyẹ̀wò wò, tọ́pa òṣìṣẹ́, kí o sì tẹ ìròyìn PDF jáde.",
    newFarmBtn: "Fi oko kún un",
    createFarmTitle: "Ṣẹ̀dá oko tuntun",
    farmNameLabel: "Orúkọ oko",
    farmAreaInputLabel: "Àpapọ̀ ìwọ̀n ilẹ̀",
    areaUnitHa: "Hẹ́kítà (ha)",
    areaUnitM2: "Mítà onígun mẹ́rin (m²)",
    plantingDateLabel: "Ọjọ́ ìgbìn",
    regionLabel: "Agbègbè Nàìjíríà",
    saveFarmBtn: "Fi oko pamọ́",
    gridMapTitle: "Máàpù àwọn ìpín oko",
    gridMapHelp:
      "Yan Sector ID ní ìsàlẹ̀ kí o sì tẹ àwọn àpótí máàpù láti gbé e síbẹ̀. Tẹ ìpín kan láti rí ìtàn rẹ̀.",
    addSectorLabel: "Fi Sector ID kún un",
    activeBrushSectorLabel: "Ìpín tí o yàn",
    eraseCellLabel: "Pa àpótí rẹ́",
    statusHealthyLabel: "Ó wà lálàáfíà",
    statusImprovingLabel: "Ó ń sàn",
    statusProblemLabel: "Ìṣòro wà",
    statusUnscannedLabel: "A kò tíì yẹ̀ ẹ́ wò",
    areaScannedLabel: "Ilẹ̀ tá a yẹ̀ wò",
    areaWithProblemsLabel: "Ilẹ̀ tó ní ìṣòro",
    estInputCostNgnLabel: "Ìṣirò owó oògùn (₦)",
    costEstimateTag: "ìṣirò ni, iye owó lè yàtọ̀ ní ọjà",
    exportPdfBtn: "Export season report (PDF)",
    sectorInspectorTitle: "Àyẹ̀wò ìpín ilẹ̀",
    tapSectorPrompt: "Tẹ àpótí ìpín kan lórí máàpù láti rí ìtàn àyẹ̀wò, ìtọ́jú, àti ìwọ̀n tá a lò.",
    latestProblemLabel: "Ìṣòro tuntun",
    quantityUsedLabel: "Ìwọ̀n tá a lò",
    sectorHistoryLabel: "Ìtàn àyẹ̀wò ìpín",
    teamTitle: "Ẹgbẹ́ òṣìṣẹ́ oko",
    teamSubtitle: "Fi òṣìṣẹ́ kún un pẹ̀lú orúkọ tàbí fóònù, yàn wọ́n sí ìpín ilẹ̀, kí o sì rí ẹni tó ṣe àyẹ̀wò.",
    workerNameLabel: "Orúkọ òṣìṣẹ́",
    workerPhoneLabel: "Nọ́ńbà fóònù",
    assignSectorsLabel: "Yan àwọn ìpín ilẹ̀",
    addWorkerBtn: "Fi òṣìṣẹ́ kún un",
    activeWorkerLabel: "Òṣìṣẹ́ tó ń ṣiṣẹ́",
    unassignedWorker: "Olóko (Àkọ́kọ́)",
    scannedByLabel: "Ẹni tó yẹ̀ ẹ́ wò",
    treatedByLabel: "Ẹni tó tọ́jú rẹ̀",
    trendChartsTitle: "Àwòrán ìlọsíwájú ìgbà",
    trendChartsSubtitle: "Iye àyẹ̀wò lójúmọ́ àti bí àwọn ohun ọ̀gbìn ṣe ń wòsàn.",
    weatherAlertsTitle: "Ìkìlọ̀ ojú-ọjọ́ & àjàkálẹ̀ àrùn",
    refreshAlertsBtn: "Tún ìkìlọ̀ wá",
    noWeatherAlerts: "Ṣẹ̀dá tàbí yan oko kan láti rí ìkìlọ̀ ojú-ọjọ́ Nàìjíríà.",
    tabHome: "Ilé",
    goodMorning: "Ẹ káàrọ̀",
    goodAfternoon: "Ẹ káàsán",
    goodEvening: "Ẹ kú ìrọ̀lẹ́",
    defaultFarmerName: "Àgbẹ̀",
    editNameBtn: "Yí orúkọ padà",
    saveNameBtn: "Fi orúkọ pamọ́",
    farmerNamePlaceholder: "Kọ orúkọ rẹ",
    homeSubtitle: "Kí ni o fẹ́ ṣe lónìí?",
    homeScanMyCrop: "Ṣàyẹ̀wò ohun ọ̀gbìn mi",
    homeScanMyCropDesc: "Ṣàyẹ̀wò fọ́tò ewé ní ìgbésẹ̀-ní-ìgbésẹ̀",
    homeAskBeeVoice: "Béèrè lọ́wọ́ BEE lóhùn",
    homeAskBeeVoiceDesc: "Sọ̀rọ̀ ní Yorùbá, English, Pidgin, Igbo, tàbí Hausa",
    homeMyFarm: "Oko mi",
    homeMyFarmDesc: "Wo máàpù oko rẹ, àkọsílẹ̀, àti ìtọ́jú",
    homeSummaryTitle: "Àkótán oko rẹ",
    homeScansDone: "Àyẹ̀wò tí o ṣe",
    homeCropsRecovering: "Ohun ọ̀gbìn tó ń sàn",
    homeNeedsAttention: "Ìṣòro tó nílò àfiyèsí",
    homeAllHealthy: "Kò sí ìṣòro kankan tó nílò àfiyèsí báyìí.",
    textSizeLabel: "Ìwọ̀n ọ̀rọ̀",
    sizeNormal: "Déédéé",
    sizeLarge: "Ńlá",
    sizeXLarge: "Ńlá gan-an",
    themeLabel: "Àwọ̀ ojú-ìwé",
    themeLight: "Ìmọ́lẹ̀",
    themeDark: "Òkùnkùn",
    themeHighContrast: "Ìyàtọ̀ gíga",
    themeClassic: "Àtijọ́",
    stepWord: "Ìgbésẹ̀",
    ofWord: "nínú",
    step1Title: "Yan ohun ọ̀gbìn",
    step2Title: "Ya fọ́tò ewé",
    step3Title: "Wo àbájáde",
    step4Title: "Gba ìtọ́jú àti ìwọ̀n",
    nextBtn: "Tẹ̀síwájú",
    backBtn: "Padà sẹ́yìn",
    cameraGuideTip: "Mú ewé síbi ìmọ́lẹ̀ ọ̀sán nínú àwòrán ewé yìí",
    scanAnotherBtn: "Ṣàyẹ̀wò ohun ọ̀gbìn mìíràn",
    seeTreatmentBtn: "Wo ìtọ́jú àti ìwọ̀n",
    problemSummaryTitle: "Ohun tó ń ṣe é",
    doseSummaryTitle: "Ìwọ̀n tí a ó lò",
    safetySummaryTitle: "Ìkìlọ̀ ààbò",
    demoSamplesBtn: "Dán àpẹẹrẹ fọ́tò wò",
    statusUnclearWord: "Àwòrán kò kedere",
    installBeeBtn: "Fi BEE sí orí fóònù",
    installNote: "Fi sí i lẹ́ẹ̀kan. Ó ń ṣiṣẹ́ láìní íńtánẹ́ẹ̀tì.",
    installIosTitle: "Fi BEE sí iPhone / iPad",
    installIosSteps:
      "1. Tẹ bọ́tìnì Share nínú Safari. 2. Tẹ Add to Home Screen. Fi sí i lẹ́ẹ̀kan. Ó ń ṣiṣẹ́ láìní íńtánẹ́ẹ̀tì.",
    offlineReadyLabel: "Ó ṣetán láìní íńtánẹ́ẹ̀tì",
    syncingLabel: "Ń ṣàkójọpọ̀",
    waitingForNetworkLabel: "Ń dúró de nẹ́ẹ̀tìwọ́ọ̀kì",
    scanReadySingular: "Àyẹ̀wò 1 ti ṣetán.",
    scansReadySuffix: "àyẹ̀wò ti ṣetán.",
    pauseOnMobileDataLabel: "Dúró ṣàkójọpọ̀ lórí dátà fóònù",
    pausedMobileDataMsg: "Ìṣàkójọpọ̀ dúró lórí dátà. Tẹ Sync láti gbé e sókè báyìí.",
    storageManagerBtn: "Ìpamọ́ & Láìní íńtánẹ́ẹ̀tì",
    storageTitle: "Ìpamọ́ Fóònù & Ètò Ìṣàkójọpọ̀",
    storageUsedLabel: "Ààyè tó ti lò",
    photosStoredLabel: "Fọ́tò ewé tí a pamọ́",
    clearOldPhotosBtn: "Pa fọ́tò àtijọ́ rẹ́",
    photosClearedMsg: "A ti pa fọ́tò àtijọ́ rẹ́. Gbogbo àyẹ̀wò àti Bio-Log ṣì wà.",
    offlineResultBanner: "Àbájáde láìní íńtánẹ́ẹ̀tì. Àyẹ̀wò ìpìlẹ̀ nìkan. Jẹ́rìí sí i nígbà tí íńtánẹ́ẹ̀tì bá padà.",
    offlineSafetyEstimate:
      "Ìṣirò láìní íńtánẹ́ẹ̀tì. Tẹ̀lé àmì orí ọjà, wọ aṣọ ààbò, kí o sì bá òṣìṣẹ́ agbẹ̀ sọ̀rọ̀ fún ọ̀rọ̀ tó le.",
    notSureLabel: "Kò dá wa lójú",
    symptomMatcherTitle: "Àfiwé Ààmì Ewé (Ó Ń Ṣiṣẹ́ Láìní Íńtánẹ́ẹ̀tì)",
    symptomMatcherSubtitle:
      "Tẹ irúgbìn rẹ, lẹ́yìn náà tẹ àwòrán ewé tó jọ ti oko rẹ.",
    tapCropFirst: "1. Tẹ irúgbìn rẹ",
    tapLeafPicture: "2. Tẹ àwòrán tó jọ ewé rẹ",
    voiceUnavailableMsg:
      "Ohùn èdè yìí kò sí lórí fóònù yìí. A fi ọ̀rọ̀ hàn lójú ìbòjú.",
    showTextOnScreenLabel: "Ọ̀rọ̀ lójú ìbòjú",
    quickQWhat: "Kí ni kí n lò?",
    quickQHowMuch: "Eélòó?",
    quickQWhen: "Ìgbà wo?",
    quickQSafe: "Aṣọ ààbò?",
    quickQOrganic: "Àṣàyàn àdánidá?",
    voiceInputNeedsInternet:
      "Gbohùn-fẹ́fẹ́ nílò íńtánẹ́ẹ̀tì. Tẹ ìbéèrè kíákíá ní ìsàlẹ̀.",
    resetsOnLabel: "Ó máa tún bẹ̀rẹ̀ ní",
    scansLeftThisWeekSuffix: "àyẹ̀wò ọ̀fẹ́ tó kù lọ́sẹ̀ yìí",
    onDeviceModelTitle: "Mọ́dẹ́ẹ̀lì orí fóònù",
    modelNotInstalledLabel: "Kò sí mọ́dẹ́ẹ̀lì lórí fóònù síbẹ̀ (ó ń lo ìlà + àfiwé ààmì)",
    modelReadyLabel: "Mọ́dẹ́ẹ̀lì orí fóònù ṣetán",
    recheckModelBtn: "Ṣàyẹ̀wò mọ́dẹ́ẹ̀lì",
    tabSell: "TAB 05 // TA ÌKÓRE MI",
    sellTitle: "Ta Ìkóre Mi",
    sellSubtitle: "Kọ ìkóre rẹ sílẹ̀, bá àwọn olùrà pàdé, wo iye ọjà, kí o sì darapọ̀ mọ́ títà ẹgbẹ́.",
    sampleDataBadge: "ÀPẸẸRẸ DÁTÀ",
    sampleBuyersNote: "Àwọn olùrà àpẹẹrẹ ni wọ̀nyí. Àwọn olùrà gidi yóò wá láti ibi dátà olùrà tí a jẹ́rìí sí.",
    sellSafetyCardText: "Pàdé ní ibi gbangba tàbí ọjà, ṣàyẹ̀wò olùrà kí o tó fi ọjà ránṣẹ́, má ṣe san owó láti gba owó, kí o sì fi olùrà tí ó fura ròyìn.",
    shareMyContactBtn: "Pin nọ́mbà mi",
    contactSharedLabel: "A ti pin nọ́mbà",
    reportBuyerBtn: "Fi olùrà yìí ròyìn",
    rateReviewBtn: "Fún ní ìwọ̀n & àríwísí",
    waitingSyncBadge: "Ń dúró de nẹ́tíwọ̀ọ̀kì",
    postedBadge: "A ti fi sórí afẹ́fẹ́",
    soldBadge: "A ti tà á",
    listingSavedOfflineMsg: "A ti fipamọ́ láìní íńtánẹ́ẹ̀tì. Yóò jáde láìfọwọ́yí nígbà tí íńtánẹ́ẹ̀tì bá padà.",
    listingPostedMsg: "Ìkóre 1 ti jáde báyìí.",
    listingsPostedSuffix: "àwọn ìkóre ti jáde báyìí.",
    noPriceDataTitle: "Kò sí dátà iye owó fún irúgbìn àti ìpínlẹ̀ yìí síbẹ̀",
    noPriceDataAdvice: "Béèrè lọ́wọ́ oníṣòwò 2 tàbí 3 ní ọjà àdúgbò rẹ, wo iye owó fún kg tàbí àpò 100 kg, kí o sì fi iye oko wé ti ọjà ìlú.",
    priceEstimateNotice: "Ìṣirò ni. Iye owó máa ń yàtọ̀ ní ọjà àti àkókò.",
    deleteDataBtn: "Pa dátà ìkóre mi rẹ́",
    paymentPlaceholderLabel: "Kò sí sísan owó ní ojú-ewé yìí. A lè so Paystack / Flutterwave mọ́ ọn lọ́jọ́ iwájú.",
    tabFarmRecords: "TAB 07 // ÀKỌSÍLẸ̀ OKO",
    recordsTitle: "Ìwé Àkọsílẹ̀ Oko",
    recordsSubtitle: "Ìtàn gbogbo oko: ilẹ̀, irúgbìn, ilẹ̀ àyẹ̀wò, ohun èlò, owó, àwìn, òṣìṣẹ́, ẹ̀rọ, ojú-ọjọ́, àti ẹranko.",
    searchAllRecordsPlaceholder: "Wá gbogbo àkọsílẹ̀...",
    backupNowBtn: "Ṣe àtìlẹ́yìn báyìí",
    restoreBtn: "Mú padà",
    estimateLabel: "Ìṣirò (kò pé gàn-án)",
    suggestionBadge: "Ìmọ̀ràn",
  },
  IG: {
    appSubtitle: "Dọkịta ihe ọkụkụ maka ndị ọrụ ugbo Naịjirịa",
    tabScanner: "TAB 01 // NYOCHAA AKWỤKWỌ",
    tabSync: "TAB 02 // NGỤKỌ ỌGWỤ",
    tabBioLog: "TAB 03 // NDEKỌ UBI",
    onlineLabel: "N'ịntanetị",
    offlineLabel: "Enweghị ịntanetị",
    queuedScansLabel: "Nnyocha dị n'ahịrị",
    syncQueueBtn: "Ziga nnyocha dị n'ahịrị",
    syncingBtn: "Na-eziga...",
    safetyWarning:
      "Atụmatụ AI ka ọ bụ. Soro ntuziaka dị n'akwụkwọ ngwaahịa. Yiri uwe nchekwa. Debe ụmụaka na anụmanụ n'ebe dị anya. Gwa onye ọrụ ugbo maka nke dị njọ.",
    cropSelectorLabel: "Ụdị ihe ọkụkụ",
    sectorIdLabel: "Akara ubi (Sector ID)",
    liveCameraBtn: "Live Camera Scan (Igwefoto)",
    stopCameraBtn: "Mechie Igwefoto",
    captureScanBtn: "See Foto & Nyochaa",
    uploadPhotoBtn: "Bulite Foto",
    analyzingLabel: "Na-enyocha foto akwụkwọ...",
    quickDeckTitle: "Ihe Nlereanya Ngwa Ngwa",
    demoSampleBadge: "DEMO SAMPLE",
    unclearTitle: "Unclear image, retake the photo (Foto adịghị edo anya, see ọzọ)",
    unclearHint:
      "Jide ekwentị nke ọma n'ìhè ehihie. Mee ka otu akwụkwọ jupụta ihuenyo. Zere ndò na mmegharị.",
    healthyLabel: "Healthy (Ọ Dị Mma)",
    lowConfidenceAdvice:
      "Ntụkwasị obi dị ala. Lee ihe 2 ma ọ bụ 3 nwere ike ịkpata ya. Mee nyocha ala ma ọ bụ jụọ onye ọrụ ugbo ADP tupu ị gwọọ ya.",
    possibleCausesTitle: "Ihe Nwere Ike Ịkpata Ya",
    diagnosisSectionTitle: "Diagnosis (Nchọpụta)",
    treatmentSectionTitle: "Treatment (Ọgwụgwọ)",
    quantitySectionTitle: "Quantity (Ọnụọgụgụ)",
    cropIdentified: "Ihe Ọkụkụ",
    growthStage: "Ọkwa Uto",
    problemType: "Ụdị Nsogbu",
    confidenceLabel: "Ntụkwasị Obi",
    visibleSymptoms: "Ihe Mgbaàmà Na-apụta Ìhè",
    likelyCause: "Ihe Kpatara Ya",
    treatmentSteps: "Ụzọ Ọgwụgwọ",
    activeIngredientLabel: "Isi Ihe Dị n'Ọgwụ & Aha Ahịa Naịjirịa",
    nafdacVerifyLabel: "Nlele NAFDAC",
    organicAltLabel: "Ụzọ Dị Ọnụ Ala / Nke Okike",
    productAndDose: "Ọgwụ na Ọnụọgụgụ",
    dosePerPlant: "Ọnụọgụgụ maka Otu Osisi",
    dosePer15L: "Ọnụọgụgụ maka Tankị 15-Lita",
    dosePerHectare: "Ọnụọgụgụ maka Otu Hecta",
    farmerMeasureLabel: "Ntụle Onye Ọrụ Ugbo (Okpu Karama / Mkpọ Mmiri Ara)",
    applicationMethodLabel: "Ụzọ E Si Etinye Ya",
    applicationTiming: "Oge Kachasị Mma",
    phiLabel: "Oge Nchere Tupu Owuwe Ihe Ubi (PHI)",
    ppeLabel: "Ngwa Nchekwa Achọrọ",
    warningsLabel: "Ịdọ Aka Na Ntị Nchekwa",
    estimatedCostLabel: "Atụmatụ Ọnụahịa (Naira)",
    whereToGetLabel: "Ebe A Ga-esi Nweta Ya",
    preventionTips: "Ụzọ Mgbochi",
    sendToMixSync: "Gụọ Ọnụọgụgụ na Mix & BEE Sync",
    readAloud: "Listen (Gee Ntị)",
    pauseAudio: "Kwụsịtụ",
    resumeAudio: "Gaa n'Ihu",
    repeatAudio: "Kwugharia",
    stopAudio: "Kwụsị",
    loadingAudio: "Na-akwado Olu...",
    slowSpeedLabel: "Nwayọọ",
    normalSpeedLabel: "Nkịtị",
    handsFreeBtn: "Hands-Free Mode",
    explainSimpleBtn: "Explain more simply (Kọwaa n'ụzọ dị mfe)",
    simplifyingLabel: "Na-akọwa n'ụzọ dị mfe...",
    simpleExplanationTitle: "Ntụziaka Dị Mfe maka Onye Ọrụ Ugbo",
    askBeeTitle: "Ask BEE (Enyemaka Olu Ọrụ Ugbo)",
    askBeeBtn: "Ask BEE (Jụọ BEE)",
    stopRecordingBtn: "Pịa Mgbe I Kwuchara",
    listeningLabel: "Ana m ege ntị... kwuo okwu n'Igbo, English, Pidgin, Yorùbá ma ọ bụ Hausa",
    transcribingLabel: "Na-ede ihe i kwuru...",
    thinkingReplyLabel: "BEE na-akwado azịza gị...",
    whatBeeHeardLabel: "Ihe BEE nụrụ (ị nwere ike idezi ya)",
    readBackBtn: "Gụọghachi",
    sendQuestionBtn: "Jụọ",
    typeQuestionPlaceholder: "Ma ọ bụ dee ajụjụ gị ebe a...",
    voiceReplyLabel: "Azịza BEE",
    spokenLanguageLabel: "Asụsụ i kwuru",
    errMicDenied:
      "Ajụrụ ikike igwe okwu. Nye ikike n'ime ntọala browser ma ọ bụ dee ajụjụ gị n'okpuru.",
    errMicUnavailable:
      "Igwe okwu adịghị na ngwaọrụ a. Dee ajụjụ gị n'igbe dị n'okpuru.",
    offlineLimitedVoiceNote:
      "Enweghị ịntanetị: azịza dị mkpirikpi sitere na Crop Problem Codex na-eji olu ngwaọrụ.",
    errNoInternet:
      "Enweghị njikọ ịntanetị. Edebere nnyocha gị n'ahịrị. Jiri Crop Problem Codex dị n'okpuru.",
    errCameraDenied:
      "Ajụrụ ikike igwefoto. Nye ikike ma ọ bụ bulite foto.",
    errCameraUnavailable:
      "Ahụghị igwefoto na ngwaọrụ a. Jiri Bulite Foto kama.",
    errApiFailed:
      "Nnyocha adaghị. Lelee ịntanetị gị ma nwaa ọzọ.",
    offlineFallbackHint: "Mepee Crop Problem Codex (Na-arụ ọrụ n'enweghị ịntanetị)",
    openCodexBtn: "Mepee Crop Problem Codex",
    syncTitle: "Igwe Ngụkọ Ọnụọgụgụ & BEE Micro-Compressor",
    syncSubtitle:
      "Ebutere ya site na nnyocha ọhụrụ gị ma ọ bụ Crop Problem Codex Naịjirịa.",
    activeProtocol: "Nchọpụta Dị Ugbu A",
    noProtocolYet:
      "Nyochaa akwụkwọ osisi ma ọ bụ họrọ usoro site na Crop Problem Codex dị n'okpuru.",
    knapsackSizeLabel: "Ogo Tankị Ịgba Ọgwụ (Lita)",
    sectorAreaLabel: "Oke Ala A Na-agwọ (ha)",
    totalFarmAreaLabel: "Mkpokọta Oke Ubi (ha)",
    numberOfPlantsLabel: "Ọnụọgụgụ Osisi",
    growthStageInputLabel: "Ọkwa Uto",
    labelRateLabel: "Ọnụọgụgụ Ọgwụ Ịgba",
    fertilizerRatePerPlantLabel: "Nri Ala maka Otu Osisi (g)",
    fertilizerRatePerHaLabel: "Nri Ala maka Otu Hecta (kg/ha)",
    sprayVolumeLabel: "Oke Mmiri (L/ha)",
    sprayModeBadge: "Ụdị Ịgba Ọgwụ (Tankị 15L)",
    fertilizerModeBadge: "Ụdị Nri Ala (Maka Otu Osisi & Hecta)",
    mixPerTank: "Ọnụọgụgụ n'Otu Tankị",
    tanksNeeded: "Tankị Achọrọ",
    totalFertilizerNeeded: "Mkpokọta Nri Ala Achọrọ",
    bagsNeededLabel: "Akpa 50 kg",
    dialSetting: "Ntọala BEE Micro-Compressor",
    calculationSteps: "Nzọụkwụ Ngụkọ",
    localMeasureNote:
      "Okpu karama = ihe dịka 5 mL ma ọ bụ 5 g. Mkpọ mmiri ara ehi = ihe dịka 160 mL ma ọ bụ 155 g. Jiri ngwa ntụle kwesịrị ekwesị maka ọgwụ.",
    codexTitle: "Crop Problem Codex (Nduzi Naịjirịa n'Enweghị Ịntanetị)",
    codexSubtitle:
      "Nduzi ụkọ nri ala, ahụhụ, na ọrịa maka Ọka, Akpụ, Tomato, Ose, Ji, Osikapa, Koko, na Ogede.",
    loadProtocolBtn: "Jiri Nduzi A",
    bioLogTitle: "Ndekọ Ubi & Nnyocha Ọgwụgwọ",
    bioLogSubtitle:
      "Ndekọ nnyocha ubi ezie, ihe egwu dị ugbu a, ọgwụ e chekwara, na ọnụọgụgụ mgbake.",
    totalRealScans: "Nnyocha Ezie",
    activeThreats: "Ihe Egwu Dị Ugbu A",
    estChemicalSaved: "Ọgwụ E Chekwara",
    recoveryRateLabel: "Ọnụọgụgụ Mgbake",
    tapFormulaHint: "Pịa ka ị hụ usoro ngụkọ",
    formulaTitle: "Usoro Ngụkọ Nchekwa Ọgwụ",
    markTreatedBtn: "Kaa na A Gwọọla Ya",
    rescanAfterBtn: "Nyochaa ọzọ mgbe agwọchara",
    rescanBannerTitle: "Na-enyocha ọzọ mgbe agwọchara maka:",
    cancelRescanBtn: "Kagbuo Nnyocha Ọzọ",
    recoveryComparisonTitle: "Nlele Mgbe Agwọchara",
    treatedStatus: "A Gwọọla Ya",
    unresolvedStatus: "Emechabeghị",
    noRealScansTitle: "Enwebeghị nnyocha ubi ezie",
    noRealScansDesc:
      "Gaa na TAB 01 see foto akwụkwọ osisi. Anaghị edekọ ihe nlereanya demo ebe a.",
    clearBioLog: "Hichapụ Ndekọ",
    glossaryBtn: "Nkọwa Okwu",
    glossaryTitle: "Ndepụta Okwu Obodo (Glossary)",
    glossarySubtitle:
      "Dezie okwu obodo maka mgbaàmà, nri ala, ntụle, na ịdọ aka na ntị.",
    addTermBtn: "Tinye Okwu",
    resetGlossaryBtn: "Weghachi Nke Mbụ",
    reportBadTranslationBtn: "Kpesa ntụgharị asụsụ adịghị mma",
    reportPlaceholder: "Gwa anyị okwu ma ọ bụ ahịrịokwu na-adịghị mma...",
    submitFeedbackBtn: "Chekwaa Akụkọ",
    feedbackSavedMsg: "Echekwara ya. Daalụ maka enyemaka gị.",
    tabFarmMap: "TAB 04 // MAAPỤ UBI",
    planFreeLabel: "FREE PLAN",
    planProLabel: "PRO",
    upgradeToProBtn: "Upgrade to PRO",
    scansLeftThisWeekOfPrefix: "n'ime nnyocha 150 efu fọdụrụ n'izu a",
    resetsOnMondayLabel: "Ọ na-amaliteghachi na Mọnde",
    gentleLowScansReminder: "Ncheta dị nro: nnyocha efu gị maka izu a na-akwụsị. Ha ga-alọghachi na Mọnde.",
    urgentLowScansReminder: "Nnyocha efu gị maka izu a fọrọ obere ka ọ gwụ! Gaa na PRO maka nnyocha enweghị oke, ma ọ bụ chere Mọnde.",
    unlimitedScansLabel: "Atụmatụ Pro · Nnyocha enweghị oke kwa izu",
    weeklyLimitReachedTitle: "I jirila nnyocha efu gị niile maka izu a. Ha ga-alọghachi na Mọnde.",
    weeklyLimitReachedDesc:
      "Akụkọ nnyocha gị, Bio-Log, Crop Problem Codex n'enweghị ịntanetị, ịdọ aka na ntị nchekwa, na enyemaka olu maka nsonaazụ echekwara ka na-arụ ọrụ. Gaa na PRO na Naịra maka nnyocha enweghị oke.",
    codexStillWorksBanner:
      "Crop Problem Codex n'enweghị ịntanetị, akụkọ, ịdọ aka na ntị nchekwa, na enyemaka olu na-arụ ọrụ mgbe niile.",
    freeForSubsistenceTitle: "Efu ruo mgbe ebighị ebi maka obere ndị ọrụ ugbo",
    freeForSubsistenceDesc:
      "Obere ndị ọrụ ugbo ga-anọgide na atụmatụ efu ruo mgbe ebighị ebi: nnyocha efu 150 kwa izu, ọgwụ Naịjirịa, olu n'asụsụ 4, ịdọ aka na ntị nchekwa, na Codex enweghị oke.",
    upgradeTitle: "Gaa na BEE Pro",
    upgradeSubtitle:
      "E mere ya maka nnukwu ndị ọrụ ugbo, ndị njikwa ubi, na otu ndị ọrụ ugbo chọrọ maapụ ubi dị iche iche, otu ndị ọrụ, na akụkọ oge.",
    sampleMapPreviewBadge: "Ihe nlereanya",
    sampleMapPreviewTitle: "Nlereanya maapụ ubi",
    planCompareFreeTitle: "Atụmatụ efu — Maka obere ubi (<2 ha)",
    planCompareProTitle: "Atụmatụ Pro — Njikwa ubi zuru ezu & ndị ọrụ",
    billingMonthlyTitle: "Atụmatụ ọnwa",
    billingSeasonalTitle: "Atụmatụ oge ọrụ (ọnwa 4)",
    billingGroupTitle: "Atụmatụ otu / Cooperative",
    paymentPlaceholderTitle: "Ebe ịkwụ ụgwọ Naịjirịa (Placeholder)",
    paymentPlaceholderDesc:
      "A ga-ejikọta Paystack na Flutterwave ebe a n'ọdịnihu. A naghị anakọta nọmba kaadị n'ihu akwụkwọ a.",
    paystackBtn: "Kwụọ na Paystack (Placeholder)",
    flutterwaveBtn: "Kwụọ na Flutterwave (Placeholder)",
    paymentSlotNotice:
      "Ebe ịkwụ ụgwọ amalitebeghị. Ị nwere ike ịnwale atụmatụ Pro ugbu a ma ọ bụ nọrọ na nke efu.",
    previewProBtn: "Nwalee atụmatụ Pro",
    switchToFreeBtn: "Laghachi na atụmatụ efu",
    closeBtn: "Mechie",
    farmMapTitle: "Maapụ ubi, akụkụ ubi & njikwa",
    farmMapSubtitle:
      "Jikwaa ọtụtụ ubi, tinye akụkụ ubi na maapụ, lee ọnọdụ nnyocha, soro ọrụ ndị otu, ma wepụta akụkọ PDF.",
    newFarmBtn: "Tinye ubi",
    createFarmTitle: "Mepụta ubi ọhụrụ",
    farmNameLabel: "Aha ubi",
    farmAreaInputLabel: "Mkpokọta oke ala",
    areaUnitHa: "Hecta (ha)",
    areaUnitM2: "Square metres (m²)",
    plantingDateLabel: "Ụbọchị ọkụkụ",
    regionLabel: "Mpaghara Naịjirịa",
    saveFarmBtn: "Chekwaa ubi",
    gridMapTitle: "Maapụ akụkụ ubi",
    gridMapHelp:
      "Họrọ Sector ID n'okpuru ma pịa igbe dị na maapụ iji tinye ma ọ bụ wepụ ya. Pịa akụkụ ọ bụla iji hụ akụkọ ya.",
    addSectorLabel: "Tinye Sector ID",
    activeBrushSectorLabel: "Akụkụ ahọpụtara",
    eraseCellLabel: "Hichapụ igbe",
    statusHealthyLabel: "Ọ dị mma",
    statusImprovingLabel: "Na-aka mma",
    statusProblemLabel: "Nsogbu dị",
    statusUnscannedLabel: "Enyochabeghị ya",
    areaScannedLabel: "Ala e nyochara",
    areaWithProblemsLabel: "Ala nwere nsogbu",
    estInputCostNgnLabel: "Atụmatụ ọnụahịa ọgwụ (₦)",
    costEstimateTag: "atụmatụ ka ọ bụ, ọnụahịa na-agbanwe n'ahịa",
    exportPdfBtn: "Export season report (PDF)",
    sectorInspectorTitle: "Nlele akụkụ ubi",
    tapSectorPrompt: "Pịa akụkụ ubi na maapụ ka ị hụ akụkọ nnyocha, ọnọdụ ọgwụgwọ, na ọnụọgụgụ e jiri mee ihe.",
    latestProblemLabel: "Nsogbu kachasị ọhụrụ",
    quantityUsedLabel: "Ọnụọgụgụ e jiri",
    sectorHistoryLabel: "Akụkọ nnyocha akụkụ",
    teamTitle: "Ndị ọrụ ubi & nkenye",
    teamSubtitle: "Tinye ndị ọrụ site n'aha ma ọ bụ ekwentị, kenye ha akụkụ ubi, ma hụ onye nyochara ma ọ bụ gwọọ ya.",
    workerNameLabel: "Aha onye ọrụ",
    workerPhoneLabel: "Nọmba ekwentị",
    assignSectorsLabel: "Kenye akụkụ ubi",
    addWorkerBtn: "Tinye onye ọrụ",
    activeWorkerLabel: "Onye ọrụ na-arụ ọrụ",
    unassignedWorker: "Onye nwe ubi",
    scannedByLabel: "Onye nyochara",
    treatedByLabel: "Onye gwọrọ",
    trendChartsTitle: "Chaatị usoro oge",
    trendChartsSubtitle: "Nnyocha kwa ụbọchị tụnyere ọgwụgwọ na mgbake n'ubi gị.",
    weatherAlertsTitle: "Ịdọ aka na ntị ihu igwe & ntiwapụ ọrịa",
    refreshAlertsBtn: "Melite ịdọ aka na ntị",
    noWeatherAlerts: "Mepụta ma ọ bụ họrọ ubi iji nweta ndụmọdụ ihu igwe Naịjirịa.",
    tabHome: "Ụlọ",
    goodMorning: "Ụtụtụ ọma",
    goodAfternoon: "Ehihie ọma",
    goodEvening: "Mgbede ọma",
    defaultFarmerName: "Onye ọrụ ugbo",
    editNameBtn: "Gbanwee aha",
    saveNameBtn: "Chekwaa aha",
    farmerNamePlaceholder: "Tinye aha gị",
    homeSubtitle: "Kedu ihe ị chọrọ ime taa?",
    homeScanMyCrop: "Nyochaa ihe ọkụkụ m",
    homeScanMyCropDesc: "Lelee foto akwụkwọ osisi nzọụkwụ n'otu n'otu",
    homeAskBeeVoice: "Jụọ BEE n'olu",
    homeAskBeeVoiceDesc: "Kwuo n'Igbo, English, Pidgin, Yorùbá, ma ọ bụ Hausa",
    homeMyFarm: "Ubi m",
    homeMyFarmDesc: "Hụ maapụ ubi gị, ndekọ nnyocha, na ọgwụgwọ",
    homeSummaryTitle: "Nchịkọta ubi gị",
    homeScansDone: "Nnyocha e mere",
    homeCropsRecovering: "Ihe ọkụkụ na-agbake",
    homeNeedsAttention: "Nsogbu chọrọ nlebara anya",
    homeAllHealthy: "Ọ dịghị nsogbu chọrọ nlebara anya ugbu a.",
    textSizeLabel: "Ogo mkpụrụ edemede",
    sizeNormal: "Nkịtị",
    sizeLarge: "Nnukwu",
    sizeXLarge: "Nnukwu nke ukwuu",
    themeLabel: "Ụdị ihuenyo",
    themeLight: "Ìhè",
    themeDark: "Ọchịchịrị",
    themeHighContrast: "Ịdị iche elu",
    themeClassic: "Nke mbụ",
    stepWord: "Nzọụkwụ",
    ofWord: "nke",
    step1Title: "Họrọ ihe ọkụkụ",
    step2Title: "See foto ahụ",
    step3Title: "Hụ nchọpụta",
    step4Title: "Nweta ọgwụgwọ na ọnụọgụgụ",
    nextBtn: "Osote",
    backBtn: "Laghachi azụ",
    cameraGuideTip: "Jide akwụkwọ osisi n'ìhè ehihie n'ime akara akwụkwọ a",
    scanAnotherBtn: "Nyochaa ihe ọkụkụ ọzọ",
    seeTreatmentBtn: "Hụ ọgwụgwọ na ọnụọgụgụ",
    problemSummaryTitle: "Ihe na-eme ya",
    doseSummaryTitle: "Ọnụọgụgụ a ga-eji",
    safetySummaryTitle: "Ịdọ aka na ntị nchekwa",
    demoSamplesBtn: "Nwalee foto nlereanya",
    statusUnclearWord: "Foto adịghị edo anya",
    installBeeBtn: "Tinye BEE",
    installNote: "Tinye otu ugboro. Ọ na-arụ ọrụ na-enweghị ịntanetị.",
    installIosTitle: "Tinye BEE na iPhone / iPad",
    installIosSteps:
      "1. Pịa bọtịnụ Share na Safari. 2. Pịa Add to Home Screen. Tinye otu ugboro. Ọ na-arụ ọrụ na-enweghị ịntanetị.",
    offlineReadyLabel: "Dị njikere na-enweghị ịntanetị",
    syncingLabel: "Na-ebudata",
    waitingForNetworkLabel: "Na-eche netwọk",
    scanReadySingular: "Nnyocha 1 dị njikere.",
    scansReadySuffix: "nnyocha dị njikere.",
    pauseOnMobileDataLabel: "Kwụsị ibudata na data ekwentị",
    pausedMobileDataMsg: "Ekwụsịrị ibudata na data. Pịa Sync ka ibudata ugbu a.",
    storageManagerBtn: "Nchekwa & Offline",
    storageTitle: "Nchekwa Ekwentị & Nhazi Sync",
    storageUsedLabel: "Nchekwa e ji mee ihe",
    photosStoredLabel: "Foto akwụkwọ e chekwara",
    clearOldPhotosBtn: "Hichapụ foto ochie",
    photosClearedMsg: "Ehichapụla foto ochie. Nnyocha niile na Bio-Log ka dị.",
    offlineResultBanner: "Nsonaazụ na-enweghị ịntanetị. Nnyocha bụ isi naanị. Kwenye ya mgbe ịntanetị lọghachiri.",
    offlineSafetyEstimate:
      "Atụmatụ na-enweghị ịntanetị. Soro akara dị n'ọgwụ, yiri uwe nchedo, ma kọọrọ onye ndụmọdụ ugbo maka ihe siri ike.",
    notSureLabel: "Edochaghị anya",
    symptomMatcherTitle: "Ntụnyere Ihe Mgbaàmà (Na-arụ Ọrụ Na-enweghị Ịntanetị)",
    symptomMatcherSubtitle:
      "Pịa ihe ọkụkụ gị, wee pịa foto akwụkwọ yiri nke gị.",
    tapCropFirst: "1. Pịa ihe ọkụkụ gị",
    tapLeafPicture: "2. Pịa foto akwụkwọ yiri nke gị",
    voiceUnavailableMsg:
      "Olu asụsụ a adịghị n'ekwentị a. Ana egosi ederede na ihuenyo.",
    showTextOnScreenLabel: "Ederede na ihuenyo",
    quickQWhat: "Gịnị ka m ga-eji?",
    quickQHowMuch: "Ego ole / ole?",
    quickQWhen: "Olee mgbe?",
    quickQSafe: "Uwe nchedo?",
    quickQOrganic: "Nhọrọ eke?",
    voiceInputNeedsInternet:
      "Igwe okwu chọrọ ịntanetị. Pịa ajụjụ ngwa ngwa n'okpuru.",
    resetsOnLabel: "Ọ ga-amaliteghachi",
    scansLeftThisWeekSuffix: "nnyocha efu fọdụrụ n'izu a",
    onDeviceModelTitle: "Model dị n'ekwentị",
    modelNotInstalledLabel: "Enwebeghị model na ekwentị (na-eji queue + ntụnyere)",
    modelReadyLabel: "Model ekwentị dị njikere",
    recheckModelBtn: "Lelee model",
    tabSell: "TAB 05 // REE IHE M GHWERE",
    sellTitle: "Ree Ihe M Ghwere",
    sellSubtitle: "Depụta owuwe ihe ubi gị, chọta ndị na-azụ ahịa, lee atụmatụ ọnụ ahịa, ma sonye n'ire ahịa otu.",
    sampleDataBadge: "DATA NTỤZỊAKA",
    sampleBuyersNote: "Ndị na-azụ ahịa a bụ ihe atụ. Ezigbo ndị zụrụ ga-esi na nchekwa data ekwenyere bịa.",
    sellSafetyCardText: "Zute n'ebe ọha ma ọ bụ ahịa, lelee onye na-azụ tupu izipu ngwongwo, akwụla ego iji nata ego, ma kọọ onye zụrụ na-eyi egwu.",
    shareMyContactBtn: "Kesaa ekwentị m",
    contactSharedLabel: "Ekesaala ekwentị",
    reportBuyerBtn: "Kọọ onye zụrụ a",
    rateReviewBtn: "Nye ọkwa & nyocha",
    waitingSyncBadge: "Na-eche netwọk",
    postedBadge: "Ebipụtala",
    soldBadge: "Ereela",
    listingSavedOfflineMsg: "Echekwara na-enweghị ịntanetị. Ọ ga-ebipụta na-akpaghị aka mgbe ịntanetị lọghachiri.",
    listingPostedMsg: "Ebipụtala 1 ndepụta owuwe ihe ubi.",
    listingsPostedSuffix: "ndepụta owuwe ihe ubi ebipụtala.",
    noPriceDataTitle: "Enweghị data ọnụ ahịa maka ihe ọkụkụ na steeti a ugbu a",
    noPriceDataAdvice: "Jụọ ndị ahịa 2 ma ọ bụ 3 n'ahịa obodo gị, lelee ọnụ ahịa maka kg ma ọ bụ akpa 100 kg, ma tụnyere ọnụ ahịa ubi na nke ahịa.",
    priceEstimateNotice: "Atụmatụ. Ọnụ ahịa na-agbanwe site n'ahịa na oge.",
    deleteDataBtn: "Hichapụ data owuwe ihe ubi m",
    paymentPlaceholderLabel: "Anaghị akwụ ụgwọ n'ime ibe a. Enwere ike ijikọ Paystack / Flutterwave ma emechaa.",
    tabFarmRecords: "TAB 07 // NDEKỌ UBI",
    recordsTitle: "Akwụkwọ Ndekọ Ubi",
    recordsSubtitle: "Akụkọ ubi niile: ala, ihe ọkụkụ, ala nyocha, ihe ntinye, ego, mbinye, ndị ọrụ, ngwaọrụ, ihu igwe na anụmanụ.",
    searchAllRecordsPlaceholder: "Chọọ ndekọ niile...",
    backupNowBtn: "Chekwaa ugbu a",
    restoreBtn: "Weghachi",
    estimateLabel: "Atụmatụ (ọ bụghị kpọmkwem)",
    suggestionBadge: "Aro",
  },
  HA: {
    appSubtitle: "Likitan shuka na manoman Najeriya",
    tabScanner: "TAB 01 // BINCIKEN GANYE",
    tabSync: "TAB 02 // LISSAFIN MAGANI",
    tabBioLog: "TAB 03 // RAJISTAR GONA",
    onlineLabel: "Akan layi",
    offlineLabel: "Ba tare da intanet ba",
    queuedScansLabel: "Binciken da ke jira",
    syncQueueBtn: "Aika binciken da ke jira",
    syncingBtn: "Ana aikawa...",
    safetyWarning:
      "Ƙiyasin AI ne. Bi umarnin jikin kwalbar magani. Sanya kayan kariya. Nisanta yara da dabbobi. Tabbatar da manyan matsaloli tare da jami'in aikin gona.",
    cropSelectorLabel: "Amfanin gona",
    sectorIdLabel: "Lambar sashe (Sector ID)",
    liveCameraBtn: "Live Camera Scan (Kamara)",
    stopCameraBtn: "Rufe Kamara",
    captureScanBtn: "Ɗauki Hoto & Bincika",
    uploadPhotoBtn: "Shigar da Hoto",
    analyzingLabel: "Ana duba hoton ganye...",
    quickDeckTitle: "Samfuran Gwaji",
    demoSampleBadge: "DEMO SAMPLE",
    unclearTitle: "Unclear image, retake the photo (Hoton bai fito fili ba, sake ɗauka)",
    unclearHint:
      "Riƙe waya a tsaye cikin hasken rana. Sanya ganye ɗaya ya cika allo. Guji inuwa ko girgiza.",
    healthyLabel: "Healthy (Lafiyayye)",
    lowConfidenceAdvice:
      "Tabbacin ya yi ƙasa. Duba waɗannan dalilai 2 zuwa 3. Yi gwajin ƙasa ko tuntuɓi jami'in ADP kafin magani.",
    possibleCausesTitle: "Dalilai Masu Yiwuwa",
    diagnosisSectionTitle: "Diagnosis (Bincike)",
    treatmentSectionTitle: "Treatment (Magani)",
    quantitySectionTitle: "Quantity (Ma'auni)",
    cropIdentified: "Amfanin Gona",
    growthStage: "Matakin Girma",
    problemType: "Nau'in Matsala",
    confidenceLabel: "Matakin Tabbaci",
    visibleSymptoms: "Alamomin da Suka Bayyana",
    likelyCause: "Abinda ke Haddasawa",
    treatmentSteps: "Matakan Magani",
    activeIngredientLabel: "Sinadarin Magani & Sunaye a Najeriya",
    nafdacVerifyLabel: "Tabbacin NAFDAC",
    organicAltLabel: "Madadi Mai Sauƙi / Na Gargajiya",
    productAndDose: "Magani da Ma'auni",
    dosePerPlant: "Ma'auni ga Tsiro Ɗaya",
    dosePer15L: "Ma'auni ga Tankin Lita 15",
    dosePerHectare: "Ma'auni ga Hectare Ɗaya",
    farmerMeasureLabel: "Ma'aunin Manomi (Murfin Kwalba / Gwangwanin Madara)",
    applicationMethodLabel: "Hanyar Sanyawa",
    applicationTiming: "Lokacin da Ya Dace",
    phiLabel: "Kwanakin Jira Kafin Girbi (PHI)",
    ppeLabel: "Kayan Kariya da Ake Buƙata",
    warningsLabel: "Gargaɗin Tsaro",
    estimatedCostLabel: "Ƙiyasin Kuɗi (Naira)",
    whereToGetLabel: "Inda Ake Samu",
    preventionTips: "Hanyoyin Kariya",
    sendToMixSync: "Lissafa Ma'auni a Mix & BEE Sync",
    readAloud: "Listen (Saurara)",
    pauseAudio: "Tsaya",
    resumeAudio: "Ci gaba",
    repeatAudio: "Maimaita",
    stopAudio: "Dakata",
    loadingAudio: "Ana Shirya Murya...",
    slowSpeedLabel: "A Hankali",
    normalSpeedLabel: "Daidai",
    handsFreeBtn: "Hands-Free Mode",
    explainSimpleBtn: "Explain more simply (Bayyana a sauƙaƙe)",
    simplifyingLabel: "Ana sauƙaƙa bayani...",
    simpleExplanationTitle: "Bayani Mai Sauƙi ga Manomi",
    askBeeTitle: "Ask BEE (Mataimakin Murya na Gona)",
    askBeeBtn: "Ask BEE (Tambayi BEE)",
    stopRecordingBtn: "Taɓa Idan Ka Gama Magana",
    listeningLabel: "Ina sauraro... yi magana da Hausa, English, Pidgin, Yorùbá, ko Igbo",
    transcribingLabel: "Ana rubuta muryarka...",
    thinkingReplyLabel: "BEE na shirya amsa...",
    whatBeeHeardLabel: "Abinda BEE ya ji (za ka iya gyarawa)",
    readBackBtn: "Karanta Baya",
    sendQuestionBtn: "Tambaya",
    typeQuestionPlaceholder: "Ko rubuta tambayar gona a nan...",
    voiceReplyLabel: "Amsar BEE",
    spokenLanguageLabel: "Harshen da aka yi magana",
    errMicDenied:
      "An hana izinin makirufo. Bada izini a saitunan browser, ko rubuta tambayarka a ƙasa.",
    errMicUnavailable:
      "Babu makirufo a wannan na'urar. Rubuta tambayarka a akwatin ƙasa.",
    offlineLimitedVoiceNote:
      "Ba tare da intanet ba: taƙaitaccen bayani daga Crop Problem Codex ta muryar na'ura.",
    errNoInternet:
      "Babu intanet. An ajiye bincikenka a layi. Yi amfani da Crop Problem Codex a ƙasa.",
    errCameraDenied:
      "An hana izinin kamara. Bada izini ko shigar da hoto.",
    errCameraUnavailable:
      "Babu kamara a wannan na'urar. Shigar da Hoton Ganye.",
    errApiFailed:
      "Binciken ya gaza. Duba intanet ka sake gwadawa.",
    offlineFallbackHint: "Buɗe Crop Problem Codex (Yana aiki ba tare da intanet ba)",
    openCodexBtn: "Buɗe Crop Problem Codex",
    syncTitle: "Lissafin Ma'auni & BEE Micro-Compressor Sync",
    syncSubtitle:
      "An ɗora daga bincikenka na ƙarshe ko Crop Problem Codex na Najeriya.",
    activeProtocol: "Binciken da ke Aiki",
    noProtocolYet:
      "Bincika ganye ko zaɓi jagora daga Crop Problem Codex a ƙasa.",
    knapsackSizeLabel: "Girman Tankin Feshi (Lita)",
    sectorAreaLabel: "Faɗin Sashen (ha)",
    totalFarmAreaLabel: "Jimillar Faɗin Gona (ha)",
    numberOfPlantsLabel: "Yawan Tsirrai",
    growthStageInputLabel: "Matakin Girma",
    labelRateLabel: "Ma'aunin Feshi na Jiki",
    fertilizerRatePerPlantLabel: "Ma'aunin Taki ga Tsiro Ɗaya (g)",
    fertilizerRatePerHaLabel: "Ma'aunin Taki ga Hectare (kg/ha)",
    sprayVolumeLabel: "Yawan Ruwa (L/ha)",
    sprayModeBadge: "Tsarin Feshi (Tankin Lita 15)",
    fertilizerModeBadge: "Tsarin Takin Ƙasa (Ga Tsiro & Hectare)",
    mixPerTank: "Ma'auni ga Tanki Ɗaya",
    tanksNeeded: "Yawan Tankuna",
    totalFertilizerNeeded: "Jimillar Takin da Ake Buƙata",
    bagsNeededLabel: "Buhun kilo 50",
    dialSetting: "Saitin BEE Micro-Compressor",
    calculationSteps: "Matakan Lissafi",
    localMeasureNote:
      "Murfin kwalba = kusan 5 mL ko 5 g. Gwangwanin madara = kusan 160 mL ko 155 g. Yi amfani da madaidaicin ma'auni.",
    codexTitle: "Crop Problem Codex (Jagorar Najeriya Ba Tare da Intanet Ba)",
    codexSubtitle:
      "Jagorar karancin sinadarai, kwari, da cututtuka ga Masara, Rogo, Tumatir, Barkono, Doya, Shinkafa, Koko, da Ayaba.",
    loadProtocolBtn: "Yi Amfani da Jagorar",
    bioLogTitle: "Rajistar Sashe & Warkewar Shuka",
    bioLogSubtitle:
      "Tarihin binciken gaske, matsalolin da ba a magance ba, maganin da aka adana, da adadin warkewa.",
    totalRealScans: "Binciken Gaske",
    activeThreats: "Matsaloli Masu Aiki",
    estChemicalSaved: "Maganin da Aka Adana",
    recoveryRateLabel: "Adadin Warkewa",
    tapFormulaHint: "Taɓa don ganin lissafi",
    formulaTitle: "Lissafin Maganin da Aka Adana",
    markTreatedBtn: "Alama An Magance",
    rescanAfterBtn: "Sake bincika bayan magani",
    rescanBannerTitle: "Sake bincika bayan magani don:",
    cancelRescanBtn: "Soke Sake Bincike",
    recoveryComparisonTitle: "Binciken Bayan Magani",
    treatedStatus: "An Magance",
    unresolvedStatus: "Ba a Magance Ba",
    noRealScansTitle: "Babu binciken gaske tukuna",
    noRealScansDesc:
      "Je zuwa TAB 01 ka ɗauki hoton ganye na gaske. Ba a rajistar samfuran demo a nan.",
    clearBioLog: "Share Rajista",
    glossaryBtn: "Kamus na Kalmomi",
    glossaryTitle: "Kamus na Harshen Gida (Glossary)",
    glossarySubtitle:
      "Gyara kalmomin gida don alamomi, sinadarai, ma'aunai, da gargaɗi.",
    addTermBtn: "Ƙara Kalma",
    resetGlossaryBtn: "Maida na Asali",
    reportBadTranslationBtn: "Kai ƙarar fassara mara kyau",
    reportPlaceholder: "Faɗa mana kalmar ko jimlolin da ba su yi daidai ba...",
    submitFeedbackBtn: "Ajiye Rahoto",
    feedbackSavedMsg: "An ajiye. Mun gode da taimakonka.",
    tabFarmMap: "TAB 04 // TASWIRAR GONA",
    planFreeLabel: "FREE PLAN",
    planProLabel: "PRO",
    upgradeToProBtn: "Upgrade to PRO",
    scansLeftThisWeekOfPrefix: "cikin bincike 150 kyauta da suka rage wannan mako",
    resetsOnMondayLabel: "Yana dawowa ranar Litinin",
    gentleLowScansReminder: "Tunatarwa: bincikenka kyauta na wannan mako yana ƙarewa. Za su dawo ranar Litinin.",
    urgentLowScansReminder: "Bincikenka kyauta na wannan mako ya kusa ƙarewa! Koma PRO don bincike mara iyaka, ko ka jira Litinin.",
    unlimitedScansLabel: "Tsarin Pro · Bincike mara iyaka kowane mako",
    weeklyLimitReachedTitle: "Ka gama amfani da bincikenka kyauta na wannan mako. Za su dawo ranar Litinin.",
    weeklyLimitReachedDesc:
      "Tarihin bincikenka, Bio-Log, Crop Problem Codex offline, gargaɗin tsaro, da taimakon murya ga sakamakon da aka ajiye duk suna nan suna aiki. Koma PRO da Naira don bincike mara iyaka.",
    codexStillWorksBanner:
      "Crop Problem Codex offline, tarihi, gargaɗin tsaro, da taimakon murya suna aiki kullum ba tare da iyaka ba.",
    freeForSubsistenceTitle: "Kyauta har abada ga ƙananan manoma",
    freeForSubsistenceDesc:
      "Ƙananan manoma za su riƙe tsarin kyauta har abada: bincike 150 kyauta kowane mako, magungunan Najeriya, murya a harsuna 4, gargaɗin tsaro, da Codex mara iyaka.",
    upgradeTitle: "Koma BEE Pro",
    upgradeSubtitle:
      "An tsara don manyan manoma, manajojin gona, da ƙungiyoyi masu buƙatar taswirar gonaki da yawa, ma'aikata, da rahoton kaka.",
    sampleMapPreviewBadge: "Samfuri",
    sampleMapPreviewTitle: "Samfurin taswirar gona",
    planCompareFreeTitle: "Kyauta — Har abada ga ƙaramar gona (<2 ha)",
    planCompareProTitle: "Pro — Cikakken gudanar da gona & tawaga",
    billingMonthlyTitle: "Tsarin wata-wata",
    billingSeasonalTitle: "Tsarin kaka (watanni 4)",
    billingGroupTitle: "Tsarin ƙungiya",
    paymentPlaceholderTitle: "Biyan kuɗi na Najeriya (Placeholder)",
    paymentPlaceholderDesc:
      "Za a haɗa Paystack da Flutterwave a nan gaba. Ba a karɓar lambar katin banki a wannan shafin.",
    paystackBtn: "Biya da Paystack (Placeholder)",
    flutterwaveBtn: "Biya da Flutterwave (Placeholder)",
    paymentSlotNotice:
      "Biyan kuɗi bai fara aiki tukuna ba. Za ka iya gwada Pro yanzu ko ka ci gaba da tsarin kyauta.",
    previewProBtn: "Gwada tsarin Pro",
    switchToFreeBtn: "Koma tsarin kyauta",
    closeBtn: "Rufe",
    farmMapTitle: "Taswirar gona, sassan gona & gudanarwa",
    farmMapSubtitle:
      "Sarrafa gonaki da yawa, zana sassa a kan taswira, duba halin bincike, bibiyi ma'aikata, kuma fitar da rahoton PDF.",
    newFarmBtn: "Ƙara gona",
    createFarmTitle: "Ƙirƙiri sabuwar gona",
    farmNameLabel: "Sunan gona",
    farmAreaInputLabel: "Jimillar faɗin gona",
    areaUnitHa: "Hectares (ha)",
    areaUnitM2: "Square metres (m²)",
    plantingDateLabel: "Ranar shuka",
    regionLabel: "Yankin Najeriya",
    saveFarmBtn: "Ajiye gona",
    gridMapTitle: "Taswirar sassan gona",
    gridMapHelp:
      "Zaɓi Sector ID a ƙasa sannan ka taɓa akwatunan taswira don sanya ko cire sashe. Taɓa kowane sashe don ganin tarihinsa.",
    addSectorLabel: "Ƙara Sector ID",
    activeBrushSectorLabel: "Sashen da aka zaɓa",
    eraseCellLabel: "Share akwati",
    statusHealthyLabel: "Lafiyayye",
    statusImprovingLabel: "Yana samun sauƙi",
    statusProblemLabel: "Matsala",
    statusUnscannedLabel: "Ba a bincika ba",
    areaScannedLabel: "Faɗin da aka bincika",
    areaWithProblemsLabel: "Faɗin mai matsala",
    estInputCostNgnLabel: "Ƙiyasin kuɗin magani (₦)",
    costEstimateTag: "ƙiyasi ne, farashi ya bambanta a kasuwa",
    exportPdfBtn: "Export season report (PDF)",
    sectorInspectorTitle: "Mai binciken sashe",
    tapSectorPrompt: "Taɓa wani sashe a kan taswira don ganin tarihin bincike, halin magani, da ma'aunin da aka yi amfani da shi.",
    latestProblemLabel: "Matsala ta ƙarshe",
    quantityUsedLabel: "Ma'aunin da aka yi amfani da shi",
    sectorHistoryLabel: "Tarihin binciken sashe",
    teamTitle: "Tawagar ma'aikata",
    teamSubtitle: "Ƙara ma'aikata da suna ko lambar waya, raba musu sassa, kuma ka ga wanda ya bincika ko ya magance.",
    workerNameLabel: "Sunan ma'aikaci",
    workerPhoneLabel: "Lambar waya",
    assignSectorsLabel: "Raba sassan gona",
    addWorkerBtn: "Ƙara ma'aikaci",
    activeWorkerLabel: "Ma'aikacin da ke aiki",
    unassignedWorker: "Mai gona (Asali)",
    scannedByLabel: "Wanda ya bincika",
    treatedByLabel: "Wanda ya magance",
    trendChartsTitle: "Jadawalin cigaban kaka",
    trendChartsSubtitle: "Yawan bincike a kowace rana da halin warkewa a gonarka.",
    weatherAlertsTitle: "Gargaɗin yanayi & annobar shuka",
    refreshAlertsBtn: "Sabunta gargaɗi",
    noWeatherAlerts: "Ƙirƙiri ko zaɓi gona don ganin shawarwarin yanayi na Najeriya.",
    tabHome: "Gida",
    goodMorning: "Barka da safiya",
    goodAfternoon: "Barka da rana",
    goodEvening: "Barka da yamma",
    defaultFarmerName: "Manomi",
    editNameBtn: "Canza suna",
    saveNameBtn: "Ajiye suna",
    farmerNamePlaceholder: "Shigar da sunanka",
    homeSubtitle: "Me kake so ka yi yau?",
    homeScanMyCrop: "Bincika shukata",
    homeScanMyCropDesc: "Duba hoton ganye mataki-mataki",
    homeAskBeeVoice: "Tambayi BEE da murya",
    homeAskBeeVoiceDesc: "Yi magana da Hausa, English, Pidgin, Yorùbá, ko Igbo",
    homeMyFarm: "Gonata",
    homeMyFarmDesc: "Duba taswirar gona, rajista, da magunguna",
    homeSummaryTitle: "Taƙaitaccen bayanin gonarka",
    homeScansDone: "Binciken da aka yi",
    homeCropsRecovering: "Shukokin da ke warkewa",
    homeNeedsAttention: "Matsalolin da ke buƙatar kulawa",
    homeAllHealthy: "Babu wata matsala da ke buƙatar kulawa yanzu.",
    textSizeLabel: "Girman rubutu",
    sizeNormal: "Daidai",
    sizeLarge: "Babba",
    sizeXLarge: "Babba sosai",
    themeLabel: "Salon fuska",
    themeLight: "Haske",
    themeDark: "Duhu",
    themeHighContrast: "Bambanci mai ƙarfi",
    themeClassic: "Na baya",
    stepWord: "Mataki",
    ofWord: "cikin",
    step1Title: "Zaɓi amfanin gona",
    step2Title: "Ɗauki hoton",
    step3Title: "Duba sakamakon",
    step4Title: "Samu magani da ma'auni",
    nextBtn: "Gaba",
    backBtn: "Baya",
    cameraGuideTip: "Riƙe ganye cikin hasken rana a cikin zanen ganye",
    scanAnotherBtn: "Bincika wani shuka",
    seeTreatmentBtn: "Samu magani da ma'auni",
    problemSummaryTitle: "Abinda ke damun shuka",
    doseSummaryTitle: "Ma'aunin da za a yi amfani da shi",
    safetySummaryTitle: "Gargaɗin tsaro",
    demoSamplesBtn: "Gwada hoton samfuri",
    statusUnclearWord: "Hoton bai fito fili ba",
    installBeeBtn: "Saka BEE",
    installNote: "Saka sau ɗaya. Yana aiki ba tare da intanet ba.",
    installIosTitle: "Saka BEE a iPhone / iPad",
    installIosSteps:
      "1. Danna maɓallin Share a Safari. 2. Danna Add to Home Screen. Saka sau ɗaya. Yana aiki ba tare da intanet ba.",
    offlineReadyLabel: "A shirye ba da intanet",
    syncingLabel: "Yana aika bayanai",
    waitingForNetworkLabel: "Ana jiran hanyar sadarwa",
    scanReadySingular: "Bincike 1 ya shirya.",
    scansReadySuffix: "bincike sun shirya.",
    pauseOnMobileDataLabel: "Dakatar da aikawa a kan data",
    pausedMobileDataMsg: "An dakatar da aikawa a kan data. Danna Sync don aikawa yanzu.",
    storageManagerBtn: "Ma'ajiya & Offline",
    storageTitle: "Ma'ajiyar Waya & Saitin Sync",
    storageUsedLabel: "Wurin da aka yi amfani da shi",
    photosStoredLabel: "Hotunan ganye da aka ajiye",
    clearOldPhotosBtn: "Goge tsofaffin hotuna",
    photosClearedMsg: "An goge tsofaffin hotuna. Duk bincike da Bio-Log suna nan.",
    offlineResultBanner: "Sakamako ba tare da intanet ba. Bincike na asali ne kawai. Tabbatar da shi idan intanet ya dawo.",
    offlineSafetyEstimate:
      "Kiyasi ne ba tare da intanet ba. Bi umarnin jikin magani, saka kayan kariya, kuma ka tuntuɓi jami'in gona idan matsala ta yi tsanani.",
    notSureLabel: "Ba mu da tabbas",
    symptomMatcherTitle: "Gwajin Alamomin Ganye (Ba Da Intanet)",
    symptomMatcherSubtitle:
      "Danna amfanin gonarka, sannan danna hoton ganye mafi kusa da naka.",
    tapCropFirst: "1. Danna amfanin gona",
    tapLeafPicture: "2. Danna hoton ganye mai kama",
    voiceUnavailableMsg:
      "Muryar wannan harshe ba ta cikin wannan wayar. Ana nuna rubutu a allo.",
    showTextOnScreenLabel: "Rubutu a allo",
    quickQWhat: "Me zan yi amfani da shi?",
    quickQHowMuch: "Nawa ne?",
    quickQWhen: "Yaushe?",
    quickQSafe: "Kayan kariya?",
    quickQOrganic: "Hanyar gargajiya?",
    voiceInputNeedsInternet:
      "Amfani da murya yana buƙatar intanet. Danna tambaya a ƙasa.",
    resetsOnLabel: "Zai sake farawa",
    scansLeftThisWeekSuffix: "binciken kyauta sun rage a makon nan",
    onDeviceModelTitle: "Samfurin bincike na waya",
    modelNotInstalledLabel: "Babu samfuri a waya tukuna (ana amfani da layi + gwaji)",
    modelReadyLabel: "Samfurin waya ya shirya",
    recheckModelBtn: "Duba samfuri",
    tabSell: "TAB 05 // SAYAR DA AMFANINA",
    sellTitle: "Sayar da Amfanin Gona",
    sellSubtitle: "Saka amfaninka, nemo masu saye, duba kiyasin farashi, kuma ka shiga sayarwar ƙungiya.",
    sampleDataBadge: "SAMFURIN BAYANI",
    sampleBuyersNote: "Masu sayen da aka nuna samfuri ne. Masu saye na gaske za su fito daga rumbun da aka tantance.",
    sellSafetyCardText: "Ku haɗu a wurin jama'a ko kasuwa, ka duba mai saye kafin aika kaya, kada ka biya kuɗi don karɓar kuɗi, kuma ka kai rahoton mai saye mai ban tsoro.",
    shareMyContactBtn: "Raba lambar wayata",
    contactSharedLabel: "An raba lamba",
    reportBuyerBtn: "Kai rahoton wannan mai saye",
    rateReviewBtn: "Bayar da daraja & ra'ayi",
    waitingSyncBadge: "Ana jiran hanyar sadarwa",
    postedBadge: "An saka",
    soldBadge: "An sayar",
    listingSavedOfflineMsg: "An adana ba tare da intanet ba. Zai hau ta atomatik idan intanet ya dawo.",
    listingPostedMsg: "An saka amfanin gona 1.",
    listingsPostedSuffix: "amfanin gona sun hau.",
    noPriceDataTitle: "Babu bayanin farashi don wannan amfani da jiha tukuna",
    noPriceDataAdvice: "Tambayi 'yan kasuwa 2 ko 3 a kasuwar yankinka, duba farashin kilogiram ko buhu 100 kg, kuma ka gwada farashin gona da na kasuwa.",
    priceEstimateNotice: "Kiyasi ne. Farashi yana canzawa dangane da kasuwa da lokaci.",
    deleteDataBtn: "Goge bayanan amfanin gonata",
    paymentPlaceholderLabel: "Ba a karɓar kuɗi a wannan shafin. Za a iya haɗa Paystack / Flutterwave daga baya.",
    tabFarmRecords: "TAB 07 // BAYANAN GONA",
    recordsTitle: "Littafin Bayanan Gona",
    recordsSubtitle: "Tarihin gona baki ɗaya: filaye, shuka, ƙasa, kayan gona, kuɗi, bashi, ma'aikata, kayan aiki, yanayi da dabbobi.",
    searchAllRecordsPlaceholder: "Bincika dukkan bayanai...",
    backupNowBtn: "Ajiye yanzu",
    restoreBtn: "Dawo da shi",
    estimateLabel: "Kiyasi (ba daidai ba)",
    suggestionBadge: "Shawara",
  },
};

export const CROP_OPTIONS: Array<{ value: CropOption; label: Record<LanguageCode, string> }> = [
  { value: "Auto", label: { EN: "Auto (Identify Crop)", YO: "Auto (Dá Ohun Ọ̀gbìn Mọ̀)", IG: "Auto (Chọpụta Ihe Ọkụkụ)", HA: "Auto (Gano Shuka)" } },
  { value: "Maize", label: { EN: "Maize", YO: "Àgbàdo (Maize)", IG: "Ọka (Maize)", HA: "Masara (Maize)" } },
  { value: "Cassava", label: { EN: "Cassava", YO: "Gbágùúdá (Cassava)", IG: "Akpụ (Cassava)", HA: "Rogo (Cassava)" } },
  { value: "Tomato", label: { EN: "Tomato", YO: "Tòmátì (Tomato)", IG: "Tomato", HA: "Tumatir (Tomato)" } },
  { value: "Pepper", label: { EN: "Pepper", YO: "Ata (Pepper)", IG: "Ose (Pepper)", HA: "Barkono (Pepper)" } },
  { value: "Yam", label: { EN: "Yam", YO: "Iṣu (Yam)", IG: "Ji (Yam)", HA: "Doya (Yam)" } },
  { value: "Rice", label: { EN: "Rice", YO: "Ìrẹsì (Rice)", IG: "Osikapa (Rice)", HA: "Shinkafa (Rice)" } },
  { value: "Cocoa", label: { EN: "Cocoa", YO: "Kòkó (Cocoa)", IG: "Koko (Cocoa)", HA: "Koko (Cocoa)" } },
  { value: "Plantain", label: { EN: "Plantain", YO: "Ọ̀gẹ̀dẹ̀ (Plantain)", IG: "Ogede (Plantain)", HA: "Ayaba (Plantain)" } },
  { value: "Other", label: { EN: "Other Crop", YO: "Ohun Ọ̀gbìn Mìíràn", IG: "Ihe Ọkụkụ Ọzọ", HA: "Wani Amfanin Gona" } },
];

export function formatProblemType(type: ProblemType, lang: LanguageCode): string {
  const map: Record<ProblemType, Record<LanguageCode, string>> = {
    "nutrient deficiency": {
      EN: "Nutrient Deficiency",
      YO: "Àìtó Èròjà Ilẹ̀",
      IG: "Ụkọ Nri Ala",
      HA: "Karancin Sinadarai",
    },
    disease: {
      EN: "Disease",
      YO: "Àrùn Ohun Ọ̀gbìn",
      IG: "Ọrịa Osisi",
      HA: "Cutar Shuka",
    },
    pest: {
      EN: "Pest",
      YO: "Kòkòrò Apanirun",
      IG: "Ahụhụ Na-ebibi Ihe",
      HA: "Kwari Masu Barna",
    },
    "water stress": {
      EN: "Water Stress",
      YO: "Àìtó tàbí Àpọ̀jù Omi",
      IG: "Nsogbu Mmiri",
      HA: "Matsalar Ruwa",
    },
    healthy: {
      EN: "Healthy",
      YO: "Àlàáfíà (Healthy)",
      IG: "Ọ Dị Mma (Healthy)",
      HA: "Lafiyayye (Healthy)",
    },
    unclear: {
      EN: "Unclear Image",
      YO: "Àwòrán Kò Kedere",
      IG: "Foto Adịghị Edo Anya",
      HA: "Hoton Bai Fito Fili Ba",
    },
  };
  return map[type][lang];
}

export function formatConfidence(conf: ConfidenceLevel, lang: LanguageCode): string {
  const map: Record<ConfidenceLevel, Record<LanguageCode, string>> = {
    high: { EN: "High", YO: "Gíga", IG: "Dị Elu", HA: "Mai Girma" },
    medium: { EN: "Medium", YO: "Àárín", IG: "Nke Etiti", HA: "Matsakaici" },
    low: { EN: "Low", YO: "Kéré", IG: "Dị Ala", HA: "Ƙasa" },
  };
  return map[conf][lang];
}

export function formatRecoveryOutcome(
  outcome: RecoveryOutcome,
  lang: LanguageCode
): string {
  const map: Record<RecoveryOutcome, Record<LanguageCode, string>> = {
    Recovered: {
      EN: "Recovered",
      YO: "Recovered (Ó Ti Sàn)",
      IG: "Recovered (Ọ Gbakeela)",
      HA: "Recovered (Ya Warke)",
    },
    Improving: {
      EN: "Improving",
      YO: "Improving (Ó Ń Sàn Díẹ̀díẹ̀)",
      IG: "Improving (Ọ Na-aka Mma)",
      HA: "Improving (Yana Samun Sauƙi)",
    },
    "Not improving": {
      EN: "Not improving",
      YO: "Not improving (Kò Tíì Sàn)",
      IG: "Not improving (Ọ Dịghị Egbake)",
      HA: "Not improving (Bai Warke Ba)",
    },
  };
  return map[outcome][lang];
}
