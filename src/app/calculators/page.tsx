"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Mail, ShieldCheck } from "lucide-react";
import { usePrefs } from "@/lib/prefs";
import { SITE } from "@/lib/swk";
import { AvenloPageHeader } from "@/components/avenlo/page-header";
import { BracketLink } from "@/components/avenlo/bracket-button";
import { CtaBanner } from "@/components/avenlo/motion";
import { DonutChart, ObsidianBarChart } from "@/components/avenlo/calculator-charts";
import { EnquiryForm } from "@/components/site/enquiry-form";
import { WhatsAppIcon } from "@/components/site/whatsapp-icon";

type CalcMode = "mortgage" | "dld" | "offplan" | "yield" | "buyrent";

const MODES: { id: CalcMode; label: string }[] = [
  { id: "mortgage", label: "UAE Mortgage" },
  { id: "dld", label: "DLD 4% Upfront Costs" },
  { id: "offplan", label: "Off-Plan Schedule" },
  { id: "yield", label: "Net Rental Yield" },
  { id: "buyrent", label: "5-Year Buy vs Rent" },
];

const OFFPLAN_PLANS = {
  "60-40": { label: "60 / 40 Construction-Linked", booking: 10, during: 50, handover: 40 },
  "70-30": { label: "70 / 30 Standard Developer Plan", booking: 20, during: 50, handover: 30 },
  "80-20": { label: "80 / 20 Master Villa Plan", booking: 10, during: 70, handover: 20 },
  "1pct": { label: "1% Monthly Structured Plan", booking: 20, during: 45, handover: 35 },
} as const;

const DEV_ADMIN_MIN = 4000;
const DEV_ADMIN_MAX = 5500;

/** CBUAE cap for a resident expat's first home: 80% up to AED 5M, 70% above. */
const maxLtvFor = (price: number) => (price > 5_000_000 ? 0.7 : 0.8);

function clampFinite(raw: number, min: number, max: number, fallback: number): number {
  if (!Number.isFinite(raw)) return fallback;
  return Math.max(min, Math.min(max, raw));
}

function sliderBg(val: number, min: number, max: number) {
  const safeVal = Number.isFinite(val) ? val : min;
  const pct = Math.max(0, Math.min(100, ((safeVal - min) / Math.max(1, max - min)) * 100));
  return {
    background: `linear-gradient(to right, #0e1925 ${pct}%, #dcd6cb ${pct}%)`,
  };
}

