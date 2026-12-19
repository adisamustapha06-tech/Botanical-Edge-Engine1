export type BuyRequestStatus =
  | "Sent"
  | "Seen"
  | "Accepted"
  | "Declined"
  | "Completed";

export interface BuyRequestItem {
  id: string;
  isSample?: boolean;
  listingId?: string;
  isSampleListing?: boolean;
  direction: "outgoing" | "incoming"; // outgoing = buyer sent it; incoming = farmer received it
  crop: string;
  quantityWanted: number;
  unit: string;
  priceOfferedNgn: number; // per unit
  deliveryPlace: string;
  dateNeeded: string;
  notes?: string;
  buyerName: string;
  buyerBusiness?: string;
  buyerPhone: string;
  farmerName: string;
  farmerPhone: string;
  status: BuyRequestStatus;
  counterOfferPriceNgn?: number;
  counterOfferQty?: number;
  counterOfferNote?: string;
  createdAt: string;
  updatedAt: string;
}

export interface HarvestOrder {
  id: string;
  requestId: string;
  listingId?: string;
  crop: string;
  quantity: number;
  unit: string;
  agreedPricePerUnitNgn: number;
  totalNgn: number;
  buyerName: string;
  buyerBusiness?: string;
  buyerPhone: string;
  farmerName: string;
  farmerPhone: string;
  deliveryPlace: string;
  dateNeeded: string;
  status: "Active" | "Completed" | "Cancelled";
  createdAt: string;
  completedAt?: string;
}

const REQUESTS_KEY = "bee_v24_buy_requests_local_v2";
const ORDERS_KEY = "bee_v24_orders_local_v2";
const RESERVED_KEY = "bee_v24_reserved_qty_local_v2";

const SEEDED_INCOMING_REQUEST: BuyRequestItem = {
  id: "sample_req_in_01",
  isSample: true,
  listingId: "sample_maize_01",
  isSampleListing: true,
  direction: "incoming",
  crop: "Maize",
  quantityWanted: 15,
  unit: "bags",
  priceOfferedNgn: 46500,
  deliveryPlace: "Bodija Market, Ibadan",
  dateNeeded: "2026-12-27",
  notes: "Looking for dry yellow maize. SAMPLE DATA.",
  buyerName: "Sadiq Balogun",
  buyerBusiness: "Bodija Grain Traders",
  buyerPhone: "+2348050002299",
  farmerName: "You",
  farmerPhone: "+2348030001101",
  status: "Sent",
  createdAt: new Date(Date.now() - 3 * 3600_000).toISOString(),
  updatedAt: new Date(Date.now() - 3 * 3600_000).toISOString(),
};

export function loadLocalBuyRequests(): BuyRequestItem[] {
  try {
    const raw = localStorage.getItem(REQUESTS_KEY);
    if (!raw) {
      return [SEEDED_INCOMING_REQUEST];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [SEEDED_INCOMING_REQUEST];
  } catch {
    return [SEEDED_INCOMING_REQUEST];
  }
}

export function saveLocalBuyRequests(items: BuyRequestItem[]): void {
  try {
    localStorage.setItem(REQUESTS_KEY, JSON.stringify(items));
  } catch {
    // Non-fatal
  }
}

export function loadLocalOrders(): HarvestOrder[] {
  try {
    const raw = localStorage.getItem(ORDERS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveLocalOrders(items: HarvestOrder[]): void {
  try {
    localStorage.setItem(ORDERS_KEY, JSON.stringify(items));
  } catch {
    // Non-fatal
  }
}

export function loadReservedQuantities(): Record<string, number> {
  try {
    const raw = localStorage.getItem(RESERVED_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export function saveReservedQuantities(map: Record<string, number>): void {
  try {
    localStorage.setItem(RESERVED_KEY, JSON.stringify(map));
  } catch {
    // Non-fatal
  }
}

export function buildTelHref(phone: string): string {
  return `tel:${(phone || "").replace(/[^\d+]/g, "")}`;
}

export function buildWhatsAppHref(phone: string, message: string): string {
  let digits = (phone || "").replace(/\D/g, "");
  if (digits.startsWith("0") && digits.length === 11) {
    digits = `234${digits.slice(1)}`;
  }
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function formatNaira(amount: number): string {
  try {
    return `₦${Math.round(amount || 0).toLocaleString("en-NG")}`;
  } catch {
    return `₦${Math.round(amount || 0)}`;
  }
}
