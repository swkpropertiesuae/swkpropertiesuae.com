/**
 * Investor maths shared by the listing toolkit, shortlist drawer, smart search and owner valuation.
 *
 * Every figure here is either a published UAE rule (DLD 4%, CBUAE LTV caps, Golden Visa threshold)
 * or an explicit, user-editable assumption. Nothing here pretends to be a live market feed:
 * benchmarks are computed from SWK's own listing inventory and are labelled as such in the UI.
 */
import { LISTINGS, type PropertyListing } from "@/lib/listings";

/* ------------------------------------------------------------------ */
/* Published rules & fee schedule (review when DLD / CBUAE update them) */
/* ------------------------------------------------------------------ */

export const GOLDEN_VISA_THRESHOLD_AED = 2_000_000;
export const VAT = 0.05;

export const FEES = {
  dldTransferPct: 0.04,
  dldAdminAed: 580, // title deed issuance (ready) — Oqood admin is charged by the developer instead
  mortgageRegPct: 0.0025,
  mortgageRegAdminAed: 290,
  trusteeAedHigh: 4000, // price >= AED 500K, + VAT
  trusteeAedLow: 2000, // price < AED 500K, + VAT
  agencyPct: 0.02, // + VAT, secondary market only
  bankArrangementPct: 0.01, // max per CBUAE, + VAT
  valuationAed: 3000, // typical bank valuation, + VAT
  developerAdminAed: 4750, // off-plan Oqood / developer admin (typical AED 4,000–5,500)
  developerNocAed: 2500, // secondary NOC (developer-specific, typical AED 500–5,000)
} as const;

/** Bank margin over 3M EIBOR that we pre-fill. The EIBOR figure itself is always user-editable. */
export const DEFAULT_BANK_MARGIN_PCT = 1.5;
/**
 * Starting value for the EIBOR slider: 3M EIBOR fixed at ~4.29–4.39% through November 2026.
 * Update when it moves materially; the UI tells visitors to confirm today's fixing with the CBUAE.
 */
export const ILLUSTRATIVE_EIBOR_3M_PCT = 4.3;
export const EIBOR_REFERENCE_LABEL = "≈4.3% in November 2026";

export type BuyerProfile = "resident-first" | "resident-second" | "national-first" | "non-resident";

export const BUYER_PROFILES: { id: BuyerProfile; label: string }[] = [
  { id: "resident-first", label: "UAE resident expat · first home" },
  { id: "resident-second", label: "UAE resident · second home / investment" },
  { id: "national-first", label: "UAE national · first home" },
  { id: "non-resident", label: "Non-resident investor" },
];

/**
 * Maximum loan-to-value under CBUAE mortgage regulations (bank policy may be stricter).
 * Off-plan purchases are capped at 50% LTV regardless of profile.
 */
export function maxLtvPct(profile: BuyerProfile, priceAed: number, offPlan: boolean): number {
  if (offPlan) return 50;
  switch (profile) {
    case "national-first":
      return priceAed <= 5_000_000 ? 85 : 75;
    case "resident-first":
      return priceAed <= 5_000_000 ? 80 : 70;
    case "resident-second":
      return 60;
    case "non-resident":
      return 60; // banks typically lend 50–60% to non-residents
  }
}

