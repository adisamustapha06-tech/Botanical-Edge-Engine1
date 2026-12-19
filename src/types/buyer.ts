export type AccountRole = "FARMER" | "BUYER";

export const ADMIN_EMAIL = "adisamustapha06@gmail.com";

export type BuyerCategoryType =
  | "market_trader"
  | "aggregator"
  | "processor"
  | "cooperative"
  | "feed_mill"
  | "exporter"
  | "warehouse"
  | "institution";

export const BUYER_CATEGORY_OPTIONS: Array<{
  value: BuyerCategoryType;
  label: string;
}> = [
  { value: "market_trader", label: "Market Trader" },
  { value: "aggregator", label: "Aggregator" },
  { value: "processor", label: "Processor" },
  { value: "cooperative", label: "Cooperative" },
  { value: "feed_mill", label: "Feed Mill" },
  { value: "exporter", label: "Exporter" },
  { value: "warehouse", label: "Warehouse" },
  { value: "institution", label: "Institution" },
];

export interface BuyerAccountProfile {
  ownerId: string;
  name: string;
  businessName: string;
  buyerType: BuyerCategoryType | string;
  state: string;
  lga: string;
  areasServed: string;
  phone: string;
  cropsWanted: string[];
  quantityNeeded: string;
  qualityWanted: string; // e.g. "Grade A", "Grade B", "Grade C", "Any"
  verified: boolean;
  verifiedAt?: string;
  adminNote?: string;
  createdAtMs?: number;
  updatedAtMs?: number;
}

export interface BuyRequest {
  requestId: string;
  ownerId: string;
  businessName: string;
  buyerType: string;
  buyerVerified: boolean;
  buyerPhone: string;
  crop: string;
  quantity: number;
  unit: string;
  quality: string;
  state: string;
  lga: string;
  deliveryArea: string;
  priceOfferedNgn?: number;
  neededByDate: string;
  notes?: string;
  status: "open" | "closed";
  createdAtMs?: number;
}

export interface PublicHarvestListing {
  listingId: string;
  ownerId: string;
  farmerLabel: string;
  crop: string;
  quantity: number;
  unit: string;
  quality: string;
  harvestDate: string;
  state: string;
  lga: string;
  community: string;
  askingPriceNgn?: number;
  healthNote?: string;
  contactShared: boolean;
  contactPhone: string;
  status: "open" | "sold" | "withdrawn";
  createdAtMs?: number;
}

export type NotificationKind =
  | "BUYER_MATCH"
  | "LISTING_MATCH"
  | "BUYER_VERIFIED"
  | "BUYER_REVOKED";

export interface MatchNotification {
  notifId: string;
  senderId: string;
  recipientId: string;
  kind: NotificationKind;
  title: string;
  body: string;
  crop?: string;
  location?: string;
  contactPhone?: string;
  read: boolean;
  createdAtMs?: number;
}

export interface BuyerMatchScore {
  buyerId: string;
  businessName: string;
  buyerType: string;
  phone: string;
  verified: boolean;
  state: string;
  lga: string;
  areasServed: string;
  quantityNeeded: string;
  qualityWanted: string;
  score: number; // 0..100
  reasons: string[];
  requestId?: string;
  priceOfferedNgn?: number;
  neededByDate?: string;
}

export interface ListingMatchScore {
  listing: PublicHarvestListing;
  score: number; // 0..100
  reasons: string[];
}
