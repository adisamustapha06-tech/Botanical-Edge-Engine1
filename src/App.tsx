import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  BookMarked,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  Cloud,
  CloudOff,
  FlaskConical,
  HardDrive,
  Home,
  Lock,
  Map as MapIcon,
  MessageSquare,
  Mic,
  MoreHorizontal,
  RefreshCw,
  ScanLine,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Sprout,
  Store,
  UserCircle2,
  Wifi,
  WifiOff,
  X,
} from "lucide-react";
import { deleteUser, onAuthStateChanged, signOut, type User } from "firebase/auth";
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
import { BuyerHubTab } from "./components/BuyerHubTab";
import { AdminBuyersTab } from "./components/AdminBuyersTab";
import type {
  AccountRole,
  BuyerAccountProfile,
  BuyRequest,
  MatchNotification,
  PublicHarvestListing,
} from "./types/buyer";
import {
  fetchBuyerProfile,
  isVerifiedAdmin,
  listAllBuyerProfiles,
  listMyNotifications,
  listOpenBuyRequests,
  listPublicHarvestListings,
  markNotificationRead,
  matchBuyersForListing,
  maybeSendBrowserNotification,
  publishHarvestListingPublicly,
  saveBuyerProfile,
  sendMatchNotification,
} from "./utils/buyerMatching";
import { auth, getAuthBearerHeader, mapAuthError } from "./utils/firebase";
import { clearDeviceBiometric } from "./utils/deviceLock";
import {
  deleteAllUserCloudData,
  fetchServerBillingStatus,
  fetchUserProfile,
  mergeArraysNewestWins,
  pullSnapshotFromCloud,
  pushSnapshotToCloud,
  saveUserProfile,
  type FullBeeCloudSnapshot,
  type ServerBillingStatus,
  type UserAccountProfile,
} from "./utils/cloudSync";
import { AUTH_COPY } from "./data/authI18n";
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
  | "scanner"
  | "sync"
  | "biolog"
  | "farmmap"
  | "sell"
  | "croprecord"
  | "records"
  | "askbee"
  | "buyers"
  | "admin";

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
const STORAGE_GUEST_MODE_KEY = "bee_v24_guest_mode_v1";
const STORAGE_USER_PROFILE_KEY = "bee_v24_user_profile_cache_v1";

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

  // Live buyer directory, buy requests, public listings & notifications
  const [buyerProfile, setBuyerProfile] = useState<BuyerAccountProfile | null>(null);
  const [allBuyerProfiles, setAllBuyerProfiles] = useState<BuyerAccountProfile[]>([]);
  const [allBuyRequests, setAllBuyRequests] = useState<BuyRequest[]>([]);
  const [publicListings, setPublicListings] = useState<PublicHarvestListing[]>([]);
  const [matchNotifications, setMatchNotifications] = useState<MatchNotification[]>([]);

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
    setTabHistory((prev) => {
      if (prev.length === 0) {
        setActiveTab("home");
        return [];
      }
      const next = prev[prev.length - 1];
      setActiveTab(next);
      return prev.slice(0, -1);
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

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
  const [isSyncingQueue, setIsSyncingQueue] = useState<boolean>(false);
  const [scanError, setScanError] = useState<string | null>(null);
  const retryTimerRef = useRef<number | null>(null);

  // Firebase Auth & Cloud Sync state
  const [authReady, setAuthReady] = useState<boolean>(false);
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [guestMode, setGuestMode] = useState<boolean>(() =>
    loadJson<boolean>(STORAGE_GUEST_MODE_KEY, false)
  );
  const [showAuthOverlay, setShowAuthOverlay] = useState<boolean>(false);
  const [accountModalOpen, setAccountModalOpen] = useState<boolean>(false);
  const [userProfile, setUserProfile] = useState<UserAccountProfile | null>(() =>
    loadJson<UserAccountProfile | null>(STORAGE_USER_PROFILE_KEY, null)
  );
  const [billingStatus, setBillingStatus] =
    useState<ServerBillingStatus | null>(null);
  const [cloudSyncStatus, setCloudSyncStatus] = useState<
    "saved" | "saving" | "waiting" | "local"
  >("local");
  const [pendingMigrationUser, setPendingMigrationUser] = useState<User | null>(
    null
  );
  const [migrationBusy, setMigrationBusy] = useState<boolean>(false);
  const hasPulledForUidRef = useRef<string | null>(null);
  const syncTimerRef = useRef<number | null>(null);

  const t = UI_COPY[language];
  const ac = AUTH_COPY[language];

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
  const isAdminUser = isVerifiedAdmin(authUser);
  const unreadMatchCount = matchNotifications.filter((n) => !n.read).length;

  const refreshBuyerData = useCallback(async () => {
    if (!authUser) return;
    try {
      const [myBp, buyers, reqs, pubListings, notifs] = await Promise.all([
        fetchBuyerProfile(authUser.uid),
        listAllBuyerProfiles(),
        listOpenBuyRequests(),
        listPublicHarvestListings(),
        listMyNotifications(authUser.uid),
      ]);
      setBuyerProfile(myBp);
      setAllBuyerProfiles(buyers);
      setAllBuyRequests(reqs);
      setPublicListings(pubListings);
      setMatchNotifications(notifs);
    } catch {
      // Offline fallback handled inside buyerMatching helpers
    }
  }, [authUser]);

  useEffect(() => {
    if (authUser && isOnline) {
      void refreshBuyerData();
    }
  }, [authUser, isOnline, refreshBuyerData]);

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

  // Build current full snapshot for cloud sync / exports
  const buildCloudSnapshot = useCallback(
    (): FullBeeCloudSnapshot => ({
      scans: scanHistory,
      cropDossiers,
      farms,
      workers,
      harvestListings,
      farmRecords,
      glossary,
      feedbackLog,
      buyerReviews,
      buyerReports,
      groupPools,
      harvestPrivacy,
      farmContext,
      language,
      weeklyScanTracker: normalizedWeekly,
    }),
    [
      scanHistory,
      cropDossiers,
      farms,
      workers,
      harvestListings,
      farmRecords,
      glossary,
      feedbackLog,
      buyerReviews,
      buyerReports,
      groupPools,
      harvestPrivacy,
      farmContext,
      language,
      normalizedWeekly,
    ]
  );

  // Merge remote cloud snapshot into local state (newest wins, never lose entries)
  const mergeCloudSnapshotIntoState = useCallback(
    (cloud: Partial<FullBeeCloudSnapshot>) => {
      if (cloud.scans && cloud.scans.length > 0) {
        setScanHistory((prev) => {
          const merged = mergeArraysNewestWins(prev, cloud.scans || []);
          setActiveScan((cur) => cur || merged[0] || null);
          return merged;
        });
      }
      if (cloud.cropDossiers && cloud.cropDossiers.length > 0) {
        setCropDossiers((prev) =>
          mergeArraysNewestWins(prev, cloud.cropDossiers || [])
        );
      }
      if (cloud.farms && cloud.farms.length > 0) {
        setFarms((prev) => mergeArraysNewestWins(prev, cloud.farms || []));
      }
      if (cloud.workers && cloud.workers.length > 0) {
        setWorkers((prev) => mergeArraysNewestWins(prev, cloud.workers || []));
      }
      if (cloud.harvestListings && cloud.harvestListings.length > 0) {
        setHarvestListings((prev) =>
          mergeArraysNewestWins(prev, cloud.harvestListings || [])
        );
      }
      if (cloud.farmRecords) {
        setFarmRecords((prev) => ({
          ...cloud.farmRecords!,
          cropCycles: mergeArraysNewestWins(
            prev.cropCycles,
            cloud.farmRecords!.cropCycles || []
          ),
          treatments: mergeArraysNewestWins(
            prev.treatments,
            cloud.farmRecords!.treatments || []
          ),
          plotHistory: mergeArraysNewestWins(
            prev.plotHistory,
            cloud.farmRecords!.plotHistory || []
          ),
          soilRecords: mergeArraysNewestWins(
            prev.soilRecords,
            cloud.farmRecords!.soilRecords || []
          ),
          inputs: mergeArraysNewestWins(
            prev.inputs,
            cloud.farmRecords!.inputs || []
          ),
          moneyRecords: mergeArraysNewestWins(
            prev.moneyRecords,
            cloud.farmRecords!.moneyRecords || []
          ),
          loans: mergeArraysNewestWins(
            prev.loans,
            cloud.farmRecords!.loans || []
          ),
          labourTasks: mergeArraysNewestWins(
            prev.labourTasks,
            cloud.farmRecords!.labourTasks || []
          ),
          equipment: mergeArraysNewestWins(
            prev.equipment,
            cloud.farmRecords!.equipment || []
          ),
          weatherEvents: mergeArraysNewestWins(
            prev.weatherEvents,
            cloud.farmRecords!.weatherEvents || []
          ),
          livestock: mergeArraysNewestWins(
            prev.livestock,
            cloud.farmRecords!.livestock || []
          ),
        }));
      }
      if (cloud.glossary) setGlossary(cloud.glossary);
      if (cloud.feedbackLog && cloud.feedbackLog.length > 0) {
        setFeedbackLog((prev) =>
          mergeArraysNewestWins(prev, cloud.feedbackLog || [])
        );
      }
      if (cloud.buyerReviews && cloud.buyerReviews.length > 0) {
        setBuyerReviews((prev) =>
          mergeArraysNewestWins(prev, cloud.buyerReviews || [])
        );
      }
      if (cloud.buyerReports && cloud.buyerReports.length > 0) {
        setBuyerReports((prev) =>
          mergeArraysNewestWins(prev, cloud.buyerReports || [])
        );
      }
      if (cloud.groupPools && cloud.groupPools.length > 0) {
        setGroupPools((prev) =>
          mergeArraysNewestWins(prev, cloud.groupPools || [])
        );
      }
      if (cloud.harvestPrivacy) setHarvestPrivacy(cloud.harvestPrivacy);
      if (cloud.farmContext) setFarmContext(cloud.farmContext);
      if (cloud.language) setLanguage(cloud.language);
      if (cloud.weeklyScanTracker) {
        setWeeklyScanTracker((prev) => {
          const localNorm = normalizeWeeklyTracker(prev);
          const remoteNorm = normalizeWeeklyTracker(cloud.weeklyScanTracker!);
          if (localNorm.weekStartDate === remoteNorm.weekStartDate) {
            const best = {
              ...localNorm,
              count: Math.max(localNorm.count, remoteNorm.count),
            };
            saveWeeklyTrackerSync(best);
            return best;
          }
          const newest =
            localNorm.weekStartDate > remoteNorm.weekStartDate
              ? localNorm
              : remoteNorm;
          saveWeeklyTrackerSync(newest);
          return newest;
        });
      }
    },
    []
  );

  // Firebase Auth listener — keeps user signed in between visits (including offline)
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setAuthUser(user);
      setAuthReady(true);
      if (!user) {
        setCloudSyncStatus("local");
        setBillingStatus(null);
        hasPulledForUidRef.current = null;
      } else {
        setShowAuthOverlay(false);
        try {
          localStorage.setItem(STORAGE_GUEST_MODE_KEY, JSON.stringify(false));
        } catch {
          // Ignore
        }
        setGuestMode(false);
      }
    });
    return unsubscribe;
  }, []);

  // Hydrate profile, server billing status, and cloud records on sign-in
  useEffect(() => {
    if (!authReady || !dbHydrated || !authUser) return;
    if (hasPulledForUidRef.current === authUser.uid) return;
    hasPulledForUidRef.current = authUser.uid;

    let cancelled = false;
    async function syncOnSignIn(user: User) {
      if (!isOnline) {
        setCloudSyncStatus("waiting");
        return;
      }
      setCloudSyncStatus("saving");
      try {
        const [remoteProfile, remoteBilling, cloudData] = await Promise.all([
          fetchUserProfile(user.uid),
          fetchServerBillingStatus(user.uid),
          pullSnapshotFromCloud(user.uid),
        ]);
        if (cancelled) return;

        if (remoteProfile) {
          setUserProfile(remoteProfile);
          try {
            localStorage.setItem(
              STORAGE_USER_PROFILE_KEY,
              JSON.stringify(remoteProfile)
            );
          } catch {
            // Ignore
          }
          if (remoteProfile.familyFarm) {
            grantFamilyFarmAllowance("crop");
            grantFamilyFarmAllowance("farm");
          }
          setLanguage(remoteProfile.language);
        } else {
          const freshProfile: UserAccountProfile = {
            ownerId: user.uid,
            name: user.displayName || "",
            phone: user.phoneNumber || "",
            email: user.email || "",
            language,
            farmLocation: "",
            farmSize: "",
            familyFarm: false,
            syncWifiOnly: pauseSyncOnMobileData,
            privacyAccepted: true,
            privacyAcceptedAt: new Date().toISOString(),
          };
          setUserProfile(freshProfile);
          try {
            localStorage.setItem(
              STORAGE_USER_PROFILE_KEY,
              JSON.stringify(freshProfile)
            );
          } catch {
            // Ignore
          }
          void saveUserProfile(freshProfile).catch(() => {
            // Will retry when online
          });
        }

        if (remoteBilling) {
          setBillingStatus(remoteBilling);
          // Respect server-controlled plan when active and unexpired
          const expired =
            remoteBilling.planExpiresAt &&
            Date.parse(remoteBilling.planExpiresAt) < Date.now();
          setPlanTier(remoteBilling.plan === "PRO" && !expired ? "PRO" : "FREE");
          if (remoteBilling.weeklyScanWeekStart) {
            setWeeklyScanTracker((prev) => {
              const localNorm = normalizeWeeklyTracker(prev);
              if (localNorm.weekStartDate === remoteBilling.weeklyScanWeekStart) {
                const merged = {
                  ...localNorm,
                  count: Math.max(localNorm.count, remoteBilling.weeklyScanCount),
                };
                saveWeeklyTrackerSync(merged);
                return merged;
              }
              return localNorm;
            });
          }
        }

        const hasLocalData =
          scanHistory.length > 0 ||
          cropDossiers.length > 0 ||
          harvestListings.length > 0 ||
          farmRecords.cropCycles.length > 0 ||
          farmRecords.moneyRecords.length > 0;
        const hasCloudData =
          (cloudData.scans?.length || 0) > 0 ||
          (cloudData.cropDossiers?.length || 0) > 0 ||
          (cloudData.harvestListings?.length || 0) > 0 ||
          Boolean(cloudData.farmRecords);

        if (hasLocalData && !hasCloudData) {
          setPendingMigrationUser(user);
        } else {
          mergeCloudSnapshotIntoState(cloudData);
        }
        setCloudSyncStatus("saved");
      } catch {
        if (!cancelled) setCloudSyncStatus("waiting");
      }
    }

    void syncOnSignIn(authUser);
    return () => {
      cancelled = true;
    };
  }, [
    authReady,
    dbHydrated,
    authUser,
    isOnline,
    language,
    pauseSyncOnMobileData,
    scanHistory.length,
    cropDossiers.length,
    harvestListings.length,
    farmRecords.cropCycles.length,
    farmRecords.moneyRecords.length,
    mergeCloudSnapshotIntoState,
  ]);

  // Debounced offline-first auto-sync to Firestore
  useEffect(() => {
    if (!authReady || !dbHydrated || !authUser || pendingMigrationUser) return;
    if (!isOnline) {
      setCloudSyncStatus("waiting");
      return;
    }
    const wifiOnly = Boolean(userProfile?.syncWifiOnly || pauseSyncOnMobileData);
    if (wifiOnly && isOnMobileDataConnection()) {
      setCloudSyncStatus("waiting");
      return;
    }
    if (syncTimerRef.current) window.clearTimeout(syncTimerRef.current);
    syncTimerRef.current = window.setTimeout(() => {
      setCloudSyncStatus("saving");
      void pushSnapshotToCloud(authUser.uid, buildCloudSnapshot())
        .then(() => setCloudSyncStatus("saved"))
        .catch(() => setCloudSyncStatus("waiting"));
    }, 2500);
    return () => {
      if (syncTimerRef.current) window.clearTimeout(syncTimerRef.current);
    };
  }, [
    authReady,
    dbHydrated,
    authUser,
    pendingMigrationUser,
    isOnline,
    userProfile?.syncWifiOnly,
    pauseSyncOnMobileData,
    buildCloudSnapshot,
  ]);

  const handleContinueGuest = useCallback(() => {
    setGuestMode(true);
    setShowAuthOverlay(false);
    setCloudSyncStatus("local");
    try {
      localStorage.setItem(STORAGE_GUEST_MODE_KEY, JSON.stringify(true));
    } catch {
      // Ignore
    }
  }, []);

  const handleAuthenticated = useCallback(
    (
      user: User,
      meta: {
        isNewUser: boolean;
        name?: string;
        phone?: string;
        accountRole?: AccountRole;
        buyerProfile?: Omit<
          BuyerAccountProfile,
          "ownerId" | "verified" | "verifiedAt" | "adminNote"
        >;
        privacyAcceptedAt: string;
      }
    ) => {
      setAuthUser(user);
      setGuestMode(false);
      setShowAuthOverlay(false);
      try {
        localStorage.setItem(STORAGE_GUEST_MODE_KEY, JSON.stringify(false));
      } catch {
        // Ignore
      }
      if (meta.isNewUser) {
        const profile: UserAccountProfile = {
          ownerId: user.uid,
          name: meta.name || user.displayName || "",
          phone: meta.phone || user.phoneNumber || "",
          email: user.email || "",
          language,
          farmLocation: "",
          farmSize: "",
          familyFarm: false,
          syncWifiOnly: pauseSyncOnMobileData,
          accountRole: meta.accountRole || "FARMER",
          privacyAccepted: true,
          privacyAcceptedAt: meta.privacyAcceptedAt,
        };
        setUserProfile(profile);
        try {
          localStorage.setItem(
            STORAGE_USER_PROFILE_KEY,
            JSON.stringify(profile)
          );
        } catch {
          // Ignore
        }
        void saveUserProfile(profile).catch(() => {
          setCloudSyncStatus("waiting");
        });
      }
      if (meta.accountRole === "BUYER" && meta.buyerProfile) {
        void saveBuyerProfile(user.uid, meta.buyerProfile)
          .then((saved) => {
            setBuyerProfile(saved);
            setActiveTab("buyers");
          })
          .catch(() => {
            // Non-fatal; Buyer Hub lets them finish saving
            setActiveTab("buyers");
          });
      }
    },
    [language, pauseSyncOnMobileData]
  );

  const handleSaveUserProfile = useCallback(
    async (partial: Partial<UserAccountProfile>) => {
      const next: UserAccountProfile = {
        ownerId: authUser?.uid || userProfile?.ownerId || "local",
        name: partial.name ?? userProfile?.name ?? "",
        phone: partial.phone ?? userProfile?.phone ?? "",
        email: partial.email ?? userProfile?.email ?? authUser?.email ?? "",
        language: partial.language ?? language,
        farmLocation: partial.farmLocation ?? userProfile?.farmLocation ?? "",
        farmSize: partial.farmSize ?? userProfile?.farmSize ?? "",
        familyFarm: partial.familyFarm ?? userProfile?.familyFarm ?? false,
        syncWifiOnly:
          partial.syncWifiOnly ?? userProfile?.syncWifiOnly ?? false,
        privacyAccepted: true,
        privacyAcceptedAt:
          userProfile?.privacyAcceptedAt || new Date().toISOString(),
      };
      setUserProfile(next);
      try {
        localStorage.setItem(STORAGE_USER_PROFILE_KEY, JSON.stringify(next));
      } catch {
        // Ignore
      }
      setPauseSyncOnMobileData(next.syncWifiOnly);
      if (next.familyFarm) {
        enableFamilyScanAllowance();
        setFamilyScanEnabled(true);
        grantFamilyFarmAllowance("crop");
        grantFamilyFarmAllowance("farm");
      }
      if (authUser && isOnline) {
        setCloudSyncStatus("saving");
        try {
          await saveUserProfile(next);
          setCloudSyncStatus("saved");
        } catch {
          setCloudSyncStatus("waiting");
        }
      }
    },
    [authUser, userProfile, language, isOnline]
  );

  const handleMoveLocalRecordsToAccount = useCallback(async () => {
    if (!pendingMigrationUser) return;
    setMigrationBusy(true);
    setCloudSyncStatus("saving");
    try {
      await pushSnapshotToCloud(pendingMigrationUser.uid, buildCloudSnapshot());
      setPendingMigrationUser(null);
      setCloudSyncStatus("saved");
      setSyncNotification(ac.syncSaved);
    } catch {
      setCloudSyncStatus("waiting");
    } finally {
      setMigrationBusy(false);
    }
  }, [pendingMigrationUser, buildCloudSnapshot, ac.syncSaved]);

  const handleSignOut = useCallback(async () => {
    try {
      await signOut(auth);
    } catch {
      // Ignore offline sign-out errors
    }
    setAccountModalOpen(false);
    setGuestMode(true);
    setCloudSyncStatus("local");
    try {
      localStorage.setItem(STORAGE_GUEST_MODE_KEY, JSON.stringify(true));
    } catch {
      // Ignore
    }
  }, []);

  const handleDeleteAccountAndData = useCallback(async (): Promise<string | null> => {
    try {
      if (authUser && isOnline) {
        await deleteAllUserCloudData(authUser.uid);
        await deleteUser(authUser);
      }
      // Clear local device data too
      setScanHistory([]);
      setQueuedScans([]);
      setActiveScan(null);
      setCropDossiers([]);
      setHarvestListings([]);
      setBuyerReviews([]);
      setBuyerReports([]);
      setFarms([buildDefaultFarm()]);
      setWorkers([]);
      setFarmRecords(getDefaultRecordsState([buildDefaultFarm()]));
      setUserProfile(null);
      setBillingStatus(null);
      setGuestMode(false);
      clearDeviceBiometric();
      try {
        localStorage.clear();
      } catch {
        // Ignore
      }
      try {
        indexedDB.deleteDatabase("bee_offline_db_v1");
      } catch {
        // Ignore
      }
      return null;
    } catch (err) {
      return mapAuthError(err, language);
    }
  }, [authUser, isOnline, language]);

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
      const authHeaders = await getAuthBearerHeader();
      const response = await fetch("/api/scan-leaf", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...authHeaders },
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
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || t.errApiFailed);
      }
      return {
        diagnosis: data.diagnosis as ScanDiagnosis,
        recoveryOutcome: data.recoveryOutcome as RecoveryOutcome | undefined,
        recoveryNote: data.recoveryNote as string | undefined,
      };
    },
    [glossary, t.errApiFailed]
  );

  const enqueueOfflinePhoto = useCallback(
    (
      payload: {
        imageBase64: string;
        mimeType: string;
        imageDataUrl: string;
        sizeBytes?: number;
        source: "camera" | "upload";
      },
      cleanSector: string,
      scannerWorker: TeamWorker | null
    ) => {
      const queued: QueuedOfflineScan = {
        id: `q_${Date.now()}`,
        timestamp: new Date().toISOString(),
        sectorId: cleanSector,
        farmId: activeFarm?.id,
        cropSelected,
        language,
        source: payload.source,
        imageBase64: payload.imageBase64,
        mimeType: payload.mimeType,
        imageDataUrl: payload.imageDataUrl,
        sizeBytes: payload.sizeBytes ?? payload.imageDataUrl.length,
        queueStatus: "waiting",
        attempts: 0,
        rescanOfId: rescanTarget?.id,
        scannedByWorkerId: scannerWorker?.id,
        scannedByName: scannerWorker?.name,
      };
      setQueuedScans((prev) => [queued, ...prev]);
    },
    [activeFarm?.id, cropSelected, language, rescanTarget?.id]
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

    const cleanSector = sectorId.trim() || "SEC-01";
    const scannerWorker = planTier === "PRO" ? activeWorker : null;

    if (!navigator.onLine) {
      // Always queue the compressed photo for full Gemini verification when network returns
      enqueueOfflinePhoto(payload, cleanSector, scannerWorker);

      // Run optional swappable on-device model if a trained model adapter is installed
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
              awaitingOnlineSync: true,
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
        } finally {
          setIsAnalyzing(false);
        }
      }

      setScanError(
        `${t.waitingForNetworkLabel}. ${t.errNoInternet}`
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
      // Count ONLY real scans that return a valid diagnosis (never unclear rejections)
      if (
        !result.diagnosis.is_unclear &&
        result.diagnosis.problem_type !== "unclear"
      ) {
        incrementWeeklyRealScanCount(1);
      }
      setRescanTarget(null);
    } catch (err) {
      if (!navigator.onLine || err instanceof TypeError) {
        enqueueOfflinePhoto(payload, cleanSector, scannerWorker);
        setScanError(`${t.waitingForNetworkLabel}. ${t.errNoInternet}`);
      } else {
        setScanError(err instanceof Error ? err.message : t.errApiFailed);
      }
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSyncQueue = useCallback(
    async (manual = false) => {
      if (!navigator.onLine || queuedScans.length === 0 || isSyncingQueue) {
        return;
      }
      if (!manual && pauseSyncOnMobileData && isOnMobileDataConnection()) {
        return;
      }

      setIsSyncingQueue(true);
      setScanError(null);
      setQueuedScans((prev) =>
        prev.map((q) => ({ ...q, queueStatus: "uploading" }))
      );

      const remaining: QueuedOfflineScan[] = [];
      const completed: ScanRecord[] = [];
      const nowMs = Date.now();

      for (const item of queuedScans) {
        if (!manual && item.nextRetryAt && item.nextRetryAt > nowMs) {
          remaining.push({ ...item, queueStatus: "failed" });
          continue;
        }
        try {
          const prior = item.rescanOfId
            ? scanHistory.find((s) => s.id === item.rescanOfId)
            : undefined;
          const result = await sendToVisionApi({
            imageBase64: item.imageBase64,
            mimeType: item.mimeType,
            crop: item.cropSelected,
            sector: item.sectorId,
            lang: language,
            previousDiagnosis: prior?.diagnosis,
          });
          completed.push({
            id: `scan_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            timestamp: item.timestamp,
            sectorId: item.sectorId,
            farmId: item.farmId,
            cropSelected: item.cropSelected,
            language,
            source: item.source,
            isDemo: false,
            imageDataUrl: item.imageDataUrl,
            diagnosis: result.diagnosis,
            status:
              result.diagnosis.is_unclear ||
              result.diagnosis.problem_type === "healthy" ||
              result.recoveryOutcome === "Recovered"
                ? "treated"
                : "unresolved",
            rescanOfId: item.rescanOfId,
            recoveryOutcome: result.recoveryOutcome,
            recoveryNote: result.recoveryNote,
            scannedByWorkerId: item.scannedByWorkerId,
            scannedByName: item.scannedByName,
          });
        } catch (err) {
          const nextAttempts = (item.attempts ?? 0) + 1;
          const backoffMs = Math.min(60_000, 10_000 * nextAttempts);
          remaining.push({
            ...item,
            queueStatus: "failed",
            attempts: nextAttempts,
            lastError: err instanceof Error ? err.message : t.errApiFailed,
            nextRetryAt: Date.now() + backoffMs,
          });
        }
      }

      setQueuedScans(remaining);
      if (completed.length > 0) {
        setScanHistory((prev) => [...completed, ...prev]);
        setActiveScan(completed[0]);
        const validCount = completed.filter(
          (item) =>
            !item.diagnosis.is_unclear &&
            item.diagnosis.problem_type !== "unclear"
        ).length;
        if (validCount > 0) {
          incrementWeeklyRealScanCount(validCount);
        }

        const readyMessage =
          completed.length === 1
            ? t.scanReadySingular
            : `${completed.length} ${t.scansReadySuffix}`;
        setSyncNotification(readyMessage);
        if (
          typeof Notification !== "undefined" &&
          Notification.permission === "granted"
        ) {
          try {
            new Notification("BEE v2.4", { body: readyMessage });
          } catch {
            // Ignore notification errors in restricted iframes
          }
        }
      }
      if (remaining.length > 0 && manual) {
        setScanError(t.errApiFailed);
      }
      setIsSyncingQueue(false);
    },
    [
      queuedScans,
      isSyncingQueue,
      pauseSyncOnMobileData,
      sendToVisionApi,
      language,
      t.errApiFailed,
      t.scanReadySingular,
      t.scansReadySuffix,
      scanHistory,
      incrementWeeklyRealScanCount,
    ]
  );

  // Auto-sync when connection returns & schedule gentle auto-retry for failed uploads
  useEffect(() => {
    if (!dbHydrated || !isOnline || queuedScans.length === 0 || isSyncingQueue) {
      return;
    }
    if (pauseSyncOnMobileData && isOnMobileDataConnection()) {
      return;
    }
    const hasAutoRetryable = queuedScans.some(
      (q) =>
        (q.queueStatus ?? "waiting") === "waiting" || (q.attempts ?? 0) < 3
    );
    if (!hasAutoRetryable) return;

    const nextDue = queuedScans.reduce((min, q) => {
      if (!q.nextRetryAt) return 0;
      return Math.min(min, Math.max(0, q.nextRetryAt - Date.now()));
    }, 800);

    if (retryTimerRef.current !== null) {
      window.clearTimeout(retryTimerRef.current);
    }
    retryTimerRef.current = window.setTimeout(() => {
      retryTimerRef.current = null;
      void handleSyncQueue(false);
    }, Math.max(400, nextDue));

    return () => {
      if (retryTimerRef.current !== null) {
        window.clearTimeout(retryTimerRef.current);
        retryTimerRef.current = null;
      }
    };
  }, [
    dbHydrated,
    isOnline,
    queuedScans,
    isSyncingQueue,
    pauseSyncOnMobileData,
    handleSyncQueue,
  ]);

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
        const authHeaders = await getAuthBearerHeader();
        const res = await fetch("/api/translate-diagnosis", {
          method: "POST",
          headers: { "Content-Type": "application/json", ...authHeaders },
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

  if ((authReady && !authUser && !guestMode) || showAuthOverlay) {
    return (
      <AuthScreen
        language={language}
        isOnline={isOnline}
        onChangeLanguage={(code) => void handleSelectLanguage(code)}
        onAuthenticated={handleAuthenticated}
        onContinueGuest={handleContinueGuest}
        onClose={
          showAuthOverlay && (authUser || guestMode)
            ? () => setShowAuthOverlay(false)
            : undefined
        }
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
              {isSyncingQueue ? (
                <span className="inline-flex items-center gap-1 rounded-md border border-emerald-500/60 bg-emerald-950/70 px-2 py-1 font-mono text-[10px] font-semibold text-emerald-200">
                  <RefreshCw className="h-3 w-3 animate-spin text-emerald-400" />
                  {t.syncingLabel}
                </span>
              ) : isOnline ? (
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

            {/* Cloud sync status indicator (icon + words, not color alone) */}
            {authUser ? (
              <span
                className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-mono text-[11px] font-semibold whitespace-nowrap ${
                  cloudSyncStatus === "saving"
                    ? "border-emerald-500/60 bg-emerald-950/60 text-emerald-200"
                    : cloudSyncStatus === "waiting"
                      ? "border-amber-500/50 bg-amber-950/35 text-amber-200"
                      : "border-emerald-800/80 bg-[#0d1712] text-emerald-300"
                }`}
              >
                {cloudSyncStatus === "saving" ? (
                  <>
                    <RefreshCw className="h-3.5 w-3.5 animate-spin text-emerald-400" />
                    {ac.syncSaving}
                  </>
                ) : cloudSyncStatus === "waiting" ? (
                  <>
                    <CloudOff className="h-3.5 w-3.5 text-amber-300" />
                    {ac.syncWaiting}
                  </>
                ) : (
                  <>
                    <Cloud className="h-3.5 w-3.5 text-emerald-400" />
                    {ac.syncSaved}
                  </>
                )}
              </span>
            ) : (
              <span className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-950/25 px-2.5 py-1.5 font-mono text-[11px] font-semibold text-amber-200 whitespace-nowrap">
                <CloudOff className="h-3.5 w-3.5 text-amber-300" />
                {ac.guestBadge}
              </span>
            )}

            <button
              type="button"
              onClick={() => setAccountModalOpen(true)}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-emerald-700/80 bg-[#0d1712] px-3 py-1.5 text-xs font-semibold text-emerald-100 hover:bg-emerald-950 whitespace-nowrap"
            >
              <UserCircle2 className="h-3.5 w-3.5 text-emerald-400" />
              <span>
                {authUser
                  ? userProfile?.name || authUser.displayName || ac.accountBtn
                  : ac.accountBtn}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setStorageModalOpen(true)}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-emerald-800/80 bg-[#0d1712] px-3 py-1.5 font-mono text-[11px] font-semibold text-emerald-200 hover:bg-emerald-950 whitespace-nowrap"
            >
              <HardDrive className="h-3.5 w-3.5 text-emerald-400" />
              <span>{t.storageManagerBtn}</span>
              {queuedScans.length > 0 && (
                <span className="rounded bg-amber-500 px-1.5 py-0.5 text-[10px] font-bold text-slate-950 tabular-nums">
                  {queuedScans.length}
                </span>
              )}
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
              {isSyncingQueue ? (
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/60 bg-emerald-950/70 px-2.5 py-1.5 font-mono text-[11px] font-semibold text-emerald-200">
                  <RefreshCw className="h-3.5 w-3.5 animate-spin text-emerald-400" />
                  {t.syncingLabel}
                </span>
              ) : isOnline ? (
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
        {activeTab !== "home" && (() => {
          const nc = NAV_COPY[language];
          const titleKey: NavTileKey =
            activeTab === "scanner" ||
            activeTab === "sync" ||
            activeTab === "biolog" ||
            activeTab === "farmmap" ||
            activeTab === "sell" ||
            activeTab === "croprecord" ||
            activeTab === "records" ||
            activeTab === "askbee" ||
            activeTab === "buyers" ||
            activeTab === "admin"
              ? activeTab
              : "scanner";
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
                  onClick={() => navigateTo("home")}
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-emerald-800 bg-[#0d1712] px-3 text-sm font-bold text-emerald-100 hover:bg-emerald-950 shrink-0"
                >
                  <Home className="h-4 w-4 text-emerald-400" />
                  <span>{nc.homeBtn}</span>
                </button>
                <h2 className="min-w-0 truncate font-display text-lg sm:text-xl font-bold text-emerald-50">
                  {nc.tiles[titleKey].title}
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
              unreadMatchCount={unreadMatchCount}
              isAdmin={isAdminUser}
              onOpenTour={() => setTourOpen(true)}
              onSelectTile={(tile) => {
                if (tile === "account") {
                  setAccountModalOpen(true);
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
                navigateTo(tile);
              }}
            />
          );
        })()}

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
            isSyncingQueue={isSyncingQueue}
            onSyncQueue={() => void handleSyncQueue(true)}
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
              if (authUser && isOnline) {
                void publishHarvestListingPublicly(
                  authUser.uid,
                  userProfile?.name || authUser.displayName || "Farmer",
                  listing,
                  false,
                  ""
                ).catch(() => {
                  // Offline fallback
                });
                const matches = matchBuyersForListing(
                  {
                    crop: listing.crop,
                    quantity: listing.quantity,
                    unit: listing.unit,
                    quality: `Grade ${listing.qualityGrade}`,
                    state: listing.state,
                    lga: listing.lga,
                    harvestDate: listing.harvestDate,
                  },
                  allBuyerProfiles,
                  allBuyRequests
                );
                for (const m of matches.slice(0, 10)) {
                  void sendMatchNotification({
                    senderId: authUser.uid,
                    recipientId: m.buyerId,
                    kind: "LISTING_MATCH",
                    title: `New ${listing.crop} harvest near ${listing.lga}`,
                    body: `${listing.quantity} ${listing.unit} (Grade ${listing.qualityGrade}) in ${listing.community}, ${listing.state}.`,
                    crop: listing.crop,
                    location: `${listing.lga}, ${listing.state}`,
                  });
                }
                if (matches.length > 0) {
                  setSyncNotification(
                    `${matches.length} matching buyer${matches.length === 1 ? "" : "s"} notified automatically.`
                  );
                  maybeSendBrowserNotification(
                    "Harvest matched with buyers",
                    `${matches.length} buyer match${matches.length === 1 ? "" : "es"} found for ${listing.crop}.`
                  );
                }
              }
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
            liveBuyerProfiles={allBuyerProfiles}
            liveBuyRequests={allBuyRequests}
            matchNotifications={matchNotifications}
            onMarkNotificationRead={(notifId) => {
              if (!authUser) return;
              setMatchNotifications((prev) =>
                prev.map((n) => (n.notifId === notifId ? { ...n, read: true } : n))
              );
              void markNotificationRead(authUser.uid, notifId);
            }}
            onShareContactForListing={(listing) => {
              if (!authUser) return;
              const phone = harvestPrivacy.farmerPhone || userProfile?.phone || authUser.phoneNumber || "";
              if (!phone) {
                setSyncNotification("Add your phone number in Account or Sell privacy settings first.");
                return;
              }
              void publishHarvestListingPublicly(
                authUser.uid,
                userProfile?.name || authUser.displayName || "Farmer",
                listing,
                true,
                phone
              ).then(() => {
                setSyncNotification("Your contact phone is now shared on this harvest listing.");
              });
            }}
            onOpenBuyerHub={() => navigateTo("buyers")}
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

        {activeTab === "buyers" && (
          <BuyerHubTab
            language={language}
            user={authUser}
            buyerProfile={buyerProfile}
            allBuyRequests={allBuyRequests}
            publicListings={publicListings}
            notifications={matchNotifications}
            onRefreshBuyerData={refreshBuyerData}
            onOpenAuthScreen={() => setShowAuthOverlay(true)}
          />
        )}

        {activeTab === "admin" && (
          <AdminBuyersTab
            user={authUser}
            buyers={allBuyerProfiles}
            onRefresh={refreshBuyerData}
          />
        )}
      </main>

      {/* Fixed 5-item Bottom Navigation Bar */}
      <nav
        aria-label="Bottom navigation"
        className="fixed bottom-0 left-0 right-0 z-40 border-t border-emerald-900/90 bg-[#070d0a]/95 backdrop-blur-md"
      >
        <div className="mx-auto grid max-w-2xl grid-cols-5">
          {([
            { id: "home", label: NAV_COPY[language].bottomHome, icon: Home, active: activeTab === "home" },
            { id: "scanner", label: NAV_COPY[language].bottomScan, icon: ScanLine, active: activeTab === "scanner" },
            { id: "records", label: NAV_COPY[language].bottomRecords, icon: BookOpen, active: activeTab === "records" || activeTab === "croprecord" },
            { id: "sell", label: NAV_COPY[language].bottomSell, icon: ShoppingBag, active: activeTab === "sell" || activeTab === "buyers" },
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
                {item.id === "sell" && unreadMatchCount > 0 && (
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
              {([
                { key: "sync", icon: FlaskConical },
                { key: "biolog", icon: ClipboardList },
                { key: "farmmap", icon: MapIcon },
                { key: "croprecord", icon: Sprout },
                { key: "askbee", icon: Mic },
                { key: "codex", icon: MessageSquare },
                { key: "buyers", icon: Store },
                { key: "account", icon: UserCircle2 },
                ...(isAdminUser ? [{ key: "admin" as const, icon: ShieldCheck }] : []),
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
        isSyncingQueue={isSyncingQueue}
        pauseSyncOnMobileData={pauseSyncOnMobileData}
        onTogglePauseMobileData={setPauseSyncOnMobileData}
        onSyncQueueNow={() => void handleSyncQueue(true)}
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
        user={authUser}
        profile={userProfile}
        billingStatus={billingStatus}
        planTier={planTier}
        weeklyTracker={normalizedWeekly}
        snapshot={buildCloudSnapshot()}
        onSaveProfile={handleSaveUserProfile}
        onSignOut={handleSignOut}
        onOpenAuthScreen={() => setShowAuthOverlay(true)}
        onDeleteAccountAndData={handleDeleteAccountAndData}
      />

      {/* Local-to-cloud migration prompt for guests who create/sign into an account */}
      {pendingMigrationUser && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 p-4"
        >
          <div className="w-full max-w-md rounded-2xl border border-emerald-600/70 bg-[#0d1712] p-6 text-emerald-50 space-y-4 shadow-2xl">
            <h2 className="font-display text-lg font-bold">{ac.migrateTitle}</h2>
            <p className="text-sm leading-relaxed text-emerald-100/90">
              {ac.migrateBody}
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={migrationBusy}
                onClick={() => void handleMoveLocalRecordsToAccount()}
                className="min-h-[46px] flex-1 rounded-xl bg-emerald-500 px-4 text-sm font-bold text-slate-950 hover:bg-emerald-400 disabled:opacity-60"
              >
                {migrationBusy ? ac.migratingMsg : ac.migrateMoveBtn}
              </button>
              <button
                type="button"
                disabled={migrationBusy}
                onClick={() => setPendingMigrationUser(null)}
                className="min-h-[46px] rounded-xl border border-emerald-800 px-4 text-sm font-semibold text-emerald-100"
              >
                {ac.migrateSkipBtn}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
