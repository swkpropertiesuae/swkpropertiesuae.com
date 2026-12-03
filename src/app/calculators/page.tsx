"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Mail, ShieldCheck } from "lucide-react";
import { usePrefs } from "@/lib/prefs";
import { SITE } from "@/lib/swk";
import { AvenloPageHeader } from "@/components/avenlo/page-header";
import { BracketLink } from "@/components/avenlo/bracket-button";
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
  "1pct": { label: "1% Monthly Post-Handover Plan", booking: 20, during: 45, handover: 35 },
} as const;

const DEV_ADMIN_MIN = 4000;
const DEV_ADMIN_MAX = 5500;
const TITLE_DEED_FEE = 580;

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
    background: `linear-gradient(to right, #0e1925 ${pct}%, #cdd7e1 ${pct}%)`,
  };
}

/** Numeric input that allows free typing/backspacing and clamps cleanly on blur. */
function NumericInput({
  id,
  value,
  min,
  max,
  step = 1,
  onCommit,
  className = "",
}: {
  id: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onCommit: (next: number) => void;
  className?: string;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  const shown = draft !== null ? draft : String(value);

  const commit = (rawStr: string) => {
    const parsed = Number(rawStr.replace(/,/g, ""));
    if (rawStr.trim() === "" || !Number.isFinite(parsed)) {
      setDraft(null);
      return;
    }
    const clamped = clampFinite(parsed, min, max, value);
    onCommit(clamped);
    setDraft(null);
  };

  return (
    <input
      id={id}
      type="number"
      inputMode="decimal"
      min={min}
      max={max}
      step={step}
      value={shown}
      onFocus={() => setDraft(String(value))}
      onChange={(e) => {
        const str = e.target.value;
        setDraft(str);
        const parsed = Number(str);
        if (str.trim() !== "" && Number.isFinite(parsed) && parsed >= min && parsed <= max) {
          onCommit(parsed);
        }
      }}
      onBlur={() => commit(shown)}
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          commit(shown);
        }
      }}
      className={className}
    />
  );
}