export default function CalculatorsPage() {
  const { formatPrice, trackEvent } = usePrefs();
  const [mode, setMode] = useState<CalcMode>("mortgage");

  // 1. UAE Mortgage State — directly adjustable Property Price & Loan Amount (UAE Central Bank LTV: 20%–80%)
  const [price, setPrice] = useState(2500000);
  const [loanAmount, setLoanAmount] = useState(2000000);
  const [termYears, setTermYears] = useState(25);
  const [ratePct, setRatePct] = useState(4.49);

  // Keep loanAmount strictly within [20% of price, 80% of price] when price changes
  const handlePriceChange = (nextRaw: number) => {
    const nextPrice = clampFinite(nextRaw, 300000, 100000000, 2500000);
    const currentLtv = price > 0 ? loanAmount / price : 0.8;
    const boundedLtv = Math.max(0.2, Math.min(maxLtvFor(nextPrice), currentLtv));
    setPrice(nextPrice);
    setLoanAmount(Math.round((nextPrice * boundedLtv) / 5000) * 5000);
  };

  const handleLoanChange = (nextRaw: number) => {
    const minLoan = Math.round(price * 0.1);
    const maxLoan = Math.round(price * maxLtvFor(price));
    setLoanAmount(clampFinite(Math.round(nextRaw), minLoan, maxLoan, maxLoan));
  };

  const applyDepositPreset = (depositPct: number) => {
    const targetLoan = Math.round(price * ((100 - depositPct) / 100));
    setLoanAmount(Math.max(0, Math.min(Math.round(price * maxLtvFor(price)), targetLoan)));
  };

  // 2. DLD Upfront State (Off-Plan default: 0 mortgage reg, 0 trustee fees, Developer Admin approx AED 4,000-5,500)
  const [dldPrice, setDldPrice] = useState(2500000);
  const [dldType, setDldType] = useState<"offplan" | "secondary">("offplan");

  // 3. Off-Plan State
  const [opPrice, setOpPrice] = useState(2200000);
  const [opPlanKey, setOpPlanKey] = useState<keyof typeof OFFPLAN_PLANS>("60-40");

  // 4. Net Rental Yield State
  const [yPrice, setYPrice] = useState(2000000);
  const [yAnnualRent, setYAnnualRent] = useState(160000);
  const [yAreaSqFt, setYAreaSqFt] = useState(1150);
  const [yServiceRate, setYServiceRate] = useState(18);
  const [yMgmtPct, setYMgmtPct] = useState(5);

  // 5. 5-Year Buy vs Rent State
  const [brPrice, setBrPrice] = useState(2400000);
  const [brAnnualRent, setBrAnnualRent] = useState(165000);
  const [brRentGrowth, setBrRentGrowth] = useState(4);
  const [brAppreciation, setBrAppreciation] = useState(5);

  // Mortgage calculations — lifelong static core financing structure (no fluctuating service charge / insurance / total interest / payoff curve)
  const mortgage = useMemo(() => {
    const safeLoan = Math.max(0, Math.min(Math.round(price * maxLtvFor(price)), loanAmount));
    const deposit = Math.max(0, price - safeLoan);
    const depositPct = Math.round((deposit / Math.max(1, price)) * 100);
    const ltv = Math.round((safeLoan / Math.max(1, price)) * 100);
    const r = ratePct / 100 / 12;
    const n = termYears * 12;
    const monthlyPI =
      safeLoan === 0
        ? 0
        : r === 0
        ? safeLoan / n
        : (safeLoan * (r * Math.pow(1 + r, n))) / (Math.pow(1 + r, n) - 1);
    const roundedMonthly = Math.round(monthlyPI);
    const annualRepayment = roundedMonthly * 12;
    // UAE Central Bank Debt Burden Ratio (50% DBR) indicative minimum qualifying monthly income
    const minMonthlyIncome = roundedMonthly * 2;
    const borrowerProfile =
      ltv <= 60 ? "Eligible for UAE Resident & Non-Resident (≤ 60% LTV)" : price > 5_000_000 ? "UAE Resident Financing Tier (up to 70% LTV above AED 5M)" : "UAE Resident Financing Tier (up to 80% LTV)";

    return {
      deposit,
      depositPct,
      loan: safeLoan,
      ltv,
      monthlyPI: roundedMonthly,
      annualRepayment,
      minMonthlyIncome,
      borrowerProfile,
      minLoan: Math.round(price * 0.1),
      maxLoan: Math.round(price * maxLtvFor(price)),
    };
  }, [price, loanAmount, termYears, ratePct]);

  // Direct WhatsApp & Email links carrying the user's live mortgage calculation
  const mortgageContact = useMemo(() => {
    const summaryText = [
      "Hello SWK Properties, I calculated a UAE mortgage estimate on swkpropertiesuae.com:",
      `• Property Price: AED ${price.toLocaleString("en-US")}`,
      `• Financed Loan Amount: AED ${mortgage.loan.toLocaleString("en-US")} (${mortgage.ltv}% LTV)`,
      `• Down Payment: AED ${mortgage.deposit.toLocaleString("en-US")} (${mortgage.depositPct}%)`,
      `• Tenure & Indicative Rate: ${termYears} years @ ${ratePct.toFixed(2)}% p.a.`,
      `• Estimated Monthly Payment: AED ${mortgage.monthlyPI.toLocaleString("en-US")}/mo`,
      "Please share current UAE bank pre-approval options and written cost sheets.",
    ].join("\n");

    return {
      whatsappHref: `${SITE.salesWhatsappUrl}?text=${encodeURIComponent(summaryText)}`,
      emailHref: `mailto:${SITE.email}?subject=${encodeURIComponent(
        `UAE Mortgage Quote Request — AED ${price.toLocaleString("en-US")} Property`
      )}&body=${encodeURIComponent(summaryText)}`,
    };
  }, [price, mortgage, termYears, ratePct]);

  // DLD 4% Upfront calculations — No trustee/admin, No 0.25% DLD mortgage reg fee; Developers Admin fees (Approx.) AED 4,000–5,500
  const dldCalc = useMemo(() => {
    const dldFee = Math.round(dldPrice * 0.04);
    const agencyFee = dldType === "secondary" ? Math.round(dldPrice * 0.02 * 1.05) : 0;
    const totalMin = dldFee + agencyFee + DEV_ADMIN_MIN;
    const totalMax = dldFee + agencyFee + DEV_ADMIN_MAX;
    const pctMin = ((totalMin / Math.max(1, dldPrice)) * 100).toFixed(2);
    const pctMax = ((totalMax / Math.max(1, dldPrice)) * 100).toFixed(2);
    return {
      dldFee,
      agencyFee,
      devAdminMin: DEV_ADMIN_MIN,
      devAdminMax: DEV_ADMIN_MAX,
      devAdminMid: Math.round((DEV_ADMIN_MIN + DEV_ADMIN_MAX) / 2),
      totalMin,
      totalMax,
      pctMin,
      pctMax,
    };
  }, [dldPrice, dldType]);

  const dldContact = useMemo(() => {
    const summaryText = [
      `Hello SWK Properties, I calculated Dubai DLD upfront costs (${dldType === "offplan" ? "Primary Off-Plan" : "Ready Secondary"}):`,
      `• Purchase Price: AED ${dldPrice.toLocaleString("en-US")}`,
      `• 4% DLD / Oqood Fee: AED ${dldCalc.dldFee.toLocaleString("en-US")}`,
      `• Developers Admin Fees (Approx.): AED ${DEV_ADMIN_MIN.toLocaleString("en-US")} – ${DEV_ADMIN_MAX.toLocaleString("en-US")}`,
      dldType === "offplan"
        ? "• Mortgage Registration & Trustee Fees: AED 0 (Not applicable on off-plan)"
        : `• Agency Fee (2% + 5% VAT): AED ${dldCalc.agencyFee.toLocaleString("en-US")}`,
      `• Estimated Total Upfront Fees: AED ${dldCalc.totalMin.toLocaleString("en-US")} – ${dldCalc.totalMax.toLocaleString("en-US")}`,
      "Please share a written developer cost sheet and current availability.",
    ].join("\n");

    return {
      whatsappHref: `${SITE.salesWhatsappUrl}?text=${encodeURIComponent(summaryText)}`,
      emailHref: `mailto:${SITE.email}?subject=${encodeURIComponent(
        `Dubai DLD Cost Sheet Request — AED ${dldPrice.toLocaleString("en-US")}`
      )}&body=${encodeURIComponent(summaryText)}`,
    };
  }, [dldPrice, dldType, dldCalc]);

  // Off-Plan schedule (No mortgage registration fees & no trustee fees; Developers Admin fees approx AED 4,000–5,500)
  const opCalc = useMemo(() => {
    const plan = OFFPLAN_PLANS[opPlanKey];
    const bookingAed = Math.round((opPrice * plan.booking) / 100);
    const dld4Pct = Math.round(opPrice * 0.04);
    const dldOqoodMin = dld4Pct + DEV_ADMIN_MIN;
    const dldOqoodMax = dld4Pct + DEV_ADMIN_MAX;
    const duringAed = Math.round((opPrice * plan.during) / 100);
    const handoverAed = Math.round((opPrice * plan.handover) / 100);
    return {
      plan,
      bookingAed,
      dld4Pct,
      dldOqoodMin,
      dldOqoodMax,
      duringAed,
      handoverAed,
      upfrontMin: bookingAed + dldOqoodMin,
      upfrontMax: bookingAed + dldOqoodMax,
    };
  }, [opPrice, opPlanKey]);

  // Net rental yield
  const yieldCalc = useMemo(() => {
    const annualService = Math.round(yAreaSqFt * yServiceRate);
    const mgmtFee = Math.round((yAnnualRent * yMgmtPct) / 100);
    const netRent = Math.max(0, yAnnualRent - annualService - mgmtFee);
    const grossPct = (yAnnualRent / Math.max(1, yPrice)) * 100;
    const netPct = (netRent / Math.max(1, yPrice)) * 100;
    return { annualService, mgmtFee, netRent, grossPct, netPct };
  }, [yPrice, yAnnualRent, yAreaSqFt, yServiceRate, yMgmtPct]);

  // 5-Year Buy vs Rent (exact 60-month amortization principal paid)
  const buyRent = useMemo(() => {
    let totalRent5Yr = 0;
    let yrRent = brAnnualRent;
    for (let i = 0; i < 5; i++) {
      totalRent5Yr += yrRent;
      yrRent *= 1 + brRentGrowth / 100;
    }
    const downPayment = brPrice * 0.2;
    const dldUpfront = brPrice * 0.04 + 4750 + brPrice * 0.021;
    const loan = brPrice * 0.8;
    const r = 0.045 / 12;
    const n = 300;
    const mPay = (loan * (r * Math.pow(1 + r, n))) / (Math.pow(1 + r, n) - 1);
    const payments5Yr = mPay * 60;
    // Exact principal paid over 60 months
    let remBal = loan;
    for (let m = 0; m < 60; m++) {
      const interest = remBal * r;
      remBal = Math.max(0, remBal - (mPay - interest));
    }
    const principalPaid5Yr = loan - remBal;
    const estFutureValue = brPrice * Math.pow(1 + brAppreciation / 100, 5);
    const equityGained = estFutureValue - brPrice + principalPaid5Yr;
    const netBuyCost = Math.max(0, dldUpfront + payments5Yr - equityGained);
    const advantage = Math.round(totalRent5Yr - netBuyCost);
    return {
      totalRent5Yr: Math.round(totalRent5Yr),
      netBuyCost: Math.round(netBuyCost),
      estFutureValue: Math.round(estFutureValue),
      downPayment: Math.round(downPayment),
      advantage,
    };
  }, [brPrice, brAnnualRent, brRentGrowth, brAppreciation]);

  return (
    <div className="bg-transparent">
      <AvenloPageHeader
        eyebrow="CALCULATORS · DUBAI & UAE"
        title="What it"
        italic="really costs"
        lead="Model UAE mortgage repayments with direct loan-amount adjustment, 4% DLD upfront costs (with zero off-plan mortgage registration or trustee fees), off-plan payment schedules, net rental yields, and 5-year buy-vs-rent outcomes."
        breadcrumb={[
          { label: "Home", href: "/" },
          { label: "Calculators" },
        ]}
      />

      <section className="mx-auto max-w-[1260px] px-4 py-12 sm:px-8">
        {/* Mode Selector */}
        <div className="flex flex-wrap items-center justify-center gap-2" role="tablist" aria-label="Calculator modes">
          {MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              role="tab"
              aria-selected={mode === m.id}
              onClick={() => setMode(m.id)}
              className={`cursor-pointer rounded-full px-5 py-2.5 text-xs font-medium transition-colors ${
                mode === m.id
                  ? "bg-[#0e1925] text-white"
                  : "border border-black/10 bg-white text-[#4a4d53] hover:border-[#0e1925] hover:text-[#0e1925]"
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        {/* MODE 1: UAE MORTGAGE — Clean Static Financing Data + Direct Loan Adjustment + WhatsApp & Email Buttons */}
        {mode === "mortgage" ? (
          <div className="mt-10">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* Left Input Controls Card */}
              <div className="lg:col-span-6 rounded-2xl border border-white/80 bg-white/84 backdrop-blur-xl shadow-[0_14px_40px_rgba(24,22,18,0.08)] p-6 sm:p-8 space-y-6">
                {/* Property Price */}
                <div>
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor="m-price" className="font-medium text-[#0e1925]">
                      Property price
                    </label>
                    <span className="font-medium text-[#6a6d73] tabular-nums">
                      {formatPrice(price, { includeApprox: false })}
                    </span>
                  </div>
                  <div className="mt-2 flex items-center rounded-xl border border-black/10 bg-white px-4 py-3">
                    <span className="mr-2 text-xs font-medium text-[#7b7d82]">AED</span>
                    <input
                      id="m-price"
                      type="number"
                      min={300000}
                      max={100000000}
                      step={50000}
                      value={price}
                      onChange={(e) => handlePriceChange(Number(e.target.value))}
                      className="w-full bg-transparent text-base font-medium text-[#0e1925] tabular-nums focus:outline-none"
                    />
                  </div>
                  <input
                    type="range"
                    aria-label="Property price slider"
                    min={500000}
                    max={25000000}
                    step={50000}
                    value={Math.min(25000000, Math.max(500000, price))}
                    onChange={(e) => handlePriceChange(Number(e.target.value))}
                    style={sliderBg(Math.min(25000000, Math.max(500000, price)), 500000, 25000000)}
                    className="avenlo-range mt-4"
                  />
                </div>

                {/* Direct Loan Amount Adjustment + UAE Central Bank LTV Presets */}
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <label htmlFor="m-loan" className="font-medium text-[#0e1925]">
                      Adjust loan amount
                    </label>
                    <span className="font-medium text-[#8a6a3c] tabular-nums">
                      {mortgage.ltv}% LTV · Down Payment {mortgage.depositPct}%
                    </span>
                  </div>
                  <div className="mt-2 flex items-center rounded-xl border border-black/10 bg-white px-4 py-3">
                    <span className="mr-2 text-xs font-medium text-[#7b7d82]">AED</span>
                    <input
                      id="m-loan"
                      type="number"
                      min={mortgage.minLoan}
                      max={mortgage.maxLoan}
                      step={25000}
                      value={mortgage.loan}
                      onChange={(e) => handleLoanChange(Number(e.target.value))}
                      className="w-full bg-transparent text-base font-medium text-[#0e1925] tabular-nums focus:outline-none"
                    />
                  </div>
                  <input
                    type="range"
                    aria-label="Loan amount slider"
                    min={mortgage.minLoan}
                    max={mortgage.maxLoan}
                    step={25000}
                    value={mortgage.loan}
                    onChange={(e) => handleLoanChange(Number(e.target.value))}
                    style={sliderBg(mortgage.loan, mortgage.minLoan, mortgage.maxLoan)}
                    className="avenlo-range mt-4"
                  />
                  <div className="mt-3 flex flex-wrap gap-2">
                    {[
                      { pct: 20, label: "UAE Resident (80% LTV / 20% Down)" },
                      { pct: 40, label: "Non-Resident (60% LTV / 40% Down)" },
                      { pct: 50, label: "50% Loan / 50% Equity" },
                    ].map((preset) => (
                      <button
                        key={preset.pct}
                        type="button"
                        onClick={() => applyDepositPreset(preset.pct)}
                        className={`cursor-pointer rounded-full px-3 py-1.5 text-[11px] font-medium transition-colors ${
                          mortgage.depositPct === preset.pct
                            ? "bg-[#0e1925] text-white"
                            : "border border-black/10 bg-white text-[#4a4d53] hover:border-[#0e1925] hover:text-[#0e1925]"
                        }`}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Term & Interest Rate */}
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 border-t border-black/[0.08] pt-5">
                  <div>
                    <div className="flex items-center justify-between text-xs">
                      <label htmlFor="m-term" className="font-medium text-[#0e1925]">
                        Mortgage term
                      </label>
                      <span className="text-[#6a6d73]">{termYears} years</span>
                    </div>
                    <div className="mt-2 flex items-center justify-between rounded-xl border border-black/10 bg-white px-4 py-2.5">
                      <input
                        id="m-term"
                        type="number"
                        min={5}
                        max={25}
                        value={termYears}
                        onChange={(e) =>
                          setTermYears(clampFinite(Number(e.target.value), 5, 25, 25))
                        }
                        className="w-20 bg-transparent text-sm font-medium text-[#0e1925] tabular-nums focus:outline-none"
                      />
                      <span className="text-xs text-[#7b7d82]">yrs</span>
                    </div>
                    <input
                      type="range"
                      aria-label="Mortgage term slider"
                      min={5}
                      max={25}
                      value={termYears}
                      onChange={(e) => setTermYears(clampFinite(Number(e.target.value), 5, 25, 25))}
                      style={sliderBg(termYears, 5, 25)}
                      className="avenlo-range mt-3.5"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-xs">
                      <label htmlFor="m-rate" className="font-medium text-[#0e1925]">
                        Indicative interest rate
                      </label>
                      <span className="text-[#6a6d73]">{ratePct.toFixed(2)}% p.a.</span>
                    </div>
                    <div className="mt-2 flex items-center justify-between rounded-xl border border-black/10 bg-white px-4 py-2.5">
                      <input
                        id="m-rate"
                        type="number"
                        min={2}
                        max={9}
                        step={0.05}
                        value={ratePct}
                        onChange={(e) =>
                          setRatePct(clampFinite(Number(e.target.value), 1, 12, 4.49))
                        }
                        className="w-20 bg-transparent text-sm font-medium text-[#0e1925] tabular-nums focus:outline-none"
                      />
                      <span className="text-xs text-[#7b7d82]">%</span>
                    </div>
                    <input
                      type="range"
                      aria-label="Interest rate slider"
                      min={2.5}
                      max={8}
                      step={0.05}
                      value={Math.min(8, Math.max(2.5, ratePct))}
                      onChange={(e) => setRatePct(clampFinite(Number(e.target.value), 2.5, 8, 4.49))}
                      style={sliderBg(Math.min(8, Math.max(2.5, ratePct)), 2.5, 8)}
                      className="avenlo-range mt-3.5"
                    />
                  </div>
                </div>

                {/* Off-Plan & Financing Rule Callout */}
                <div className="rounded-xl border border-[#8a6a3c]/20 bg-[#8a6a3c]/[0.06] px-4 py-3 text-xs leading-relaxed text-[#3a3d43]">
                  <span className="font-semibold text-[#8a6a3c]">UAE Financing Clarity:</span>{" "}
                  Off-plan purchases carry <strong>no mortgage registration fees</strong> and <strong>no trustee fees</strong>. Mortgage terms are subject to bank underwriting &amp; UAE Central Bank LTV/DBR rules.
                </div>
              </div>

              {/* Right #0e1925 Obsidian Static Mortgage Summary + WhatsApp & Email Buttons */}
              <div className="lg:col-span-6 flex flex-col justify-between rounded-2xl bg-[#0e1925] p-6 sm:p-9 text-white">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#7b7d82]">
                      ESTIMATED MONTHLY MORTGAGE PAYMENT
                    </p>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#e8dcc3]/30 bg-[#e8dcc3]/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#e8dcc3]">
                      <ShieldCheck className="h-3 w-3" />
                      {mortgage.ltv}% LTV
                    </span>
                  </div>

                  <p className="mt-3 text-[40px] sm:text-[54px] font-medium leading-none tracking-[-0.04em] text-white tabular-nums">
                    {formatPrice(mortgage.monthlyPI, { includeApprox: false })}
                    <span className="ml-1.5 text-base font-normal text-[#7b7d82]">/ mo</span>
                  </p>
                  <p className="mt-2 text-xs text-[#a2a3a6]">
                    {mortgage.borrowerProfile} · {termYears}-year term at {ratePct.toFixed(2)}% p.a.
                  </p>

                  {/* Static Financing Capital Structure Bar */}
                  <div className="mt-7 space-y-2.5">
                    <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.16em] text-[#7b7d82]">
                      <span>Loan Financing ({mortgage.ltv}%)</span>
                      <span>Down Payment Equity ({mortgage.depositPct}%)</span>
                    </div>
                    <div className="flex h-3 w-full overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full bg-[#e8dcc3] transition-all duration-300"
                        style={{ width: `${mortgage.ltv}%` }}
                      />
                      <div
                        className="h-full bg-white/85 transition-all duration-300"
                        style={{ width: `${mortgage.depositPct}%` }}
                      />
                    </div>
                  </div>

                  {/* Lifelong Static Calculation Data Grid */}
                  <div className="mt-7 grid grid-cols-2 gap-4 sm:gap-5 border-t border-white/[0.12] pt-6">
                    <div className="rounded-xl border border-white/[0.08] bg-white/[0.04] p-4">
                      <p className="text-[11px] uppercase tracking-[0.14em] text-[#7b7d82]">
                        Loan Amount
                      </p>
                      <p className="mt-1.5 text-lg sm:text-xl font-medium text-[#e8dcc3] tabular-nums">
                        {formatPrice(mortgage.loan, { includeApprox: false })}
                      </p>
                    </div>
                    <div className="rounded-xl border border-white/[0.08] bg-white/[0.04] p-4">
                      <p className="text-[11px] uppercase tracking-[0.14em] text-[#7b7d82]">
                        Down Payment ({mortgage.depositPct}%)
                      </p>
                      <p className="mt-1.5 text-lg sm:text-xl font-medium text-white tabular-nums">
                        {formatPrice(mortgage.deposit, { includeApprox: false })}
                      </p>
                    </div>
                    <div className="rounded-xl border border-white/[0.08] bg-white/[0.04] p-4">
                      <p className="text-[11px] uppercase tracking-[0.14em] text-[#7b7d82]">
                        Annual Repayment
                      </p>
                      <p className="mt-1.5 text-base sm:text-lg font-medium text-white tabular-nums">
                        {formatPrice(mortgage.annualRepayment, { includeApprox: false })}
                      </p>
                    </div>
                    <div className="rounded-xl border border-white/[0.08] bg-white/[0.04] p-4">
                      <p className="text-[11px] uppercase tracking-[0.14em] text-[#7b7d82]">
                        Min. Qualifying Income (50% DBR)
                      </p>
                      <p className="mt-1.5 text-base sm:text-lg font-medium text-white tabular-nums">
                        {formatPrice(mortgage.minMonthlyIncome, { includeApprox: false })}
                        <span className="text-xs font-normal text-[#7b7d82]"> / mo</span>
                      </p>
                    </div>
                  </div>
                </div>

                {/* Direct WhatsApp & Email ID Action Buttons */}
                <div className="mt-7 border-t border-white/[0.12] pt-6 space-y-3">
                  <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#7b7d82]">
                    SEND THIS CALCULATION TO OUR ADVISORY DESK
                  </p>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <a
                      href={mortgageContact.whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => trackEvent("whatsapp_click", { location: "mortgage_calculator" })}
                      className="inline-flex items-center justify-center gap-2 rounded-full bg-[#25D366] px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#06130b] transition-all hover:-translate-y-0.5 hover:bg-[#e8dcc3]"
                    >
                      <WhatsAppIcon className="h-4 w-4" />
                      <span>WhatsApp Us</span>
                    </a>
                    <a
                      href={mortgageContact.emailHref}
                      className="inline-flex items-center justify-center gap-2 rounded-full border border-white/25 bg-white/10 px-5 py-3 text-xs font-semibold tracking-[0.04em] text-white transition-all hover:-translate-y-0.5 hover:border-[#e8dcc3] hover:bg-white hover:text-[#0e1925]"
                    >
                      <Mail className="h-4 w-4 shrink-0" />
                      <span className="truncate">{SITE.email}</span>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : null}

        {/* MODE 2: DLD 4% UPFRONT COSTS (No Trustee/Admin, No 0.25% Mortgage Fee; Developers Admin Fees Approx AED 4,000-5,500) */}
        {mode === "dld" ? (
          <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="lg:col-span-6 rounded-2xl border border-white/80 bg-white/84 backdrop-blur-xl shadow-[0_14px_40px_rgba(24,22,18,0.08)] p-6 sm:p-8 space-y-6">
              <div>
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="dld-price" className="font-medium text-[#0e1925]">
                    Purchase price (AED)
                  </label>
                  <span className="text-[#6a6d73] tabular-nums">
                    {formatPrice(dldPrice, { includeApprox: false })}
                  </span>
                </div>
                <input
                  id="dld-price"
                  type="number"
                  min={300000}
                  max={100000000}
                  step={50000}
                  value={dldPrice}
                  onChange={(e) => setDldPrice(clampFinite(Number(e.target.value), 300000, 100000000, 2500000))}
                  className="mt-2 w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-base font-medium text-[#0e1925] tabular-nums"
                />
                <input
                  type="range"
                  aria-label="Purchase price slider"
                  min={500000}
                  max={25000000}
                  step={50000}
                  value={Math.min(25000000, Math.max(500000, dldPrice))}
                  onChange={(e) => setDldPrice(clampFinite(Number(e.target.value), 500000, 25000000, 2500000))}
                  style={sliderBg(Math.min(25000000, Math.max(500000, dldPrice)), 500000, 25000000)}
                  className="avenlo-range mt-4"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setDldType("offplan")}
                  className={`cursor-pointer rounded-xl px-4 py-3 text-xs font-medium transition-colors ${
                    dldType === "offplan"
                      ? "bg-[#0e1925] text-white"
                      : "border border-black/10 bg-white text-[#4a4d53] hover:border-[#0e1925]"
                  }`}
                >
                  Primary Off-Plan Launch
                </button>
                <button
                  type="button"
                  onClick={() => setDldType("secondary")}
                  className={`cursor-pointer rounded-xl px-4 py-3 text-xs font-medium transition-colors ${
                    dldType === "secondary"
                      ? "bg-[#0e1925] text-white"
                      : "border border-black/10 bg-white text-[#4a4d53] hover:border-[#0e1925]"
                  }`}
                >
                  Ready Secondary Resale
                </button>
              </div>

              {/* Explicit Transparent Fee Rules Card */}
              <div className="rounded-2xl border border-black/[0.08] bg-white p-5 space-y-3 text-xs text-[#4b4e54]">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-medium text-[#0e1925]">Developers Admin Fees (Approx.)</span>
                  <span className="font-mono font-semibold text-[#0e1925]">
                    AED 4,000 – 5,500
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3 border-t border-black/[0.06] pt-2.5">
                  <span className="font-medium text-[#0e1925]">Off-Plan Mortgage Registration Fee</span>
                  <span className="font-mono font-semibold text-[#8a6a3c]">AED 0 (None)</span>
                </div>
                <div className="flex items-center justify-between gap-3 border-t border-black/[0.06] pt-2.5">
                  <span className="font-medium text-[#0e1925]">Off-Plan Trustee Fee</span>
                  <span className="font-mono font-semibold text-[#8a6a3c]">AED 0 (None)</span>
                </div>
                <p className="border-t border-black/[0.06] pt-2.5 leading-relaxed text-[#6b6e74]">
                  In off-plan purchases, there are <strong>no mortgage registration fees</strong> and <strong>no trustee fees</strong>. Exact developer admin fees vary by master developer (approx. AED 4,000 – 5,500) and are confirmed in your official SPA.
                </p>
              </div>
            </div>

            <div className="lg:col-span-6 rounded-2xl bg-[#0e1925] p-6 sm:p-9 text-white flex flex-col justify-between">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#7b7d82]">
                  TOTAL UPFRONT TRANSACTION FEES ({dldCalc.pctMin}% – {dldCalc.pctMax}%)
                </p>
                <p className="mt-2 text-[32px] sm:text-[42px] font-medium leading-tight tracking-[-0.04em] tabular-nums">
                  {formatPrice(dldCalc.totalMin, { includeApprox: false })}
                  <span className="mx-2 text-[#7b7d82]">–</span>
                  {formatPrice(dldCalc.totalMax, { includeApprox: false })}
                </p>

                <div className="mt-8">
                  <DonutChart
                    slices={[
                      {
                        label: "4% DLD Transfer / Oqood",
                        value: dldCalc.dldFee,
                        color: "#ffffff",
                        display: formatPrice(dldCalc.dldFee, { includeApprox: false }),
                      },
                      {
                        label: "Developers Admin Fees (Approx.)",
                        value: dldCalc.devAdminMid,
                        color: "#7b7d82",
                        display: "AED 4,000 – 5,500",
                      },
                      {
                        label: dldType === "secondary" ? "Agency Fee (2% + 5% VAT)" : "0% Primary Agency Fee",
                        value: dldCalc.agencyFee,
                        color: "#e8dcc3",
                        display: formatPrice(dldCalc.agencyFee, { includeApprox: false }),
                      },
                    ]}
                  />
                </div>
              </div>

              <div className="mt-8 border-t border-white/10 pt-5 space-y-4">
                <p className="text-xs text-[#7b7d82]">
                  {dldType === "offplan"
                    ? "Primary off-plan launches carry 0% buyer commission, no mortgage registration fees, and no trustee fees. Developers Admin fees are approximately AED 4,000 – 5,500 depending on the developer."
                    : "Ready secondary resales include 4% DLD transfer fee, standard 2% + 5% VAT buyer agency commission, and approximate Developers Admin / NOC fees of AED 4,000 – 5,500 (varying by developer). In off-plan purchases, there are no mortgage registration fees and no trustee fees."}
                </p>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <a
                    href={dldContact.whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackEvent("whatsapp_click", { location: "dld_calculator" })}
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-[#25D366] px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#06130b] transition-all hover:bg-[#e8dcc3]"
                  >
                    <WhatsAppIcon className="h-4 w-4" />
                    <span>WhatsApp Cost Sheet</span>
                  </a>
                  <a
                    href={dldContact.emailHref}
                    className="inline-flex items-center justify-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white transition-all hover:bg-white hover:text-[#0e1925]"
                  >
                    <Mail className="h-4 w-4 shrink-0" />
                    <span className="truncate">{SITE.email}</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        ) : null}

        {/* MODE 3: OFF-PLAN SCHEDULE */}
        {mode === "offplan" ? (
          <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="lg:col-span-6 rounded-2xl border border-white/80 bg-white/84 backdrop-blur-xl shadow-[0_14px_40px_rgba(24,22,18,0.08)] p-6 sm:p-8 space-y-6">
              <div>
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="op-price" className="font-medium text-[#0e1925]">
                    Off-plan unit price (AED)
                  </label>
                  <span className="text-[#6a6d73] tabular-nums">
                    {formatPrice(opPrice, { includeApprox: false })}
                  </span>
                </div>
                <input
                  id="op-price"
                  type="number"
                  min={400000}
                  max={100000000}
                  step={50000}
                  value={opPrice}
                  onChange={(e) => setOpPrice(clampFinite(Number(e.target.value), 400000, 100000000, 2200000))}
                  className="mt-2 w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-base font-medium text-[#0e1925] tabular-nums"
                />
                <input
                  type="range"
                  aria-label="Off-plan unit price slider"
                  min={500000}
                  max={20000000}
                  step={50000}
                  value={Math.min(20000000, Math.max(500000, opPrice))}
                  onChange={(e) => setOpPrice(clampFinite(Number(e.target.value), 500000, 20000000, 2200000))}
                  style={sliderBg(Math.min(20000000, Math.max(500000, opPrice)), 500000, 20000000)}
                  className="avenlo-range mt-4"
                />
              </div>

              <div className="space-y-2">
                <p className="text-xs font-medium text-[#0e1925]">Select Developer Payment Plan</p>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {(Object.keys(OFFPLAN_PLANS) as (keyof typeof OFFPLAN_PLANS)[]).map((k) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => setOpPlanKey(k)}
                      className={`cursor-pointer rounded-xl px-4 py-3 text-left text-xs font-medium transition-colors ${
                        opPlanKey === k
                          ? "bg-[#0e1925] text-white"
                          : "border border-black/10 bg-white text-[#4a4d53] hover:border-[#0e1925]"
                      }`}
                    >
                      {OFFPLAN_PLANS[k].label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-[#8a6a3c]/20 bg-[#8a6a3c]/[0.06] px-4 py-3 text-xs leading-relaxed text-[#3a3d43]">
                <strong>Off-Plan Advantages:</strong> No mortgage registration fees, no trustee fees, and 0% buyer agency commission on primary launches. Developers Admin fees approx. AED 4,000 – 5,500.
              </div>
            </div>

            <div className="lg:col-span-6 rounded-2xl bg-[#0e1925] p-6 sm:p-9 text-white flex flex-col justify-between">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#7b7d82]">
                  DAY-ONE BOOKING + 4% DLD OQOOD &amp; DEVELOPER ADMIN
                </p>
                <p className="mt-2 text-[30px] sm:text-[42px] font-medium leading-tight tracking-[-0.04em] text-[#e8dcc3] tabular-nums">
                  {formatPrice(opCalc.upfrontMin, { includeApprox: false })}
                  <span className="mx-1.5 text-white/40">–</span>
                  {formatPrice(opCalc.upfrontMax, { includeApprox: false })}
                </p>

                <div className="mt-8">
                  <ObsidianBarChart
                    bars={[
                      {
                        label: `Booking (${opCalc.plan.booking}%)`,
                        value: opCalc.bookingAed,
                        display: formatPrice(opCalc.bookingAed, { includeApprox: false }),
                        color: "#e8dcc3",
                      },
                      {
                        label: "4% DLD Oqood + Developers Admin (Approx. AED 4,000–5,500)",
                        value: opCalc.dldOqoodMax,
                        display: `${formatPrice(opCalc.dldOqoodMin, { includeApprox: false })} – ${formatPrice(opCalc.dldOqoodMax, { includeApprox: false })}`,
                        color: "#7b7d82",
                      },
                      {
                        label: `During Construction (${opCalc.plan.during}%)`,
                        value: opCalc.duringAed,
                        display: formatPrice(opCalc.duringAed, { includeApprox: false }),
                        color: "#ffffff",
                      },
                      {
                        label: `On Handover (${opCalc.plan.handover}%)`,
                        value: opCalc.handoverAed,
                        display: formatPrice(opCalc.handoverAed, { includeApprox: false }),
                        color: "#ffffff",
                      },
                    ]}
                  />
                </div>
              </div>
              <div className="mt-8 border-t border-white/10 pt-5 flex flex-wrap items-center justify-between gap-3 text-xs text-[#7b7d82]">
                <span>0% Buyer Agency Fee · No Mortgage Reg or Trustee Fees</span>
                <BracketLink href="/off-plan" variant="dark" size="sm">
                  Explore Premier Projects
                </BracketLink>
              </div>
            </div>
          </div>
        ) : null}

        {/* MODE 4: NET RENTAL YIELD */}
        {mode === "yield" ? (
          <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="lg:col-span-6 rounded-2xl border border-white/80 bg-white/84 backdrop-blur-xl shadow-[0_14px_40px_rgba(24,22,18,0.08)] p-6 sm:p-8 space-y-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="y-price" className="mb-1.5 block text-xs font-medium">
                    Property Price (AED)
                  </label>
                  <input
                    id="y-price"
                    type="number"
                    min={200000}
                    max={100000000}
                    step={50000}
                    value={yPrice}
                    onChange={(e) => setYPrice(clampFinite(Number(e.target.value), 200000, 100000000, 2000000))}
                    className="w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-sm font-medium tabular-nums"
                  />
                </div>
                <div>
                  <label htmlFor="y-rent" className="mb-1.5 block text-xs font-medium">
                    Expected Annual Rent (AED)
                  </label>
                  <input
                    id="y-rent"
                    type="number"
                    min={10000}
                    max={15000000}
                    step={5000}
                    value={yAnnualRent}
                    onChange={(e) => setYAnnualRent(clampFinite(Number(e.target.value), 10000, 15000000, 160000))}
                    className="w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-sm font-medium tabular-nums"
                  />
                </div>
                <div>
                  <label htmlFor="y-area" className="mb-1.5 block text-xs font-medium">
                    Unit Area (sq ft)
                  </label>
                  <input
                    id="y-area"
                    type="number"
                    min={200}
                    max={50000}
                    step={50}
                    value={yAreaSqFt}
                    onChange={(e) => setYAreaSqFt(clampFinite(Number(e.target.value), 200, 50000, 1150))}
                    className="w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-sm font-medium tabular-nums"
                  />
                </div>
                <div>
                  <label htmlFor="y-sc" className="mb-1.5 block text-xs font-medium">
                    Mollak Service Charge (AED / sq ft)
                  </label>
                  <input
                    id="y-sc"
                    type="number"
                    min={0}
                    max={150}
                    step={1}
                    value={yServiceRate}
                    onChange={(e) => setYServiceRate(clampFinite(Number(e.target.value), 0, 150, 18))}
                    className="w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-sm font-medium tabular-nums"
                  />
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium">Property Management Allowance</span>
                  <span className="text-[#6a6d73]">{yMgmtPct}% of rent</span>
                </div>
                <input
                  type="range"
                  aria-label="Property management allowance slider"
                  min={0}
                  max={10}
                  step={1}
                  value={yMgmtPct}
                  onChange={(e) => setYMgmtPct(clampFinite(Number(e.target.value), 0, 10, 5))}
                  style={sliderBg(yMgmtPct, 0, 10)}
                  className="avenlo-range mt-3"
                />
              </div>
            </div>

            <div className="lg:col-span-6 rounded-2xl bg-[#0e1925] p-6 sm:p-9 text-white flex flex-col justify-between">
              <div>
                <div className="flex items-baseline justify-between gap-4">
                  <div>
                    <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#7b7d82]">
                      ESTIMATED NET YIELD
                    </p>
                    <p className="mt-2 text-[44px] sm:text-[56px] font-medium leading-none tracking-[-0.04em] text-[#e8dcc3] tabular-nums">
                      {yieldCalc.netPct.toFixed(2)}%
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[11px] uppercase tracking-[0.18em] text-[#7b7d82]">
                      Gross Yield
                    </p>
                    <p className="mt-1 text-2xl font-medium text-white tabular-nums">
                      {yieldCalc.grossPct.toFixed(2)}%
                    </p>
                  </div>
                </div>

                <div className="mt-8">
                  <DonutChart
                    slices={[
                      {
                        label: "Net Annual Income",
                        value: yieldCalc.netRent,
                        color: "#e8dcc3",
                        display: formatPrice(yieldCalc.netRent, { includeApprox: false }),
                      },
                      {
                        label: "Mollak Service Charges",
                        value: yieldCalc.annualService,
                        color: "#ffffff",
                        display: formatPrice(yieldCalc.annualService, { includeApprox: false }),
                      },
                      {
                        label: "Management Fee",
                        value: yieldCalc.mgmtFee,
                        color: "#7b7d82",
                        display: formatPrice(yieldCalc.mgmtFee, { includeApprox: false }),
                      },
                    ]}
                  />
                </div>
              </div>
              <p className="mt-8 border-t border-white/10 pt-5 text-xs text-[#7b7d82]">
                Dubai residential rental income currently carries 0% personal income tax; confirm building-specific Mollak charges before acquisition.
              </p>
            </div>
          </div>
        ) : null}

        {/* MODE 5: 5-YEAR BUY VS RENT */}
        {mode === "buyrent" ? (
          <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="lg:col-span-6 rounded-2xl border border-white/80 bg-white/84 backdrop-blur-xl shadow-[0_14px_40px_rgba(24,22,18,0.08)] p-6 sm:p-8 space-y-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="br-price" className="mb-1.5 block text-xs font-medium">
                    Target Purchase Price (AED)
                  </label>
                  <input
                    id="br-price"
                    type="number"
                    min={400000}
                    max={100000000}
                    step={50000}
                    value={brPrice}
                    onChange={(e) => setBrPrice(clampFinite(Number(e.target.value), 400000, 100000000, 2400000))}
                    className="w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-sm font-medium tabular-nums"
                  />
                </div>
                <div>
                  <label htmlFor="br-rent" className="mb-1.5 block text-xs font-medium">
                    Comparable Annual Rent (AED)
                  </label>
                  <input
                    id="br-rent"
                    type="number"
                    min={20000}
                    max={15000000}
                    step={5000}
                    value={brAnnualRent}
                    onChange={(e) => setBrAnnualRent(clampFinite(Number(e.target.value), 20000, 15000000, 165000))}
                    className="w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-sm font-medium tabular-nums"
                  />
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium">Expected Annual Rent Escalation</span>
                  <span className="text-[#6a6d73]">{brRentGrowth}% / yr</span>
                </div>
                <input
                  type="range"
                  aria-label="Annual rent escalation slider"
                  min={0}
                  max={10}
                  step={0.5}
                  value={brRentGrowth}
                  onChange={(e) => setBrRentGrowth(clampFinite(Number(e.target.value), 0, 10, 4))}
                  style={sliderBg(brRentGrowth, 0, 10)}
                  className="avenlo-range mt-3"
                />
              </div>
              <div>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium">Assumed Annual Capital Growth</span>
                  <span className="text-[#6a6d73]">{brAppreciation}% / yr</span>
                </div>
                <input
                  type="range"
                  aria-label="Annual capital growth slider"
                  min={0}
                  max={10}
                  step={0.5}
                  value={brAppreciation}
                  onChange={(e) => setBrAppreciation(clampFinite(Number(e.target.value), 0, 10, 5))}
                  style={sliderBg(brAppreciation, 0, 10)}
                  className="avenlo-range mt-3"
                />
              </div>
            </div>

            <div className="lg:col-span-6 rounded-2xl bg-[#0e1925] p-6 sm:p-9 text-white flex flex-col justify-between">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#7b7d82]">
                  5-YEAR NET BUYING ADVANTAGE (ILLUSTRATIVE)
                </p>
                <p className="mt-2 text-[40px] sm:text-[50px] font-medium leading-none tracking-[-0.04em] text-[#e8dcc3] tabular-nums">
                  {buyRent.advantage >= 0 ? "+" : ""}
                  {formatPrice(buyRent.advantage, { includeApprox: false })}
                </p>

                <div className="mt-8">
                  <ObsidianBarChart
                    bars={[
                      {
                        label: "5-Year Cumulative Rent Paid",
                        value: buyRent.totalRent5Yr,
                        display: formatPrice(buyRent.totalRent5Yr, { includeApprox: false }),
                        color: "#7b7d82",
                      },
                      {
                        label: "Net 5-Year Buying Outlay (After Equity)",
                        value: buyRent.netBuyCost,
                        display: formatPrice(buyRent.netBuyCost, { includeApprox: false }),
                        color: "#e8dcc3",
                      },
                      {
                        label: "Projected Year-5 Property Value",
                        value: buyRent.estFutureValue,
                        display: formatPrice(buyRent.estFutureValue, { includeApprox: false }),
                        color: "#ffffff",
                      },
                    ]}
                  />
                </div>
              </div>
              <p className="mt-8 border-t border-white/10 pt-5 text-xs text-[#7b7d82]">
                Assumes 20% resident deposit ({formatPrice(buyRent.downPayment, { includeApprox: false })}), 4.5% indicative rate over 25 years, 4% DLD, and approx. developer admin fees.
              </p>
            </div>
          </div>
        ) : null}

        {/* Mandatory AED, Developer Pricing & Financial Disclaimer */}
        <p className="mt-8 text-center text-xs leading-relaxed text-[#6b6e74]">
          All calculator outputs, properties, and prices depend on the respective developer, lending bank, and current market conditions. Figures are indicative estimates in UAE Dirhams (AED) for general guidance only—not binding offers, financial, mortgage, or tax advice.{" "}
          <Link href="/terms" className="font-medium text-[#0e1925] underline underline-offset-4 hover:text-[#8a6a3c]">
            Read full Terms &amp; Conditions
          </Link>
          .
        </p>
      </section>

      <section className="border-t border-white/60 bg-white/24 backdrop-blur-[2px] py-16">
        <div className="mx-auto max-w-3xl px-4 sm:px-8">
          <EnquiryForm
            context="buying"
            heading="Request a written bank pre-approval & DLD cost sheet"
            subheading="Compare resident and non-resident UAE bank offers alongside exact developer fees and current project availability."
          />
        </div>
      </section>

      <CtaBanner />
    </div>
  );
}
