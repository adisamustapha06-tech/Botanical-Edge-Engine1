import React, { useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  BarChart3,
  Bell,
  Building2,
  Camera,
  CheckCircle2,
  CreditCard,
  Flag,
  Lock,
  MapPin,
  MessageCircle,
  MessageSquare,
  Phone,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Star,
  Trash2,
  TrendingUp,
  Upload,
  Users,
  Warehouse,
  WifiOff,
  X,
} from "lucide-react";
import { UI_COPY } from "../data/i18n";
import {
  CROP_STORAGE_GUIDES,
  HARVEST_CROP_OPTIONS,
  HARVEST_UNIT_LABELS,
  NIGERIAN_STATES,
  PRICE_GUIDE_DATA,
  QUALITY_GRADE_GUIDE,
  SAMPLE_BUYERS,
  SAMPLE_DEMAND_ALERTS,
  SAMPLE_LGAS_BY_STATE,
  SAMPLE_WAREHOUSES,
  convertQuantityToKg,
  deriveScanHealthFlags,
  formatNgn,
} from "../data/harvestData";
import { prepareFileImage } from "../utils/imageHelper";
import type {
  BuyerProfile,
  BuyerReport,
  BuyerReview,
  CropOption,
  GroupSalePool,
  HarvestListing,
  HarvestPrivacySettings,
  HarvestQualityGrade,
  HarvestUnit,
  LanguageCode,
  PlanTier,
  ScanRecord,
} from "../types/bee";
import type {
  BuyerAccountProfile,
  BuyRequest,
  MatchNotification,
} from "../types/buyer";
import {
  buildSmsHref,
  buildTelHref,
  buildWhatsAppHref,
  matchBuyersForListing,
} from "../utils/buyerMatching";

type SellSubTab = "listings" | "buyers" | "prices" | "groups" | "storage" | "pro";
type BuyerSortKey = "distance" | "price" | "rating";

interface SellHarvestTabProps {
  language: LanguageCode;
  isOnline: boolean;
  planTier: PlanTier;
  scans: ScanRecord[];
  listings: HarvestListing[];
  onSaveListing: (listing: HarvestListing) => void;
  onDeleteListing: (id: string) => void;
  onMarkListingSold: (id: string, soldPriceNgn?: number, buyerId?: string) => void;
  onToggleFeaturedListing: (id: string) => void;
  buyerReviews: BuyerReview[];
  onAddReview: (review: BuyerReview) => void;
  buyerReports: BuyerReport[];
  onAddReport: (report: BuyerReport) => void;
  groupPools: GroupSalePool[];
  onUpdateGroupPools: (next: GroupSalePool[]) => void;
  privacy: HarvestPrivacySettings;
  onUpdatePrivacy: (next: HarvestPrivacySettings) => void;
  onDeleteAllHarvestData: () => void;
  onOpenUpgrade: (reason?: string) => void;
  liveBuyerProfiles?: BuyerAccountProfile[];
  liveBuyRequests?: BuyRequest[];
  matchNotifications?: MatchNotification[];
  onMarkNotificationRead?: (notifId: string) => void;
  onShareContactForListing?: (listing: HarvestListing) => void;
  onOpenBuyerHub?: () => void;
}

