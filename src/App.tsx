import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  BookMarked,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  FlaskConical,
  HardDrive,
  Home,
  Lock,
  Map as MapIcon,
  MessageSquare,
  Mic,
  MoreHorizontal,
  PackageCheck,
  ScanLine,
  ShoppingBag,
  ShoppingBasket,
  Sparkles,
  Sprout,
  UserCircle2,
  Wifi,
  WifiOff,
  X,
} from "lucide-react";
import { UI_COPY } from "./data/i18n";
import { DEMO_SAMPLES, type DemoSampleItem } from "./data/demoSamples";
import { PATHOGEN_CODEX, codexToDiagnosis } from "./data/pathogenCodex";
import { cloneDefaultGlossary, getGlossaryForLanguage } from "./data/glossary";
import { toHectares } from "./utils/farmHelpers";
import {
  enableFamilyScanAllowance,
  getEffectiveWeeklyScanLimit,
  isFamilyScanAllowanceEnabled,
} from "./utils/appLimits";
import {
  estimateBeeStorageUsage,
  idbGetKv,
  idbLoadAllScans,
  idbLoadQueue,
  idbReplaceAllScans,
  idbReplaceQueue,
  idbSetKv,
  isOnMobileDataConnection,
  loadWeeklyTrackerSync,
  normalizeWeeklyTracker,
  saveWeeklyTrackerSync,
  stripOldScanPhotos,
} from "./utils/offlineDb";
import {
  getOfflineModelInfo,
  isOfflineModelReady,
  probeOfflineModel,
  runOfflineModelDiagnosis,
} from "./utils/offlineModel";
import { OpticalScannerTab } from "./components/OpticalScannerTab";
import { MixSyncTab } from "./components/MixSyncTab";
import { SectorBioLogTab } from "./components/SectorBioLogTab";
import { FarmMapTab } from "./components/FarmMapTab";
import { UpgradePanel } from "./components/UpgradePanel";
import { GlossaryModal } from "./components/GlossaryModal";
import { PWAInstallButton } from "./components/PWAInstallButton";
import { OfflineStorageModal } from "./components/OfflineStorageModal";
import { SellHarvestTab } from "./components/SellHarvestTab";
import { FarmRecordsTab } from "./components/FarmRecordsTab";
import { CropRecordTab } from "./components/CropRecordTab";
import { DEFAULT_GROUP_POOLS } from "./data/harvestData";
import { CROP_RECORD_COPY } from "./data/cropRecordI18n";
import { getDefaultRecordsState } from "./utils/recordsHelpers";
import { grantFamilyFarmAllowance, getRecordUsage, hydrateRecordUsageFromIdb } from "./utils/recordLimits";
import { NAV_COPY, type NavTileKey } from "./data/navI18n";
import { HomeHub } from "./components/HomeHub";
import { WelcomeTourModal } from "./components/WelcomeTourModal";
import { AskBeeAssistant } from "./components/AskBeeAssistant";
import { BuyerHomeHub } from "./components/BuyerHomeHub";
import { BrowseHarvestsTab } from "./components/BrowseHarvestsTab";
import { BuyRequestsAndOrdersTab } from "./components/BuyRequestsAndOrdersTab";
import { SAMPLE_HARVEST_LISTINGS } from "./data/sampleHarvests";
import { clearDeviceBiometric } from "./utils/deviceLock";
import {
  clearLocalProfile,
  hasCompletedOnboarding,
  loadLocalProfile,
  saveLocalProfile,
  type LocalUserProfile,
} from "./utils/localProfile";
import {
  exportAllBeeDataJson,
  parseAndValidateBeeBackup,
} from "./utils/localBackup";
import {
  loadLocalBuyRequests,
  loadLocalOrders,
  loadReservedQuantities,
  saveLocalBuyRequests,
  saveLocalOrders,
  saveReservedQuantities,
  type BuyRequestItem,
  type HarvestOrder,
} from "./utils/localMarketplace";
import { AuthScreen } from "./components/AuthScreen";
import { AccountModal } from "./components/AccountModal";
import type { FarmRecordBookState } from "./types/records";
import type { CropDossierRecord } from "./types/cropRecord";
import type {
  BuyerReport,
  BuyerReview,
  CodexProtocol,
  CropOption,
  FarmContext,
  FarmProfile,
  GlossaryByLanguage,
  GroupSalePool,
  HarvestListing,
  HarvestPrivacySettings,
  LanguageCode,
  OfflineModelInfo,
  PlanTier,
  QueuedOfflineScan,
  RecoveryOutcome,
  ScanDiagnosis,
  ScanRecord,
  StorageUsageInfo,
  TeamWorker,
  TranslationFeedback,
  WeeklyScanTracker,
} from "./types/bee";

type ActiveTab =
  | "home"
  | "buyerhome"
  | "scanner"
  | "sync"
  | "biolog"
  | "farmmap"
  | "sell"
  | "croprecord"
  | "records"
  | "askbee"
  | "browseharvests"
  | "buyrequests"
  | "orders"
  | "postrequest";

const STORAGE_WELCOME_TOUR_KEY = "bee_v24_welcome_tour_seen_v1";

const STORAGE_SCANS_KEY = "bee_v24_real_scans_v1";
const STORAGE_QUEUE_KEY = "bee_v24_offline_queue_v1";
const STORAGE_FARM_KEY = "bee_v24_farm_context_v2";
const STORAGE_GLOSSARY_KEY = "bee_v24_glossary_v1";
const STORAGE_FEEDBACK_KEY = "bee_v24_translation_feedback_v1";
const STORAGE_PLAN_KEY = "bee_v24_plan_tier_v1";
const STORAGE_WEEKLY_SCANS_KEY = "bee_v24_weekly_scans_v1";
const STORAGE_FARMS_KEY = "bee_v24_farms_v1";
const STORAGE_ACTIVE_FARM_KEY = "bee_v24_active_farm_id_v1";
const STORAGE_WORKERS_KEY = "bee_v24_workers_v1";
const STORAGE_ACTIVE_WORKER_KEY = "bee_v24_active_worker_id_v1";
const STORAGE_PAUSE_MOBILE_KEY = "bee_v24_pause_mobile_data_v1";
const STORAGE_LANGUAGE_KEY = "bee_v24_language_v1";
const STORAGE_HARVEST_LISTINGS_KEY = "bee_v24_harvest_listings_v1";
const STORAGE_BUYER_REVIEWS_KEY = "bee_v24_buyer_reviews_v1";
const STORAGE_BUYER_REPORTS_KEY = "bee_v24_buyer_reports_v1";
const STORAGE_GROUP_POOLS_KEY = "bee_v24_group_pools_v1";
const STORAGE_HARVEST_PRIVACY_KEY = "bee_v24_harvest_privacy_v1";
const STORAGE_FARM_RECORDS_KEY = "bee_v24_farm_records_v1";
const STORAGE_FARM_RECORDS_BACKUP_KEY = "bee_v24_farm_records_backup_v1";
const STORAGE_CROP_DOSSIERS_KEY = "bee_v24_crop_dossiers_v1";

const DEFAULT_HARVEST_PRIVACY: HarvestPrivacySettings = {
  farmerPhone: "",
  farmerName: "",
  locationPermissionGranted: false,
  sharedPhoneBuyerIds: [],
};

const DEFAULT_FARM_CONTEXT: FarmContext = {
  farmAreaHa: 2.0,
  sectorAreaHa: 0.25,
  numberOfPlants: 2500,
  growthStage: "Vegetative",
};

const EMPTY_STORAGE_INFO: StorageUsageInfo = {
  usedBytes: 0,
  quotaBytes: null,
  photosBytes: 0,
  queueBytes: 0,
  scanCount: 0,
  photoCount: 0,
  queueCount: 0,
};