export default function CalculatorsPage() {
  const { formatPrice, trackEvent } = usePrefs();
  const [mode, setMode] = useState<CalcMode>("mortgage");

  // 1. UAE Mortgage State
  const [price, setPrice] = useState(2500000);
  const [loanAmount, setLoanAmount] = useState(2000000);
  const [termYears, setTermYears] = useState(25);
  const [ratePct, setRatePct] = useState(4.49);

  const handlePriceChange = (nextRaw: number) => {
    const nextPrice = clampFinite(nextRaw, 300000, 100000000, 2500000);
    const currentLtv = price > 0 ? loanAmount / price : 0.8;
    const boundedLtv = Math.max(0.1, Math.min(maxLtvFor(nextPrice), currentLtv));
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

  // 2. DLD Upfront State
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

  const mortgage = useMemo(() => {
    const cap = maxLtvFor(price);
    const safeLoan = Math.max(0, Math.min(Math.round(price * cap), loanAmount));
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
    const minMonthlyIncome = roundedMonthly * 2;
    const borrowerProfile =
      ltv <= 60
        ? "Eligible for UAE Resident & Non-Resident (≤ 60% LTV)"
        : price > 5_000_000
          ? "UAE Resident Financing Tier (up to 70% LTV above AED 5M)"
          : "UAE Resident Financing Tier (up to 80% LTV)";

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
      maxLoan: Math.round(price * cap),
    };
  }, [price, loanAmount, termYears, ratePct]);

  const residentPresetDownPct = price > 5_000_000 ? 30 : 20;
  const residentPresetLtv = 100 - residentPresetDownPct;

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
        `UAE Mortgage Quote Request — AED ${price.toLocaleString("en-US")} Property`,
      )}&body=${encodeURIComponent(summaryText)}`,
    };
  }, [price, mortgage, termYears, ratePct]);

  // Accurate DLD upfront fees for BOTH Off-Plan and Secondary Resale (seller pays Developer NOC)
  const dldCalc = useMemo(() => {
    const dldFee = Math.round(dldPrice * 0.04);
    if (dldType === "offplan") {
      const totalMin = dldFee + DEV_ADMIN_MIN;
      const totalMax = dldFee + DEV_ADMIN_MAX;
      return {
        dldFee,
        agencyFee: 0,
        trusteeFee: 0,
        titleDeedFee: 0,
        devAdminMid: Math.round((DEV_ADMIN_MIN + DEV_ADMIN_MAX) / 2),
        totalMin,
        totalMax,
        pctMin: ((totalMin / Math.max(1, dldPrice)) * 100).toFixed(2),
        pctMax: ((totalMax / Math.max(1, dldPrice)) * 100).toFixed(2),
      };
    }

    // Secondary ready purchase: 4% DLD + Trustee (AED 4,000 + 5% VAT if >= 500K else AED 2,000 + 5% VAT) + AED 580 Title Deed + 2% + 5% VAT brokerage
    const trusteeFee = dldPrice >= 500_000 ? 4200 : 2100;
    const agencyFee = Math.round(dldPrice * 0.02 * 1.05);
    const totalExact = dldFee + trusteeFee + TITLE_DEED_FEE + agencyFee;
    return {
      dldFee,
      agencyFee,
      trusteeFee,
      titleDeedFee: TITLE_DEED_FEE,
      devAdminMid: 0,
      totalMin: totalExact,
      totalMax: totalExact,
      pctMin: ((totalExact / Math.max(1, dldPrice)) * 100).toFixed(2),
      pctMax: ((totalExact / Math.max(1, dldPrice)) * 100).toFixed(2),
    };
  }, [dldPrice, dldType]);

  const dldContact = useMemo(() => {
    const summaryText = [
      `Hello SWK Properties, I calculated Dubai DLD upfront costs (${
        dldType === "offplan" ? "Primary Off-Plan" : "Ready Secondary Resale"
      }):`,
      `• Purchase Price: AED ${dldPrice.toLocaleString("en-US")}`,
      `• 4% DLD / Oqood Fee: AED ${dldCalc.dldFee.toLocaleString("en-US")}`,
      ...(dldType === "offplan"
        ? [
            `• Developer Admin Fees (Approx.): AED ${DEV_ADMIN_MIN.toLocaleString("en-US")} – ${DEV_ADMIN_MAX.toLocaleString("en-US")}`,
            "• Mortgage Registration & Trustee Fees: AED 0 (Off-plan)",
            `• Estimated Total Upfront Fees: AED ${dldCalc.totalMin.toLocaleString("en-US")} – ${dldCalc.totalMax.toLocaleString("en-US")}`,
          ]
        : [
            `• DLD Registration Trustee Fee (incl. VAT): AED ${dldCalc.trusteeFee.toLocaleString("en-US")}`,
            `• Title Deed Issuance: AED ${dldCalc.titleDeedFee.toLocaleString("en-US")}`,
            `• Buyer Brokerage (2% + 5% VAT): AED ${dldCalc.agencyFee.toLocaleString("en-US")}`,
            `• Estimated Total Cash Closing Fees: AED ${dldCalc.totalMin.toLocaleString("en-US")}`,
          ]),
      "Please share a written cost sheet for my target property.",
    ].join("\n");

    return {
      whatsappHref: `${SITE.salesWhatsappUrl}?text=${encodeURIComponent(summaryText)}`,
      emailHref: `mailto:${SITE.email}?subject=${encodeURIComponent(
        `Dubai DLD Cost Sheet Request — AED ${dldPrice.toLocaleString("en-US")}`,
      )}&body=${encodeURIComponent(summaryText)}`,
    };
  }, [dldPrice, dldType, dldCalc]);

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

  const yieldCalc = useMemo(() => {
    const annualService = Math.round(yAreaSqFt * yServiceRate);
    const mgmtFee = Math.round((yAnnualRent * yMgmtPct) / 100);
    const netRent = Math.max(0, yAnnualRent - annualService - mgmtFee);
    const grossPct = (yAnnualRent / Math.max(1, yPrice)) * 100;
    const netPct = (netRent / Math.max(1, yPrice)) * 100;
    return { annualService, mgmtFee, netRent, grossPct, netPct };
  }, [yPrice, yAnnualRent, yAreaSqFt, yServiceRate, yMgmtPct]);

  // 5-Year Buy vs Rent including annual Mollak service charge + maintenance (approx. 0.85%/yr) and exact amortization
  const buyRent = useMemo(() => {
    let totalRent5Yr = 0;
    let yrRent = brAnnualRent;
    for (let i = 0; i < 5; i++) {
      totalRent5Yr += yrRent;
      yrRent *= 1 + brRentGrowth / 100;
    }
    const downPayment = brPrice * (1 - maxLtvFor(brPrice));
    const trusteeFee = brPrice >= 500_000 ? 4200 : 2100;
    const dldUpfront = brPrice * 0.04 + trusteeFee + TITLE_DEED_FEE + brPrice * 0.021;
    const loan = brPrice - downPayment;
    const r = 0.045 / 12;
    const n = 300;
    const mPay = (loan * (r * Math.pow(1 + r, n))) / (Math.pow(1 + r, n) - 1);
    const payments5Yr = mPay * 60;
    const serviceAndMaint5Yr = brPrice * 0.0085 * 5;
    let remBal = loan;
    for (let m = 0; m < 60; m++) {
      const interest = remBal * r;
      remBal = Math.max(0, remBal - (mPay - interest));
    }
    const principalPaid5Yr = loan - remBal;
    const estFutureValue = brPrice * Math.pow(1 + brAppreciation / 100, 5);
    const equityGained = estFutureValue - brPrice + principalPaid5Yr;
    // Unclamped net cost (negative means appreciation + equity exceeded total ownership expenses)
    const netBuyCost = dldUpfront + payments5Yr + serviceAndMaint5Yr - equityGained;
    const advantage = Math.round(totalRent5Yr - netBuyCost);
    return {
      totalRent5Yr: Math.round(totalRent5Yr),
      netBuyCost: Math.round(netBuyCost),
      serviceAndMaint5Yr: Math.round(serviceAndMaint5Yr),
      estFutureValue: Math.round(estFutureValue),
      downPayment: Math.round(downPayment),
      advantage,
    };
  }, [brPrice, brAnnualRent, brRentGrowth, brAppreciation]);

  const yieldWhatsappHref = `${SITE.salesWhatsappUrl}?text=${encodeURIComponent(
    `Hello SWK Properties, I modelled a Dubai rental yield on swkpropertiesuae.com (Price AED ${yPrice.toLocaleString(
      "en-US",
    )}, Rent AED ${yAnnualRent.toLocaleString("en-US")}/yr, Est. Net Yield ${yieldCalc.netPct.toFixed(
      2,
    )}%). Please suggest buildings hitting this net yield.`,
  )}`;

  const buyRentWhatsappHref = `${SITE.salesWhatsappUrl}?text=${encodeURIComponent(
    `Hello SWK Properties, I compared buying at AED ${brPrice.toLocaleString(
      "en-US",
    )} vs renting at AED ${brAnnualRent.toLocaleString(
      "en-US",
    )}/yr over 5 years. Can we review mortgage options and ready stock in my budget?`,
  )}`;

  return (
    <div className="bg-transparent">
      <AvenloPageHeader
        eyebrow="CALCULATORS · DUBAI & UAE"
        title="What it"
        italic="really costs"
        lead="Model UAE mortgage instalments, 4% DLD upfront costs for off-plan vs ready resales, developer payment plans, net rental yields after Mollak charges, and 5-year buy-vs-rent outcomes."
        breadcrumb={[
          { label: "Home", href: "/" },
          { label: "Calculators" },
        ]}
      />

      <section className="mx-auto max-w-[1260px] px-4 py-12 sm:px-8">
        <h2 className="sr-only">Interactive Dubai property cost calculators</h2>

        {/* Mode Selector */}
        <div className="flex flex-wrap items-center justify-center gap-2" role="tablist" aria-label="Calculator modes">
          {MODES.map((m) => (
            <button
              key={m.id}
              id={`calc-tab-${m.id}`}
              type="button"
              role="tab"
              aria-selected={mode === m.id}
              aria-controls={`calc-panel-${m.id}`}
              onClick={() => setMode(m.id)}
              className={`min-h-[42px] cursor-pointer rounded-full px-5 py-2.5 text-xs font-medium transition-colors ${
                mode === m.id
                  ? "bg-[#0e1925] text-white"
                  : "border border-black/12 bg-white text-[#4a5768] hover:border-[#0e1925] hover:text-[#0e1925]"
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        {/* MODE 1: UAE MORTGAGE */}
        {mode === "mortgage" ? (
          <div id="calc-panel-mortgage" role="tabpanel" aria-labelledby="calc-tab-mortgage" className="mt-10">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="lg:col-span-6 rounded-2xl border border-white/80 bg-white/88 backdrop-blur-xl shadow-[0_14px_40px_rgba(12,56,96,0.08)] p-6 sm:p-8 space-y-6">
                <div>
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor="m-price" className="font-medium text-[#0e1925]">
                      Property price
                    </label>
                    <span className="font-medium text-[#546272] tabular-nums">
                      {formatPrice(price, { includeApprox: false })}
                    </span>
                  </div>
                  <div className="mt-2 flex items-center rounded-xl border border-black/12 bg-white px-4 py-3">
                    <span className="mr-2 text-xs font-medium text-[#546272]">AED</span>
                    <NumericInput
                      id="m-price"
                      min={300000}
                      max={100000000}
                      step={50000}
                      value={price}
                      onCommit={handlePriceChange}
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
                    className="swk-range mt-4"
                  />
                </div>

                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <label htmlFor="m-loan" className="font-medium text-[#0e1925]">
                      Loan amount
                    </label>
                    <span className="font-medium text-[#0f4f78] tabular-nums">
                      {mortgage.ltv}% LTV · Down Payment {mortgage.depositPct}%
                    </span>
                  </div>
                  <div className="mt-2 flex items-center rounded-xl border border-black/12 bg-white px-4 py-3">
                    <span className="mr-2 text-xs font-medium text-[#546272]">AED</span>
                    <NumericInput
                      id="m-loan"
                      min={mortgage.minLoan}
                      max={mortgage.maxLoan}
                      step={25000}
                      value={mortgage.loan}
                      onCommit={handleLoanChange}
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
                    className="swk-range mt-4"
                  />
                  <div className="mt-3 flex flex-wrap gap-2">
                    {[
                      {
                        pct: residentPresetDownPct,
                        label: `UAE Resident (${residentPresetLtv}% LTV / ${residentPresetDownPct}% Down)`,
                      },
                      { pct: 40, label: "Non-Resident (60% LTV / 40% Down)" },
                      { pct: 50, label: "50% Loan / 50% Equity" },
                    ].map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        aria-pressed={mortgage.depositPct === preset.pct}
                        onClick={() => applyDepositPreset(preset.pct)}
                        className={`cursor-pointer rounded-full px-3 py-1.5 text-[11px] font-medium transition-colors ${
                          mortgage.depositPct === preset.pct
                            ? "bg-[#0e1925] text-white"
                            : "border border-black/12 bg-white text-[#4a5768] hover:border-[#0e1925] hover:text-[#0e1925]"
                        }`}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 border-t border-black/[0.08] pt-5">
                  <div>
                    <div className="flex items-center justify-between text-xs">
                      <label htmlFor="m-term" className="font-medium text-[#0e1925]">
                        Mortgage term
                      </label>
                      <span className="text-[#546272]">{termYears} years</span>
                    </div>
                    <div className="mt-2 flex items-center justify-between rounded-xl border border-black/12 bg-white px-4 py-2.5">
                      <NumericInput
                        id="m-term"
                        min={5}
                        max={25}
                        value={termYears}
                        onCommit={(v) => setTermYears(Math.round(v))}
                        className="w-20 bg-transparent text-base sm:text-sm font-medium text-[#0e1925] tabular-nums focus:outline-none"
                      />
                      <span className="text-xs text-[#546272]">yrs</span>
                    </div>
                    <input
                      type="range"
                      aria-label="Mortgage term slider"
                      min={5}
                      max={25}
                      value={termYears}
                      onChange={(e) => setTermYears(clampFinite(Number(e.target.value), 5, 25, 25))}
                      style={sliderBg(termYears, 5, 25)}
                      className="swk-range mt-3.5"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-xs">
                      <label htmlFor="m-rate" className="font-medium text-[#0e1925]">
                        Indicative interest rate
                      </label>
                      <span className="text-[#546272]">{ratePct.toFixed(2)}% p.a.</span>
                    </div>
                    <div className="mt-2 flex items-center justify-between rounded-xl border border-black/12 bg-white px-4 py-2.5">
                      <NumericInput
                        id="m-rate"
                        min={1}
                        max={12}
                        step={0.05}
                        value={ratePct}
                        onCommit={setRatePct}
                        className="w-20 bg-transparent text-base sm:text-sm font-medium text-[#0e1925] tabular-nums focus:outline-none"
                      />
                      <span className="text-xs text-[#546272]">%</span>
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
                      className="swk-range mt-3.5"
                    />
                  </div>
                </div>

                <div className="rounded-xl border border-[#1c75ab]/20 bg-[#1c75ab]/[0.06] px-4 py-3 text-xs leading-relaxed text-[#334155]">
                  <span className="font-semibold text-[#0f4f78]">UAE Lending Note:</span>{" "}
                  Off-plan purchases carry <strong>no mortgage registration fees</strong> and <strong>no trustee fees</strong> at booking. Mortgages remain subject to UAE Central Bank LTV/DBR rules and bank underwriting.
                </div>
              </div>

              <div className="lg:col-span-6 flex flex-col justify-between rounded-2xl bg-[#0e1925] p-6 sm:p-9 text-white">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#9bb2c9]">
                      ESTIMATED MONTHLY MORTGAGE PAYMENT
                    </p>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#60c6f4]/30 bg-[#60c6f4]/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#60c6f4]">
                      <ShieldCheck className="h-3 w-3" />
                      {mortgage.ltv}% LTV
                    </span>
                  </div>

                  <p className="mt-3 text-[40px] sm:text-[54px] font-medium leading-none tracking-[-0.04em] text-white tabular-nums">
                    {formatPrice(mortgage.monthlyPI, { includeApprox: false })}
                    <span className="ml-1.5 text-base font-normal text-[#9bb2c9]">/ mo</span>
                  </p>
                  <p className="mt-2 text-xs text-white/75">
                    {mortgage.borrowerProfile} · {termYears}-year term at {ratePct.toFixed(2)}% p.a.
                  </p>

                  <div className="mt-7 space-y-2.5">
                    <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.16em] text-[#9bb2c9]">
                      <span>Loan Financing ({mortgage.ltv}%)</span>
                      <span>Down Payment ({mortgage.depositPct}%)</span>
                    </div>
                    <div className="flex h-3 w-full overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full bg-[#60c6f4] transition-all duration-300"
                        style={{ width: `${mortgage.ltv}%` }}
                      />
                      <div
                        className="h-full bg-white/85 transition-all duration-300"
                        style={{ width: `${mortgage.depositPct}%` }}
                      />
                    </div>
                  </div>

                  <div className="mt-7 grid grid-cols-2 gap-4 sm:gap-5 border-t border-white/[0.12] pt-6">
                    <div className="rounded-xl border border-white/[0.08] bg-white/[0.04] p-4">
                      <p className="text-[11px] uppercase tracking-[0.14em] text-[#9bb2c9]">Loan Amount</p>
                      <p className="mt-1.5 text-lg sm:text-xl font-medium text-[#60c6f4] tabular-nums">
                        {formatPrice(mortgage.loan, { includeApprox: false })}
                      </p>
                    </div>
                    <div className="rounded-xl border border-white/[0.08] bg-white/[0.04] p-4">
                      <p className="text-[11px] uppercase tracking-[0.14em] text-[#9bb2c9]">
                        Down Payment ({mortgage.depositPct}%)
                      </p>
                      <p className="mt-1.5 text-lg sm:text-xl font-medium text-white tabular-nums">
                        {formatPrice(mortgage.deposit, { includeApprox: false })}
                      </p>
                    </div>
                    <div className="rounded-xl border border-white/[0.08] bg-white/[0.04] p-4">
                      <p className="text-[11px] uppercase tracking-[0.14em] text-[#9bb2c9]">Annual Repayment</p>
                      <p className="mt-1.5 text-base sm:text-lg font-medium text-white tabular-nums">
                        {formatPrice(mortgage.annualRepayment, { includeApprox: false })}
                      </p>
                    </div>
                    <div className="rounded-xl border border-white/[0.08] bg-white/[0.04] p-4">
                      <p className="text-[11px] uppercase tracking-[0.14em] text-[#9bb2c9]">
                        Min. Qualifying Income (50% DBR)
                      </p>
                      <p className="mt-1.5 text-base sm:text-lg font-medium text-white tabular-nums">
                        {formatPrice(mortgage.minMonthlyIncome, { includeApprox: false })}
                        <span className="text-xs font-normal text-[#9bb2c9]"> / mo</span>
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-7 border-t border-white/[0.12] pt-6 space-y-3">
                  <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#9bb2c9]">
                    SEND THIS CALCULATION TO OUR DESK
                  </p>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <a
                      href={mortgageContact.whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => trackEvent("whatsapp_click", { location: "mortgage_calculator" })}
                      className="inline-flex items-center justify-center gap-2 rounded-full bg-[#25D366] px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#06130b] transition-all hover:bg-[#60c6f4]"
                    >
                      <WhatsAppIcon className="h-4 w-4" />
                      <span>WhatsApp Us</span>
                    </a>
                    <a
                      href={mortgageContact.emailHref}
                      className="inline-flex items-center justify-center gap-2 rounded-full border border-white/25 bg-white/10 px-5 py-3 text-xs font-semibold tracking-[0.04em] text-white transition-all hover:border-[#60c6f4] hover:bg-white hover:text-[#0e1925]"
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

        {/* MODE 2: DLD 4% UPFRONT COSTS */}
        {mode === "dld" ? (
          <div
            id="calc-panel-dld"
            role="tabpanel"
            aria-labelledby="calc-tab-dld"
            className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12"
          >
            <div className="lg:col-span-6 rounded-2xl border border-white/80 bg-white/88 backdrop-blur-xl shadow-[0_14px_40px_rgba(12,56,96,0.08)] p-6 sm:p-8 space-y-6">
              <div>
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="dld-price" className="font-medium text-[#0e1925]">
                    Purchase price (AED)
                  </label>
                  <span className="text-[#546272] tabular-nums">
                    {formatPrice(dldPrice, { includeApprox: false })}
                  </span>
                </div>
                <NumericInput
                  id="dld-price"
                  min={300000}
                  max={100000000}
                  step={50000}
                  value={dldPrice}
                  onCommit={setDldPrice}
                  className="mt-2 w-full rounded-xl border border-black/12 bg-white px-4 py-3 text-base font-medium text-[#0e1925] tabular-nums focus:border-[#0e1925] focus:outline-none"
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
                  className="swk-range mt-4"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  aria-pressed={dldType === "offplan"}
                  onClick={() => setDldType("offplan")}
                  className={`cursor-pointer rounded-xl px-4 py-3 text-xs font-medium transition-colors ${
                    dldType === "offplan"
                      ? "bg-[#0e1925] text-white"
                      : "border border-black/12 bg-white text-[#4a5768] hover:border-[#0e1925]"
                  }`}
                >
                  Primary Off-Plan Launch
                </button>
                <button
                  type="button"
                  aria-pressed={dldType === "secondary"}
                  onClick={() => setDldType("secondary")}
                  className={`cursor-pointer rounded-xl px-4 py-3 text-xs font-medium transition-colors ${
                    dldType === "secondary"
                      ? "bg-[#0e1925] text-white"
                      : "border border-black/12 bg-white text-[#4a5768] hover:border-[#0e1925]"
                  }`}
                >
                  Ready Secondary Resale
                </button>
              </div>

              {dldType === "offplan" ? (
                <div className="rounded-2xl border border-black/[0.08] bg-white p-5 space-y-3 text-xs text-[#475569]">
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-medium text-[#0e1925]">Developer Admin Fees (Approx.)</span>
                    <span className="font-mono font-semibold text-[#0e1925]">AED 4,000 – 5,500</span>
                  </div>
                  <div className="flex items-center justify-between gap-3 border-t border-black/[0.06] pt-2.5">
                    <span className="font-medium text-[#0e1925]">Off-Plan Mortgage Registration Fee</span>
                    <span className="font-mono font-semibold text-[#0f4f78]">AED 0 (None)</span>
                  </div>
                  <div className="flex items-center justify-between gap-3 border-t border-black/[0.06] pt-2.5">
                    <span className="font-medium text-[#0e1925]">Off-Plan DLD Trustee Fee</span>
                    <span className="font-mono font-semibold text-[#0f4f78]">AED 0 (None)</span>
                  </div>
                  <p className="border-t border-black/[0.06] pt-2.5 leading-relaxed text-[#546272]">
                    Primary off-plan bookings carry 0% buyer agency commission, no trustee fee, and no mortgage registration fee at booking. Exact developer admin charges are stated in your SPA.
                  </p>
                </div>
              ) : (
                <div className="rounded-2xl border border-black/[0.08] bg-white p-5 space-y-3 text-xs text-[#475569]">
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-medium text-[#0e1925]">DLD Registration Trustee Fee (incl. VAT)</span>
                    <span className="font-mono font-semibold text-[#0e1925]">
                      AED {dldCalc.trusteeFee.toLocaleString("en-US")}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-3 border-t border-black/[0.06] pt-2.5">
                    <span className="font-medium text-[#0e1925]">Title Deed Issuance</span>
                    <span className="font-mono font-semibold text-[#0e1925]">
                      AED {TITLE_DEED_FEE.toLocaleString("en-US")}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-3 border-t border-black/[0.06] pt-2.5">
                    <span className="font-medium text-[#0e1925]">Buyer Brokerage (2% + 5% VAT)</span>
                    <span className="font-mono font-semibold text-[#0e1925]">
                      {formatPrice(dldCalc.agencyFee, { includeApprox: false })}
                    </span>
                  </div>
                  <p className="border-t border-black/[0.06] pt-2.5 leading-relaxed text-[#546272]">
                    Developer NOC (AED 500–5,000) is customarily paid by the seller in Dubai resales. If financing via a UAE bank, budget an extra 0.25% of the loan + AED 290 for DLD mortgage registration and ~AED 2,500–3,500 bank valuation.
                  </p>
                </div>
              )}
            </div>

            <div className="lg:col-span-6 rounded-2xl bg-[#0e1925] p-6 sm:p-9 text-white flex flex-col justify-between">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#9bb2c9]">
                  {dldType === "offplan"
                    ? `TOTAL UPFRONT TRANSACTION FEES (${dldCalc.pctMin}% – ${dldCalc.pctMax}%)`
                    : `ESTIMATED CASH RESALE FEES (${dldCalc.pctMin}%)`}
                </p>
                <p className="mt-2 text-[32px] sm:text-[42px] font-medium leading-tight tracking-[-0.04em] tabular-nums">
                  {dldType === "offplan" ? (
                    <>
                      {formatPrice(dldCalc.totalMin, { includeApprox: false })}
                      <span className="mx-2 text-[#9bb2c9]">–</span>
                      {formatPrice(dldCalc.totalMax, { includeApprox: false })}
                    </>
                  ) : (
                    formatPrice(dldCalc.totalMin, { includeApprox: false })
                  )}
                </p>

                <div className="mt-8">
                  <DonutChart
                    slices={
                      dldType === "offplan"
                        ? [
                            {
                              label: "4% DLD Oqood Fee",
                              value: dldCalc.dldFee,
                              color: "#ffffff",
                              display: formatPrice(dldCalc.dldFee, { includeApprox: false }),
                            },
                            {
                              label: "Developer Admin (Approx.)",
                              value: dldCalc.devAdminMid,
                              color: "#9bb2c9",
                              display: "AED 4,000 – 5,500",
                            },
                            {
                              label: "0% Primary Agency Fee",
                              value: 0,
                              color: "#60c6f4",
                              display: formatPrice(0, { includeApprox: false }),
                            },
                          ]
                        : [
                            {
                              label: "4% DLD Transfer Fee",
                              value: dldCalc.dldFee,
                              color: "#ffffff",
                              display: formatPrice(dldCalc.dldFee, { includeApprox: false }),
                            },
                            {
                              label: "Agency Fee (2% + 5% VAT)",
                              value: dldCalc.agencyFee,
                              color: "#60c6f4",
                              display: formatPrice(dldCalc.agencyFee, { includeApprox: false }),
                            },
                            {
                              label: "Trustee + Title Deed",
                              value: dldCalc.trusteeFee + dldCalc.titleDeedFee,
                              color: "#9bb2c9",
                              display: formatPrice(dldCalc.trusteeFee + dldCalc.titleDeedFee, {
                                includeApprox: false,
                              }),
                            },
                          ]
                    }
                  />
                </div>
              </div>

              <div className="mt-8 border-t border-white/10 pt-5 space-y-4">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <a
                    href={dldContact.whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackEvent("whatsapp_click", { location: "dld_calculator" })}
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-[#25D366] px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#06130b] transition-all hover:bg-[#60c6f4]"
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
          <div
            id="calc-panel-offplan"
            role="tabpanel"
            aria-labelledby="calc-tab-offplan"
            className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12"
          >
            <div className="lg:col-span-6 rounded-2xl border border-white/80 bg-white/88 backdrop-blur-xl shadow-[0_14px_40px_rgba(12,56,96,0.08)] p-6 sm:p-8 space-y-6">
              <div>
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="op-price" className="font-medium text-[#0e1925]">
                    Off-plan unit price (AED)
                  </label>
                  <span className="text-[#546272] tabular-nums">
                    {formatPrice(opPrice, { includeApprox: false })}
                  </span>
                </div>
                <NumericInput
                  id="op-price"
                  min={400000}
                  max={100000000}
                  step={50000}
                  value={opPrice}
                  onCommit={setOpPrice}
                  className="mt-2 w-full rounded-xl border border-black/12 bg-white px-4 py-3 text-base font-medium text-[#0e1925] tabular-nums focus:border-[#0e1925] focus:outline-none"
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
                  className="swk-range mt-4"
                />
              </div>

              <div className="space-y-2">
                <p className="text-xs font-medium text-[#0e1925]">Select Developer Payment Plan</p>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {(Object.keys(OFFPLAN_PLANS) as (keyof typeof OFFPLAN_PLANS)[]).map((k) => (
                    <button
                      key={k}
                      type="button"
                      aria-pressed={opPlanKey === k}
                      onClick={() => setOpPlanKey(k)}
                      className={`cursor-pointer rounded-xl px-4 py-3 text-left text-xs font-medium transition-colors ${
                        opPlanKey === k
                          ? "bg-[#0e1925] text-white"
                          : "border border-black/12 bg-white text-[#4a5768] hover:border-[#0e1925]"
                      }`}
                    >
                      {OFFPLAN_PLANS[k].label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-[#1c75ab]/20 bg-[#1c75ab]/[0.06] px-4 py-3 text-xs leading-relaxed text-[#334155]">
                <strong>Primary Launch Terms:</strong> 0% buyer agency commission, no mortgage registration fee at booking, and no trustee fee. Developer admin charges run approx. AED 4,000 – 5,500.
              </div>
            </div>

            <div className="lg:col-span-6 rounded-2xl bg-[#0e1925] p-6 sm:p-9 text-white flex flex-col justify-between">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#9bb2c9]">
                  DAY-ONE BOOKING + 4% DLD OQOOD &amp; DEVELOPER ADMIN
                </p>
                <p className="mt-2 text-[30px] sm:text-[42px] font-medium leading-tight tracking-[-0.04em] text-[#60c6f4] tabular-nums">
                  {formatPrice(opCalc.upfrontMin, { includeApprox: false })}
                  <span className="mx-1.5 text-white/50">–</span>
                  {formatPrice(opCalc.upfrontMax, { includeApprox: false })}
                </p>

                <div className="mt-8">
                  <ObsidianBarChart
                    bars={[
                      {
                        label: `Booking (${opCalc.plan.booking}%)`,
                        value: opCalc.bookingAed,
                        display: formatPrice(opCalc.bookingAed, { includeApprox: false }),
                        color: "#60c6f4",
                      },
                      {
                        label: "4% DLD Oqood + Developer Admin (Approx. AED 4,000–5,500)",
                        value: opCalc.dldOqoodMax,
                        display: `${formatPrice(opCalc.dldOqoodMin, { includeApprox: false })} – ${formatPrice(opCalc.dldOqoodMax, { includeApprox: false })}`,
                        color: "#9bb2c9",
                      },
                      {
                        label: `During Construction (${opCalc.plan.during}%)`,
                        value: opCalc.duringAed,
                        display: formatPrice(opCalc.duringAed, { includeApprox: false }),
                        color: "#ffffff",
                      },
                      {
                        label: `${opPlanKey === "1pct" ? "Post-Handover" : "On Handover"} (${opCalc.plan.handover}%)`,
                        value: opCalc.handoverAed,
                        display: formatPrice(opCalc.handoverAed, { includeApprox: false }),
                        color: "#ffffff",
                      },
                    ]}
                  />
                </div>
              </div>
              <div className="mt-8 border-t border-white/10 pt-5 flex flex-wrap items-center justify-between gap-3 text-xs text-[#9bb2c9]">
                <span>0% Buyer Fee · RERA Law No. 8 Escrow</span>
                <BracketLink href="/off-plan" variant="dark" size="sm">
                  Browse Off-Plan Launches
                </BracketLink>
              </div>
            </div>
          </div>
        ) : null}

        {/* MODE 4: NET RENTAL YIELD */}
        {mode === "yield" ? (
          <div
            id="calc-panel-yield"
            role="tabpanel"
            aria-labelledby="calc-tab-yield"
            className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12"
          >
            <div className="lg:col-span-6 rounded-2xl border border-white/80 bg-white/88 backdrop-blur-xl shadow-[0_14px_40px_rgba(12,56,96,0.08)] p-6 sm:p-8 space-y-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="y-price" className="mb-1.5 block text-xs font-medium text-[#0e1925]">
                    Property Price (AED)
                  </label>
                  <NumericInput
                    id="y-price"
                    min={200000}
                    max={100000000}
                    step={50000}
                    value={yPrice}
                    onCommit={setYPrice}
                    className="w-full rounded-xl border border-black/12 bg-white px-4 py-3 text-base sm:text-sm font-medium tabular-nums"
                  />
                </div>
                <div>
                  <label htmlFor="y-rent" className="mb-1.5 block text-xs font-medium text-[#0e1925]">
                    Expected Annual Rent (AED)
                  </label>
                  <NumericInput
                    id="y-rent"
                    min={10000}
                    max={15000000}
                    step={5000}
                    value={yAnnualRent}
                    onCommit={setYAnnualRent}
                    className="w-full rounded-xl border border-black/12 bg-white px-4 py-3 text-base sm:text-sm font-medium tabular-nums"
                  />
                </div>
                <div>
                  <label htmlFor="y-area" className="mb-1.5 block text-xs font-medium text-[#0e1925]">
                    Unit Area (sq ft)
                  </label>
                  <NumericInput
                    id="y-area"
                    min={200}
                    max={50000}
                    step={50}
                    value={yAreaSqFt}
                    onCommit={setYAreaSqFt}
                    className="w-full rounded-xl border border-black/12 bg-white px-4 py-3 text-base sm:text-sm font-medium tabular-nums"
                  />
                </div>
                <div>
                  <label htmlFor="y-sc" className="mb-1.5 block text-xs font-medium text-[#0e1925]">
                    Mollak Service Charge (AED / sq ft)
                  </label>
                  <NumericInput
                    id="y-sc"
                    min={0}
                    max={150}
                    step={1}
                    value={yServiceRate}
                    onCommit={setYServiceRate}
                    className="w-full rounded-xl border border-black/12 bg-white px-4 py-3 text-base sm:text-sm font-medium tabular-nums"
                  />
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#0e1925]">Property Management Allowance</span>
                  <span className="text-[#546272]">{yMgmtPct}% of rent</span>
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
                  className="swk-range mt-3"
                />
              </div>
            </div>

            <div className="lg:col-span-6 rounded-2xl bg-[#0e1925] p-6 sm:p-9 text-white flex flex-col justify-between">
              <div>
                <div className="flex items-baseline justify-between gap-4">
                  <div>
                    <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#9bb2c9]">
                      ESTIMATED NET YIELD
                    </p>
                    <p className="mt-2 text-[44px] sm:text-[56px] font-medium leading-none tracking-[-0.04em] text-[#60c6f4] tabular-nums">
                      {yieldCalc.netPct.toFixed(2)}%
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[11px] uppercase tracking-[0.18em] text-[#9bb2c9]">Gross Yield</p>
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
                        color: "#60c6f4",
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
                        color: "#9bb2c9",
                        display: formatPrice(yieldCalc.mgmtFee, { includeApprox: false }),
                      },
                    ]}
                  />
                </div>
              </div>
              <div className="mt-8 border-t border-white/10 pt-5 flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-[#9bb2c9] max-w-xs">
                  0% personal income tax on Dubai residential rent; always verify building Mollak budgets.
                </p>
                <a
                  href={yieldWhatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackEvent("whatsapp_click", { location: "yield_calculator" })}
                  className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#06130b] hover:bg-[#60c6f4]"
                >
                  <WhatsAppIcon className="h-4 w-4" />
                  <span>Ask for High-Yield Buildings</span>
                </a>
              </div>
            </div>
          </div>
        ) : null}

        {/* MODE 5: 5-YEAR BUY VS RENT */}
        {mode === "buyrent" ? (
          <div
            id="calc-panel-buyrent"
            role="tabpanel"
            aria-labelledby="calc-tab-buyrent"
            className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12"
          >
            <div className="lg:col-span-6 rounded-2xl border border-white/80 bg-white/88 backdrop-blur-xl shadow-[0_14px_40px_rgba(12,56,96,0.08)] p-6 sm:p-8 space-y-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="br-price" className="mb-1.5 block text-xs font-medium text-[#0e1925]">
                    Target Purchase Price (AED)
                  </label>
                  <NumericInput
                    id="br-price"
                    min={400000}
                    max={100000000}
                    step={50000}
                    value={brPrice}
                    onCommit={setBrPrice}
                    className="w-full rounded-xl border border-black/12 bg-white px-4 py-3 text-base sm:text-sm font-medium tabular-nums"
                  />
                </div>
                <div>
                  <label htmlFor="br-rent" className="mb-1.5 block text-xs font-medium text-[#0e1925]">
                    Comparable Annual Rent (AED)
                  </label>
                  <NumericInput
                    id="br-rent"
                    min={20000}
                    max={15000000}
                    step={5000}
                    value={brAnnualRent}
                    onCommit={setBrAnnualRent}
                    className="w-full rounded-xl border border-black/12 bg-white px-4 py-3 text-base sm:text-sm font-medium tabular-nums"
                  />
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#0e1925]">Expected Annual Rent Escalation</span>
                  <span className="text-[#546272]">{brRentGrowth}% / yr</span>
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
                  className="swk-range mt-3"
                />
              </div>
              <div>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#0e1925]">Assumed Annual Capital Growth</span>
                  <span className="text-[#546272]">{brAppreciation}% / yr</span>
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
                  className="swk-range mt-3"
                />
              </div>
            </div>

            <div className="lg:col-span-6 rounded-2xl bg-[#0e1925] p-6 sm:p-9 text-white flex flex-col justify-between">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#9bb2c9]">
                  {buyRent.advantage >= 0
                    ? "5-YEAR BUYING ADVANTAGE (ILLUSTRATIVE)"
                    : "5-YEAR RENTING ADVANTAGE (ILLUSTRATIVE)"}
                </p>
                <p
                  className={`mt-2 text-[40px] sm:text-[50px] font-medium leading-none tracking-[-0.04em] tabular-nums ${
                    buyRent.advantage >= 0 ? "text-[#60c6f4]" : "text-amber-300"
                  }`}
                >
                  {buyRent.advantage >= 0 ? "+" : ""}
                  {formatPrice(Math.abs(buyRent.advantage), { includeApprox: false })}
                </p>

                <div className="mt-8">
                  <ObsidianBarChart
                    bars={[
                      {
                        label: "5-Year Cumulative Rent Paid",
                        value: buyRent.totalRent5Yr,
                        display: formatPrice(buyRent.totalRent5Yr, { includeApprox: false }),
                        color: "#9bb2c9",
                      },
                      {
                        label: "Net 5-Year Buying Cost (Incl. Service Charges, After Equity)",
                        value: Math.max(0, buyRent.netBuyCost),
                        display: formatPrice(buyRent.netBuyCost, { includeApprox: false }),
                        color: "#60c6f4",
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
              <div className="mt-8 border-t border-white/10 pt-5 flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-[#9bb2c9] max-w-xs">
                  Models resident deposit ({formatPrice(buyRent.downPayment, { includeApprox: false })}), 4.5% rate, 4% DLD + resale fees, and ~{formatPrice(buyRent.serviceAndMaint5Yr, { includeApprox: false })} in 5-year service charges &amp; upkeep.
                </p>
                <a
                  href={buyRentWhatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackEvent("whatsapp_click", { location: "buyrent_calculator" })}
                  className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#06130b] hover:bg-[#60c6f4]"
                >
                  <WhatsAppIcon className="h-4 w-4" />
                  <span>Compare Options</span>
                </a>
              </div>
            </div>
          </div>
        ) : null}

        <p className="mt-8 text-center text-xs leading-relaxed text-[#546272]">
          All calculator outputs, properties, and prices depend on the respective developer, lending bank, and current market conditions. Figures are indicative estimates in UAE Dirhams (AED) for general reference — not binding offers, financial, mortgage, or tax advice.{" "}
          <Link href="/terms" className="font-medium text-[#0e1925] underline underline-offset-4 hover:text-[#1c75ab]">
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
    </div>
  );
}