export function monthlyPayment(loanAed: number, annualRatePct: number, years: number): number {
  if (loanAed <= 0 || years <= 0) return 0;
  const r = annualRatePct / 100 / 12;
  const n = years * 12;
  if (r === 0) return loanAed / n;
  return (loanAed * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
}

/* ---------------------------- Golden Visa ---------------------------- */

export interface GoldenVisaStatus {
  totalAed: number;
  eligible: boolean;
  gapAed: number;
  progressPct: number;
}

export function goldenVisaStatus(totalAed: number): GoldenVisaStatus {
  const safe = Number.isFinite(totalAed) && totalAed > 0 ? totalAed : 0;
  return {
    totalAed: safe,
    eligible: safe >= GOLDEN_VISA_THRESHOLD_AED,
    gapAed: Math.max(0, GOLDEN_VISA_THRESHOLD_AED - safe),
    progressPct: Math.min(100, Math.round((safe / GOLDEN_VISA_THRESHOLD_AED) * 100)),
  };
}

/** Cheapest available for-sale listings that would close the gap on their own. */
export function goldenVisaTopUps(gapAed: number, excludeSlugs: string[], limit = 3): PropertyListing[] {
  if (gapAed <= 0) return [];
  return LISTINGS.filter(
    (l) =>
      l.purpose !== "rent" &&
      l.status === "available" &&
      l.priceAed >= gapAed &&
      !excludeSlugs.includes(l.slug)
  )
    .sort((a, b) => a.priceAed - b.priceAed)
    .slice(0, limit);
}

/* ------------------------ True acquisition cost ------------------------ */

export interface AcquisitionInputs {
  priceAed: number;
  offPlan: boolean;
  financed: boolean;
  profile: BuyerProfile;
  ltvPct: number;
  eiborPct: number;
  marginPct: number;
  years: number;
  /** Off-plan only: the booking instalment due at signing (% of price). */
  bookingPct?: number;
}

export interface CostLine {
  label: string;
  aed: number;
  note?: string;
}

export interface AcquisitionResult {
  ltvCapPct: number;
  ltvPct: number;
  loanAed: number;
  downPaymentAed: number;
  lines: CostLine[];
  feesAed: number;
  cashToCloseAed: number;
  ratePct: number;
  monthlyAed: number;
  feesPctOfPrice: number;
}

export function acquisitionCost(i: AcquisitionInputs): AcquisitionResult {
  const price = Math.max(0, i.priceAed);
  const ltvCapPct = maxLtvPct(i.profile, price, i.offPlan);
  // Off-plan payment plans are usually developer-funded; bank finance only applies at handover.
  const financed = i.financed && !i.offPlan;
  const ltvPct = financed ? Math.min(ltvCapPct, Math.max(0, i.ltvPct)) : 0;
  const loanAed = Math.round((price * ltvPct) / 100);
  const ratePct = Math.max(0, i.eiborPct) + Math.max(0, i.marginPct);

  const lines: CostLine[] = [
    {
      label: i.offPlan ? "DLD Oqood registration (4%)" : "DLD transfer fee (4%)",
      aed: Math.round(price * FEES.dldTransferPct),
    },
  ];

  if (i.offPlan) {
    lines.push({
      label: "Developer admin / Oqood issuance",
      aed: FEES.developerAdminAed,
      note: "Typical AED 4,000–5,500",
    });
  } else {
    lines.push({ label: "DLD title deed & admin", aed: FEES.dldAdminAed });
    const trustee = price >= 500_000 ? FEES.trusteeAedHigh : FEES.trusteeAedLow;
    lines.push({ label: "Registration trustee office (+VAT)", aed: Math.round(trustee * (1 + VAT)) });
    lines.push({
      label: "Agency commission (2% + VAT)",
      aed: Math.round(price * FEES.agencyPct * (1 + VAT)),
    });
    lines.push({
      label: "Developer NOC",
      aed: FEES.developerNocAed,
      note: "Developer-specific, typical AED 500–5,000",
    });
  }

  if (financed && loanAed > 0) {
    lines.push({
      label: "Mortgage registration (0.25% of loan)",
      aed: Math.round(loanAed * FEES.mortgageRegPct + FEES.mortgageRegAdminAed),
    });
    lines.push({
      label: "Bank arrangement fee (up to 1% + VAT)",
      aed: Math.round(loanAed * FEES.bankArrangementPct * (1 + VAT)),
    });
    lines.push({ label: "Bank valuation (+VAT)", aed: Math.round(FEES.valuationAed * (1 + VAT)) });
  }

  const feesAed = lines.reduce((sum, l) => sum + l.aed, 0);
  const downPaymentAed = i.offPlan
    ? Math.round((price * Math.max(0, Math.min(100, i.bookingPct ?? 20))) / 100)
    : price - loanAed;

  return {
    ltvCapPct,
    ltvPct,
    loanAed,
    downPaymentAed,
    lines,
    feesAed,
    cashToCloseAed: downPaymentAed + feesAed,
    ratePct,
    monthlyAed: Math.round(monthlyPayment(loanAed, ratePct, i.years)),
    feesPctOfPrice: price > 0 ? (feesAed / price) * 100 : 0,
  };
}

/* ------------------------- Payment plan parsing ------------------------- */

export interface PaymentPlanSplit {
  bookingPct: number;
  constructionPct: number;
  handoverPct: number;
  postHandoverPct: number;
}

/**
 * Best-effort parse of strings like "70/30 (20% Booking · 50% Construction · 30% Handover)"
 * or "60/40 post-handover". Falls back to a 20/50/30 developer standard.
 */
export function parsePaymentPlan(plan?: string, downPaymentPct?: number): PaymentPlanSplit {
  const text = (plan || "").toLowerCase();
  const pick = (re: RegExp) => {
    const m = text.match(re);
    return m ? Number(m[1]) : NaN;
  };
  let booking = pick(/(\d{1,2})%\s*(?:booking|down|on booking|deposit)/);
  let construction = pick(/(\d{1,2})%\s*(?:during\s*)?construction/);
  let handover = pick(/(\d{1,2})%\s*(?:on\s*)?(?:handover|completion)/);
  let post = pick(/(\d{1,2})%\s*post[-\s]?handover/);

  if (!Number.isFinite(booking)) booking = downPaymentPct ?? 20;
  const ratio = text.match(/(\d{2})\s*\/\s*(\d{2})/);
  if (ratio) {
    const pre = Number(ratio[1]);
    const after = Number(ratio[2]);
    if (!Number.isFinite(construction)) construction = Math.max(0, pre - booking);
    if (/post/.test(text) && !Number.isFinite(post)) post = after;
    if (!Number.isFinite(handover)) handover = Number.isFinite(post) ? 0 : after;
  }
  if (!Number.isFinite(construction)) construction = 50;
  if (!Number.isFinite(post)) post = 0;
  if (!Number.isFinite(handover)) handover = Math.max(0, 100 - booking - construction - post);

  const total = booking + construction + handover + post;
  if (total <= 0) return { bookingPct: 20, constructionPct: 50, handoverPct: 30, postHandoverPct: 0 };
  const k = 100 / total;
  return {
    bookingPct: Math.round(booking * k),
    constructionPct: Math.round(construction * k),
    handoverPct: Math.round(handover * k),
    postHandoverPct: Math.max(0, 100 - Math.round(booking * k) - Math.round(construction * k) - Math.round(handover * k)),
  };
}

/* ---------------------- Off-plan vs ready simulator ---------------------- */

export interface ExitInputs {
  priceAed: number;
  areaSqFt: number;
  serviceChargePerSqFt: number;
  plan: PaymentPlanSplit;
  constructionMonths: number;
  /** Exit point for the flip scenario, 0–100 % construction complete. */
  exitAtPct: number;
  appreciationPct: number; // per year
  grossYieldPct: number;
  holdYears: number;
  mortgageRatePct: number;
  readyLtvPct: number;
}

export interface ScenarioResult {
  id: "flip" | "hold" | "ready";
  title: string;
  cashInAed: number;
  profitAed: number;
  roiPct: number;
  annualisedPct: number;
  years: number;
  notes: string[];
}

function annualise(roiPct: number, years: number): number {
  if (years <= 0) return 0;
  const growth = 1 + roiPct / 100;
  if (growth <= 0) return -100;
  return (Math.pow(growth, 1 / years) - 1) * 100;
}

export function simulateExits(i: ExitInputs): ScenarioResult[] {
  const price = Math.max(0, i.priceAed);
  const dld = price * FEES.dldTransferPct + FEES.developerAdminAed;
  const g = i.appreciationPct / 100;
  const sellingCostPct = FEES.agencyPct * (1 + VAT);

  // 1) Flip during construction (assignment / resale of the SPA).
  const flipYears = Math.max(0.25, (i.constructionMonths * (i.exitAtPct / 100)) / 12);
  const paidPct = Math.min(
    100 - i.plan.handoverPct - i.plan.postHandoverPct,
    i.plan.bookingPct + (i.plan.constructionPct * i.exitAtPct) / 100
  );
  const flipCash = (price * paidPct) / 100 + dld;
  const flipValue = price * Math.pow(1 + g, flipYears);
  const flipProfit = flipValue - price - flipValue * sellingCostPct - FEES.developerNocAed - dld;
  const flipRoi = flipCash > 0 ? (flipProfit / flipCash) * 100 : 0;
  const flipNotes = [`${Math.round(paidPct)}% of price paid to developer at exit`];
  if (paidPct < 30) flipNotes.push("Most developers only permit resale after 30–40% is paid");

  // 2) Off-plan, then hold & lease after handover (cash buyer).
  const buildYears = i.constructionMonths / 12;
  const holdTotalYears = buildYears + i.holdYears;
  const holdValue = price * Math.pow(1 + g, holdTotalYears);
  const serviceCharge = i.areaSqFt * i.serviceChargePerSqFt;
  const netRentPerYear = (price * i.grossYieldPct) / 100 * 0.95 - serviceCharge; // 5% management
  const holdCash = price + dld;
  const holdProfit = holdValue - price + netRentPerYear * i.holdYears - holdValue * sellingCostPct - dld;
  const holdRoi = holdCash > 0 ? (holdProfit / holdCash) * 100 : 0;

  // 3) Equivalent ready unit today, mortgaged, held for the same lease period.
  const loan = (price * i.readyLtvPct) / 100;
  const readyFees =
    price * FEES.dldTransferPct +
    FEES.dldAdminAed +
    FEES.trusteeAedHigh * (1 + VAT) +
    price * FEES.agencyPct * (1 + VAT) +
    (loan > 0 ? loan * FEES.mortgageRegPct + FEES.mortgageRegAdminAed + loan * FEES.bankArrangementPct * (1 + VAT) : 0);
  const readyCash = price - loan + readyFees;
  const pmt = monthlyPayment(loan, i.mortgageRatePct, 25);
  let balance = loan;
  let interestPaid = 0;
  const r = i.mortgageRatePct / 100 / 12;
  for (let m = 0; m < i.holdYears * 12 && balance > 0; m++) {
    const interest = balance * r;
    interestPaid += interest;
    balance = Math.max(0, balance - (pmt - interest));
  }
  const readyValue = price * Math.pow(1 + g, i.holdYears);
  const readyProfit =
    readyValue - price + netRentPerYear * i.holdYears - interestPaid - readyValue * sellingCostPct - readyFees;
  const readyRoi = readyCash > 0 ? (readyProfit / readyCash) * 100 : 0;

  return [
    {
      id: "flip",
      title: `Flip at ${i.exitAtPct}% construction`,
      cashInAed: Math.round(flipCash),
      profitAed: Math.round(flipProfit),
      roiPct: flipRoi,
      annualisedPct: annualise(flipRoi, flipYears),
      years: flipYears,
      notes: flipNotes,
    },
    {
      id: "hold",
      title: `Off-plan, then lease ${i.holdYears} yrs`,
      cashInAed: Math.round(holdCash),
      profitAed: Math.round(holdProfit),
      roiPct: holdRoi,
      annualisedPct: annualise(holdRoi, holdTotalYears),
      years: holdTotalYears,
      notes: [
        `Net rent ≈ AED ${Math.round(netRentPerYear).toLocaleString("en-US")}/yr after service charge & 5% management`,
        "Capital is deployed in stages, so the true annualised return is higher than shown",
      ],
    },
    {
      id: "ready",
      title: `Ready today, ${i.readyLtvPct}% mortgage, ${i.holdYears} yrs`,
      cashInAed: Math.round(readyCash),
      profitAed: Math.round(readyProfit),
      roiPct: readyRoi,
      annualisedPct: annualise(readyRoi, i.holdYears),
      years: i.holdYears,
      notes: [
        `Interest paid ≈ AED ${Math.round(interestPaid).toLocaleString("en-US")} at ${i.mortgageRatePct.toFixed(2)}%`,
        "Rent starts immediately; no construction risk",
      ],
    },
  ];
}

/* ------------------------ Inventory benchmarks ------------------------ */

const median = (xs: number[]) => {
  if (xs.length === 0) return NaN;
  const s = [...xs].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
};

export interface ServiceChargeBenchmark {
  value: number;
  communityAvg: number;
  communityCount: number;
  cityAvg: number;
  cityMin: number;
  cityMax: number;
  /** 0–100 position of `value` on the city min→max scale. */
  positionPct: number;
  verdict: "below" | "in-line" | "above";
}

export function serviceChargeBenchmark(listing: PropertyListing): ServiceChargeBenchmark {
  const valid = LISTINGS.filter((l) => l.purpose !== "rent" && l.serviceChargePerSqFt > 0 && l.propertyType !== "Office");
  const city = valid.map((l) => l.serviceChargePerSqFt);
  const community = valid.filter((l) => l.communitySlug === listing.communitySlug).map((l) => l.serviceChargePerSqFt);
  const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : NaN);
  const cityAvg = avg(city);
  const communityAvg = community.length >= 2 ? avg(community) : cityAvg;
  const cityMin = Math.min(...city);
  const cityMax = Math.max(...city);
  const value = listing.serviceChargePerSqFt;
  const ref = communityAvg;
  const verdict = value < ref * 0.9 ? "below" : value > ref * 1.1 ? "above" : "in-line";
  return {
    value,
    communityAvg,
    communityCount: community.length,
    cityAvg,
    cityMin,
    cityMax,
    positionPct: cityMax > cityMin ? Math.max(0, Math.min(100, ((value - cityMin) / (cityMax - cityMin)) * 100)) : 50,
    verdict,
  };
}

