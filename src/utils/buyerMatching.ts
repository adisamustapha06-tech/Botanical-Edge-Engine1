import type {
  BuyerAccountProfile,
  BuyerMatchScore,
  BuyRequest,
} from "../types/buyer";

export function buildTelHref(phone: string): string {
  return `tel:${(phone || "").replace(/[^\d+]/g, "")}`;
}

export function buildSmsHref(phone: string, message: string): string {
  const clean = (phone || "").replace(/[^\d+]/g, "");
  return `sms:${clean}?body=${encodeURIComponent(message)}`;
}

export function buildWhatsAppHref(phone: string, message: string): string {
  let digits = (phone || "").replace(/\D/g, "");
  if (digits.startsWith("0") && digits.length === 11) {
    digits = `234${digits.slice(1)}`;
  }
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function matchBuyersForListing(
  listing: {
    crop: string;
    quantity: number;
    unit: string;
    quality: string;
    state: string;
    lga: string;
    harvestDate?: string;
  },
  buyerProfiles: BuyerAccountProfile[],
  buyRequests: BuyRequest[]
): BuyerMatchScore[] {
  const norm = (s: string | undefined) => (s || "").trim().toLowerCase();
  const targetCrop = norm(listing.crop);
  const results: BuyerMatchScore[] = [];

  for (const req of buyRequests) {
    if (req.status !== "open" || norm(req.crop) !== targetCrop) continue;
    results.push({
      buyerId: req.ownerId,
      businessName: req.businessName,
      buyerType: req.buyerType,
      phone: req.buyerPhone,
      verified: false,
      state: req.state,
      lga: req.lga,
      areasServed: req.deliveryArea,
      quantityNeeded: `${req.quantity} ${req.unit}`,
      qualityWanted: req.quality,
      score: norm(req.state) === norm(listing.state) ? 88 : 65,
      reasons: [`Wants ${req.crop}`],
      requestId: req.requestId,
      priceOfferedNgn: req.priceOfferedNgn,
      neededByDate: req.neededByDate,
    });
  }

  for (const bp of buyerProfiles) {
    if (!(bp.cropsWanted || []).some((c) => norm(c) === targetCrop)) continue;
    results.push({
      buyerId: bp.ownerId,
      businessName: bp.businessName,
      buyerType: bp.buyerType,
      phone: bp.phone,
      verified: false,
      state: bp.state,
      lga: bp.lga,
      areasServed: bp.areasServed,
      quantityNeeded: bp.quantityNeeded,
      qualityWanted: bp.qualityWanted || "Any",
      score: norm(bp.state) === norm(listing.state) ? 80 : 60,
      reasons: [`Buys ${listing.crop}`],
    });
  }

  return results.sort((a, b) => b.score - a.score);
}