function QualityGradeIllustration({ grade }: { grade: HarvestQualityGrade }) {
  if (grade === "A") {
    return (
      <svg viewBox="0 0 88 52" className="h-12 w-full rounded bg-[#070d0a]" aria-hidden="true">
        <circle cx="24" cy="26" r="14" fill="#16a34a" />
        <circle cx="44" cy="26" r="14" fill="#22c55e" />
        <circle cx="64" cy="26" r="14" fill="#16a34a" />
        <circle cx="20" cy="21" r="3" fill="#bbf7d0" opacity="0.6" />
        <circle cx="40" cy="21" r="3" fill="#bbf7d0" opacity="0.6" />
        <circle cx="60" cy="21" r="3" fill="#bbf7d0" opacity="0.6" />
      </svg>
    );
  }
  if (grade === "B") {
    return (
      <svg viewBox="0 0 88 52" className="h-12 w-full rounded bg-[#070d0a]" aria-hidden="true">
        <circle cx="22" cy="27" r="12" fill="#eab308" />
        <circle cx="44" cy="25" r="15" fill="#ca8a04" />
        <circle cx="66" cy="28" r="11" fill="#eab308" />
        <circle cx="48" cy="29" r="2.2" fill="#713f12" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 88 52" className="h-12 w-full rounded bg-[#070d0a]" aria-hidden="true">
      <ellipse cx="22" cy="29" rx="12" ry="9" fill="#b45309" />
      <circle cx="45" cy="26" r="13" fill="#92400e" />
      <circle cx="67" cy="29" r="10" fill="#78350f" />
      <path d="M40 22 L49 30 M20 26 L26 32" stroke="#29170b" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

function getSuggestedCropFromScans(scans: ScanRecord[]): Exclude<CropOption, "Auto"> {
  const real = scans.find((s) => !s.isDemo && s.source !== "codex");
  if (!real) return "Maize";
  const match = HARVEST_CROP_OPTIONS.find(
    (c) =>
      c.toLowerCase() === real.diagnosis.crop_identified.toLowerCase() ||
      c.toLowerCase() === real.cropSelected.toLowerCase()
  );
  return match || "Maize";
}

export function SellHarvestTab({
  language,
  isOnline,
  planTier,
  scans,
  listings,
  onSaveListing,
  onDeleteListing,
  onMarkListingSold,
  onToggleFeaturedListing,
  buyerReviews,
  onAddReview,
  buyerReports,
  onAddReport,
  groupPools,
  onUpdateGroupPools,
  privacy,
  onUpdatePrivacy,
  onDeleteAllHarvestData,
  onOpenUpgrade,
  liveBuyerProfiles = [],
  liveBuyRequests = [],
  matchNotifications = [],
  onMarkNotificationRead,
  onShareContactForListing,
  onOpenBuyerHub,
}: SellHarvestTabProps) {
  const t = UI_COPY[language];
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [subTab, setSubTab] = useState<SellSubTab>("listings");
  const [confirmDeleteAll, setConfirmDeleteAll] = useState(false);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  // Create Listing form state
  const suggestedCrop = useMemo(() => getSuggestedCropFromScans(scans), [scans]);
  const [crop, setCrop] = useState<Exclude<CropOption, "Auto">>(suggestedCrop);
  const [quantity, setQuantity] = useState<number>(10);
  const [unit, setUnit] = useState<HarvestUnit>("bags");
  const [qualityGrade, setQualityGrade] = useState<HarvestQualityGrade>("A");
  const [harvestDate, setHarvestDate] = useState<string>(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [stateName, setStateName] = useState<string>("Oyo");
  const [lga, setLga] = useState<string>(SAMPLE_LGAS_BY_STATE.Oyo[0]);
  const [community, setCommunity] = useState<string>("");
  const [photoDataUrl, setPhotoDataUrl] = useState<string | undefined>(undefined);
  const [askingPrice, setAskingPrice] = useState<string>("");
  const [askingPricePer, setAskingPricePer] = useState<
    "kg" | "bag" | "tonne" | "basket" | "total"
  >("bag");
  const [notes, setNotes] = useState<string>("");
  const [shareLocation, setShareLocation] = useState<boolean>(
    privacy.locationPermissionGranted
  );
  const [featureNewListing, setFeatureNewListing] = useState<boolean>(false);

  // Buyer matching state
  const [buyerCropFilter, setBuyerCropFilter] = useState<string>("All");
  const [buyerMinQtyKg, setBuyerMinQtyKg] = useState<number>(0);
  const [buyerSort, setBuyerSort] = useState<BuyerSortKey>("distance");
  const [contactConsentBuyer, setContactConsentBuyer] =
    useState<BuyerProfile | null>(null);
  const [phoneDraft, setPhoneDraft] = useState<string>(privacy.farmerPhone);
  const [reportTarget, setReportTarget] = useState<BuyerProfile | null>(null);
  const [reportReason, setReportReason] = useState<string>("Asked for upfront fee");
  const [reportDetails, setReportDetails] = useState<string>("");
  const [reviewTarget, setReviewTarget] = useState<BuyerProfile | null>(null);
  const [reviewRating, setReviewRating] = useState<number>(5);
  const [reviewComment, setReviewComment] = useState<string>("");

  // Price Guide state
  const [priceCrop, setPriceCrop] =
    useState<Exclude<CropOption, "Auto" | "Other">>("Maize");
  const [priceState, setPriceState] = useState<string>("Oyo");

  // Group selling state
  const [joiningPoolId, setJoiningPoolId] = useState<string | null>(null);
  const [joinQty, setJoinQty] = useState<number>(5);
  const [joinUnit, setJoinUnit] = useState<HarvestUnit>("bags");
  const [joinName, setJoinName] = useState<string>(privacy.farmerName || "");
  const [joinCommunity, setJoinCommunity] = useState<string>("");
  const [newPoolTitle, setNewPoolTitle] = useState<string>("");
  const [newPoolCrop, setNewPoolCrop] =
    useState<Exclude<CropOption, "Auto" | "Other">>("Maize");
  const [newPoolTargetKg, setNewPoolTargetKg] = useState<number>(3000);

  // Storage support state
  const [storageCrop, setStorageCrop] =
    useState<Exclude<CropOption, "Auto" | "Other">>(
      suggestedCrop === "Other" ? "Maize" : suggestedCrop
    );

  // Mark sold inline dialog state
  const [soldDialogId, setSoldDialogId] = useState<string | null>(null);
  const [soldPriceInput, setSoldPriceInput] = useState<string>("");
  const [soldBuyerId, setSoldBuyerId] = useState<string>(SAMPLE_BUYERS[0].id);

  const lgaOptions = SAMPLE_LGAS_BY_STATE[stateName] || ["Central LGA"];
  const currentHealthFlags = useMemo(
    () => deriveScanHealthFlags(scans, crop),
    [scans, crop]
  );

  const handlePhotoUpload = async (file: File | undefined) => {
    if (!file) return;
    try {
      const prepared = await prepareFileImage(file, {
        maxEdge: 800,
        quality: 0.7,
      });
      setPhotoDataUrl(prepared.dataUrl);
    } catch {
      setStatusNotice("Could not read that photo. Please try another image.");
    }
  };

  const handleCreateListing = (e: React.FormEvent) => {
    e.preventDefault();
    if (quantity <= 0) return;

    const quantityKg = convertQuantityToKg(quantity, unit);
    const parsedPrice = Number(askingPrice);
    const postingOnline = isOnline;

    const newListing: HarvestListing = {
      id: `hl_${Date.now()}`,
      createdAt: new Date().toISOString(),
      syncedAt: postingOnline ? new Date().toISOString() : undefined,
      crop,
      quantity,
      unit,
      quantityKg,
      qualityGrade,
      harvestDate,
      state: stateName,
      lga,
      community: community.trim() || "Local community",
      photoDataUrl,
      askingPriceNgn:
        askingPrice.trim() && Number.isFinite(parsedPrice) && parsedPrice > 0
          ? parsedPrice
          : undefined,
      askingPricePer: askingPrice.trim() ? askingPricePer : undefined,
      notes: notes.trim() || undefined,
      healthFlags: currentHealthFlags,
      isFeatured: planTier === "PRO" && featureNewListing,
      shareLocation,
      status: postingOnline ? "posted" : "waiting_sync",
    };

    if (shareLocation && !privacy.locationPermissionGranted) {
      onUpdatePrivacy({ ...privacy, locationPermissionGranted: true });
    }

    onSaveListing(newListing);
    setStatusNotice(
      postingOnline
        ? t.listingPostedMsg
        : t.listingSavedOfflineMsg
    );
    setCommunity("");
    setAskingPrice("");
    setNotes("");
    setPhotoDataUrl(undefined);
    window.setTimeout(() => setStatusNotice(null), 5000);
  };

  const matchedBuyers = useMemo(() => {
    const withLiveRatings = SAMPLE_BUYERS.map((buyer) => {
      const extraReviews = buyerReviews.filter((r) => r.buyerId === buyer.id);
      if (extraReviews.length === 0) return buyer;
      const totalScore =
        buyer.rating * buyer.reviewCount +
        extraReviews.reduce((acc, r) => acc + r.rating, 0);
      const count = buyer.reviewCount + extraReviews.length;
      return {
        ...buyer,
        rating: Number((totalScore / count).toFixed(1)),
        reviewCount: count,
      };
    });

    const filtered = withLiveRatings.filter((buyer) => {
      if (
        buyerCropFilter !== "All" &&
        !buyer.cropsWanted.some(
          (c) => c.toLowerCase() === buyerCropFilter.toLowerCase()
        )
      ) {
        return false;
      }
      if (buyerMinQtyKg > 0 && buyer.maxKg < buyerMinQtyKg) {
        return false;
      }
      return true;
    });

    const normalizedMidPrice = (b: BuyerProfile) => {
      const mid = (b.offeredPriceMinNgn + b.offeredPriceMaxNgn) / 2;
      return b.priceUnitLabel === "bag" ? mid / 100 : mid;
    };

    filtered.sort((a, b) => {
      if (buyerSort === "distance") return a.distanceKm - b.distanceKm;
      if (buyerSort === "price") return normalizedMidPrice(b) - normalizedMidPrice(a);
      return b.rating - a.rating;
    });

    return filtered;
  }, [buyerCropFilter, buyerMinQtyKg, buyerSort, buyerReviews]);

  const activePriceEntry = useMemo(
    () =>
      PRICE_GUIDE_DATA.find(
        (p) => p.crop === priceCrop && p.state === priceState
      ) || null,
    [priceCrop, priceState]
  );

  const activeStorageGuide = useMemo(
    () =>
      CROP_STORAGE_GUIDES.find((g) => g.crop === storageCrop) ||
      CROP_STORAGE_GUIDES[0],
    [storageCrop]
  );

  const totalSalesRevenue = useMemo(
    () =>
      listings
        .filter((l) => l.status === "sold")
        .reduce((sum, l) => sum + (l.soldPriceNgn ?? 0), 0),
    [listings]
  );

  const totalKgListed = useMemo(
    () => listings.reduce((sum, l) => sum + l.quantityKg, 0),
    [listings]
  );

  const handleConfirmShareContact = () => {
    if (!contactConsentBuyer) return;
    const cleanPhone = phoneDraft.trim();
    if (!cleanPhone) return;
    const updatedIds = privacy.sharedPhoneBuyerIds.includes(
      contactConsentBuyer.id
    )
      ? privacy.sharedPhoneBuyerIds
      : [...privacy.sharedPhoneBuyerIds, contactConsentBuyer.id];
    onUpdatePrivacy({
      ...privacy,
      farmerPhone: cleanPhone,
      sharedPhoneBuyerIds: updatedIds,
    });
    setContactConsentBuyer(null);
    setStatusNotice(
      `${t.contactSharedLabel}: ${contactConsentBuyer.name}`
    );
    window.setTimeout(() => setStatusNotice(null), 4000);
  };

  const handleJoinPool = (pool: GroupSalePool) => {
    const qtyKg = convertQuantityToKg(joinQty, joinUnit);
    if (qtyKg <= 0) return;
    const memberName = joinName.trim() || "You";
    const updated = groupPools.map((p) => {
      if (p.id !== pool.id) return p;
      return {
        ...p,
        members: [
          ...p.members,
          {
            id: `m_${Date.now()}`,
            farmerName: memberName,
            quantityKg: qtyKg,
            unitLabel: `${joinQty} ${joinUnit}`,
            community: joinCommunity.trim() || p.lga,
            isYou: true,
          },
        ],
      };
    });
    onUpdateGroupPools(updated);
    if (joinName.trim()) {
      onUpdatePrivacy({ ...privacy, farmerName: joinName.trim() });
    }
    setJoiningPoolId(null);
    setStatusNotice(`Joined ${pool.title} (+${qtyKg.toLocaleString()} kg)`);
    window.setTimeout(() => setStatusNotice(null), 4000);
  };

  const handleCreatePool = (e: React.FormEvent) => {
    e.preventDefault();
    if (planTier !== "PRO") {
      onOpenUpgrade("Group management is part of BEE PRO.");
      return;
    }
    if (!newPoolTitle.trim()) return;
    const pool: GroupSalePool = {
      id: `grp_${Date.now()}`,
      title: newPoolTitle.trim(),
      crop: newPoolCrop,
      state: stateName,
      lga,
      targetKg: Math.max(500, newPoolTargetKg),
      qualityGrade: "A",
      createdAt: new Date().toISOString().slice(0, 10),
      status: "open",
      isSample: false,
      members: [],
    };
    onUpdateGroupPools([pool, ...groupPools]);
    setNewPoolTitle("");
    setStatusNotice(`Created group pool: ${pool.title}`);
    window.setTimeout(() => setStatusNotice(null), 4000);
  };

  const handleExportSalesReport = () => {
    const header = "Date,Crop,Quantity (kg),Grade,State,Status,Sale Price (NGN)\n";
    const rows = listings
      .map(
        (l) =>
          `${l.createdAt.slice(0, 10)},${l.crop},${l.quantityKg},${l.qualityGrade},${l.state},${l.status},${l.soldPriceNgn ?? ""}`
      )
      .join("\n");
    const blob = new Blob([header + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `bee-harvest-sales-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const waitingCount = listings.filter((l) => l.status === "waiting_sync").length;

  return (
    <div className="space-y-5">
      {/* Top Banner: Header + Sample Data Honesty + Privacy Quick Controls */}
      <section className="rounded-xl border border-emerald-900/70 bg-[#0d1712] p-5 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display text-lg font-bold text-emerald-50">
                {t.sellTitle}
              </h2>
              <span className="rounded bg-amber-500 px-2 py-0.5 font-mono text-[10px] font-bold text-slate-950">
                {t.sampleDataBadge}
              </span>
              {waitingCount > 0 && (
                <span className="inline-flex items-center gap-1 rounded border border-amber-500/40 bg-amber-950/40 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-300">
                  <WifiOff className="h-3 w-3" />
                  {waitingCount} {t.waitingSyncBadge}
                </span>
              )}
            </div>
            <p className="mt-1 text-xs text-emerald-200/80">{t.sellSubtitle}</p>
            <p className="mt-1 text-[11px] text-amber-200/85">
              {t.sampleBuyersNote}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setConfirmDeleteAll(true)}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-red-500/40 bg-red-950/30 px-3 py-1.5 text-xs font-semibold text-red-200 hover:bg-red-950/60 whitespace-nowrap"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>{t.deleteDataBtn}</span>
            </button>
          </div>
        </div>

        {/* Sub-navigation */}
        <div className="flex flex-wrap gap-2 border-t border-emerald-900/60 pt-3">
          {(
            [
              { id: "listings", label: `Listings (${listings.length})` },
              { id: "buyers", label: `Buyers (${matchedBuyers.length})` },
              { id: "prices", label: "Price Guide" },
              { id: "groups", label: `Group Selling (${groupPools.length})` },
              { id: "storage", label: "Storage & Support" },
              {
                id: "pro",
                label: planTier === "PRO" ? "Reports & Alerts" : "Reports & Alerts · PRO",
              },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSubTab(item.id)}
              className={`min-h-[38px] rounded-lg border px-3 py-1.5 font-mono text-[11px] font-bold transition-colors whitespace-nowrap ${
                subTab === item.id
                  ? "border-emerald-400 bg-emerald-500 text-slate-950"
                  : "border-emerald-900/80 bg-[#070d0a] text-emerald-200 hover:bg-emerald-950"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </section>

      {statusNotice && (
        <div
          role="status"
          className="flex items-center justify-between gap-2 rounded-xl border border-emerald-500/50 bg-emerald-950/45 px-4 py-3 text-xs font-semibold text-emerald-100"
        >
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            {statusNotice}
          </span>
          <button
            type="button"
            onClick={() => setStatusNotice(null)}
            className="text-emerald-300 hover:text-emerald-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Confirm Delete All Harvest Data */}
      {confirmDeleteAll && (
        <div className="rounded-xl border border-red-500/50 bg-red-950/35 p-4 text-xs text-red-100 space-y-3">
          <div className="font-bold text-red-200">
            Delete all your harvest listings, reviews, reports, and saved contact settings?
          </div>
          <p className="text-red-100/85">
            This only clears Sell My Harvest data on this device. Your leaf scans and Bio-Log stay safe.
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                onDeleteAllHarvestData();
                setConfirmDeleteAll(false);
                setStatusNotice("Your harvest data has been removed.");
              }}
              className="min-h-[38px] rounded-lg bg-red-500 px-4 py-1.5 font-bold text-white hover:bg-red-400"
            >
              Yes, delete all harvest data
            </button>
            <button
              type="button"
              onClick={() => setConfirmDeleteAll(false)}
              className="min-h-[38px] rounded-lg border border-red-500/40 bg-[#070d0a] px-4 py-1.5 font-semibold text-red-200 hover:bg-red-950/50"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Trust & Safety Card (Always clear and visible) */}
      <div className="flex items-start gap-3 rounded-xl border border-amber-500/40 bg-amber-950/25 p-4 text-xs text-amber-100">
        <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
        <div className="space-y-1 flex-1">
          <div className="font-bold text-amber-300">Trust & Safety</div>
          <p className="leading-relaxed">{t.sellSafetyCardText}</p>
        </div>
        {onOpenBuyerHub && (
          <button
            type="button"
            onClick={onOpenBuyerHub}
            className="shrink-0 min-h-[38px] rounded-lg border border-amber-400/60 bg-amber-950/50 px-3 text-xs font-bold text-amber-100 hover:bg-amber-950"
          >
            Buyer Hub
          </button>
        )}
      </div>

      {/* In-app Match Notifications & Live Matched Buyers */}
      {matchNotifications.length > 0 && (
        <div className="rounded-xl border border-emerald-600/50 bg-emerald-950/25 p-4 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-emerald-100 flex items-center gap-2">
              <Bell className="h-4 w-4 text-amber-300" />
              Buyer & Match Alerts ({matchNotifications.filter((n) => !n.read).length} new)
            </h3>
          </div>
          <div className="space-y-2">
            {matchNotifications.slice(0, 5).map((n) => (
              <div
                key={n.notifId}
                className={`flex flex-wrap items-center justify-between gap-2 rounded-lg border p-2.5 text-xs ${
                  n.read
                    ? "border-emerald-900/70 bg-[#070d0a]"
                    : "border-amber-400/60 bg-amber-950/25"
                }`}
              >
                <div>
                  <div className="font-bold text-emerald-50">{n.title}</div>
                  <div className="text-emerald-200/85">{n.body}</div>
                </div>
                <div className="flex items-center gap-2">
                  {n.contactPhone && (
                    <a
                      href={buildTelHref(n.contactPhone)}
                      className="rounded-md bg-emerald-500 px-2.5 py-1 text-[11px] font-bold text-slate-950"
                    >
                      Call
                    </a>
                  )}
                  {!n.read && onMarkNotificationRead && (
                    <button
                      type="button"
                      onClick={() => onMarkNotificationRead(n.notifId)}
                      className="rounded-md border border-emerald-600/60 bg-emerald-950/60 px-2.5 py-1 text-[11px] font-bold text-emerald-100"
                    >
                      Mark read
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {(liveBuyerProfiles.length > 0 || liveBuyRequests.length > 0) && (() => {
        const refListing = listings[0] || {
          crop,
          quantity,
          unit,
          qualityGrade,
          state: stateName,
          lga,
          harvestDate,
        };
        const liveMatches = matchBuyersForListing(
          {
            crop: refListing.crop,
            quantity: refListing.quantity,
            unit: refListing.unit,
            quality: `Grade ${refListing.qualityGrade}`,
            state: refListing.state,
            lga: refListing.lga,
            harvestDate: refListing.harvestDate,
          },
          liveBuyerProfiles,
          liveBuyRequests
        );
        if (liveMatches.length === 0) return null;
        return (
          <div className="rounded-xl border border-emerald-800 bg-[#0d1712] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-sm font-bold text-emerald-50">
                Automatic Matches for {refListing.crop} ({liveMatches.length})
              </h3>
              {listings[0] && onShareContactForListing && (
                <button
                  type="button"
                  onClick={() => onShareContactForListing(listings[0])}
                  className="min-h-[36px] rounded-lg border border-emerald-500/60 bg-emerald-950/60 px-3 text-xs font-bold text-emerald-100 hover:bg-emerald-900"
                >
                  Share my contact on latest listing
                </button>
              )}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {liveMatches.slice(0, 6).map((m, idx) => {
                const msg = `Hello ${m.businessName}, I have ${refListing.quantity} ${refListing.unit} of ${refListing.crop} (Grade ${refListing.qualityGrade}) in ${refListing.lga}, ${refListing.state}.`;
                return (
                  <div
                    key={`${m.buyerId}_${m.requestId || idx}`}
                    className="rounded-xl border border-emerald-900 bg-[#070d0a] p-3 space-y-2 text-xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-bold text-emerald-50 flex flex-wrap items-center gap-1.5">
                          <span>{m.businessName}</span>
                          <span
                            className={`inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[10px] font-bold ${
                              m.verified
                                ? "border-emerald-400/60 bg-emerald-500/20 text-emerald-100"
                                : "border-amber-400/60 bg-amber-500/20 text-amber-100"
                            }`}
                          >
                            {m.verified ? (
                              <>
                                <ShieldCheck className="h-3 w-3" /> Verified
                              </>
                            ) : (
                              <>
                                <ShieldAlert className="h-3 w-3" /> Not yet verified
                              </>
                            )}
                          </span>
                        </div>
                        <div className="text-emerald-200/80 mt-0.5">
                          {m.buyerType} · {m.lga}, {m.state} · Needs {m.quantityNeeded}
                        </div>
                      </div>
                      <span className="rounded bg-emerald-950/70 px-1.5 py-0.5 font-bold text-emerald-300">
                        {m.score}%
                      </span>
                    </div>
                    <div className="text-emerald-300/85">{m.reasons.join(" · ")}</div>
                    {m.phone && (
                      <div className="flex flex-wrap gap-2">
                        <a
                          href={buildTelHref(m.phone)}
                          className="inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-emerald-500 px-2.5 text-[11px] font-bold text-slate-950"
                        >
                          <Phone className="h-3 w-3" /> Call
                        </a>
                        <a
                          href={buildWhatsAppHref(m.phone, msg)}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-emerald-500/60 bg-emerald-950/60 px-2.5 text-[11px] font-bold text-emerald-100"
                        >
                          <MessageCircle className="h-3 w-3" /> WhatsApp
                        </a>
                        <a
                          href={buildSmsHref(m.phone, msg)}
                          className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-amber-500/50 bg-amber-950/40 px-2.5 text-[11px] font-bold text-amber-100"
                        >
                          SMS
                        </a>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        );
      })()}

      {/* 1. HARVEST LISTING & MY LISTINGS */}
      {subTab === "listings" && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start">
          <form
            onSubmit={handleCreateListing}
            className="space-y-4 rounded-xl border border-emerald-900/60 bg-[#0d1712] p-5 lg:col-span-6"
          >
            <div className="flex items-center justify-between gap-2 border-b border-emerald-900/60 pb-3">
              <h3 className="font-display text-base font-bold text-emerald-50">
                Create Harvest Listing
              </h3>
              {!isOnline && (
                <span className="inline-flex items-center gap-1 rounded bg-amber-500/20 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-300">
                  <WifiOff className="h-3 w-3" />
                  {t.waitingSyncBadge}
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="sell-crop"
                  className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-emerald-300/80"
                >
                  Crop (suggested from scans)
                </label>
                <select
                  id="sell-crop"
                  value={crop}
                  onChange={(e) =>
                    setCrop(e.target.value as Exclude<CropOption, "Auto">)
                  }
                  className="mt-1.5 min-h-[42px] w-full rounded-lg border border-emerald-900/80 bg-[#070d0a] px-3 py-2 text-sm text-emerald-50 focus:border-emerald-500 focus:outline-none"
                >
                  {HARVEST_CROP_OPTIONS.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="sell-harvest-date"
                  className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-emerald-300/80"
                >
                  Harvest / Expected Date
                </label>
                <input
                  id="sell-harvest-date"
                  type="date"
                  value={harvestDate}
                  onChange={(e) => setHarvestDate(e.target.value)}
                  className="mt-1.5 min-h-[42px] w-full rounded-lg border border-emerald-900/80 bg-[#070d0a] px-3 py-2 text-sm text-emerald-50 focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="sell-qty"
                  className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-emerald-300/80"
                >
                  Quantity
                </label>
                <input
                  id="sell-qty"
                  type="number"
                  min={1}
                  step={1}
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, Number(e.target.value)))}
                  className="mt-1.5 min-h-[42px] w-full rounded-lg border border-emerald-900/80 bg-[#070d0a] px-3 py-2 font-mono text-sm text-emerald-50 tabular-nums focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="sell-unit"
                  className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-emerald-300/80"
                >
                  Unit
                </label>
                <select
                  id="sell-unit"
                  value={unit}
                  onChange={(e) => setUnit(e.target.value as HarvestUnit)}
                  className="mt-1.5 min-h-[42px] w-full rounded-lg border border-emerald-900/80 bg-[#070d0a] px-3 py-2 text-sm text-emerald-50 focus:border-emerald-500 focus:outline-none"
                >
                  {(Object.keys(HARVEST_UNIT_LABELS) as HarvestUnit[]).map((u) => (
                    <option key={u} value={u}>
                      {HARVEST_UNIT_LABELS[u]}
                    </option>
                  ))}
                </select>
                <span className="mt-1 block font-mono text-[11px] text-emerald-300/70 tabular-nums">
                  ≈ {convertQuantityToKg(quantity, unit).toLocaleString()} kg
                </span>
              </div>
            </div>

            {/* Quality Grade A / B / C with simple visual guide */}
            <div className="space-y-2">
              <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-emerald-300/80">
                Quality Grade (Photo Guide)
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                {(["A", "B", "C"] as HarvestQualityGrade[]).map((g) => {
                  const selected = qualityGrade === g;
                  return (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setQualityGrade(g)}
                      className={`rounded-xl border p-2.5 text-left text-xs transition-colors ${
                        selected
                          ? "border-emerald-400 bg-emerald-950/55 ring-1 ring-emerald-400"
                          : "border-emerald-900/70 bg-[#070d0a] hover:border-emerald-700"
                      }`}
                    >
                      <QualityGradeIllustration grade={g} />
                      <div className="mt-1.5 font-bold text-emerald-50">
                        Grade {g}
                      </div>
                      <p className="mt-0.5 text-[11px] leading-snug text-emerald-200/75">
                        {QUALITY_GRADE_GUIDE[g].summary}
                      </p>
                    </button>
                  );
                })}
              </div>
              <p className="text-[11px] text-emerald-300/80">
                {QUALITY_GRADE_GUIDE[qualityGrade].bestFor}
              </p>
            </div>

            {/* Honest Scan History Health Flags */}
            <div className="rounded-xl border border-emerald-900/70 bg-[#070d0a] p-3.5 text-xs space-y-2">
              <div className="font-mono text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                Crop Health Record (from your scans)
              </div>
              {currentHealthFlags.length === 0 ? (
                <p className="text-emerald-200/75">
                  No real scan history recorded for {crop} yet.
                </p>
              ) : (
                <ul className="space-y-1.5">
                  {currentHealthFlags.map((flag) => (
                    <li
                      key={flag.scanId}
                      className={`flex items-start gap-2 rounded-lg border px-2.5 py-2 ${
                        flag.severity === "warning"
                          ? "border-red-500/40 bg-red-950/30 text-red-100"
                          : flag.severity === "recovered"
                            ? "border-emerald-500/40 bg-emerald-950/30 text-emerald-100"
                            : "border-amber-500/40 bg-amber-950/30 text-amber-100"
                      }`}
                    >
                      {flag.severity === "warning" ? (
                        <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-red-400" />
                      ) : (
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                      )}
                      <span>
                        {flag.label} <span className="opacity-70">({flag.date})</span>
                      </span>
                    </li>
                  ))}
                </ul>
              )}
              <p className="text-[11px] text-emerald-300/70">
                Known problems are shown honestly so buyers trust your listing.
              </p>
            </div>

            {/* Location + Explicit Privacy Consent */}
            <div className="space-y-3 border-t border-emerald-900/60 pt-3">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label
                    htmlFor="sell-state"
                    className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-emerald-300/80"
                  >
                    State
                  </label>
                  <select
                    id="sell-state"
                    value={stateName}
                    onChange={(e) => {
                      const next = e.target.value;
                      setStateName(next);
                      setLga((SAMPLE_LGAS_BY_STATE[next] || ["Central LGA"])[0]);
                    }}
                    className="mt-1.5 min-h-[42px] w-full rounded-lg border border-emerald-900/80 bg-[#070d0a] px-2.5 py-2 text-sm text-emerald-50"
                  >
                    {NIGERIAN_STATES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="sell-lga"
                    className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-emerald-300/80"
                  >
                    LGA
                  </label>
                  <select
                    id="sell-lga"
                    value={lga}
                    onChange={(e) => setLga(e.target.value)}
                    className="mt-1.5 min-h-[42px] w-full rounded-lg border border-emerald-900/80 bg-[#070d0a] px-2.5 py-2 text-sm text-emerald-50"
                  >
                    {lgaOptions.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="sell-community"
                    className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-emerald-300/80"
                  >
                    Community
                  </label>
                  <input
                    id="sell-community"
                    type="text"
                    value={community}
                    onChange={(e) => setCommunity(e.target.value)}
                    placeholder="e.g. Akinyele"
                    className="mt-1.5 min-h-[42px] w-full rounded-lg border border-emerald-900/80 bg-[#070d0a] px-3 py-2 text-sm text-emerald-50 placeholder:text-emerald-700"
                  />
                </div>
              </div>

              <label className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-emerald-900/60 bg-[#070d0a] px-3 py-2.5 text-xs text-emerald-100">
                <input
                  type="checkbox"
                  checked={shareLocation}
                  onChange={(e) => setShareLocation(e.target.checked)}
                  className="h-4 w-4 accent-emerald-500"
                />
                <span>
                  I allow showing my State and LGA on this listing (phone number stays hidden until I tap &quot;{t.shareMyContactBtn}&quot;).
                </span>
              </label>
            </div>

            {/* Optional Asking Price + Photo */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="sell-price"
                  className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-emerald-300/80"
                >
                  Asking Price (optional, ₦)
                </label>
                <div className="mt-1.5 flex gap-2">
                  <input
                    id="sell-price"
                    type="number"
                    min={0}
                    value={askingPrice}
                    onChange={(e) => setAskingPrice(e.target.value)}
                    placeholder="e.g. 68000"
                    className="min-h-[42px] w-full rounded-lg border border-emerald-900/80 bg-[#070d0a] px-3 py-2 font-mono text-sm text-emerald-50 placeholder:text-emerald-700 tabular-nums"
                  />
                  <select
                    aria-label="Price unit"
                    value={askingPricePer}
                    onChange={(e) =>
                      setAskingPricePer(
                        e.target.value as "kg" | "bag" | "tonne" | "basket" | "total"
                      )
                    }
                    className="min-h-[42px] rounded-lg border border-emerald-900/80 bg-[#070d0a] px-2 text-xs text-emerald-100 shrink-0"
                  >
                    <option value="bag">/ bag</option>
                    <option value="kg">/ kg</option>
                    <option value="basket">/ basket</option>
                    <option value="tonne">/ tonne</option>
                    <option value="total">total</option>
                  </select>
                </div>
              </div>

              <div>
                <span className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-emerald-300/80">
                  Harvest Photo (optional)
                </span>
                <div className="mt-1.5 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-2 rounded-lg border border-emerald-700 bg-[#070d0a] px-3 text-xs font-semibold text-emerald-100 hover:bg-emerald-950"
                  >
                    {photoDataUrl ? (
                      <Camera className="h-4 w-4 text-emerald-400" />
                    ) : (
                      <Upload className="h-4 w-4 text-emerald-400" />
                    )}
                    <span>{photoDataUrl ? "Change photo" : "Add photo"}</span>
                  </button>
                  {photoDataUrl && (
                    <button
                      type="button"
                      onClick={() => setPhotoDataUrl(undefined)}
                      className="min-h-[42px] rounded-lg border border-emerald-900 bg-[#070d0a] px-2.5 text-emerald-300 hover:bg-emerald-950"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    void handlePhotoUpload(e.target.files?.[0]);
                    e.target.value = "";
                  }}
                />
              </div>
            </div>

            {photoDataUrl && (
              <img
                src={photoDataUrl}
                alt="Harvest preview"
                className="h-36 w-full rounded-lg border border-emerald-900/70 object-cover"
              />
            )}

            <div>
              <label
                htmlFor="sell-notes"
                className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-emerald-300/80"
              >
                Notes for buyers (optional)
              </label>
              <input
                id="sell-notes"
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Sun-dried, packed in 100 kg bags"
                className="mt-1.5 min-h-[42px] w-full rounded-lg border border-emerald-900/80 bg-[#070d0a] px-3 py-2 text-sm text-emerald-50 placeholder:text-emerald-700"
              />
            </div>

            {/* PRO Featured Listing Option */}
            <div className="flex items-center justify-between gap-2 rounded-lg border border-emerald-900/70 bg-[#070d0a] px-3 py-2.5 text-xs">
              <label className="flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={planTier === "PRO" && featureNewListing}
                  onChange={(e) => {
                    if (planTier !== "PRO") {
                      onOpenUpgrade("Featured listings help buyers spot your harvest first (PRO).");
                      return;
                    }
                    setFeatureNewListing(e.target.checked);
                  }}
                  className="h-4 w-4 accent-emerald-500"
                />
                <span className="font-semibold text-emerald-100">
                  Feature this listing at top
                </span>
              </label>
              {planTier === "FREE" && (
                <span className="rounded bg-amber-500/20 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-300">
                  PRO
                </span>
              )}
            </div>

            <button
              type="submit"
              className="w-full min-h-[46px] rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-bold text-slate-950 hover:bg-emerald-400"
            >
              {isOnline ? "Post Harvest Listing" : "Save Offline (Post When Online)"}
            </button>
          </form>

          {/* Right Column: Farmer's Saved Listings */}
          <section className="space-y-3 rounded-xl border border-emerald-900/60 bg-[#0d1712] p-5 lg:col-span-6">
            <h3 className="font-display text-base font-bold text-emerald-50">
              My Harvest Listings ({listings.length})
            </h3>

            {listings.length === 0 ? (
              <div className="rounded-xl border border-dashed border-emerald-900/70 bg-[#070d0a] p-8 text-center text-xs text-emerald-200/75">
                No listings yet. Add your harvest on the left — it works online and offline.
              </div>
            ) : (
              <div className="space-y-3">
                {listings.map((item) => (
                  <div
                    key={item.id}
                    className={`rounded-xl border p-4 text-xs space-y-2.5 ${
                      item.isFeatured
                        ? "border-emerald-400/70 bg-emerald-950/25"
                        : "border-emerald-900/70 bg-[#070d0a]"
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10px] font-bold">
                          <span
                            className={`rounded px-2 py-0.5 ${
                              item.status === "sold"
                                ? "bg-emerald-500/20 text-emerald-300"
                                : item.status === "waiting_sync"
                                  ? "bg-amber-500/20 text-amber-300"
                                  : "bg-emerald-500 text-slate-950"
                            }`}
                          >
                            {item.status === "sold"
                              ? t.soldBadge
                              : item.status === "waiting_sync"
                                ? t.waitingSyncBadge
                                : t.postedBadge}
                          </span>
                          <span className="rounded border border-emerald-800 px-2 py-0.5 text-emerald-200">
                            Grade {item.qualityGrade}
                          </span>
                          {item.isFeatured && (
                            <span className="rounded bg-amber-400 px-2 py-0.5 text-slate-950">
                              FEATURED
                            </span>
                          )}
                        </div>
                        <h4 className="mt-1.5 font-display text-sm font-bold text-emerald-50">
                          {item.crop} — {item.quantity} {item.unit} ({item.quantityKg.toLocaleString()} kg)
                        </h4>
                        <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-emerald-200/80">
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3 w-3 text-emerald-400" />
                            {item.shareLocation
                              ? `${item.lga}, ${item.state}`
                              : "Location hidden"}
                          </span>
                          <span>· Ready: {item.harvestDate}</span>
                          {item.askingPriceNgn && (
                            <span className="font-mono font-bold text-amber-300">
                              · {formatNgn(item.askingPriceNgn)}/{item.askingPricePer}
                            </span>
                          )}
                        </div>
                      </div>

                      {item.photoDataUrl && (
                        <img
                          src={item.photoDataUrl}
                          alt={item.crop}
                          className="h-14 w-14 rounded-lg border border-emerald-900/70 object-cover shrink-0"
                        />
                      )}
                    </div>

                    {item.healthFlags.length > 0 && (
                      <div className="space-y-1 border-t border-emerald-900/50 pt-2">
                        {item.healthFlags.map((flag) => (
                          <div
                            key={flag.scanId}
                            className={`text-[11px] ${
                              flag.severity === "warning"
                                ? "text-red-300"
                                : flag.severity === "recovered"
                                  ? "text-emerald-300"
                                  : "text-amber-300"
                            }`}
                          >
                            • {flag.label}
                          </div>
                        ))}
                      </div>
                    )}

                    {item.status === "sold" && item.soldPriceNgn && (
                      <div className="font-mono text-[11px] font-bold text-emerald-300">
                        Sold for {formatNgn(item.soldPriceNgn)}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-2 border-t border-emerald-900/50 pt-2.5">
                      <button
                        type="button"
                        onClick={() => {
                          setBuyerCropFilter(item.crop);
                          setSubTab("buyers");
                        }}
                        className="min-h-[34px] rounded-lg bg-emerald-500 px-3 py-1 text-[11px] font-bold text-slate-950 hover:bg-emerald-400"
                      >
                        Find Buyers
                      </button>

                      {item.status !== "sold" && (
                        <button
                          type="button"
                          onClick={() => {
                            setSoldDialogId(item.id);
                            setSoldPriceInput(
                              item.askingPriceNgn ? String(item.askingPriceNgn) : ""
                            );
                          }}
                          className="min-h-[34px] rounded-lg border border-emerald-700 bg-[#0d1712] px-3 py-1 text-[11px] font-semibold text-emerald-200 hover:bg-emerald-950"
                        >
                          Mark Sold
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => {
                          if (planTier !== "PRO") {
                            onOpenUpgrade("Featured listings are a BEE PRO feature.");
                            return;
                          }
                          onToggleFeaturedListing(item.id);
                        }}
                        className="min-h-[34px] rounded-lg border border-amber-500/40 bg-amber-950/30 px-2.5 py-1 text-[11px] font-semibold text-amber-200 hover:bg-amber-950/60"
                      >
                        {item.isFeatured ? "Unfeature" : "Feature · PRO"}
                      </button>

                      <button
                        type="button"
                        onClick={() => onDeleteListing(item.id)}
                        className="ml-auto inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-red-500/35 bg-red-950/25 px-2.5 py-1 text-[11px] font-semibold text-red-200 hover:bg-red-950/55"
                      >
                        <Trash2 className="h-3 w-3" />
                        Remove
                      </button>
                    </div>

                    {soldDialogId === item.id && (
                      <div className="space-y-2 rounded-lg border border-emerald-700/70 bg-[#0d1712] p-3">
                        <div className="font-bold text-emerald-200">Record sale & review buyer</div>
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                          <input
                            type="number"
                            min={0}
                            placeholder="Total received (₦)"
                            value={soldPriceInput}
                            onChange={(e) => setSoldPriceInput(e.target.value)}
                            className="min-h-[38px] rounded-lg border border-emerald-900 bg-[#070d0a] px-2.5 text-xs text-emerald-50"
                          />
                          <select
                            value={soldBuyerId}
                            onChange={(e) => setSoldBuyerId(e.target.value)}
                            className="min-h-[38px] rounded-lg border border-emerald-900 bg-[#070d0a] px-2.5 text-xs text-emerald-50"
                          >
                            {SAMPLE_BUYERS.map((b) => (
                              <option key={b.id} value={b.id}>
                                {b.name}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              const buyer = SAMPLE_BUYERS.find((b) => b.id === soldBuyerId);
                              onMarkListingSold(
                                item.id,
                                Number(soldPriceInput) || undefined,
                                soldBuyerId
                              );
                              setSoldDialogId(null);
                              if (buyer) setReviewTarget(buyer);
                            }}
                            className="min-h-[36px] rounded-lg bg-emerald-500 px-3 text-[11px] font-bold text-slate-950"
                          >
                            Confirm Sold
                          </button>
                          <button
                            type="button"
                            onClick={() => setSoldDialogId(null)}
                            className="min-h-[36px] rounded-lg border border-emerald-800 px-3 text-[11px] text-emerald-200"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* 2. BUYER MATCHING */}
      {subTab === "buyers" && (
        <section className="space-y-4">
          <div className="grid grid-cols-1 gap-3 rounded-xl border border-emerald-900/60 bg-[#0d1712] p-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="buyer-crop-filter"
                className="block font-mono text-[10px] font-bold uppercase text-emerald-300/80"
              >
                Filter by crop
              </label>
              <select
                id="buyer-crop-filter"
                value={buyerCropFilter}
                onChange={(e) => setBuyerCropFilter(e.target.value)}
                className="mt-1 min-h-[40px] w-full rounded-lg border border-emerald-900/80 bg-[#070d0a] px-3 text-xs text-emerald-50"
              >
                <option value="All">All crops</option>
                {HARVEST_CROP_OPTIONS.filter((c) => c !== "Other").map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="buyer-qty-filter"
                className="block font-mono text-[10px] font-bold uppercase text-emerald-300/80"
              >
                Minimum quantity (kg)
              </label>
              <input
                id="buyer-qty-filter"
                type="number"
                min={0}
                step={100}
                value={buyerMinQtyKg}
                onChange={(e) =>
                  setBuyerMinQtyKg(Math.max(0, Number(e.target.value)))
                }
                className="mt-1 min-h-[40px] w-full rounded-lg border border-emerald-900/80 bg-[#070d0a] px-3 font-mono text-xs text-emerald-50 tabular-nums"
              />
            </div>

            <div>
              <label
                htmlFor="buyer-sort"
                className="block font-mono text-[10px] font-bold uppercase text-emerald-300/80"
              >
                Sort by
              </label>
              <select
                id="buyer-sort"
                value={buyerSort}
                onChange={(e) => setBuyerSort(e.target.value as BuyerSortKey)}
                className="mt-1 min-h-[40px] w-full rounded-lg border border-emerald-900/80 bg-[#070d0a] px-3 text-xs text-emerald-50"
              >
                <option value="distance">Nearest distance</option>
                <option value="price">Highest estimated price</option>
                <option value="rating">Highest rating</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {matchedBuyers.map((buyer) => {
              const isBulkLocked = false;
              const contactShared = privacy.sharedPhoneBuyerIds.includes(buyer.id);
              const buyerReviewsList = buyerReviews.filter((r) => r.buyerId === buyer.id);

              return (
                <div
                  key={buyer.id}
                  className="flex flex-col justify-between space-y-3 rounded-xl border border-emerald-900/70 bg-[#0d1712] p-4 text-xs"
                >
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 font-mono text-[10px] font-bold uppercase text-emerald-300">
                        <Building2 className="h-3.5 w-3.5 text-emerald-400" />
                        {buyer.type}
                      </span>
                      <div className="flex flex-wrap items-center gap-1.5">
                        {buyer.isSample && (
                          <span className="rounded bg-amber-500/20 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-300">
                            {t.sampleDataBadge}
                          </span>
                        )}
                        {buyer.verified && (
                          <span className="inline-flex items-center gap-1 rounded bg-emerald-500/20 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-300">
                            <ShieldCheck className="h-3 w-3" />
                            Verified
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-start justify-between gap-2">
                      <h4 className="font-display text-sm font-bold text-emerald-50">
                        {buyer.name}
                      </h4>
                      <span className="inline-flex items-center gap-1 font-mono font-bold text-amber-300 tabular-nums shrink-0">
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                        {buyer.rating} ({buyer.reviewCount})
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-[11px] text-emerald-200/85">
                      <div>
                        <span className="text-emerald-400 font-semibold">Crops:</span>{" "}
                        {buyer.cropsWanted.join(", ")}
                      </div>
                      <div>
                        <span className="text-emerald-400 font-semibold">Distance:</span>{" "}
                        {buyer.distanceKm} km ({buyer.state})
                      </div>
                      <div>
                        <span className="text-emerald-400 font-semibold">Area:</span>{" "}
                        {buyer.areaServed}
                      </div>
                      <div>
                        <span className="text-emerald-400 font-semibold">Quantity:</span>{" "}
                        {buyer.usualQuantityLabel}
                      </div>
                    </div>

                    <div className="rounded-lg border border-emerald-900/60 bg-[#070d0a] px-3 py-2 font-mono text-[11px] text-amber-300 tabular-nums">
                      Est. offer: {formatNgn(buyer.offeredPriceMinNgn)} –{" "}
                      {formatNgn(buyer.offeredPriceMaxNgn)} / {buyer.priceUnitLabel}{" "}
                      <span className="text-emerald-300/70">(Sample estimate)</span>
                    </div>

                    {buyerReviewsList.length > 0 && (
                      <div className="rounded-lg border border-emerald-900/60 bg-[#070d0a] p-2.5 text-[11px] text-emerald-100/90">
                        <span className="font-semibold text-emerald-400">Latest review:</span>{" "}
                        &ldquo;{buyerReviewsList[0].comment}&rdquo; ({buyerReviewsList[0].rating}/5)
                      </div>
                    )}
                  </div>

                  <div className="space-y-2 border-t border-emerald-900/60 pt-3">
                    {isBulkLocked ? (
                      <button
                        type="button"
                        onClick={() =>
                          onOpenUpgrade("Direct bulk-buyer contact is included in BEE PRO.")
                        }
                        className="inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded-lg border border-amber-500/40 bg-amber-950/35 px-3 font-bold text-amber-200 hover:bg-amber-950/60"
                      >
                        <Lock className="h-3.5 w-3.5" />
                        <span>Unlock Bulk Buyer · PRO</span>
                      </button>
                    ) : !contactShared ? (
                      <button
                        type="button"
                        onClick={() => {
                          setPhoneDraft(privacy.farmerPhone);
                          setContactConsentBuyer(buyer);
                        }}
                        className="inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded-lg bg-emerald-500 px-3 font-bold text-slate-950 hover:bg-emerald-400"
                      >
                        <Phone className="h-3.5 w-3.5" />
                        <span>{t.shareMyContactBtn}</span>
                      </button>
                    ) : (
                      <div className="grid grid-cols-3 gap-2">
                        <a
                          href={`tel:${buyer.phone}`}
                          className="inline-flex min-h-[38px] items-center justify-center gap-1 rounded-lg bg-emerald-500 px-2 font-bold text-slate-950 hover:bg-emerald-400"
                        >
                          <Phone className="h-3.5 w-3.5" />
                          <span>Call</span>
                        </a>
                        <a
                          href={`https://wa.me/${buyer.whatsapp}?text=${encodeURIComponent(
                            `Hello ${buyer.name}, I am a farmer using BEE. You can reach me on ${privacy.farmerPhone}.`
                          )}`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex min-h-[38px] items-center justify-center gap-1 rounded-lg border border-emerald-500/60 bg-emerald-950/60 px-2 font-bold text-emerald-100 hover:bg-emerald-900"
                        >
                          <MessageCircle className="h-3.5 w-3.5 text-emerald-400" />
                          <span>WhatsApp</span>
                        </a>
                        <a
                          href={`sms:${buyer.phone}?body=${encodeURIComponent(
                            `Hello ${buyer.name}, harvest listing enquiry. Contact: ${privacy.farmerPhone}`
                          )}`}
                          className="inline-flex min-h-[38px] items-center justify-center gap-1 rounded-lg border border-emerald-700 bg-[#070d0a] px-2 font-bold text-emerald-200 hover:bg-emerald-950"
                        >
                          <MessageSquare className="h-3.5 w-3.5 text-emerald-400" />
                          <span>SMS</span>
                        </a>
                      </div>
                    )}

                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <button
                        type="button"
                        onClick={() => setReviewTarget(buyer)}
                        className="inline-flex items-center gap-1 font-semibold text-emerald-300 hover:text-emerald-200"
                      >
                        <Star className="h-3 w-3" />
                        <span>{t.rateReviewBtn}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setReportTarget(buyer)}
                        className="inline-flex items-center gap-1 font-semibold text-red-300 hover:text-red-200"
                      >
                        <Flag className="h-3 w-3" />
                        <span>{t.reportBuyerBtn}</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Payment Placeholder (No in-page payment processing) */}
          <div className="flex items-start gap-3 rounded-xl border border-emerald-900/70 bg-[#0d1712] p-4 text-xs">
            <CreditCard className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
            <div className="space-y-1">
              <div className="font-bold text-emerald-100">
                Payment Protection (Coming Later)
              </div>
              <p className="text-emerald-200/80">{t.paymentPlaceholderLabel}</p>
            </div>
          </div>

          {buyerReports.length > 0 && (
            <div className="rounded-xl border border-red-500/30 bg-[#0d1712] p-4 text-xs space-y-2">
              <div className="font-bold text-red-300">
                Your saved buyer reports ({buyerReports.length})
              </div>
              {buyerReports.map((rep) => (
                <div key={rep.id} className="text-emerald-100/85">
                  • <strong>{rep.buyerName}</strong> — {rep.reason} ({rep.createdAt.slice(0, 10)})
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* 3. PRICE GUIDE */}
      {subTab === "prices" && (
        <section className="space-y-4 rounded-xl border border-emerald-900/60 bg-[#0d1712] p-5 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-base font-bold text-emerald-50">
                Market Price Guide
              </h3>
              <p className="mt-0.5 text-amber-300 font-semibold">
                {t.priceEstimateNotice}
              </p>
            </div>
            <span className="rounded bg-amber-500 px-2 py-0.5 font-mono text-[10px] font-bold text-slate-950">
              {t.sampleDataBadge}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="price-crop"
                className="block font-mono text-[10px] font-bold uppercase text-emerald-300/80"
              >
                Crop
              </label>
              <select
                id="price-crop"
                value={priceCrop}
                onChange={(e) =>
                  setPriceCrop(
                    e.target.value as Exclude<CropOption, "Auto" | "Other">
                  )
                }
                className="mt-1 min-h-[42px] w-full rounded-lg border border-emerald-900/80 bg-[#070d0a] px-3 text-sm text-emerald-50"
              >
                {HARVEST_CROP_OPTIONS.filter((c) => c !== "Other").map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="price-state"
                className="block font-mono text-[10px] font-bold uppercase text-emerald-300/80"
              >
                State
              </label>
              <select
                id="price-state"
                value={priceState}
                onChange={(e) => setPriceState(e.target.value)}
                className="mt-1 min-h-[42px] w-full rounded-lg border border-emerald-900/80 bg-[#070d0a] px-3 text-sm text-emerald-50"
              >
                {NIGERIAN_STATES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {activePriceEntry ? (
            <div className="rounded-xl border border-emerald-600/50 bg-[#070d0a] p-5 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-emerald-300">
                <span>
                  {activePriceEntry.crop} · {activePriceEntry.state}
                </span>
                <span>Last updated: {activePriceEntry.lastUpdated}</span>
              </div>
              <div className="font-mono text-2xl font-bold text-emerald-400 tabular-nums">
                {formatNgn(activePriceEntry.minNgn)} –{" "}
                {formatNgn(activePriceEntry.maxNgn)}{" "}
                <span className="text-sm text-emerald-200">
                  / {activePriceEntry.unitLabel}
                </span>
              </div>
              <p className="text-emerald-200/85">{activePriceEntry.note}</p>
              <p className="text-[11px] text-amber-300">
                {t.priceEstimateNotice}
              </p>
            </div>
          ) : (
            <div className="rounded-xl border border-amber-500/40 bg-amber-950/30 p-5 space-y-2 text-amber-100">
              <div className="flex items-center gap-2 font-bold text-amber-300">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>
                  {t.noPriceDataTitle} ({priceCrop}, {priceState})
                </span>
              </div>
              <p className="leading-relaxed">{t.noPriceDataAdvice}</p>
            </div>
          )}
        </section>
      )}

      {/* 4. GROUP SELLING */}
      {subTab === "groups" && (
        <section className="space-y-4">
          <div className="rounded-xl border border-emerald-900/60 bg-[#0d1712] p-5 space-y-3 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="flex items-center gap-2 font-display text-base font-bold text-emerald-50">
                  <Users className="h-5 w-5 text-emerald-400" />
                  <span>Group Selling Pools</span>
                </h3>
                <p className="mt-0.5 text-emerald-200/80">
                  Combine your crop with nearby farmers to attract bigger buyers and better prices.
                </p>
              </div>
              <span className="rounded bg-amber-500 px-2 py-0.5 font-mono text-[10px] font-bold text-slate-950">
                {t.sampleDataBadge}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {groupPools.map((pool) => {
                const totalKg = pool.members.reduce((s, m) => s + m.quantityKg, 0);
                const pctTarget = Math.min(100, Math.round((totalKg / pool.targetKg) * 100));

                return (
                  <div
                    key={pool.id}
                    className="rounded-xl border border-emerald-900/70 bg-[#070d0a] p-4 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-mono text-[10px] font-bold uppercase text-emerald-400">
                          {pool.crop} · Grade {pool.qualityGrade} · {pool.lga}, {pool.state}
                        </div>
                        <h4 className="mt-0.5 font-display text-sm font-bold text-emerald-50">
                          {pool.title}
                        </h4>
                      </div>
                      {pool.isSample && (
                        <span className="rounded bg-amber-500/20 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-300">
                          {t.sampleDataBadge}
                        </span>
                      )}
                    </div>

                    <div className="space-y-1">
                      <div className="flex justify-between font-mono text-[11px] tabular-nums">
                        <span className="text-emerald-200">
                          Combined: {totalKg.toLocaleString()} kg
                        </span>
                        <span className="text-amber-300">
                          Target: {pool.targetKg.toLocaleString()} kg ({pctTarget}%)
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-emerald-950">
                        <div
                          className="h-full rounded-full bg-emerald-500"
                          style={{ width: `${Math.max(4, pctTarget)}%` }}
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5 border-t border-emerald-900/60 pt-2">
                      <div className="font-mono text-[10px] font-bold uppercase text-emerald-300/80">
                        Each farmer&apos;s share
                      </div>
                      {pool.members.length === 0 ? (
                        <p className="text-[11px] text-emerald-200/70">
                          Be the first farmer to add your share.
                        </p>
                      ) : (
                        pool.members.map((m) => {
                          const sharePct =
                            totalKg > 0 ? Math.round((m.quantityKg / totalKg) * 100) : 0;
                          return (
                            <div
                              key={m.id}
                              className="flex items-center justify-between gap-2 text-[11px]"
                            >
                              <span className={m.isYou ? "font-bold text-emerald-300" : "text-emerald-100/90"}>
                                {m.farmerName} ({m.community})
                              </span>
                              <span className="font-mono text-emerald-200 tabular-nums">
                                {m.quantityKg.toLocaleString()} kg · {sharePct}%
                              </span>
                            </div>
                          );
                        })
                      )}
                    </div>

                    {joiningPoolId === pool.id ? (
                      <div className="space-y-2 rounded-lg border border-emerald-700/70 bg-[#0d1712] p-3">
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="text"
                            placeholder="Your name"
                            value={joinName}
                            onChange={(e) => setJoinName(e.target.value)}
                            className="min-h-[36px] rounded border border-emerald-900 bg-[#070d0a] px-2.5 text-xs text-emerald-50"
                          />
                          <input
                            type="text"
                            placeholder="Community"
                            value={joinCommunity}
                            onChange={(e) => setJoinCommunity(e.target.value)}
                            className="min-h-[36px] rounded border border-emerald-900 bg-[#070d0a] px-2.5 text-xs text-emerald-50"
                          />
                          <input
                            type="number"
                            min={1}
                            value={joinQty}
                            onChange={(e) => setJoinQty(Math.max(1, Number(e.target.value)))}
                            className="min-h-[36px] rounded border border-emerald-900 bg-[#070d0a] px-2.5 font-mono text-xs text-emerald-50"
                          />
                          <select
                            value={joinUnit}
                            onChange={(e) => setJoinUnit(e.target.value as HarvestUnit)}
                            className="min-h-[36px] rounded border border-emerald-900 bg-[#070d0a] px-2 text-xs text-emerald-50"
                          >
                            <option value="bags">bags (~100 kg)</option>
                            <option value="kg">kg</option>
                            <option value="baskets">baskets (~30 kg)</option>
                            <option value="tonnes">tonnes</option>
                          </select>
                        </div>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => handleJoinPool(pool)}
                            className="min-h-[36px] rounded-lg bg-emerald-500 px-3 text-[11px] font-bold text-slate-950"
                          >
                            Add My Share
                          </button>
                          <button
                            type="button"
                            onClick={() => setJoiningPoolId(null)}
                            className="min-h-[36px] rounded-lg border border-emerald-800 px-3 text-[11px] text-emerald-200"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setJoiningPoolId(pool.id)}
                        className="min-h-[38px] w-full rounded-lg bg-emerald-500 px-3 text-xs font-bold text-slate-950 hover:bg-emerald-400"
                      >
                        Join This Group
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Create Group Pool (PRO Management) */}
          <form
            onSubmit={handleCreatePool}
            className="rounded-xl border border-emerald-900/60 bg-[#0d1712] p-5 space-y-3 text-xs"
          >
            <div className="flex items-center justify-between gap-2">
              <h4 className="font-bold text-emerald-100">
                Create & Manage a New Group Pool
              </h4>
              <span className="rounded bg-amber-500/20 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-300">
                PRO
              </span>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <input
                type="text"
                placeholder="Group name (e.g. Oyo Maize Co-op)"
                value={newPoolTitle}
                onChange={(e) => setNewPoolTitle(e.target.value)}
                className="min-h-[40px] rounded-lg border border-emerald-900 bg-[#070d0a] px-3 text-xs text-emerald-50"
              />
              <select
                value={newPoolCrop}
                onChange={(e) =>
                  setNewPoolCrop(
                    e.target.value as Exclude<CropOption, "Auto" | "Other">
                  )
                }
                className="min-h-[40px] rounded-lg border border-emerald-900 bg-[#070d0a] px-3 text-xs text-emerald-50"
              >
                {HARVEST_CROP_OPTIONS.filter((c) => c !== "Other").map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <input
                type="number"
                min={500}
                step={500}
                value={newPoolTargetKg}
                onChange={(e) => setNewPoolTargetKg(Number(e.target.value))}
                placeholder="Target kg"
                className="min-h-[40px] rounded-lg border border-emerald-900 bg-[#070d0a] px-3 font-mono text-xs text-emerald-50"
              />
            </div>
            <button
              type="submit"
              className="min-h-[40px] rounded-lg border border-amber-500/40 bg-amber-950/35 px-4 font-bold text-amber-200 hover:bg-amber-950/60"
            >
              {planTier === "PRO" ? "Create Group Pool" : "Unlock Group Management · PRO"}
            </button>
          </form>
        </section>
      )}

      {/* 5. STORAGE & HARVEST SUPPORT */}
      {subTab === "storage" && (
        <section className="space-y-4">
          <div className="rounded-xl border border-emerald-900/60 bg-[#0d1712] p-5 space-y-4 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 font-display text-base font-bold text-emerald-50">
                <Warehouse className="h-5 w-5 text-emerald-400" />
                <span>Storage & Spoilage Tips</span>
              </h3>
              <select
                aria-label="Storage crop"
                value={storageCrop}
                onChange={(e) =>
                  setStorageCrop(
                    e.target.value as Exclude<CropOption, "Auto" | "Other">
                  )
                }
                className="min-h-[38px] rounded-lg border border-emerald-900 bg-[#070d0a] px-3 text-xs text-emerald-50"
              >
                {CROP_STORAGE_GUIDES.map((g) => (
                  <option key={g.crop} value={g.crop}>
                    {g.crop}
                  </option>
                ))}
              </select>
            </div>

            <div
              className={`rounded-xl border p-4 space-y-1 ${
                activeStorageGuide.sellQuickly
                  ? "border-amber-500/50 bg-amber-950/35 text-amber-100"
                  : "border-emerald-500/40 bg-emerald-950/30 text-emerald-100"
              }`}
            >
              <div className="font-bold">
                {activeStorageGuide.sellQuickly
                  ? `Sell quickly — ${activeStorageGuide.shelfLife}`
                  : `Stores well — ${activeStorageGuide.shelfLife}`}
              </div>
              <p>{activeStorageGuide.sellQuicklyNote}</p>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-emerald-900/70 bg-[#070d0a] p-4 space-y-2">
                <div className="font-bold text-emerald-300">How to store safely</div>
                <ul className="list-disc space-y-1.5 pl-4 text-emerald-100/90">
                  {activeStorageGuide.storageTips.map((tip, i) => (
                    <li key={i}>{tip}</li>
                  ))}
                </ul>
              </div>
              <div className="rounded-xl border border-red-500/35 bg-[#070d0a] p-4 space-y-2">
                <div className="font-bold text-red-300">Watch out for spoilage</div>
                <ul className="list-disc space-y-1.5 pl-4 text-red-100/90">
                  {activeStorageGuide.spoilageWarnings.map((warn, i) => (
                    <li key={i}>{warn}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-emerald-900/60 bg-[#0d1712] p-5 space-y-3 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="font-display text-sm font-bold text-emerald-50">
                Nearby Warehouses & Cold Rooms
              </h4>
              <span className="rounded bg-amber-500 px-2 py-0.5 font-mono text-[10px] font-bold text-slate-950">
                {t.sampleDataBadge}
              </span>
            </div>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {SAMPLE_WAREHOUSES.map((wh) => (
                <div
                  key={wh.id}
                  className="rounded-xl border border-emerald-900/70 bg-[#070d0a] p-3.5 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-emerald-50">{wh.name}</span>
                    {wh.verified && (
                      <span className="inline-flex items-center gap-1 rounded bg-emerald-500/20 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-300">
                        <ShieldCheck className="h-3 w-3" />
                        Verified
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-emerald-300">
                    {wh.type} · {wh.lga}, {wh.state} · {wh.distanceKm} km
                  </div>
                  <div className="text-[11px] text-emerald-200/80">
                    Accepts: {wh.cropsAccepted.join(", ")} — {wh.capacityNote}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 6. PRO REPORTS & DEMAND ALERTS */}
      {subTab === "pro" && (
        <section className="space-y-4">
          {planTier === "FREE" ? (
            <div className="rounded-xl border border-amber-500/40 bg-[#0d1712] p-6 space-y-3 text-xs">
              <div className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase text-amber-300">
                <Sparkles className="h-4 w-4" />
                <span>BEE PRO · Harvest Growth Tools</span>
              </div>
              <h3 className="font-display text-lg font-bold text-emerald-50">
                Unlock Sales Reports, Demand Alerts, Bulk Buyers & Featured Listings
              </h3>
              <p className="text-emerald-200/85 leading-relaxed">
                Creating listings, seeing price guides, viewing buyers, storage tips, safety warnings, and contacting buyers are always FREE.
              </p>
              <button
                type="button"
                onClick={() =>
                  onOpenUpgrade("Unlock sales reports, demand alerts, group management, featured listings, and bulk buyers.")
                }
                className="min-h-[42px] rounded-xl bg-amber-400 px-5 font-bold text-slate-950 hover:bg-amber-300"
              >
                {t.upgradeToProBtn}
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="rounded-xl border border-emerald-900/60 bg-[#0d1712] p-5 space-y-4 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="flex items-center gap-2 font-display text-base font-bold text-emerald-50">
                    <BarChart3 className="h-5 w-5 text-emerald-400" />
                    <span>Harvest Sales Report</span>
                  </h3>
                  <button
                    type="button"
                    onClick={handleExportSalesReport}
                    className="min-h-[38px] rounded-lg bg-emerald-500 px-3.5 font-bold text-slate-950 hover:bg-emerald-400"
                  >
                    Export CSV
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 font-mono tabular-nums">
                  <div className="rounded-xl border border-emerald-900/70 bg-[#070d0a] p-4">
                    <div className="text-[10px] text-emerald-300/75">TOTAL LISTED</div>
                    <div className="mt-1 text-xl font-bold text-emerald-50">
                      {totalKgListed.toLocaleString()} kg
                    </div>
                  </div>
                  <div className="rounded-xl border border-emerald-900/70 bg-[#070d0a] p-4">
                    <div className="text-[10px] text-emerald-300/75">COMPLETED SALES</div>
                    <div className="mt-1 text-xl font-bold text-emerald-400">
                      {listings.filter((l) => l.status === "sold").length}
                    </div>
                  </div>
                  <div className="rounded-xl border border-emerald-900/70 bg-[#070d0a] p-4">
                    <div className="text-[10px] text-emerald-300/75">RECORDED REVENUE</div>
                    <div className="mt-1 text-xl font-bold text-amber-300">
                      {formatNgn(totalSalesRevenue)}
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-emerald-900/60 bg-[#0d1712] p-5 space-y-3 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="flex items-center gap-2 font-display text-sm font-bold text-emerald-50">
                    <Bell className="h-4 w-4 text-amber-400" />
                    <span>Buyer Demand Alerts</span>
                  </h4>
                  <span className="rounded bg-amber-500 px-2 py-0.5 font-mono text-[10px] font-bold text-slate-950">
                    {t.sampleDataBadge}
                  </span>
                </div>
                <div className="space-y-2">
                  {SAMPLE_DEMAND_ALERTS.map((alert) => (
                    <div
                      key={alert.id}
                      className="flex flex-wrap items-start justify-between gap-2 rounded-lg border border-emerald-900/70 bg-[#070d0a] p-3"
                    >
                      <div>
                        <div className="font-bold text-emerald-100">
                          <TrendingUp className="mr-1 inline h-3.5 w-3.5 text-emerald-400" />
                          {alert.crop} needed in {alert.state} ({alert.buyerType})
                        </div>
                        <p className="mt-0.5 text-emerald-200/80">{alert.message}</p>
                      </div>
                      <span className="font-mono text-[11px] font-bold text-amber-300 tabular-nums">
                        {alert.targetKg.toLocaleString()} kg
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </section>
      )}

      {/* Share Contact Privacy Consent Modal */}
      {contactConsentBuyer && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
        >
          <div className="w-full max-w-md space-y-4 rounded-2xl border border-emerald-700/70 bg-[#0b1510] p-5 text-xs text-emerald-50">
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-display text-base font-bold">
                Share phone number with {contactConsentBuyer.name}?
              </h3>
              <button
                type="button"
                onClick={() => setContactConsentBuyer(null)}
                className="rounded border border-emerald-900 p-1 text-emerald-300"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="text-emerald-200/85 leading-relaxed">
              Your phone number is never shared automatically. Enter the number you want to share before Call, WhatsApp, or SMS unlocks for this buyer.
            </p>
            <input
              type="tel"
              value={phoneDraft}
              onChange={(e) => setPhoneDraft(e.target.value)}
              placeholder="+234 80..."
              className="min-h-[42px] w-full rounded-lg border border-emerald-900 bg-[#070d0a] px-3 text-sm text-emerald-50"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setContactConsentBuyer(null)}
                className="min-h-[38px] rounded-lg border border-emerald-800 px-3 font-semibold text-emerald-200"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!phoneDraft.trim()}
                onClick={handleConfirmShareContact}
                className="min-h-[38px] rounded-lg bg-emerald-500 px-4 font-bold text-slate-950 disabled:opacity-50"
              >
                {t.shareMyContactBtn}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Report Buyer Modal */}
      {reportTarget && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
        >
          <div className="w-full max-w-md space-y-4 rounded-2xl border border-red-500/50 bg-[#0b1510] p-5 text-xs text-emerald-50">
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-display text-base font-bold text-red-200">
                {t.reportBuyerBtn}: {reportTarget.name}
              </h3>
              <button
                type="button"
                onClick={() => setReportTarget(null)}
                className="rounded border border-emerald-900 p-1 text-emerald-300"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <select
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
              className="min-h-[40px] w-full rounded-lg border border-emerald-900 bg-[#070d0a] px-3 text-xs text-emerald-50"
            >
              <option>Asked for upfront fee</option>
              <option>Refused to pay after pickup</option>
              <option>Fake identity / wrong location</option>
              <option>Unfair weighing / scale issue</option>
              <option>Other suspicious behaviour</option>
            </select>
            <textarea
              rows={3}
              value={reportDetails}
              onChange={(e) => setReportDetails(e.target.value)}
              placeholder="Describe what happened..."
              className="w-full rounded-lg border border-emerald-900 bg-[#070d0a] p-3 text-xs text-emerald-50"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setReportTarget(null)}
                className="min-h-[38px] rounded-lg border border-emerald-800 px-3 text-emerald-200"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onAddReport({
                    id: `rep_${Date.now()}`,
                    buyerId: reportTarget.id,
                    buyerName: reportTarget.name,
                    reason: reportReason,
                    details: reportDetails.trim(),
                    createdAt: new Date().toISOString(),
                  });
                  setReportDetails("");
                  setReportTarget(null);
                  setStatusNotice(`Report saved for ${reportTarget.name}.`);
                }}
                className="min-h-[38px] rounded-lg bg-red-500 px-4 font-bold text-white"
              >
                Submit Report
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Rate & Review Modal */}
      {reviewTarget && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
        >
          <div className="w-full max-w-md space-y-4 rounded-2xl border border-emerald-700/70 bg-[#0b1510] p-5 text-xs text-emerald-50">
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-display text-base font-bold">
                {t.rateReviewBtn}: {reviewTarget.name}
              </h3>
              <button
                type="button"
                onClick={() => setReviewTarget(null)}
                className="rounded border border-emerald-900 p-1 text-emerald-300"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setReviewRating(n)}
                  className="p-1"
                >
                  <Star
                    className={`h-6 w-6 ${
                      n <= reviewRating
                        ? "fill-amber-400 text-amber-400"
                        : "text-emerald-800"
                    }`}
                  />
                </button>
              ))}
            </div>
            <textarea
              rows={3}
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              placeholder="How was payment, fairness, and pickup?"
              className="w-full rounded-lg border border-emerald-900 bg-[#070d0a] p-3 text-xs text-emerald-50"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setReviewTarget(null)}
                className="min-h-[38px] rounded-lg border border-emerald-800 px-3 text-emerald-200"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onAddReview({
                    id: `rev_${Date.now()}`,
                    buyerId: reviewTarget.id,
                    buyerName: reviewTarget.name,
                    rating: reviewRating,
                    comment: reviewComment.trim() || "Smooth sale.",
                    createdAt: new Date().toISOString(),
                  });
                  setReviewComment("");
                  setReviewRating(5);
                  setReviewTarget(null);
                  setStatusNotice(`Review saved for ${reviewTarget.name}.`);
                }}
                className="min-h-[38px] rounded-lg bg-emerald-500 px-4 font-bold text-slate-950"
              >
                Save Review
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