const annualRent = (l: PropertyListing) => (l.rentalPeriod === "monthly" ? l.priceAed * 12 : l.priceAed);

export interface CommunityPricing {
  saleMedianPsf: number;
  saleCount: number;
  rentMedianPsf: number;
  rentCount: number;
  grossYieldPct: number;
}

/** Median asking price and asking rent per sq ft across SWK's current inventory in a community. */
export function communityPricing(communitySlug: string, propertyType?: string): CommunityPricing {
  const residential = (l: PropertyListing) => (propertyType ? l.propertyType === propertyType : l.propertyType !== "Office");
  const inCommunity = LISTINGS.filter((l) => l.communitySlug === communitySlug && l.areaSqFt > 0);
  let sales = inCommunity.filter((l) => l.purpose !== "rent" && residential(l));
  if (sales.length === 0) sales = inCommunity.filter((l) => l.purpose !== "rent");
  let rents = inCommunity.filter((l) => l.purpose === "rent" && residential(l));
  if (rents.length === 0) rents = inCommunity.filter((l) => l.purpose === "rent");
  const saleMedianPsf = median(sales.map((l) => l.priceAed / l.areaSqFt));
  const rentMedianPsf = median(rents.map((l) => annualRent(l) / l.areaSqFt));
  return {
    saleMedianPsf,
    saleCount: sales.length,
    rentMedianPsf,
    rentCount: rents.length,
    grossYieldPct: Number.isFinite(saleMedianPsf) && Number.isFinite(rentMedianPsf) ? (rentMedianPsf / saleMedianPsf) * 100 : NaN,
  };
}