function buildDefaultFarm(): FarmProfile {
  return {
    id: "farm_main",
    name: "Main Farm",
    totalAreaValue: 2.0,
    areaUnit: "ha",
    crop: "Maize",
    plantingDate: new Date().toISOString().slice(0, 10),
    regionKey: "south-west",
    gridCols: 5,
    gridRows: 4,
    sectors: [
      { sectorId: "SEC-A1", areaHa: 0.5, crop: "Maize" },
      { sectorId: "SEC-A2", areaHa: 0.5, crop: "Maize" },
      { sectorId: "SEC-B1", areaHa: 0.5, crop: "Tomato" },
      { sectorId: "SEC-B2", areaHa: 0.5, crop: "Cassava" },
    ],
    cellAssignments: {
      "0,0": "SEC-A1",
      "0,1": "SEC-A1",
      "0,2": "SEC-A2",
      "0,3": "SEC-A2",
      "1,0": "SEC-A1",
      "1,1": "SEC-B1",
      "1,2": "SEC-B1",
      "1,3": "SEC-B2",
    },
    createdAt: new Date().toISOString(),
  };
}

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("home");
  const [tabHistory, setTabHistory] = useState<ActiveTab[]>([]);
  const [moreMenuOpen, setMoreMenuOpen] = useState<boolean>(false);
  const [tourOpen, setTourOpen] = useState<boolean>(() => {
    try {
      return localStorage.getItem(STORAGE_WELCOME_TOUR_KEY) !== "1";
    } catch {
      return false;
    }
  });
  const [familyScanEnabled, setFamilyScanEnabled] = useState<boolean>(() =>
    isFamilyScanAllowanceEnabled()
  );

  // On-device Farmer/Buyer profile, buy requests, orders, and reserved listing quantities
  const [localProfile, setLocalProfile] = useState<LocalUserProfile | null>(() =>
    loadLocalProfile()
  );
  const [onboarded, setOnboarded] = useState<boolean>(() =>
    hasCompletedOnboarding()
  );
  const [buyRequests, setBuyRequests] = useState<BuyRequestItem[]>(() =>
    loadLocalBuyRequests()
  );
  const [orders, setOrders] = useState<HarvestOrder[]>(() =>
    loadLocalOrders()
  );
  const [reservedByListingId, setReservedByListingId] = useState<
    Record<string, number>
  >(() => loadReservedQuantities());

  const navigateTo = useCallback(
    (next: ActiveTab) => {
      setTabHistory((prev) =>
        next === activeTab ? prev : [...prev.slice(-10), activeTab]
      );
      setActiveTab(next);
      setMoreMenuOpen(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    [activeTab]
  );

  const handleGoBack = useCallback(() => {
    const fallbackTab: ActiveTab =
      localProfile?.role === "BUYER" ? "buyerhome" : "home";
    setTabHistory((prev) => {
      if (prev.length === 0) {
        setActiveTab(fallbackTab);
        return [];
      }
      const next = prev[prev.length - 1];
      setActiveTab(next);
      return prev.slice(0, -1);
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [localProfile?.role]);

  const handleCloseTour = useCallback(() => {
    setTourOpen(false);
    try {
      localStorage.setItem(STORAGE_WELCOME_TOUR_KEY, "1");
    } catch {
      // Non-fatal
    }
  }, []);
  const [language, setLanguage] = useState<LanguageCode>(() =>
    loadJson<LanguageCode>(STORAGE_LANGUAGE_KEY, "EN")
  );
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== "undefined" ? navigator.onLine : true
  );
  const [offlineReady, setOfflineReady] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return Boolean(
      (window as unknown as { __BEE_OFFLINE_READY__?: boolean })
        .__BEE_OFFLINE_READY__
    );
  });
  const [dbHydrated, setDbHydrated] = useState<boolean>(false);

  const [cropSelected, setCropSelected] = useState<CropOption>("Auto");
  const [sectorId, setSectorId] = useState<string>("SEC-A1");

  const [scanHistory, setScanHistory] = useState<ScanRecord[]>([]);
  const [queuedScans, setQueuedScans] = useState<QueuedOfflineScan[]>([]);
  const [activeScan, setActiveScan] = useState<ScanRecord | null>(null);
  const [rescanTarget, setRescanTarget] = useState<ScanRecord | null>(null);
  const [activeDemoId, setActiveDemoId] = useState<string | null>(null);
  const [activeCodexId, setActiveCodexId] = useState<string | null>(null);

  const [farmContext, setFarmContext] = useState<FarmContext>(
    DEFAULT_FARM_CONTEXT
  );

  const [glossary, setGlossary] = useState<GlossaryByLanguage>(() =>
    cloneDefaultGlossary()
  );
  const [feedbackLog, setFeedbackLog] = useState<TranslationFeedback[]>([]);
  const [glossaryOpen, setGlossaryOpen] = useState(false);

  const [planTier, setPlanTier] = useState<PlanTier>("FREE");
  const [weeklyScanTracker, setWeeklyScanTracker] = useState<WeeklyScanTracker>(
    () => loadWeeklyTrackerSync()
  );
  const [farms, setFarms] = useState<FarmProfile[]>(() => [buildDefaultFarm()]);
  const [activeFarmId, setActiveFarmId] = useState<string>("farm_main");
  const [workers, setWorkers] = useState<TeamWorker[]>([]);
  const [activeWorkerId, setActiveWorkerId] = useState<string>("");

  const [pauseSyncOnMobileData, setPauseSyncOnMobileData] =
    useState<boolean>(false);
  const [storageModalOpen, setStorageModalOpen] = useState<boolean>(false);
  const [storageInfo, setStorageInfo] =
    useState<StorageUsageInfo>(EMPTY_STORAGE_INFO);
  const [photosClearedNotice, setPhotosClearedNotice] =
    useState<boolean>(false);
  const [modelInfo, setModelInfo] = useState<OfflineModelInfo>(() =>
    getOfflineModelInfo()
  );
  const [syncNotification, setSyncNotification] = useState<string | null>(null);

  const [harvestListings, setHarvestListings] = useState<HarvestListing[]>([]);
  const [buyerReviews, setBuyerReviews] = useState<BuyerReview[]>([]);
  const [buyerReports, setBuyerReports] = useState<BuyerReport[]>([]);
  const [groupPools, setGroupPools] = useState<GroupSalePool[]>(
    () => DEFAULT_GROUP_POOLS
  );
  const [harvestPrivacy, setHarvestPrivacy] = useState<HarvestPrivacySettings>(
    DEFAULT_HARVEST_PRIVACY
  );
  const [farmRecords, setFarmRecords] = useState<FarmRecordBookState>(() =>
    getDefaultRecordsState([buildDefaultFarm()])
  );
  const [cropDossiers, setCropDossiers] = useState<CropDossierRecord[]>([]);

  const [upgradeModalOpen, setUpgradeModalOpen] = useState(false);
  const [upgradeReason, setUpgradeReason] = useState<string | null>(null);

  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [isTranslating, setIsTranslating] = useState<boolean>(false);
  const [scanError, setScanError] = useState<string | null>(null);

  const [showAuthOverlay, setShowAuthOverlay] = useState<boolean>(false);
  const [accountModalOpen, setAccountModalOpen] = useState<boolean>(false);

  const t = UI_COPY[language];

  // Ensure root html attributes are clean for dark botanical mode
  useEffect(() => {
    document.documentElement.removeAttribute("data-theme");
    document.documentElement.style.removeProperty("--bee-text-scale");
  }, []);

  // Listen for Service Worker offline-ready signal
  useEffect(() => {
    const onOfflineReady = () => setOfflineReady(true);
    window.addEventListener("bee-offline-ready", onOfflineReady);
    if (
      (window as unknown as { __BEE_OFFLINE_READY__?: boolean })
        .__BEE_OFFLINE_READY__
    ) {
      setOfflineReady(true);
    }
    return () => {
      window.removeEventListener("bee-offline-ready", onOfflineReady);
    };
  }, []);

  // Probe optional swappable on-device model file on startup
  useEffect(() => {
    void probeOfflineModel().then(setModelInfo);
  }, []);

  // Hydrate all persistent offline data from IndexedDB (migrating any legacy localStorage once)
  useEffect(() => {
    let cancelled = false;
    async function hydrate() {
      const migrated = await idbGetKv<boolean>("bee_migrated_from_ls", false);
      let scans = await idbLoadAllScans();
      let queue = await idbLoadQueue();

      if (!migrated) {
        if (scans.length === 0) {
          const legacyScans = loadJson<ScanRecord[]>(STORAGE_SCANS_KEY, []);
          if (legacyScans.length > 0) {
            scans = legacyScans;
            await idbReplaceAllScans(legacyScans);
          }
        }
        if (queue.length === 0) {
          const legacyQueue = loadJson<QueuedOfflineScan[]>(
            STORAGE_QUEUE_KEY,
            []
          );
          if (legacyQueue.length > 0) {
            queue = legacyQueue.map((q) => ({
              ...q,
              queueStatus: q.queueStatus ?? "waiting",
              attempts: q.attempts ?? 0,
              sizeBytes: q.sizeBytes ?? (q.imageDataUrl?.length || 0),
            }));
            await idbReplaceQueue(queue);
          }
        }
      }

      const storedFarmContext = await idbGetKv<FarmContext>(
        STORAGE_FARM_KEY,
        loadJson<FarmContext>(STORAGE_FARM_KEY, DEFAULT_FARM_CONTEXT)
      );
      const storedGlossary = await idbGetKv<GlossaryByLanguage>(
        STORAGE_GLOSSARY_KEY,
        loadJson<GlossaryByLanguage>(STORAGE_GLOSSARY_KEY, cloneDefaultGlossary())
      );
      const storedFeedback = await idbGetKv<TranslationFeedback[]>(
        STORAGE_FEEDBACK_KEY,
        loadJson<TranslationFeedback[]>(STORAGE_FEEDBACK_KEY, [])
      );
      const storedPlan = await idbGetKv<PlanTier>(
        STORAGE_PLAN_KEY,
        loadJson<PlanTier>(STORAGE_PLAN_KEY, "FREE")
      );
      const storedWeekly = await idbGetKv<WeeklyScanTracker | null>(
        STORAGE_WEEKLY_SCANS_KEY,
        null
      );
      const storedFarms = await idbGetKv<FarmProfile[]>(
        STORAGE_FARMS_KEY,
        loadJson<FarmProfile[]>(STORAGE_FARMS_KEY, [])
      );
      const storedActiveFarm = await idbGetKv<string>(
        STORAGE_ACTIVE_FARM_KEY,
        loadJson<string>(STORAGE_ACTIVE_FARM_KEY, "farm_main")
      );
      const storedWorkers = await idbGetKv<TeamWorker[]>(
        STORAGE_WORKERS_KEY,
        loadJson<TeamWorker[]>(STORAGE_WORKERS_KEY, [])
      );
      const storedActiveWorker = await idbGetKv<string>(
        STORAGE_ACTIVE_WORKER_KEY,
        loadJson<string>(STORAGE_ACTIVE_WORKER_KEY, "")
      );
      const storedPauseMobile = await idbGetKv<boolean>(
        STORAGE_PAUSE_MOBILE_KEY,
        false
      );
      const storedLang = await idbGetKv<LanguageCode>(
        STORAGE_LANGUAGE_KEY,
        loadJson<LanguageCode>(STORAGE_LANGUAGE_KEY, "EN")
      );
      const storedHarvestListings = await idbGetKv<HarvestListing[]>(
        STORAGE_HARVEST_LISTINGS_KEY,
        []
      );
      const storedBuyerReviews = await idbGetKv<BuyerReview[]>(
        STORAGE_BUYER_REVIEWS_KEY,
        []
      );
      const storedBuyerReports = await idbGetKv<BuyerReport[]>(
        STORAGE_BUYER_REPORTS_KEY,
        []
      );
      const storedGroupPools = await idbGetKv<GroupSalePool[]>(
        STORAGE_GROUP_POOLS_KEY,
        DEFAULT_GROUP_POOLS
      );
      const storedHarvestPrivacy = await idbGetKv<HarvestPrivacySettings>(
        STORAGE_HARVEST_PRIVACY_KEY,
        DEFAULT_HARVEST_PRIVACY
      );
      const effectiveFarms =
        storedFarms.length > 0 ? storedFarms : [buildDefaultFarm()];
      const storedFarmRecords = await idbGetKv<FarmRecordBookState | null>(
        STORAGE_FARM_RECORDS_KEY,
        null
      );
      const storedCropDossiers = await idbGetKv<CropDossierRecord[]>(
        STORAGE_CROP_DOSSIERS_KEY,
        []
      );
      await hydrateRecordUsageFromIdb();

      if (!migrated) {
        await idbSetKv("bee_migrated_from_ls", true);
      }

      if (cancelled) return;
      setScanHistory(scans);
      setActiveScan(scans[0] ?? null);
      setQueuedScans(queue);
      setFarmContext(storedFarmContext);
      setGlossary(storedGlossary);
      setFeedbackLog(storedFeedback);
      setPlanTier(storedPlan === "PRO" ? "PRO" : "FREE");
      const fallbackWeekly = loadWeeklyTrackerSync();
      const chosenWeekly = storedWeekly
        ? normalizeWeeklyTracker(
            storedWeekly.weekStartDate === fallbackWeekly.weekStartDate &&
              fallbackWeekly.count > storedWeekly.count
              ? fallbackWeekly
              : storedWeekly
          )
        : fallbackWeekly;
      setWeeklyScanTracker(chosenWeekly);
      setFarms(storedFarms.length > 0 ? storedFarms : [buildDefaultFarm()]);
      setActiveFarmId(storedActiveFarm || "farm_main");
      setWorkers(storedWorkers);
      setActiveWorkerId(storedActiveWorker || "");
      setPauseSyncOnMobileData(Boolean(storedPauseMobile));
      setHarvestListings(storedHarvestListings);
      setBuyerReviews(storedBuyerReviews);
      setBuyerReports(storedBuyerReports);
      setGroupPools(
        storedGroupPools.length > 0 ? storedGroupPools : DEFAULT_GROUP_POOLS
      );
      setHarvestPrivacy(storedHarvestPrivacy);
      setFarmRecords(
        storedFarmRecords && Array.isArray(storedFarmRecords.cropCycles)
          ? storedFarmRecords
          : getDefaultRecordsState(effectiveFarms)
      );
      setCropDossiers(Array.isArray(storedCropDossiers) ? storedCropDossiers : []);
      if (["EN", "YO", "IG", "HA"].includes(storedLang)) {
        setLanguage(storedLang);
      }
      setDbHydrated(true);
    }
    void hydrate();
    return () => {
      cancelled = true;
    };
  }, []);

  // Recompute storage usage whenever scans or queue change (or modal opens)
  useEffect(() => {
    if (!dbHydrated) return;
    void estimateBeeStorageUsage(scanHistory, queuedScans).then(setStorageInfo);
  }, [dbHydrated, scanHistory, queuedScans, storageModalOpen]);

  const activeFarm = useMemo(
    () => farms.find((f) => f.id === activeFarmId) || farms[0] || null,
    [farms, activeFarmId]
  );

  const activeWorker = useMemo(
    () => workers.find((w) => w.id === activeWorkerId) || null,
    [workers, activeWorkerId]
  );

  const normalizedWeekly = useMemo(
    () => normalizeWeeklyTracker(weeklyScanTracker),
    [weeklyScanTracker]
  );
  const effectiveWeeklyScanLimit = useMemo(
    () => (familyScanEnabled ? getEffectiveWeeklyScanLimit() : getEffectiveWeeklyScanLimit()),
    [familyScanEnabled]
  );
  const freeScansRemaining = Math.max(
    0,
    effectiveWeeklyScanLimit - normalizedWeekly.count
  );
  const pendingIncomingRequestCount = useMemo(
    () =>
      buyRequests.filter(
        (r) =>
          r.direction === "incoming" &&
          (r.status === "Sent" || r.status === "Seen")
      ).length,
    [buyRequests]
  );

  // Persist local marketplace requests, orders, and reserved listing counts
  useEffect(() => {
    saveLocalBuyRequests(buyRequests);
  }, [buyRequests]);

  useEffect(() => {
    saveLocalOrders(orders);
  }, [orders]);

  useEffect(() => {
    saveReservedQuantities(reservedByListingId);
  }, [reservedByListingId]);

  // Keep buyers on buyer home on initial load after hydration
  useEffect(() => {
    if (onboarded && localProfile?.role === "BUYER" && activeTab === "home") {
      setActiveTab("buyerhome");
    }
  }, [onboarded, localProfile?.role, activeTab]);

  const handleEnableFamilyScanAllowance = useCallback(() => {
    enableFamilyScanAllowance();
    grantFamilyFarmAllowance("crop");
    grantFamilyFarmAllowance("farm");
    setFamilyScanEnabled(true);
    setSyncNotification(
      "Family farm allowance enabled (+50 free scans, +50 free crop records, +50 free farm records)."
    );
  }, []);

  const incrementWeeklyRealScanCount = useCallback((by = 1) => {
    if (by <= 0) return;
    setWeeklyScanTracker((prev) => {
      const current = normalizeWeeklyTracker(prev);
      const next = {
        ...current,
        count: current.count + by,
      };
      saveWeeklyTrackerSync(next);
      return next;
    });
  }, []);

  const openUpgradeModal = useCallback((reason?: string) => {
    setUpgradeReason(reason || null);
    setUpgradeModalOpen(true);
  }, []);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  // On-device profile completion (Farmer or Buyer)
  const handleAuthComplete = useCallback((profile: LocalUserProfile) => {
    setLocalProfile(profile);
    setOnboarded(true);
    setShowAuthOverlay(false);
    setLanguage(profile.language);
    if (profile.familyFarm) {
      enableFamilyScanAllowance();
      setFamilyScanEnabled(true);
      grantFamilyFarmAllowance("crop");
      grantFamilyFarmAllowance("farm");
    }
    setActiveTab(profile.role === "BUYER" ? "buyerhome" : "home");
    setTabHistory([]);
  }, []);

  const handleSaveLocalProfile = useCallback((next: LocalUserProfile) => {
    const saved = saveLocalProfile(next);
    setLocalProfile(saved);
    setLanguage(saved.language);
    if (saved.familyFarm) {
      enableFamilyScanAllowance();
      setFamilyScanEnabled(true);
      grantFamilyFarmAllowance("crop");
      grantFamilyFarmAllowance("farm");
    }
    if (saved.role === "BUYER") {
      setActiveTab((cur) => (cur === "home" ? "buyerhome" : cur));
    } else {
      setActiveTab((cur) => (cur === "buyerhome" ? "home" : cur));
    }
    setSyncNotification("Profile saved on this phone.");
  }, []);

  const handleSignOut = useCallback(() => {
    clearLocalProfile();
    clearDeviceBiometric();
    setLocalProfile(null);
    setOnboarded(false);
    setAccountModalOpen(false);
    setShowAuthOverlay(false);
    setActiveTab("home");
    setTabHistory([]);
  }, []);

  // Manual JSON backup Export & Import
  const handleExportJson = useCallback(() => {
    exportAllBeeDataJson({
      profile: localProfile,
      language,
      scans: scanHistory,
      cropDossiers,
      farms,
      workers,
      harvestListings,
      buyRequests,
      orders,
      farmRecords,
      glossary,
      feedbackLog,
      buyerReviews,
      buyerReports,
      groupPools,
      harvestPrivacy,
      farmContext,
      weeklyScanTracker: normalizedWeekly,
    });
    setSyncNotification("Backup file downloaded to this phone.");
  }, [
    localProfile,
    language,
    scanHistory,
    cropDossiers,
    farms,
    workers,
    harvestListings,
    buyRequests,
    orders,
    farmRecords,
    glossary,
    feedbackLog,
    buyerReviews,
    buyerReports,
    groupPools,
    harvestPrivacy,
    farmContext,
    normalizedWeekly,
  ]);

  const handleImportJsonFile = useCallback(
    async (file: File): Promise<string> => {
      const text = await file.text();
      const backup = parseAndValidateBeeBackup(text);

      if (backup.profile) {
        const saved = saveLocalProfile(backup.profile);
        setLocalProfile(saved);
        setOnboarded(true);
      }
      setLanguage(backup.language);
      setScanHistory(backup.scans);
      setActiveScan(backup.scans[0] ?? null);
      setCropDossiers(backup.cropDossiers);
      if (backup.farms.length > 0) setFarms(backup.farms);
      setWorkers(backup.workers);
      setHarvestListings(backup.harvestListings);
      setBuyRequests(backup.buyRequests);
      setOrders(backup.orders);
      if (backup.farmRecords) setFarmRecords(backup.farmRecords);
      if (backup.glossary) setGlossary(backup.glossary);
      setFeedbackLog(backup.feedbackLog);
      setBuyerReviews(backup.buyerReviews);
      setBuyerReports(backup.buyerReports);
      if (backup.groupPools.length > 0) setGroupPools(backup.groupPools);
      if (backup.harvestPrivacy) setHarvestPrivacy(backup.harvestPrivacy);
      if (backup.farmContext) setFarmContext(backup.farmContext);
      if (backup.weeklyScanTracker) {
        const norm = normalizeWeeklyTracker(backup.weeklyScanTracker);
        saveWeeklyTrackerSync(norm);
        setWeeklyScanTracker(norm);
      }
      return `Restored ${backup.scans.length} scans, ${backup.cropDossiers.length} crop records, ${backup.harvestListings.length} listings, and ${backup.buyRequests.length} buy requests.`;
    },
    []
  );

  // Buy Request & Order flow handlers
  const handleCreateBuyRequest = useCallback((req: BuyRequestItem) => {
    setBuyRequests((prev) => [req, ...prev]);
    setSyncNotification(`Buy request sent for ${req.crop}.`);
  }, []);

  const handleMarkRequestSeen = useCallback((requestId: string) => {
    const now = new Date().toISOString();
    setBuyRequests((prev) =>
      prev.map((r) =>
        r.id === requestId && r.status === "Sent"
          ? { ...r, status: "Seen", updatedAt: now }
          : r
      )
    );
  }, []);

  const handleDeclineRequest = useCallback((requestId: string) => {
    const now = new Date().toISOString();
    setBuyRequests((prev) =>
      prev.map((r) =>
        r.id === requestId ? { ...r, status: "Declined", updatedAt: now } : r
      )
    );
    setSyncNotification("Buy request declined.");
  }, []);

  const handleCounterOffer = useCallback(
    (requestId: string, newPriceNgn: number, newQty: number, note: string) => {
      const now = new Date().toISOString();
      setBuyRequests((prev) =>
        prev.map((r) =>
          r.id === requestId
            ? {
                ...r,
                status: "Seen",
                counterOfferPriceNgn: newPriceNgn,
                counterOfferQty: newQty,
                counterOfferNote: note,
                updatedAt: now,
              }
            : r
        )
      );
      setSyncNotification("Counter offer saved.");
    },
    []
  );

  const handleAcceptRequest = useCallback(
    (requestId: string) => {
      const target = buyRequests.find((r) => r.id === requestId);
      if (!target) return;
      const now = new Date().toISOString();
      const agreedQty = target.counterOfferQty || target.quantityWanted;
      const agreedPrice = target.counterOfferPriceNgn || target.priceOfferedNgn;
      const farmerPhoneToUse =
        target.farmerPhone ||
        localProfile?.phone ||
        harvestPrivacy.farmerPhone ||
        "";

      setBuyRequests((prev) =>
        prev.map((r) =>
          r.id === requestId
            ? {
                ...r,
                status: "Accepted",
                farmerPhone: r.farmerPhone || farmerPhoneToUse,
                updatedAt: now,
              }
            : r
        )
      );

      if (target.listingId) {
        setReservedByListingId((prev) => ({
          ...prev,
          [target.listingId!]: (prev[target.listingId!] || 0) + agreedQty,
        }));
      }

      const newOrder: HarvestOrder = {
        id: `ord_${Date.now()}`,
        requestId: target.id,
        listingId: target.listingId,
        crop: target.crop,
        quantity: agreedQty,
        unit: target.unit,
        agreedPricePerUnitNgn: agreedPrice,
        totalNgn: agreedQty * agreedPrice,
        buyerName: target.buyerName,
        buyerBusiness: target.buyerBusiness,
        buyerPhone: target.buyerPhone,
        farmerName: target.farmerName || localProfile?.name || "Farmer",
        farmerPhone: farmerPhoneToUse,
        deliveryPlace: target.deliveryPlace,
        dateNeeded: target.dateNeeded,
        status: "Active",
        createdAt: now,
      };
      setOrders((prev) => [newOrder, ...prev]);
      setSyncNotification(
        `Request accepted! Order created for ${agreedQty} ${target.unit} of ${target.crop}. Contact details are now unlocked.`
      );
    },
    [buyRequests, localProfile, harvestPrivacy.farmerPhone]
  );

  const handleMarkOrderCompleted = useCallback((orderId: string) => {
    const now = new Date().toISOString();
    const targetOrder = orders.find((o) => o.id === orderId);
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? { ...o, status: "Completed", completedAt: now }
          : o
      )
    );
    if (targetOrder) {
      setBuyRequests((prev) =>
        prev.map((r) =>
          r.id === targetOrder.requestId
            ? { ...r, status: "Completed", updatedAt: now }
            : r
        )
      );
    }
    setSyncNotification("Order marked as completed.");
  }, [orders]);

  // Persist changes to IndexedDB once hydration has finished
  useEffect(() => {
    if (!dbHydrated) return;
    void idbReplaceAllScans(scanHistory);
  }, [dbHydrated, scanHistory]);

  useEffect(() => {
    if (!dbHydrated) return;
    void idbReplaceQueue(queuedScans);
  }, [dbHydrated, queuedScans]);

  useEffect(() => {
    if (!dbHydrated) return;
    void idbSetKv(STORAGE_FARM_KEY, farmContext);
  }, [dbHydrated, farmContext]);

  useEffect(() => {
    if (!dbHydrated) return;
    void idbSetKv(STORAGE_GLOSSARY_KEY, glossary);
  }, [dbHydrated, glossary]);

  useEffect(() => {
    if (!dbHydrated) return;
    void idbSetKv(STORAGE_FEEDBACK_KEY, feedbackLog.slice(0, 80));
  }, [dbHydrated, feedbackLog]);

  useEffect(() => {
    if (!dbHydrated) return;
    void idbSetKv(STORAGE_PLAN_KEY, planTier);
  }, [dbHydrated, planTier]);

  useEffect(() => {
    if (!dbHydrated) return;
    const normalized = normalizeWeeklyTracker(weeklyScanTracker);
    saveWeeklyTrackerSync(normalized);
    void idbSetKv(STORAGE_WEEKLY_SCANS_KEY, normalized);
  }, [dbHydrated, weeklyScanTracker]);

  useEffect(() => {
    if (!dbHydrated) return;
    void idbSetKv(STORAGE_FARMS_KEY, farms);
  }, [dbHydrated, farms]);

  useEffect(() => {
    if (!dbHydrated) return;
    void idbSetKv(STORAGE_ACTIVE_FARM_KEY, activeFarmId);
  }, [dbHydrated, activeFarmId]);

  useEffect(() => {
    if (!dbHydrated) return;
    void idbSetKv(STORAGE_WORKERS_KEY, workers);
  }, [dbHydrated, workers]);

  useEffect(() => {
    if (!dbHydrated) return;
    void idbSetKv(STORAGE_ACTIVE_WORKER_KEY, activeWorkerId);
  }, [dbHydrated, activeWorkerId]);

  useEffect(() => {
    if (!dbHydrated) return;
    void idbSetKv(STORAGE_PAUSE_MOBILE_KEY, pauseSyncOnMobileData);
  }, [dbHydrated, pauseSyncOnMobileData]);

  useEffect(() => {
    if (!dbHydrated) return;
    void idbSetKv(STORAGE_LANGUAGE_KEY, language);
  }, [dbHydrated, language]);

  useEffect(() => {
    if (!dbHydrated) return;
    void idbSetKv(STORAGE_HARVEST_LISTINGS_KEY, harvestListings);
  }, [dbHydrated, harvestListings]);

  useEffect(() => {
    if (!dbHydrated) return;
    void idbSetKv(STORAGE_BUYER_REVIEWS_KEY, buyerReviews);
  }, [dbHydrated, buyerReviews]);

  useEffect(() => {
    if (!dbHydrated) return;
    void idbSetKv(STORAGE_BUYER_REPORTS_KEY, buyerReports);
  }, [dbHydrated, buyerReports]);

  useEffect(() => {
    if (!dbHydrated) return;
    void idbSetKv(STORAGE_GROUP_POOLS_KEY, groupPools);
  }, [dbHydrated, groupPools]);

  useEffect(() => {
    if (!dbHydrated) return;
    void idbSetKv(STORAGE_HARVEST_PRIVACY_KEY, harvestPrivacy);
  }, [dbHydrated, harvestPrivacy]);

  useEffect(() => {
    if (!dbHydrated) return;
    void idbSetKv(STORAGE_FARM_RECORDS_KEY, farmRecords);
    if (farmRecords.autoBackupEnabled) {
      void idbSetKv(STORAGE_FARM_RECORDS_BACKUP_KEY, {
        snapshotAt: new Date().toISOString(),
        data: farmRecords,
      });
    }
  }, [dbHydrated, farmRecords]);

  useEffect(() => {
    if (!dbHydrated) return;
    void idbSetKv(STORAGE_CROP_DOSSIERS_KEY, cropDossiers);
  }, [dbHydrated, cropDossiers]);

  // Mark pending offline crop record entries as synced when network returns
  useEffect(() => {
    if (!dbHydrated || !isOnline) return;
    const hasPending = cropDossiers.some(
      (r) =>
        r.syncStatus === "pending" ||
        r.activities.some((a) => a.syncStatus === "pending") ||
        r.checkIns.some((c) => c.syncStatus === "pending") ||
        r.treatments.some((t) => t.syncStatus === "pending")
    );
    if (!hasPending) return;
    setCropDossiers((prev) =>
      prev.map((r) => ({
        ...r,
        syncStatus: "synced",
        activities: r.activities.map((a) => ({ ...a, syncStatus: "synced" })),
        checkIns: r.checkIns.map((c) => ({ ...c, syncStatus: "synced" })),
        treatments: r.treatments.map((t) => ({ ...t, syncStatus: "synced" })),
      }))
    );
  }, [dbHydrated, isOnline, cropDossiers]);

  // Automatically attach real Optical Scanner results to matching active Crop Records
  useEffect(() => {
    if (!dbHydrated || scanHistory.length === 0 || cropDossiers.length === 0) return;
    const realScans = scanHistory.filter(
      (s) => !s.isDemo && s.source !== "codex" && !s.diagnosis.is_unclear
    );
    if (realScans.length === 0) return;
    let changed = false;
    const next = cropDossiers.map((rec) => {
      if (rec.status !== "active") return rec;
      const toAttach = realScans
        .filter(
          (s) =>
            !rec.linkedScanIds.includes(s.id) &&
            s.sectorId.toLowerCase() === rec.sectorId.toLowerCase() &&
            (s.diagnosis.crop_identified.toLowerCase() === rec.crop.toLowerCase() ||
              s.cropSelected.toLowerCase() === rec.crop.toLowerCase())
        )
        .map((s) => s.id);
      if (toAttach.length === 0) return rec;
      changed = true;
      return {
        ...rec,
        linkedScanIds: [...toAttach, ...rec.linkedScanIds],
      };
    });
    if (changed) {
      setCropDossiers(next);
    }
  }, [dbHydrated, scanHistory, cropDossiers]);

  // Auto-post offline-saved harvest listings when the network returns
  useEffect(() => {
    if (!dbHydrated || !isOnline) return;
    const waiting = harvestListings.filter((l) => l.status === "waiting_sync");
    if (waiting.length === 0) return;

    const now = new Date().toISOString();
    setHarvestListings((prev) =>
      prev.map((l) =>
        l.status === "waiting_sync"
          ? { ...l, status: "posted", syncedAt: now }
          : l
      )
    );
    setSyncNotification(
      waiting.length === 1
        ? t.listingPostedMsg
        : `${waiting.length} ${t.listingsPostedSuffix}`
    );
  }, [
    dbHydrated,
    isOnline,
    harvestListings,
    t.listingPostedMsg,
    t.listingsPostedSuffix,
  ]);

  const sendToVisionApi = useCallback(
    async (params: {
      imageBase64: string;
      mimeType: string;
      crop: CropOption;
      sector: string;
      lang: LanguageCode;
      previousDiagnosis?: ScanDiagnosis;
    }): Promise<{
      diagnosis: ScanDiagnosis;
      recoveryOutcome?: RecoveryOutcome;
      recoveryNote?: string;
    }> => {
      const endpoint = "/api/scan-leaf";
      let response: Response;
      try {
        response = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            imageBase64: params.imageBase64,
            mimeType: params.mimeType,
            cropSelected: params.crop,
            sectorId: params.sector,
            language: params.lang,
            glossary: getGlossaryForLanguage(glossary, params.lang),
            previousDiagnosis: params.previousDiagnosis,
          }),
        });
      } catch (networkErr) {
        const msg = networkErr instanceof Error ? networkErr.message : String(networkErr);
        throw new Error(`Network error calling ${endpoint}: ${msg.slice(0, 200)}`);
      }

      const rawText = await response.text();
      const snippet = rawText.replace(/\s+/g, " ").trim().slice(0, 200) || "(empty response body)";
      const cleaned = rawText
        .trim()
        .replace(/^```(?:json)?\s*/i, "")
        .replace(/\s*```$/, "")
        .trim();

      let data: Record<string, unknown> | null = null;
      try {
        const parsed = JSON.parse(cleaned) as unknown;
        if (parsed && typeof parsed === "object") {
          data = parsed as Record<string, unknown>;
        }
      } catch {
        data = null;
      }

      if (!response.ok) {
        const serverErr =
          data && typeof data.error === "string" && data.error ? data.error : null;
        throw new Error(
          `HTTP ${response.status} calling ${endpoint}: ${serverErr || snippet}`
        );
      }

      if (!data || !data.diagnosis || typeof data.diagnosis !== "object") {
        throw new Error(
          `HTTP ${response.status} calling ${endpoint} returned unreadable JSON. First 200 chars: ${snippet}`
        );
      }

      const rawDiag = data.diagnosis as Partial<ScanDiagnosis>;
      const safeList = (v: unknown): string[] =>
        Array.isArray(v) ? v.map((x) => String(x)).filter(Boolean) : [];
      const normalizedDiagnosis: ScanDiagnosis = {
        crop_identified: String(rawDiag.crop_identified || params.crop || "Unknown"),
        growth_stage: String(rawDiag.growth_stage || "Vegetative"),
        problem_name: String(rawDiag.problem_name || "Unknown condition"),
        problem_type: (rawDiag.problem_type as ScanDiagnosis["problem_type"]) || "unclear",
        confidence: (rawDiag.confidence as ScanDiagnosis["confidence"]) || "low",
        confidence_reason: String(rawDiag.confidence_reason || ""),
        visible_symptoms: safeList(rawDiag.visible_symptoms),
        likely_cause: String(rawDiag.likely_cause || ""),
        possible_causes: safeList(rawDiag.possible_causes),
        treatment_steps: safeList(rawDiag.treatment_steps),
        active_ingredient_and_brands: String(rawDiag.active_ingredient_and_brands || ""),
        nafdac_note: String(
          rawDiag.nafdac_note || "Confirm NAFDAC registration before buying."
        ),
        organic_or_cheaper_alternative: String(
          rawDiag.organic_or_cheaper_alternative || ""
        ),
        product_and_dose_range: String(rawDiag.product_and_dose_range || ""),
        dose_per_plant: String(rawDiag.dose_per_plant || ""),
        dose_per_15l_knapsack: String(rawDiag.dose_per_15l_knapsack || ""),
        dose_per_hectare: String(rawDiag.dose_per_hectare || ""),
        farmer_measure_guide: String(rawDiag.farmer_measure_guide || ""),
        application_mode:
          rawDiag.application_mode === "fertilizer" ? "fertilizer" : "spray",
        application_method: String(rawDiag.application_method || ""),
        application_timing: String(rawDiag.application_timing || ""),
        pre_harvest_interval: String(rawDiag.pre_harvest_interval || ""),
        protective_gear: String(rawDiag.protective_gear || ""),
        safety_warnings: safeList(rawDiag.safety_warnings),
        estimated_cost_ngn: String(rawDiag.estimated_cost_ngn || ""),
        where_to_buy: String(rawDiag.where_to_buy || ""),
        prevention_tips: safeList(rawDiag.prevention_tips),
        is_unclear: Boolean(rawDiag.is_unclear),
        recommended_rate_value: Number(rawDiag.recommended_rate_value) || 0,
        recommended_rate_unit:
          (rawDiag.recommended_rate_unit as ScanDiagnosis["recommended_rate_unit"]) ||
          "mL/L",
        recommended_grams_per_plant: Number(rawDiag.recommended_grams_per_plant) || 0,
        recommended_kg_per_ha: Number(rawDiag.recommended_kg_per_ha) || 0,
        recommended_spray_volume_l_per_ha:
          Number(rawDiag.recommended_spray_volume_l_per_ha) || 0,
        recommended_dial_setting: Number(rawDiag.recommended_dial_setting) || 1,
      };

      return {
        diagnosis: normalizedDiagnosis,
        recoveryOutcome: data.recoveryOutcome as RecoveryOutcome | undefined,
        recoveryNote: data.recoveryNote as string | undefined,
      };
    },
    [glossary]
  );

  const handleAnalyzeImage = async (payload: {
    imageBase64: string;
    mimeType: string;
    imageDataUrl: string;
    sizeBytes?: number;
    source: "camera" | "upload";
  }) => {
    setScanError(null);
    setActiveDemoId(null);
    setActiveCodexId(null);

    if (planTier === "FREE" && freeScansRemaining <= 0) {
      openUpgradeModal(t.weeklyLimitReachedDesc);
      return;
    }

    const byteSize =
      payload.sizeBytes ?? Math.ceil((payload.imageBase64.length * 3) / 4);
    if (byteSize > 1_048_576) {
      const errMsg = `Image is too large (${(byteSize / (1024 * 1024)).toFixed(2)} MB). Please use a closer or smaller photo under 1 MB.`;
      console.error("[BEE Scan Error] Image too large:", byteSize);
      setScanError(errMsg);
      return;
    }

    const cleanSector = sectorId.trim() || "SEC-01";
    const scannerWorker = planTier === "PRO" ? activeWorker : null;

    if (!navigator.onLine) {
      if (isOfflineModelReady()) {
        setIsAnalyzing(true);
        try {
          const offlineDiag = await runOfflineModelDiagnosis(
            payload.imageDataUrl,
            cropSelected,
            language
          );
          if (offlineDiag) {
            const record: ScanRecord = {
              id: `offline_${Date.now()}`,
              timestamp: new Date().toISOString(),
              sectorId: cleanSector,
              farmId: activeFarm?.id,
              cropSelected,
              language,
              source: payload.source,
              isDemo: false,
              isOfflineResult: true,
              offlineSource: "on-device-model",
              imageDataUrl: payload.imageDataUrl,
              diagnosis: offlineDiag,
              status:
                offlineDiag.is_unclear || offlineDiag.problem_type === "healthy"
                  ? "treated"
                  : "unresolved",
              rescanOfId: rescanTarget?.id,
              scannedByWorkerId: scannerWorker?.id,
              scannedByName: scannerWorker?.name,
            };
            setActiveScan(record);
            setScanHistory((prev) => [record, ...prev]);
            setRescanTarget(null);
            return;
          }
        } catch (err) {
          console.error("[BEE Offline Model Error]", err);
        } finally {
          setIsAnalyzing(false);
        }
      }

      setScanError(
        "No internet connection. Connect to the internet and tap Try again to scan with Gemini."
      );
      return;
    }

    setIsAnalyzing(true);
    try {
      const result = await sendToVisionApi({
        imageBase64: payload.imageBase64,
        mimeType: payload.mimeType,
        crop: cropSelected,
        sector: cleanSector,
        lang: language,
        previousDiagnosis: rescanTarget?.diagnosis,
      });

      const record: ScanRecord = {
        id: `scan_${Date.now()}`,
        timestamp: new Date().toISOString(),
        sectorId: cleanSector,
        farmId: activeFarm?.id,
        cropSelected,
        language,
        source: payload.source,
        isDemo: false,
        imageDataUrl: payload.imageDataUrl,
        diagnosis: result.diagnosis,
        status:
          result.diagnosis.is_unclear ||
          result.diagnosis.problem_type === "healthy" ||
          result.recoveryOutcome === "Recovered"
            ? "treated"
            : "unresolved",
        rescanOfId: rescanTarget?.id,
        recoveryOutcome: result.recoveryOutcome,
        recoveryNote: result.recoveryNote,
        scannedByWorkerId: scannerWorker?.id,
        scannedByName: scannerWorker?.name,
      };

      const targetId = rescanTarget?.id;
      setActiveScan(record);
      setScanHistory((prev) => {
        const updatedPrev = targetId
          ? prev.map((item) =>
              item.id === targetId && result.recoveryOutcome === "Recovered"
                ? {
                    ...item,
                    status: "treated" as const,
                    treatedAt: item.treatedAt || new Date().toISOString(),
                    treatedAreaHa:
                      item.treatedAreaHa ?? farmContext.sectorAreaHa,
                  }
                : item
            )
          : prev;
        return [record, ...updatedPrev];
      });
      if (
        !result.diagnosis.is_unclear &&
        result.diagnosis.problem_type !== "unclear"
      ) {
        incrementWeeklyRealScanCount(1);
      }
      setRescanTarget(null);
    } catch (err) {
      console.error("[BEE Scan Error]", err);
      const rawMsg = err instanceof Error ? err.message : String(err);
      if (!navigator.onLine) {
        setScanError(
          `No internet connection calling /api/scan-leaf. Please connect and tap Try again. (${rawMsg.slice(0, 120)})`
        );
      } else {
        setScanError(
          rawMsg || "API error calling /api/scan-leaf. Tap Try again."
        );
      }
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleClearOldPhotos = () => {
    setScanHistory((prev) => stripOldScanPhotos(prev, 5));
    setPhotosClearedNotice(true);
    window.setTimeout(() => setPhotosClearedNotice(false), 3500);
  };

  const handleGoToSymptomMatcher = () => {
    setActiveTab("sync");
    setTimeout(() => {
      document
        .getElementById("symptom-matcher-section")
        ?.scrollIntoView({ behavior: "smooth" });
    }, 80);
  };

  const handleSelectLanguage = async (nextLang: LanguageCode) => {
    if (nextLang === language) return;
    setLanguage(nextLang);

    if (!activeScan) return;

    if (activeScan.isDemo && activeDemoId) {
      const sample = DEMO_SAMPLES.find((s) => s.id === activeDemoId);
      if (sample) {
        setActiveScan({
          ...activeScan,
          language: nextLang,
          diagnosis: sample.buildDiagnosis(nextLang),
        });
      }
      return;
    }

    if (activeScan.source === "codex" && activeCodexId) {
      const protocol = PATHOGEN_CODEX.find((p) => p.id === activeCodexId);
      if (protocol) {
        setActiveScan({
          ...activeScan,
          language: nextLang,
          diagnosis: codexToDiagnosis(protocol, nextLang),
        });
      }
      return;
    }

    if (isOnline && activeScan.language !== nextLang) {
      setIsTranslating(true);
      try {
        const res = await fetch("/api/translate-diagnosis", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            diagnosis: activeScan.diagnosis,
            targetLanguage: nextLang,
            glossary: getGlossaryForLanguage(glossary, nextLang),
          }),
        });
        if (res.ok) {
          const data = (await res.json()) as { diagnosis: ScanDiagnosis };
          const updated: ScanRecord = {
            ...activeScan,
            language: nextLang,
            diagnosis: data.diagnosis,
          };
          setActiveScan(updated);
          setScanHistory((prev) =>
            prev.map((item) => (item.id === updated.id ? updated : item))
          );
        }
      } catch {
        // Keep existing text if translation fails
      } finally {
        setIsTranslating(false);
      }
    }
  };

  const handleSelectDemoSample = (sample: DemoSampleItem) => {
    setScanError(null);
    setRescanTarget(null);
    setActiveDemoId(sample.id);
    setActiveCodexId(null);
    const demoRecord: ScanRecord = {
      id: `demo_${sample.id}`,
      timestamp: new Date().toISOString(),
      sectorId: sample.sectorId,
      cropSelected: sample.crop,
      language,
      source: "demo",
      isDemo: true,
      imageDataUrl: sample.svgPreview,
      diagnosis: sample.buildDiagnosis(language),
      status: "unresolved",
    };
    setActiveScan(demoRecord);
  };

  const handleLoadCodexProtocol = (protocol: CodexProtocol) => {
    setScanError(null);
    setActiveCodexId(protocol.id);
    setActiveDemoId(null);
    const codexRecord: ScanRecord = {
      id: `codex_${protocol.id}_${Date.now()}`,
      timestamp: new Date().toISOString(),
      sectorId: sectorId.trim() || "SEC-A1",
      cropSelected: protocol.crop,
      language,
      source: "codex",
      isDemo: false,
      diagnosis: codexToDiagnosis(protocol, language),
      status: "unresolved",
    };
    setActiveScan(codexRecord);
    setActiveTab("sync");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleMarkTreated = (id: string, treatedAreaHa: number) => {
    const now = new Date().toISOString();
    const treater = planTier === "PRO" ? activeWorker : null;
    setScanHistory((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              status: "treated",
              treatedAt: now,
              treatedAreaHa,
              treatedByWorkerId: treater?.id,
              treatedByName: treater?.name,
            }
          : item
      )
    );
    if (activeScan?.id === id) {
      setActiveScan((prev) =>
        prev
          ? {
              ...prev,
              status: "treated",
              treatedAt: now,
              treatedAreaHa,
              treatedByWorkerId: treater?.id,
              treatedByName: treater?.name,
            }
          : null
      );
    }
  };

  const handleStartRescan = (record: ScanRecord) => {
    setRescanTarget(record);
    setSectorId(record.sectorId);
    const matchCrop =
      record.cropSelected !== "Auto" ? record.cropSelected : "Auto";
    setCropSelected(matchCrop);
    setActiveTab("scanner");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleReportTranslation = (
    scanId: string,
    problemName: string,
    note: string
  ) => {
    const entry: TranslationFeedback = {
      id: `fb_${Date.now()}`,
      timestamp: new Date().toISOString(),
      language,
      scanId,
      problemName,
      note,
    };
    setFeedbackLog((prev) => [entry, ...prev]);
  };

  const openScanRecord = (record: ScanRecord) => {
    setActiveDemoId(null);
    setActiveCodexId(null);
    setActiveScan(record);
    setActiveTab("scanner");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (!onboarded || showAuthOverlay) {
    return (
      <AuthScreen
        language={language}
        initialProfile={localProfile}
        onChangeLanguage={(code) => void handleSelectLanguage(code)}
        onComplete={handleAuthComplete}
        onClose={onboarded ? () => setShowAuthOverlay(false) : undefined}
      />
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#070d0a] text-emerald-50">
      <header className="sticky top-0 z-30 border-b border-emerald-900/60 bg-[#070d0a]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-500/40 bg-emerald-950/70">
                <Sprout className="h-5 w-5 text-emerald-400" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="font-display text-base font-bold tracking-tight text-emerald-50">
                    BEE v2.4
                  </h1>
                  <span className="rounded bg-emerald-950/90 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-300 border border-emerald-800/70">
                    {t.appSubtitle}
                  </span>
                </div>
                <p className="font-mono text-[11px] text-emerald-300/75">
                  Botanical Edge Engine · Optical Spray Intelligence
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 lg:hidden">
              {isOnline ? (
                <span className="inline-flex items-center gap-1 rounded-md border border-emerald-700/60 bg-emerald-950/60 px-2 py-1 font-mono text-[10px] font-semibold text-emerald-300">
                  <Wifi className="h-3 w-3 text-emerald-400" />
                  {t.onlineLabel}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-md border border-amber-500/50 bg-amber-950/50 px-2 py-1 font-mono text-[10px] font-semibold text-amber-300">
                  <WifiOff className="h-3 w-3 text-amber-400" />
                  {t.offlineLabel}
                </span>
              )}
              {offlineReady && (
                <span className="inline-flex items-center gap-1 rounded-md border border-emerald-700/60 bg-[#0d1712] px-2 py-1 font-mono text-[10px] font-semibold text-emerald-300">
                  <CheckCircle2 className="h-3 w-3 text-emerald-400" />
                  {t.offlineReadyLabel}
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <PWAInstallButton language={language} variant="header" />

            <span className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-emerald-800/80 bg-[#0d1712] px-2.5 py-1.5 font-mono text-[11px] font-semibold text-emerald-300 whitespace-nowrap">
              <HardDrive className="h-3.5 w-3.5 text-emerald-400" />
              Saved on this phone
            </span>

            <button
              type="button"
              onClick={() => setAccountModalOpen(true)}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-emerald-700/80 bg-[#0d1712] px-3 py-1.5 text-xs font-semibold text-emerald-100 hover:bg-emerald-950 whitespace-nowrap"
            >
              <UserCircle2 className="h-3.5 w-3.5 text-emerald-400" />
              <span>
                {localProfile?.name
                  ? `${localProfile.name}${localProfile.role === "BUYER" ? " · Buyer" : ""}`
                  : "Profile"}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setStorageModalOpen(true)}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-emerald-800/80 bg-[#0d1712] px-3 py-1.5 font-mono text-[11px] font-semibold text-emerald-200 hover:bg-emerald-950 whitespace-nowrap"
            >
              <HardDrive className="h-3.5 w-3.5 text-emerald-400" />
              <span>{t.storageManagerBtn}</span>
            </button>

            <button
              type="button"
              onClick={() => openUpgradeModal()}
              className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-[11px] font-bold transition-colors whitespace-nowrap ${
                planTier === "PRO"
                  ? "border-emerald-400/70 bg-emerald-500/20 text-emerald-200 hover:bg-emerald-500/30"
                  : "border-amber-500/50 bg-amber-950/35 text-amber-200 hover:bg-amber-950/60"
              }`}
            >
              <Sparkles
                className={`h-3.5 w-3.5 ${
                  planTier === "PRO" ? "text-emerald-400" : "text-amber-400"
                }`}
              />
              <span>
                {planTier === "PRO"
                  ? t.planProLabel
                  : `${t.planFreeLabel} · ${t.upgradeToProBtn}`}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setGlossaryOpen(true)}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-emerald-800/80 bg-[#0d1712] px-3 py-1.5 text-xs font-medium text-emerald-200 hover:bg-emerald-950 whitespace-nowrap"
            >
              <BookMarked className="h-3.5 w-3.5 text-emerald-400" />
              <span>{t.glossaryBtn}</span>
            </button>

            <div
              role="group"
              aria-label="Language selector"
              className="inline-flex items-center rounded-lg border border-emerald-900/70 bg-[#0d1712] p-0.5"
            >
              {(["EN", "YO", "IG", "HA"] as const).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => void handleSelectLanguage(code)}
                  className={`min-h-[32px] rounded-md px-2.5 py-1 font-mono text-[11px] font-bold transition-colors ${
                    language === code
                      ? "bg-emerald-500 text-slate-950"
                      : "text-emerald-300/80 hover:text-emerald-100"
                  }`}
                >
                  {code}
                </button>
              ))}
            </div>

            <div className="hidden lg:flex items-center gap-1.5">
              {isOnline ? (
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-800/70 bg-[#0d1712] px-2.5 py-1.5 font-mono text-[11px] font-semibold text-emerald-300">
                  <Wifi className="h-3.5 w-3.5 text-emerald-400" />
                  {t.onlineLabel}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-950/40 px-2.5 py-1.5 font-mono text-[11px] font-semibold text-amber-300">
                  <WifiOff className="h-3.5 w-3.5 text-amber-400" />
                  {t.offlineLabel}
                </span>
              )}
              {offlineReady && (
                <span className="inline-flex items-center gap-1 rounded-lg border border-emerald-800/70 bg-[#0d1712] px-2 py-1.5 font-mono text-[11px] font-semibold text-emerald-300">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                  {t.offlineReadyLabel}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Inner Screen Header (Back + Home + Large Title) */}
        {activeTab !== "home" && activeTab !== "buyerhome" && (() => {
          const nc = NAV_COPY[language];
          const extraTitleMap: Partial<Record<ActiveTab, string>> = {
            browseharvests: "Browse harvests",
            buyrequests: "Buy requests",
            orders: "My orders",
            postrequest: "Post a buy request",
          };
          const headerTitle =
            extraTitleMap[activeTab] ||
            nc.tiles[
              (activeTab === "scanner" ||
              activeTab === "sync" ||
              activeTab === "biolog" ||
              activeTab === "farmmap" ||
              activeTab === "sell" ||
              activeTab === "croprecord" ||
              activeTab === "records" ||
              activeTab === "askbee"
                ? activeTab
                : "scanner") as NavTileKey
            ].title;
          return (
            <div className="border-t border-emerald-900/60 bg-[#09110d]">
              <div className="mx-auto flex max-w-7xl items-center gap-2.5 px-4 py-2.5 sm:px-6">
                <button
                  type="button"
                  onClick={handleGoBack}
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-emerald-800 bg-[#0d1712] px-3 text-sm font-bold text-emerald-100 hover:bg-emerald-950 shrink-0"
                >
                  <ArrowLeft className="h-4 w-4 text-emerald-400" />
                  <span>{nc.backBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    navigateTo(
                      localProfile?.role === "BUYER" ? "buyerhome" : "home"
                    )
                  }
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-emerald-800 bg-[#0d1712] px-3 text-sm font-bold text-emerald-100 hover:bg-emerald-950 shrink-0"
                >
                  <Home className="h-4 w-4 text-emerald-400" />
                  <span>{nc.homeBtn}</span>
                </button>
                <h2 className="min-w-0 truncate font-display text-lg sm:text-xl font-bold text-emerald-50">
                  {headerTitle}
                </h2>
              </div>
            </div>
          );
        })()}
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 space-y-4 px-4 py-5 pb-28 sm:px-6">
        <PWAInstallButton language={language} variant="banner" />

        {syncNotification && (
          <div
            role="status"
            className="flex items-center justify-between gap-3 rounded-xl border border-emerald-500/50 bg-emerald-950/50 px-4 py-3 text-xs font-semibold text-emerald-100"
          >
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
              <span>{syncNotification}</span>
            </div>
            <button
              type="button"
              onClick={() => setSyncNotification(null)}
              aria-label={t.closeBtn}
              className="rounded-lg border border-emerald-800 bg-[#070d0a] p-1 text-emerald-300 hover:bg-emerald-950"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {activeTab === "home" && (() => {
          const cropUsage = getRecordUsage("crop");
          const farmUsage = getRecordUsage("farm");
          return (
            <HomeHub
              language={language}
              planTier={planTier}
              weeklyScansRemaining={freeScansRemaining}
              weeklyScansLimit={effectiveWeeklyScanLimit}
              cropRecordsRemaining={cropUsage.remaining}
              cropRecordsLimit={cropUsage.limit}
              farmRecordsRemaining={farmUsage.remaining}
              farmRecordsLimit={farmUsage.limit}
              unreadMatchCount={pendingIncomingRequestCount}
              isAdmin={false}
              onOpenTour={() => setTourOpen(true)}
              onSelectTile={(tile) => {
                if (tile === "account") {
                  setAccountModalOpen(true);
                  return;
                }
                if (tile === "buyers") {
                  navigateTo("browseharvests");
                  return;
                }
                if (tile === "codex") {
                  navigateTo("sync");
                  window.setTimeout(() => {
                    document
                      .getElementById("crop-problem-codex-section")
                      ?.scrollIntoView({ behavior: "smooth" });
                  }, 120);
                  return;
                }
                if (tile === "admin") {
                  navigateTo("buyrequests");
                  return;
                }
                navigateTo(tile as ActiveTab);
              }}
            />
          );
        })()}

        {activeTab === "buyerhome" && (
          <BuyerHomeHub
            profile={localProfile}
            availableHarvestCount={
              SAMPLE_HARVEST_LISTINGS.length +
              harvestListings.filter((l) => l.status !== "sold").length
            }
            requestCount={buyRequests.length}
            orderCount={orders.length}
            onSelectTile={(tile) => {
              if (tile === "profile") {
                setAccountModalOpen(true);
                return;
              }
              navigateTo(tile);
            }}
          />
        )}

        {activeTab === "scanner" && (
          <OpticalScannerTab
            language={language}
            isOnline={isOnline}
            planTier={planTier}
            freeScansRemaining={freeScansRemaining}
            weeklyResetDate={normalizedWeekly.resetDate}
            familyAllowanceEnabled={familyScanEnabled}
            onEnableFamilyAllowance={handleEnableFamilyScanAllowance}
            modelInfo={modelInfo}
            pauseSyncOnMobileData={pauseSyncOnMobileData}
            onOpenUpgrade={openUpgradeModal}
            onOpenStorage={() => setStorageModalOpen(true)}
            workers={workers}
            activeWorkerId={activeWorkerId}
            onChangeActiveWorkerId={setActiveWorkerId}
            cropSelected={cropSelected}
            onChangeCrop={setCropSelected}
            sectorId={sectorId}
            onChangeSectorId={setSectorId}
            activeScan={activeScan}
            rescanTarget={rescanTarget}
            onCancelRescan={() => setRescanTarget(null)}
            isAnalyzing={isAnalyzing}
            isTranslating={isTranslating}
            scanError={scanError}
            onClearError={() => setScanError(null)}
            queuedScans={queuedScans}
            isSyncingQueue={false}
            onSyncQueue={() => undefined}
            onAnalyzeImage={handleAnalyzeImage}
            onSelectDemoSample={handleSelectDemoSample}
            onGoToMixSync={() => {
              setActiveTab("sync");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            onGoToCodex={() => {
              setActiveTab("sync");
              setTimeout(() => {
                document
                  .getElementById("crop-problem-codex-section")
                  ?.scrollIntoView({ behavior: "smooth" });
              }, 80);
            }}
            onGoToBioLog={() => {
              setActiveTab("biolog");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            onGoToSymptomMatcher={handleGoToSymptomMatcher}
            farmContext={farmContext}
            glossary={glossary}
            onReportTranslation={handleReportTranslation}
          />
        )}

        {activeTab === "sync" && (
          <MixSyncTab
            language={language}
            isOnline={isOnline}
            activeScan={activeScan}
            farmContext={farmContext}
            onChangeFarmContext={setFarmContext}
            onLoadCodexProtocol={handleLoadCodexProtocol}
            glossary={glossary}
            onReportTranslation={handleReportTranslation}
          />
        )}

        {activeTab === "biolog" && (
          <SectorBioLogTab
            language={language}
            scans={scanHistory}
            totalFarmAreaHa={farmContext.farmAreaHa}
            defaultSectorAreaHa={farmContext.sectorAreaHa}
            onMarkTreated={handleMarkTreated}
            onStartRescan={handleStartRescan}
            onOpenScan={openScanRecord}
            onClearLog={() => {
              setScanHistory([]);
              setRescanTarget(null);
              if (
                activeScan &&
                !activeScan.isDemo &&
                activeScan.source !== "codex"
              ) {
                setActiveScan(null);
              }
            }}
          />
        )}

        {activeTab === "farmmap" && (
          <FarmMapTab
            language={language}
            isOnline={isOnline}
            planTier={planTier}
            onActivateProPreview={() => setPlanTier("PRO")}
            onSwitchToFree={() => setPlanTier("FREE")}
            farms={farms}
            activeFarm={activeFarm}
            onSelectFarm={(id) => {
              setActiveFarmId(id);
              const found = farms.find((f) => f.id === id);
              if (found) {
                setFarmContext((prev) => ({
                  ...prev,
                  farmAreaHa: toHectares(found.totalAreaValue, found.areaUnit),
                }));
              }
            }}
            onCreateFarm={(farm) => {
              setFarms((prev) => [farm, ...prev]);
              setActiveFarmId(farm.id);
              setFarmContext((prev) => ({
                ...prev,
                farmAreaHa: toHectares(farm.totalAreaValue, farm.areaUnit),
              }));
            }}
            onUpdateFarm={(updated) => {
              setFarms((prev) =>
                prev.map((f) => (f.id === updated.id ? updated : f))
              );
            }}
            onDeleteFarm={(farmId) => {
              setFarms((prev) => {
                const remaining = prev.filter((f) => f.id !== farmId);
                if (activeFarmId === farmId && remaining[0]) {
                  setActiveFarmId(remaining[0].id);
                }
                return remaining;
              });
            }}
            scans={scanHistory}
            workers={workers}
            activeWorkerId={activeWorkerId}
            onChangeActiveWorkerId={setActiveWorkerId}
            onAddWorker={(w) => setWorkers((prev) => [...prev, w])}
            onUpdateWorker={(updated) =>
              setWorkers((prev) =>
                prev.map((w) => (w.id === updated.id ? updated : w))
              )
            }
            onRemoveWorker={(id) => {
              setWorkers((prev) => prev.filter((w) => w.id !== id));
              if (activeWorkerId === id) setActiveWorkerId("");
            }}
            onScanSector={(secId, crop) => {
              setSectorId(secId);
              if (crop) setCropSelected(crop);
              setActiveTab("scanner");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            onOpenScan={openScanRecord}
          />
        )}

        {activeTab === "sell" && (
          <SellHarvestTab
            language={language}
            isOnline={isOnline}
            planTier={planTier}
            scans={scanHistory}
            listings={harvestListings}
            onSaveListing={(listing) => {
              setHarvestListings((prev) => [listing, ...prev]);
              setSyncNotification(
                `Listing saved on this phone for ${listing.quantity} ${listing.unit} of ${listing.crop}. Buyers can see it in Browse harvests.`
              );
            }}
            onDeleteListing={(id) =>
              setHarvestListings((prev) => prev.filter((item) => item.id !== id))
            }
            onMarkListingSold={(id, soldPriceNgn, buyerId) =>
              setHarvestListings((prev) =>
                prev.map((item) =>
                  item.id === id
                    ? {
                        ...item,
                        status: "sold",
                        soldPriceNgn,
                        soldToBuyerId: buyerId,
                        soldAt: new Date().toISOString(),
                      }
                    : item
                )
              )
            }
            onToggleFeaturedListing={(id) =>
              setHarvestListings((prev) =>
                prev.map((item) =>
                  item.id === id
                    ? { ...item, isFeatured: !item.isFeatured }
                    : item
                )
              )
            }
            buyerReviews={buyerReviews}
            onAddReview={(review) =>
              setBuyerReviews((prev) => [review, ...prev])
            }
            buyerReports={buyerReports}
            onAddReport={(report) =>
              setBuyerReports((prev) => [report, ...prev])
            }
            groupPools={groupPools}
            onUpdateGroupPools={setGroupPools}
            privacy={harvestPrivacy}
            onUpdatePrivacy={setHarvestPrivacy}
            onDeleteAllHarvestData={() => {
              setHarvestListings([]);
              setBuyerReviews([]);
              setBuyerReports([]);
              setGroupPools(DEFAULT_GROUP_POOLS);
              setHarvestPrivacy(DEFAULT_HARVEST_PRIVACY);
            }}
            onOpenUpgrade={openUpgradeModal}
            onOpenBuyerHub={() => navigateTo("buyrequests")}
          />
        )}

        {activeTab === "croprecord" && (
          <CropRecordTab
            language={language}
            isOnline={isOnline}
            planTier={planTier}
            farms={farms}
            activeFarm={activeFarm}
            scans={scanHistory}
            activeWorker={activeWorker}
            records={cropDossiers}
            onChangeRecords={setCropDossiers}
            onOpenUpgrade={openUpgradeModal}
          />
        )}

        {activeTab === "records" && (
          <FarmRecordsTab
            language={language}
            isOnline={isOnline}
            planTier={planTier}
            farms={farms}
            scans={scanHistory}
            recordsState={farmRecords}
            onChangeRecords={setFarmRecords}
            onResetRecords={() => setFarmRecords(getDefaultRecordsState(farms))}
            onOpenUpgrade={openUpgradeModal}
          />
        )}

        {activeTab === "askbee" && (
          <AskBeeAssistant
            language={language}
            isOnline={isOnline}
            activeScan={activeScan}
            farmContext={farmContext}
            glossary={glossary}
          />
        )}

        {activeTab === "browseharvests" && (
          <BrowseHarvestsTab
            profile={localProfile}
            farmerListings={harvestListings}
            reservedByListingId={reservedByListingId}
            buyRequests={buyRequests}
            onSendBuyRequest={handleCreateBuyRequest}
          />
        )}

        {(activeTab === "buyrequests" ||
          activeTab === "orders" ||
          activeTab === "postrequest") && (
          <BuyRequestsAndOrdersTab
            mode={
              activeTab === "orders"
                ? "orders"
                : activeTab === "postrequest"
                  ? "post"
                  : "requests"
            }
            profile={localProfile}
            requests={buyRequests}
            orders={orders}
            onCreateRequest={handleCreateBuyRequest}
            onAcceptRequest={handleAcceptRequest}
            onDeclineRequest={handleDeclineRequest}
            onCounterOffer={handleCounterOffer}
            onMarkSeen={handleMarkRequestSeen}
            onMarkOrderCompleted={handleMarkOrderCompleted}
            onSwitchMode={(m) =>
              navigateTo(
                m === "orders"
                  ? "orders"
                  : m === "post"
                    ? "postrequest"
                    : "buyrequests"
              )
            }
          />
        )}
      </main>

      {/* Fixed 5-item Bottom Navigation Bar (switches cleanly between Buyer and Farmer mode) */}
      <nav
        aria-label="Bottom navigation"
        className="fixed bottom-0 left-0 right-0 z-40 border-t border-emerald-900/90 bg-[#070d0a]/95 backdrop-blur-md"
      >
        <div className="mx-auto grid max-w-2xl grid-cols-5">
          {localProfile?.role === "BUYER"
            ? ([
                { id: "buyerhome", label: "Home", icon: Home, active: activeTab === "buyerhome" },
                { id: "browseharvests", label: "Browse", icon: ShoppingBasket, active: activeTab === "browseharvests" },
                { id: "buyrequests", label: "Requests", icon: ClipboardList, active: activeTab === "buyrequests" || activeTab === "postrequest" },
                { id: "orders", label: "Orders", icon: PackageCheck, active: activeTab === "orders" },
                { id: "profile", label: "Profile", icon: UserCircle2, active: accountModalOpen },
              ] as const).map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      if (item.id === "profile") {
                        setAccountModalOpen(true);
                      } else {
                        navigateTo(item.id);
                      }
                    }}
                    className={`relative flex min-h-[60px] flex-col items-center justify-center gap-1 px-1 py-2 text-[11px] font-bold transition-colors ${
                      item.active
                        ? "text-amber-300"
                        : "text-emerald-200/70 hover:text-emerald-100"
                    }`}
                  >
                    <Icon className="h-5 w-5 shrink-0" />
                    <span className="truncate max-w-full">{item.label}</span>
                    {item.active && (
                      <span className="absolute bottom-0 left-3 right-3 h-0.5 rounded-full bg-amber-400" />
                    )}
                  </button>
                );
              })
            : ([
                { id: "home", label: NAV_COPY[language].bottomHome, icon: Home, active: activeTab === "home" },
                { id: "scanner", label: NAV_COPY[language].bottomScan, icon: ScanLine, active: activeTab === "scanner" },
                { id: "records", label: NAV_COPY[language].bottomRecords, icon: BookOpen, active: activeTab === "records" || activeTab === "croprecord" },
                { id: "sell", label: NAV_COPY[language].bottomSell, icon: ShoppingBag, active: activeTab === "sell" || activeTab === "buyrequests" || activeTab === "orders" },
                { id: "more", label: NAV_COPY[language].bottomMore, icon: MoreHorizontal, active: moreMenuOpen },
              ] as const).map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      if (item.id === "more") {
                        setMoreMenuOpen((v) => !v);
                      } else {
                        navigateTo(item.id);
                      }
                    }}
                    className={`relative flex min-h-[60px] flex-col items-center justify-center gap-1 px-1 py-2 text-[11px] font-bold transition-colors ${
                      item.active
                        ? "text-emerald-300"
                        : "text-emerald-200/70 hover:text-emerald-100"
                    }`}
                  >
                    <Icon className="h-5 w-5 shrink-0" />
                    <span className="truncate max-w-full">{item.label}</span>
                    {item.id === "sell" && pendingIncomingRequestCount > 0 && (
                      <span className="absolute right-3 top-1.5 h-2 w-2 rounded-full bg-amber-400" />
                    )}
                    {item.active && (
                      <span className="absolute bottom-0 left-3 right-3 h-0.5 rounded-full bg-emerald-400" />
                    )}
                  </button>
                );
              })}
        </div>
      </nav>

      {/* More Tools Drawer / Sheet */}
      {moreMenuOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={NAV_COPY[language].moreTitle}
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 backdrop-blur-sm"
          onClick={() => setMoreMenuOpen(false)}
        >
          <div
            className="w-full max-w-2xl max-h-[82vh] overflow-y-auto rounded-t-3xl border-t border-emerald-700/80 bg-[#0d1712] p-5 pb-8 space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-emerald-900">
              <h2 className="font-display text-lg font-bold text-emerald-50">
                {NAV_COPY[language].moreTitle}
              </h2>
              <button
                type="button"
                onClick={() => setMoreMenuOpen(false)}
                className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-emerald-800 bg-[#070d0a] px-3 text-xs font-bold text-emerald-100"
              >
                <X className="h-4 w-4" />
                {NAV_COPY[language].closeBtn}
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => navigateTo("buyrequests")}
                className="flex min-h-[60px] items-start gap-3 rounded-xl border border-amber-500/50 bg-amber-950/25 p-3 text-left hover:bg-amber-950/45"
              >
                <ClipboardList className="h-5 w-5 text-amber-300 shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <div className="text-sm font-bold text-emerald-50 flex items-center gap-1.5">
                    <span>Buy requests & orders</span>
                    {pendingIncomingRequestCount > 0 && (
                      <span className="rounded bg-amber-400 px-1.5 py-0.5 text-[10px] font-bold text-slate-950">
                        {pendingIncomingRequestCount}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-emerald-200/80 mt-0.5">
                    Accept, decline, or counter buyer offers and track orders.
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => navigateTo("browseharvests")}
                className="flex min-h-[60px] items-start gap-3 rounded-xl border border-emerald-900 bg-[#070d0a] p-3 text-left hover:border-emerald-600"
              >
                <ShoppingBasket className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <div className="text-sm font-bold text-emerald-50">
                    Browse harvests
                  </div>
                  <p className="text-xs text-emerald-200/80 mt-0.5">
                    See sample listings and harvests posted on this phone.
                  </p>
                </div>
              </button>

              {([
                { key: "sync", icon: FlaskConical },
                { key: "biolog", icon: ClipboardList },
                { key: "farmmap", icon: MapIcon },
                { key: "croprecord", icon: Sprout },
                { key: "askbee", icon: Mic },
                { key: "codex", icon: MessageSquare },
                { key: "account", icon: UserCircle2 },
              ] as Array<{ key: NavTileKey; icon: React.ComponentType<{ className?: string }> }>).map(({ key, icon: Icon }) => {
                const info = NAV_COPY[language].tiles[key];
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      setMoreMenuOpen(false);
                      if (key === "account") {
                        setAccountModalOpen(true);
                        return;
                      }
                      if (key === "codex") {
                        navigateTo("sync");
                        window.setTimeout(() => {
                          document
                            .getElementById("crop-problem-codex-section")
                            ?.scrollIntoView({ behavior: "smooth" });
                        }, 120);
                        return;
                      }
                      navigateTo(key as ActiveTab);
                    }}
                    className="flex min-h-[60px] items-start gap-3 rounded-xl border border-emerald-900 bg-[#070d0a] p-3 text-left hover:border-emerald-600"
                  >
                    <Icon className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-emerald-50 flex items-center gap-1.5">
                        <span>{info.title}</span>
                        {key === "farmmap" && planTier === "FREE" && (
                          <span className="inline-flex items-center gap-0.5 rounded border border-amber-400/60 bg-amber-950/60 px-1.5 py-0.5 text-[10px] font-bold text-amber-200">
                            <Lock className="h-2.5 w-2.5" /> PRO
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-emerald-200/80 mt-0.5">{info.desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      <WelcomeTourModal
        open={tourOpen}
        language={language}
        onClose={handleCloseTour}
      />

      {upgradeModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/80 p-4 sm:p-6"
        >
          <div className="my-4 w-full max-w-4xl">
            <UpgradePanel
              language={language}
              planTier={planTier}
              reasonMessage={upgradeReason}
              onActivateProPreview={() => setPlanTier("PRO")}
              onSwitchToFree={() => setPlanTier("FREE")}
              onClose={() => setUpgradeModalOpen(false)}
              isModal
            />
          </div>
        </div>
      )}

      <GlossaryModal
        open={glossaryOpen}
        onClose={() => setGlossaryOpen(false)}
        language={language}
        glossary={glossary}
        onUpdateGlossary={setGlossary}
        onResetGlossary={() => setGlossary(cloneDefaultGlossary())}
        feedbackLog={feedbackLog}
      />

      <OfflineStorageModal
        open={storageModalOpen}
        onClose={() => setStorageModalOpen(false)}
        language={language}
        isOnline={isOnline}
        offlineReady={offlineReady}
        planTier={planTier}
        weeklyTracker={normalizedWeekly}
        storageInfo={storageInfo}
        queuedScans={queuedScans}
        isSyncingQueue={false}
        pauseSyncOnMobileData={pauseSyncOnMobileData}
        onTogglePauseMobileData={setPauseSyncOnMobileData}
        onSyncQueueNow={() => undefined}
        onClearOldPhotos={handleClearOldPhotos}
        photosClearedNotice={photosClearedNotice}
        modelInfo={modelInfo}
        onRecheckModel={() => void probeOfflineModel().then(setModelInfo)}
      />

      <AccountModal
        open={accountModalOpen}
        onClose={() => setAccountModalOpen(false)}
        language={language}
        onChangeLanguage={(code) => void handleSelectLanguage(code)}
        profile={localProfile}
        onSaveProfile={handleSaveLocalProfile}
        onSignOut={handleSignOut}
        onExportJson={handleExportJson}
        onImportJsonFile={handleImportJsonFile}
      />
    </div>
  );
}