/* ------------------------- Owner valuation band ------------------------- */

export const VIEW_PREMIUMS: { id: string; label: string; pct: number }[] = [
  { id: "standard", label: "Community / pool / street", pct: 0 },
  { id: "park", label: "Park or golf course", pct: 4 },
  { id: "skyline", label: "Skyline / Burj Khalifa", pct: 8 },
  { id: "water", label: "Full sea, marina or canal", pct: 12 },
];

export interface ValuationInputs {
  communitySlug: string;
  propertyType: string;
  areaSqFt: number;
  floor: "low" | "mid" | "high";
  viewId: string;
  condition: "original" | "upgraded";
}

export interface ValuationResult {
  ok: boolean;
  basePsf: number;
  sampleSize: number;
  usedCityFallback: boolean;
  lowAed: number;
  midAed: number;
  highAed: number;
  adjustments: { label: string; pct: number }[];
}

export function ownerValuation(i: ValuationInputs): ValuationResult {
  const forSale = LISTINGS.filter((l) => l.purpose !== "rent" && l.areaSqFt > 0);
  let sample = forSale.filter((l) => l.communitySlug === i.communitySlug && l.propertyType === i.propertyType);
  if (sample.length < 2) sample = forSale.filter((l) => l.communitySlug === i.communitySlug);
  let usedCityFallback = false;
  if (sample.length < 2) {
    sample = forSale.filter((l) => l.propertyType === i.propertyType);
    usedCityFallback = true;
  }
  const basePsf = median(sample.map((l) => l.priceAed / l.areaSqFt));
  const area = Math.max(0, i.areaSqFt);
  if (!Number.isFinite(basePsf) || area <= 0) {
    return { ok: false, basePsf: 0, sampleSize: 0, usedCityFallback, lowAed: 0, midAed: 0, highAed: 0, adjustments: [] };
  }
  const adjustments: { label: string; pct: number }[] = [];
  const view = VIEW_PREMIUMS.find((v) => v.id === i.viewId);
  if (view && view.pct) adjustments.push({ label: `${view.label} view`, pct: view.pct });
  if (i.floor === "high") adjustments.push({ label: "High floor", pct: 4 });
  if (i.floor === "low") adjustments.push({ label: "Low floor", pct: -3 });
  if (i.condition === "upgraded") adjustments.push({ label: "Upgraded / renovated", pct: 5 });
  const factor = adjustments.reduce((f, a) => f * (1 + a.pct / 100), 1);
  const mid = basePsf * factor * area;
  // Wider band when the sample is thin or borrowed from the wider city.
  const spread = usedCityFallback ? 0.15 : sample.length < 4 ? 0.1 : 0.07;
  const round = (n: number) => Math.round(n / 5000) * 5000;
  return {
    ok: true,
    basePsf,
    sampleSize: sample.length,
    usedCityFallback,
    lowAed: round(mid * (1 - spread)),
    midAed: round(mid),
    highAed: round(mid * (1 + spread)),
    adjustments,
  };
}
