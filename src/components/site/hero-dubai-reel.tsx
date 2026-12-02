"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowDown, ArrowUpRight, Compass, Pause, Play, Scale, ShieldCheck } from "lucide-react";
import { usePrefs } from "@/lib/prefs";

type AtlasTab = "corridors" | "escrow" | "visa";

interface Corridor {
  id: string;
  code: string;
  shortLabel: string;
  district: string;
  title: string;
  elevationLabel: string;
  pricePerSqFt: string;
  grossYield: string;
  entryAed: number;
  catalyst: string;
  insight: string;
  verifyNote: string;
  href: string;
  ctaLabel: string;
  /** Center X on the 720x320 architectural elevation SVG */
  focusX: number;
  pinY: number;
}

const CORRIDORS: Corridor[] = [
  {
    id: "downtown",
    code: "01",
    shortLabel: "Downtown",
    district: "DOWNTOWN DUBAI · BURJ KHALIFA AXIS",
    title: "Trophy Branded Supertalls & Global Safe-Haven Demand",
    elevationLabel: "828m · BURJ KHALIFA",
    pricePerSqFt: "AED 2,850",
    grossYield: "6.4%",
    entryAed: 2_100_000,
    catalyst: "100% Freehold · Flagship Branded Supply",
    insight:
      "Downtown acts as Dubai's benchmark store of value — deepest global resale liquidity, year-round short-stay occupancy, and zero competing land directly around the Burj Khalifa park.",
    verifyNote: "Always compare chilled-water & RERA Mollak service charges per sq ft across towers.",
    href: "/communities/downtown-dubai",
    ctaLabel: "Explore Downtown Guide",
    focusX: 392,
    pinY: 42,
  },
  {
    id: "palm",
    code: "02",
    shortLabel: "Palm Islands",
    district: "PALM JUMEIRAH & PALM JEBEL ALI",
    title: "Finite Beachfront Fronds & Island Scarcity",
    elevationLabel: "110 KM · NEW COASTLINE",
    pricePerSqFt: "AED 3,900",
    grossYield: "5.8%",
    entryAed: 4_500_000,
    catalyst: "Private Beach Access · Ultra-Prime Scarcity",
    insight:
      "Man-made beachfront plots cannot be duplicated in central Dubai. Palm Jumeirah proved 20-year capital resilience while Palm Jebel Ali opens the next 110 km waterfront cycle.",
    verifyNote: "Verify private beach deed access, Nakheel master-community fees, and sunset orientation.",
    href: "/off-plan/palm-jebel-ali",
    ctaLabel: "Explore Palm Jebel Ali",
    focusX: 98,
    pinY: 162,
  },
  {
    id: "marina",
    code: "03",
    shortLabel: "Dubai Marina",
    district: "DUBAI MARINA & BLUEWATERS",
    title: "Yacht-Front Living & Deepest Expat Tenant Pool",
    elevationLabel: "432m · MARINA SUPERTALLS",
    pricePerSqFt: "AED 2,150",
    grossYield: "7.3%",
    entryAed: 1_450_000,
    catalyst: "92%+ Peak Occupancy · Walkable Waterfront",
    insight:
      "Dubai Marina combines immediate Metro/Tram connectivity, walkable beach access at JBR, and consistent corporate tenant demand — driving strong net yields on 1–2 BR layouts.",
    verifyNote: "Benchmark recent Ejari rental contracts and tower chiller-free status before buying.",
    href: "/communities/dubai-marina",
    ctaLabel: "Explore Dubai Marina",
    focusX: 214,
    pinY: 96,
  },
  {
    id: "szr",
    code: "04",
    shortLabel: "SZR & DIFC",
    district: "SHEIKH ZAYED ROAD · DIFC · SWK HQ",
    title: "Financial Core, Grade-A Offices & Iconic Architecture",
    elevationLabel: "77m · MUSEUM OF THE FUTURE",
    pricePerSqFt: "AED 2,400",
    grossYield: "7.6%",
    entryAed: 1_850_000,
    catalyst: "Record Corporate Inflows · Tightest Vacancy",
    insight:
      "Anchored by DIFC, DWTC, and the Museum of the Future, the Sheikh Zayed Road spine sees the UAE's lowest Grade-A office vacancy and strong executive residential leasing.",
    verifyNote: "Check freehold vs leasehold title status along SZR parcels — SWK confirms Title Deed eligibility upfront.",
    href: "/properties?type=Office",
    ctaLabel: "Browse SZR & Commercial",
    focusX: 522,
    pinY: 112,
  },
  {
    id: "creek",
    code: "05",
    shortLabel: "Creek Harbour",
    district: "DUBAI CREEK HARBOUR · METRO BLUE LINE",
    title: "Next-Decade Waterfront Skyline & Transit Catalyst",
    elevationLabel: "2029 · METRO BLUE LINE",
    pricePerSqFt: "AED 1,980",
    grossYield: "7.1%",
    entryAed: 1_650_000,
    catalyst: "Confirmed Dubai Metro Blue Line Station",
    insight:
      "Positioned 12 minutes from Downtown with unobstructed sunset views of Burj Khalifa, Dubai Creek Harbour offers lower entry PSF ahead of the confirmed 2029 Metro Blue Line link.",
    verifyNote: "Review Emaar's construction-linked 80/20 schedule and DLD escrow account number on every launch.",
    href: "/communities/dubai-creek-harbour",
    ctaLabel: "Explore Creek Harbour",
    focusX: 640,
    pinY: 138,
  },
];

interface EscrowStage {
  step: string;
  short: string;
  title: string;
  payment: string;
  custodian: string;
  document: string;
  detail: string;
  swkCheck: string;
}

const ESCROW_STAGES: EscrowStage[] = [
  {
    step: "01",
    short: "Escrow Booking",
    title: "Booking Deposit Enters a DLD-Monitored Escrow Account",
    payment: "10% – 20% Down Payment",
    custodian: "RERA-Approved Bank Escrow",
    document: "Signed Booking Form + Escrow Receipt",
    detail:
      "Under Dubai Law No. 8 of 2007, off-plan buyer funds must be deposited strictly into the project's dedicated, government-monitored escrow account — never into a developer's operating account or a brokerage account.",
    swkCheck: "SWK verifies the official DLD project number and escrow IBAN on Dubai REST before you transfer 1 AED.",
  },
  {
    step: "02",
    short: "4% DLD & Oqood",
    title: "Interim Ownership Registered Directly in Your Name",
    payment: "4% DLD Fee + ~AED 4,000–5,500 Admin",
    custodian: "Dubai Land Department (DLD)",
    document: "Oqood Certificate (Interim Title Deed)",
    detail:
      "Upon signing the Sales & Purchase Agreement (SPA), your unit is registered in the DLD Interim Real Estate Register. You receive an official Oqood certificate proving legal ownership from day one.",
    swkCheck: "0% SWK buyer commission on primary developer launches — every government fee is itemized upfront.",
  },
  {
    step: "03",
    short: "Audited Milestones",
    title: "Funds Release Only Against Verified Construction Progress",
    payment: "Construction-Linked Installments",
    custodian: "Independent RERA Engineer Audits",
    document: "DLD Construction Inspection Reports",
    detail:
      "Developers can only draw down escrow funds after independent RERA-certified engineers inspect the site and certify physical completion milestones (e.g., 20%, 40%, 60%, 80%).",
    swkCheck: "Track live verified build percentages directly inside the official Dubai REST mobile app.",
  },
  {
    step: "04",
    short: "Title Deed & Visa",
    title: "Snagging, Final Handover & 10-Year Golden Visa Path",
    payment: "Final Handover Balance (or Mortgage)",
    custodian: "DLD Title Deed Registry",
    document: "Electronic Freehold Title Deed",
    detail:
      "At completion, your Oqood converts into a permanent electronic Title Deed. Properties valued at AED 2,000,000+ qualify buyers for a renewable 10-year UAE Golden Visa for family and dependents.",
    swkCheck: "SWK coordinates pre-handover snagging, DEWA activation, Ejari leasing, and Golden Visa paperwork.",
  },
];

const VISA_BUDGETS = [1_000_000, 2_000_000, 3_500_000, 5_000_000, 10_000_000] as const;

export function HeroDubaiReel() {
  const prefersReducedMotion = useReducedMotion();
  const { formatPrice, currency } = usePrefs();

  const [tab, setTab] = useState<AtlasTab>("corridors");
  const [corridorIdx, setCorridorIdx] = useState(0);
  const [escrowIdx, setEscrowIdx] = useState(0);
  const [budgetAed, setBudgetAed] = useState<number>(2_000_000);
  const [buyMode, setBuyMode] = useState<"offplan" | "ready">("offplan");
  const [isPlaying, setIsPlaying] = useState(true);
  const [isHovered, setIsHovered] = useState(false);

  const activeCorridor = CORRIDORS[corridorIdx] ?? CORRIDORS[0];
  const activeEscrow = ESCROW_STAGES[escrowIdx] ?? ESCROW_STAGES[0];

  useEffect(() => {
    if (tab !== "corridors" || !isPlaying || isHovered || prefersReducedMotion) return;
    const id = window.setInterval(() => {
      setCorridorIdx((prev) => (prev + 1) % CORRIDORS.length);
    }, 6200);
    return () => window.clearInterval(id);
  }, [tab, isPlaying, isHovered, prefersReducedMotion]);

  const selectCorridor = useCallback((idx: number) => {
    setCorridorIdx(idx);
    setTab("corridors");
  }, []);

  // Live Golden Visa & Ownership Math
  const goldenVisaEligible = budgetAed >= 2_000_000;
  const goldenVisaPct = Math.min(100, Math.round((budgetAed / 2_000_000) * 100));
  const dldFee = Math.round(budgetAed * 0.04);
  const brokerFee = buyMode === "offplan" ? 0 : Math.round(budgetAed * 0.021); // 2% + 5% VAT on secondary
  const adminTrustee = buyMode === "offplan" ? 5_000 : 4_200;
  const totalUpfrontFees = dldFee + brokerFee + adminTrustee;
  const grossAnnualRent = Math.round(budgetAed * 0.068);
  const netAnnualRent = Math.round(budgetAed * 0.059); // after typical service charges, 0% income tax

  return (
    <div
      role="region"
      aria-label="Dubai 2040 Interactive Architectural Skyline & Buyer Intelligence Atlas"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="relative overflow-hidden rounded-t-[22px] sm:rounded-t-3xl border border-b-0 border-white/80 bg-[#0e1925] text-white shadow-[0_-24px_80px_rgba(12,56,96,0.22)]"
    >
      {/* Subtle Architectural Radial Illumination Matching SWK Cerulean/Sky Palette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_24%_0%,rgba(42,146,206,0.24)_0%,rgba(14,25,37,0)_56%),radial-gradient(ellipse_at_88%_100%,rgba(96,198,244,0.14)_0%,rgba(14,25,37,0)_54%)]"
      />

      {/* Top Interactive Intelligence Header Bar */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-4 py-3.5 sm:px-7 sm:py-4">
        <div className="flex items-center gap-2.5">
          <span className="h-2 w-2 rounded-[2px] bg-[#60c6f4]" aria-hidden="true" />
          <span className="font-mono text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.18em] text-[#d8f1fd]">
            DUBAI 2040 BUYER INTELLIGENCE ATLAS
          </span>
        </div>

        {/* 3 Educational Mode Tabs */}
        <div
          role="tablist"
          aria-label="Choose interactive Dubai guide view"
          className="flex flex-wrap items-center gap-1.5 rounded-2xl sm:rounded-full border border-white/12 bg-white/[0.04] p-1"
        >
          {(
            [
              { id: "corridors", label: "District Atlas", Icon: Compass },
              { id: "escrow", label: "Escrow & Law No. 8", Icon: ShieldCheck },
              { id: "visa", label: "Golden Visa & Tax Math", Icon: Scale },
            ] as const
          ).map(({ id, label, Icon }) => {
            const active = tab === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(id)}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-medium transition-all duration-200 ${
                  active
                    ? "bg-[#60c6f4] text-[#0e1925] shadow-[0_6px_20px_rgba(96,198,244,0.3)]"
                    : "text-white/75 hover:bg-white/[0.08] hover:text-white"
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Interactive Stage */}
      <div className="relative z-10 min-h-[420px] sm:min-h-[470px] px-4 py-6 sm:px-7 sm:py-8">
        <AnimatePresence mode="wait">
          {/* ================================================================ */}
          {/* TAB 1: INTERACTIVE ARCHITECTURAL DUBAI SKYLINE ELEVATION ATLAS   */}
          {/* ================================================================ */}
          {tab === "corridors" ? (
            <motion.div
              key="tab-corridors"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="grid grid-cols-1 gap-7 lg:grid-cols-12 lg:items-center"
            >
              {/* Left 7 Cols: Pure Vector Architectural Dubai Skyline Blueprint */}
              <div className="lg:col-span-7">
                <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#0a131d]/90 p-3 sm:p-5">
                  {/* Top blueprint coordinates & auto-tour toggle */}
                  <div className="mb-2 flex items-center justify-between gap-2 text-[10px] font-mono uppercase tracking-[0.16em] text-white/50">
                    <span>25.1972° N · 55.2744° E · CLICK ANY LANDMARK</span>
                    <button
                      type="button"
                      onClick={() => setIsPlaying((v) => !v)}
                      aria-label={isPlaying ? "Pause corridor tour" : "Resume corridor tour"}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-white/15 bg-white/[0.05] px-2.5 py-1 text-[9.5px] text-white/80 transition-colors hover:border-[#60c6f4] hover:text-[#60c6f4]"
                    >
                      {isPlaying ? <Pause className="h-2.5 w-2.5" /> : <Play className="h-2.5 w-2.5" />}
                      <span>{isPlaying ? "AUTO TOUR" : "PAUSED"}</span>
                    </button>
                  </div>

                  {/* Custom-Drafted Architectural Vector Elevation of Dubai's 5 Prime Corridors */}
                  <svg
                    viewBox="0 0 720 310"
                    className="h-auto w-full select-none"
                    role="img"
                    aria-label={`Interactive architectural skyline of Dubai highlighting ${activeCorridor.district}`}
                  >
                    <defs>
                      <linearGradient id="swk-spotlight" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#60c6f4" stopOpacity="0.28" />
                        <stop offset="65%" stopColor="#2a92ce" stopOpacity="0.08" />
                        <stop offset="100%" stopColor="#0e1925" stopOpacity="0" />
                      </linearGradient>
                      <linearGradient id="swk-water" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0%" stopColor="#2a92ce" stopOpacity="0.05" />
                        <stop offset="50%" stopColor="#60c6f4" stopOpacity="0.35" />
                        <stop offset="100%" stopColor="#2a92ce" stopOpacity="0.05" />
                      </linearGradient>
                      <linearGradient id="swk-active-fill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#60c6f4" stopOpacity="0.45" />
                        <stop offset="100%" stopColor="#2a92ce" stopOpacity="0.12" />
                      </linearGradient>
                    </defs>

                    {/* Architectural elevation scale hairlines */}
                    {[
                      { y: 42, label: "828m" },
                      { y: 112, label: "450m" },
                      { y: 182, label: "200m" },
                      { y: 252, label: "0m SEA" },
                    ].map((tick) => (
                      <g key={tick.label}>
                        <line
                          x1="44"
                          y1={tick.y}
                          x2="708"
                          y2={tick.y}
                          stroke="#d8f1fd"
                          strokeOpacity={tick.label === "0m SEA" ? "0.26" : "0.07"}
                          strokeDasharray={tick.label === "0m SEA" ? undefined : "3 5"}
                        />
                        <text
                          x="4"
                          y={tick.y + 3}
                          fill="#94a3b8"
                          fontSize="8.5"
                          fontFamily="monospace"
                          opacity="0.72"
                        >
                          {tick.label}
                        </text>
                      </g>
                    ))}

                    {/* Moving vertical spotlight beam behind active corridor */}
                    <motion.rect
                      animate={{ x: activeCorridor.focusX - 66 }}
                      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                      y="18"
                      width="132"
                      height="234"
                      rx="14"
                      fill="url(#swk-spotlight)"
                    />

                    {/* 02 · PALM JUMEIRAH & ATLANTIS CRESCENT (x: 46..154) */}
                    <g
                      onClick={() => selectCorridor(1)}
                      className="cursor-pointer transition-opacity duration-300"
                      opacity={activeCorridor.id === "palm" ? 1 : 0.48}
                    >
                      {/* Atlantis The Royal cantilevered stepped blocks */}
                      <path
                        d="M58 252 V196 H72 V180 H88 V196 H104 V180 H120 V196 H134 V252 Z M86 218 H106 V236 H86 Z"
                        fill={activeCorridor.id === "palm" ? "url(#swk-active-fill)" : "#162436"}
                        stroke={activeCorridor.id === "palm" ? "#60c6f4" : "#5c7a96"}
                        strokeWidth={activeCorridor.id === "palm" ? "1.5" : "1"}
                        fillRule="evenodd"
                      />
                      {/* Iconic Palm crescent & frond curves on sea level */}
                      <path
                        d="M46 266 Q98 242 152 266"
                        fill="none"
                        stroke={activeCorridor.id === "palm" ? "#60c6f4" : "#4b6985"}
                        strokeWidth="1.5"
                      />
                      <path
                        d="M64 274 Q98 256 134 274 M78 281 Q98 269 118 281"
                        fill="none"
                        stroke={activeCorridor.id === "palm" ? "#d8f1fd" : "#3a556e"}
                        strokeWidth="1"
                        strokeDasharray="3 2"
                      />
                    </g>

                    {/* 03 · DUBAI MARINA SUPERTALLS & AIN DUBAI (x: 162..292) */}
                    <g
                      onClick={() => selectCorridor(2)}
                      className="cursor-pointer transition-opacity duration-300"
                      opacity={activeCorridor.id === "marina" ? 1 : 0.48}
                    >
                      {/* Ain Dubai observation wheel */}
                      <circle
                        cx="178"
                        cy="208"
                        r="26"
                        fill="none"
                        stroke={activeCorridor.id === "marina" ? "#60c6f4" : "#5c7a96"}
                        strokeWidth={activeCorridor.id === "marina" ? "1.4" : "0.9"}
                      />
                      <path
                        d="M178 208 L166 252 M178 208 L190 252"
                        stroke={activeCorridor.id === "marina" ? "#60c6f4" : "#5c7a96"}
                        strokeWidth="1.2"
                      />
                      {/* Marina Twisted Cayan + Princess Tower + Supertall Cluster */}
                      <path
                        d="M204 252 L208 134 L224 124 L228 252 Z"
                        fill={activeCorridor.id === "marina" ? "url(#swk-active-fill)" : "#162436"}
                        stroke={activeCorridor.id === "marina" ? "#60c6f4" : "#5c7a96"}
                        strokeWidth={activeCorridor.id === "marina" ? "1.5" : "1"}
                      />
                      <path
                        d="M232 252 V108 L244 96 L256 108 V252 Z"
                        fill={activeCorridor.id === "marina" ? "url(#swk-active-fill)" : "#162436"}
                        stroke={activeCorridor.id === "marina" ? "#60c6f4" : "#5c7a96"}
                        strokeWidth={activeCorridor.id === "marina" ? "1.5" : "1"}
                      />
                      <path
                        d="M261 252 V146 L278 138 V252 Z"
                        fill={activeCorridor.id === "marina" ? "url(#swk-active-fill)" : "#162436"}
                        stroke={activeCorridor.id === "marina" ? "#60c6f4" : "#5c7a96"}
                        strokeWidth={activeCorridor.id === "marina" ? "1.4" : "1"}
                      />
                      {/* Burj Al Arab sail silhouette subtly linking Jumeirah coast */}
                      <path
                        d="M294 252 V158 Q318 192 314 252 Z"
                        fill="#132234"
                        stroke="#4b6985"
                        strokeWidth="1"
                      />
                    </g>

                    {/* 01 · DOWNTOWN DUBAI & BURJ KHALIFA (x: 332..460) */}
                    <g
                      onClick={() => selectCorridor(0)}
                      className="cursor-pointer transition-opacity duration-300"
                      opacity={activeCorridor.id === "downtown" ? 1 : 0.48}
                    >
                      {/* Flanking Downtown towers */}
                      <path
                        d="M338 252 V164 H356 V252 Z M358 252 V140 L368 132 L376 140 V252 Z"
                        fill={activeCorridor.id === "downtown" ? "url(#swk-active-fill)" : "#162436"}
                        stroke={activeCorridor.id === "downtown" ? "#60c6f4" : "#5c7a96"}
                        strokeWidth="1.2"
                      />
                      {/* Burj Khalifa stepped architectural tiers + needle spire */}
                      <path
                        d="M392 38 L393.4 76 L396 84 V110 L400 116 V148 L405 154 V188 L412 195 V252 H372 V195 L379 188 V154 L384 148 V116 L388 110 V84 L390.6 76 Z"
                        fill={activeCorridor.id === "downtown" ? "url(#swk-active-fill)" : "#162436"}
                        stroke={activeCorridor.id === "downtown" ? "#60c6f4" : "#6485a3"}
                        strokeWidth={activeCorridor.id === "downtown" ? "1.7" : "1.1"}
                      />
                      {/* Address Downtown & Opera District */}
                      <path
                        d="M418 252 V136 Q429 122 438 136 V252 Z M442 252 V176 H458 V252 Z"
                        fill={activeCorridor.id === "downtown" ? "url(#swk-active-fill)" : "#162436"}
                        stroke={activeCorridor.id === "downtown" ? "#60c6f4" : "#5c7a96"}
                        strokeWidth="1.2"
                      />
                    </g>

                    {/* 04 · SHEIKH ZAYED RD · MUSEUM OF THE FUTURE · ONE ZA'ABEEL (x: 474..582) */}
                    <g
                      onClick={() => selectCorridor(3)}
                      className="cursor-pointer transition-opacity duration-300"
                      opacity={activeCorridor.id === "szr" ? 1 : 0.48}
                    >
                      {/* Emirates Towers twin triangles */}
                      <path
                        d="M478 252 V128 L494 114 V252 Z M498 252 V146 L512 134 V252 Z"
                        fill={activeCorridor.id === "szr" ? "url(#swk-active-fill)" : "#162436"}
                        stroke={activeCorridor.id === "szr" ? "#60c6f4" : "#5c7a96"}
                        strokeWidth="1.3"
                      />
                      {/* Museum of the Future elliptical torus */}
                      <ellipse
                        cx="536"
                        cy="214"
                        rx="22"
                        ry="32"
                        transform="rotate(-12 536 214)"
                        fill={activeCorridor.id === "szr" ? "url(#swk-active-fill)" : "#162436"}
                        stroke={activeCorridor.id === "szr" ? "#60c6f4" : "#5c7a96"}
                        strokeWidth={activeCorridor.id === "szr" ? "1.6" : "1.1"}
                      />
                      <ellipse
                        cx="536"
                        cy="214"
                        rx="10"
                        ry="17"
                        transform="rotate(-12 536 214)"
                        fill="#0a131d"
                        stroke={activeCorridor.id === "szr" ? "#d8f1fd" : "#4b6985"}
                        strokeWidth="1"
                      />
                      {/* One Za'abeel cantilevered Link */}
                      <path
                        d="M562 252 V150 H576 V252 Z M588 252 V168 H600 V252 Z M554 186 H606 V196 H554 Z"
                        fill={activeCorridor.id === "szr" ? "url(#swk-active-fill)" : "#162436"}
                        stroke={activeCorridor.id === "szr" ? "#60c6f4" : "#5c7a96"}
                        strokeWidth="1.2"
                      />
                    </g>

                    {/* 05 · DUBAI CREEK HARBOUR & METRO BLUE LINE ARC (x: 612..704) */}
                    <g
                      onClick={() => selectCorridor(4)}
                      className="cursor-pointer transition-opacity duration-300"
                      opacity={activeCorridor.id === "creek" ? 1 : 0.48}
                    >
                      <path
                        d="M618 252 V168 H634 V252 Z M638 252 V146 L648 136 L658 146 V252 Z M662 252 V176 H678 V252 Z M682 252 V192 H696 V252 Z"
                        fill={activeCorridor.id === "creek" ? "url(#swk-active-fill)" : "#162436"}
                        stroke={activeCorridor.id === "creek" ? "#60c6f4" : "#5c7a96"}
                        strokeWidth={activeCorridor.id === "creek" ? "1.5" : "1"}
                      />
                      {/* Glowing Metro Blue Line transit curve */}
                      <path
                        d="M598 252 Q650 226 704 246"
                        fill="none"
                        stroke={activeCorridor.id === "creek" ? "#60c6f4" : "#2a92ce"}
                        strokeWidth={activeCorridor.id === "creek" ? "2.4" : "1.2"}
                        strokeDasharray="6 3"
                      />
                    </g>

                    {/* Arabian Gulf & Creek horizon shimmer */}
                    <rect x="44" y="253" width="664" height="2" fill="url(#swk-water)" />

                    {/* Interactive Landmark Beacon Pins */}
                    {CORRIDORS.map((c, idx) => {
                      const isActive = idx === corridorIdx;
                      return (
                        <g
                          key={c.id}
                          onClick={() => selectCorridor(idx)}
                          className="cursor-pointer"
                          role="button"
                          tabIndex={0}
                          aria-label={`Inspect ${c.shortLabel}`}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              selectCorridor(idx);
                            }
                          }}
                        >
                          {isActive ? (
                            <>
                              <line
                                x1={c.focusX}
                                y1={c.pinY}
                                x2={c.focusX}
                                y2="252"
                                stroke="#60c6f4"
                                strokeOpacity="0.45"
                                strokeDasharray="2 3"
                              />
                              <circle cx={c.focusX} cy={c.pinY} r="10" fill="#60c6f4" fillOpacity="0.2" />
                            </>
                          ) : null}
                          <circle
                            cx={c.focusX}
                            cy={c.pinY}
                            r={isActive ? "4.5" : "3.2"}
                            fill={isActive ? "#60c6f4" : "#162436"}
                            stroke={isActive ? "#ffffff" : "#60c6f4"}
                            strokeWidth="1.5"
                          />
                          <text
                            x={c.focusX}
                            y="296"
                            textAnchor="middle"
                            fill={isActive ? "#60c6f4" : "#94a3b8"}
                            fontSize="9.5"
                            fontWeight={isActive ? "700" : "500"}
                            fontFamily="monospace"
                          >
                            {c.code} · {c.shortLabel.toUpperCase()}
                          </text>
                        </g>
                      );
                    })}
                  </svg>

                  {/* Elevation Callout Strip */}
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2.5 text-[10.5px] font-mono text-[#d8f1fd]/85">
                    <span className="text-[#60c6f4]">{activeCorridor.elevationLabel}</span>
                    <span>{activeCorridor.catalyst}</span>
                  </div>
                </div>
              </div>

              {/* Right 5 Cols: Structured Educational Corridor Brief */}
              <div className="lg:col-span-5 flex flex-col justify-between">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeCorridor.id}
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -8 }}
                    transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                    className="space-y-5"
                  >
                    <div>
                      <p className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#60c6f4]">
                        {activeCorridor.district}
                      </p>
                      <h2 className="mt-2 text-[22px] sm:text-[26px] font-medium leading-[1.18] tracking-[-0.03em] text-white">
                        {activeCorridor.title}
                      </h2>
                    </div>

                    {/* 3 Clean Benchmark Metrics */}
                    <div className="grid grid-cols-3 gap-2.5">
                      <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3">
                        <p className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/55">
                          Avg PSF
                        </p>
                        <p className="mt-1 text-sm sm:text-base font-semibold text-white tabular-nums">
                          {activeCorridor.pricePerSqFt}
                        </p>
                      </div>
                      <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3">
                        <p className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/55">
                          Gross Yield
                        </p>
                        <p className="mt-1 text-sm sm:text-base font-semibold text-[#60c6f4] tabular-nums">
                          {activeCorridor.grossYield}
                        </p>
                      </div>
                      <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3">
                        <p className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/55">
                          Typical Entry
                        </p>
                        <p className="mt-1 text-sm sm:text-base font-semibold text-white tabular-nums">
                          {formatPrice(activeCorridor.entryAed, { compact: true })}
                        </p>
                      </div>
                    </div>

                    <p className="text-[13.5px] leading-[1.65] text-white/80">
                      {activeCorridor.insight}
                    </p>

                    <div className="rounded-xl border border-[#60c6f4]/25 bg-[#2a92ce]/10 px-4 py-3">
                      <p className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.16em] text-[#60c6f4]">
                        SWK DUE-DILIGENCE CHECK
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-[#d8f1fd]">
                        {activeCorridor.verifyNote}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      <Link
                        href={activeCorridor.href}
                        className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-semibold text-[#0e1925] transition-all hover:bg-[#60c6f4]"
                      >
                        <span>{activeCorridor.ctaLabel}</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </Link>
                      <Link
                        href="#dubai-launches"
                        className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/[0.05] px-4 py-2 text-xs font-medium text-white/90 transition-colors hover:border-[#60c6f4] hover:text-[#60c6f4]"
                      >
                        <span>Explore Launches</span>
                        <ArrowDown className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </motion.div>
          ) : null}

          {/* ================================================================ */}
          {/* TAB 2: INTERACTIVE DUBAI LAW NO. 8 ESCROW & LEGAL BLUEPRINT      */}
          {/* ================================================================ */}
          {tab === "escrow" ? (
            <motion.div
              key="tab-escrow"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="grid grid-cols-1 gap-7 lg:grid-cols-12 lg:items-center"
            >
              {/* Left 7 Cols: Interactive 4-Step Legal Fund-Protection Rail */}
              <div className="lg:col-span-7 space-y-3">
                <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-[#60c6f4]">
                  DUBAI LAW NO. 8 OF 2007 · HOW YOUR CAPITAL IS LEGALLY PROTECTED
                </p>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {ESCROW_STAGES.map((stage, idx) => {
                    const active = idx === escrowIdx;
                    return (
                      <button
                        key={stage.step}
                        type="button"
                        onClick={() => setEscrowIdx(idx)}
                        className={`group cursor-pointer rounded-2xl border p-4 text-left transition-all duration-200 ${
                          active
                            ? "border-[#60c6f4] bg-[#162436] shadow-[0_12px_32px_rgba(42,146,206,0.22)]"
                            : "border-white/10 bg-white/[0.03] hover:border-white/25 hover:bg-white/[0.06]"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`font-mono text-[11px] font-semibold tracking-[0.16em] ${
                              active ? "text-[#60c6f4]" : "text-white/50"
                            }`}
                          >
                            STAGE {stage.step}
                          </span>
                          <span className="font-mono text-[10px] text-white/55">
                            {stage.custodian}
                          </span>
                        </div>
                        <p className="mt-2.5 text-[15px] font-medium text-white">
                          {stage.short}
                        </p>
                        <p className="mt-1 text-xs text-white/65">
                          {stage.payment}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Right 5 Cols: Selected Stage Legal Briefing */}
              <div className="lg:col-span-5">
                <div className="rounded-2xl border border-white/12 bg-[#162436]/80 p-5 sm:p-6 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#60c6f4]">
                      STAGE {activeEscrow.step} LEGAL BRIEF
                    </span>
                    <span className="rounded-full border border-[#60c6f4]/30 bg-[#2a92ce]/15 px-2.5 py-0.5 font-mono text-[10px] text-[#d8f1fd]">
                      {activeEscrow.document}
                    </span>
                  </div>

                  <h3 className="text-xl font-medium leading-snug tracking-[-0.025em] text-white">
                    {activeEscrow.title}
                  </h3>

                  <p className="text-[13.5px] leading-[1.65] text-white/80">
                    {activeEscrow.detail}
                  </p>

                  <div className="rounded-xl border border-[#60c6f4]/25 bg-[#0e1925]/80 px-4 py-3">
                    <p className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.16em] text-[#60c6f4]">
                      SWK VERIFICATION STANDARD
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#d8f1fd]">
                      {activeEscrow.swkCheck}
                    </p>
                  </div>

                  <Link
                    href="/guides/buying"
                    className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-semibold text-[#0e1925] transition-colors hover:bg-[#60c6f4]"
                  >
                    <span>Read Full Dubai Buying Guide</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </motion.div>
          ) : null}

          {/* ================================================================ */}
          {/* TAB 3: INTERACTIVE GOLDEN VISA & 0%-TAX OWNERSHIP SIMULATOR      */}
          {/* ================================================================ */}
          {tab === "visa" ? (
            <motion.div
              key="tab-visa"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="grid grid-cols-1 gap-7 lg:grid-cols-12 lg:items-center"
            >
              {/* Left 7 Cols: Interactive Budget & Acquisition Controls */}
              <div className="lg:col-span-7 space-y-5">
                <div>
                  <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-[#60c6f4]">
                    INTERACTIVE DUBAI OWNERSHIP &amp; GOLDEN VISA SIMULATOR ({currency})
                  </p>
                  <h2 className="mt-1.5 text-xl sm:text-2xl font-medium tracking-[-0.03em] text-white">
                    See exact DLD fees, 0% tax net rent &amp; 10-year residency eligibility
                  </h2>
                </div>

                {/* Budget pills */}
                <div>
                  <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.16em] text-white/55">
                    1 · Select Property Value
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {VISA_BUDGETS.map((amt) => {
                      const active = budgetAed === amt;
                      return (
                        <button
                          key={amt}
                          type="button"
                          onClick={() => setBudgetAed(amt)}
                          className={`cursor-pointer rounded-xl border px-3.5 py-2 text-xs font-semibold tabular-nums transition-all ${
                            active
                              ? "border-[#60c6f4] bg-[#60c6f4] text-[#0e1925]"
                              : "border-white/15 bg-white/[0.04] text-white/85 hover:border-white/35"
                          }`}
                        >
                          {formatPrice(amt, { compact: true })}
                          {amt === 2_000_000 ? " · Visa" : ""}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Off-plan vs Ready toggle */}
                <div>
                  <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.16em] text-white/55">
                    2 · Acquisition Channel
                  </p>
                  <div className="inline-flex rounded-xl border border-white/15 bg-white/[0.04] p-1">
                    {(
                      [
                        { id: "offplan", label: "Primary Off-Plan (0% Buyer Fee)" },
                        { id: "ready", label: "Ready Secondary (2% + VAT)" },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setBuyMode(opt.id)}
                        className={`cursor-pointer rounded-lg px-3.5 py-1.5 text-xs font-medium transition-all ${
                          buyMode === opt.id
                            ? "bg-white text-[#0e1925]"
                            : "text-white/75 hover:text-white"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Golden Visa Threshold Meter */}
                <div className="rounded-2xl border border-white/12 bg-[#0a131d]/90 p-4">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/65">
                      10-YEAR UAE GOLDEN VISA THRESHOLD (AED 2M+)
                    </span>
                    <span
                      className={`font-semibold ${
                        goldenVisaEligible ? "text-[#60c6f4]" : "text-amber-300"
                      }`}
                    >
                      {goldenVisaEligible
                        ? "ELIGIBLE · FAMILY SPONSORSHIP"
                        : `${formatPrice(2_000_000 - budgetAed, { compact: true })} BELOW THRESHOLD`}
                    </span>
                  </div>
                  <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#2a92ce] to-[#60c6f4] transition-all duration-500"
                      style={{ width: `${goldenVisaPct}%` }}
                    />
                  </div>
                  <p className="mt-2 text-[11.5px] text-white/60">
                    Multiple Dubai properties can be combined to reach the AED 2,000,000 DLD valuation threshold.
                  </p>
                </div>
              </div>

              {/* Right 5 Cols: Transparent Cost & 0%-Tax Return Ledger */}
              <div className="lg:col-span-5">
                <div className="rounded-2xl border border-white/12 bg-[#162436]/85 p-5 sm:p-6 space-y-4">
                  <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#60c6f4]">
                    TRANSPARENT DUBAI LEDGER (ESTIMATE)
                  </p>

                  <dl className="space-y-2.5 text-xs sm:text-sm">
                    <div className="flex items-center justify-between border-b border-white/10 pb-2">
                      <dt className="text-white/70">DLD Registration (4%)</dt>
                      <dd className="font-semibold text-white tabular-nums">{formatPrice(dldFee)}</dd>
                    </div>
                    <div className="flex items-center justify-between border-b border-white/10 pb-2">
                      <dt className="text-white/70">
                        {buyMode === "offplan" ? "SWK Buyer Fee (Off-Plan)" : "Brokerage Fee (2% + VAT)"}
                      </dt>
                      <dd className="font-semibold text-[#60c6f4] tabular-nums">
                        {buyMode === "offplan" ? "0% (AED 0)" : formatPrice(brokerFee)}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between border-b border-white/10 pb-2">
                      <dt className="text-white/70">Est. Total Upfront Closing Costs</dt>
                      <dd className="font-semibold text-white tabular-nums">{formatPrice(totalUpfrontFees)}</dd>
                    </div>
                    <div className="flex items-center justify-between border-b border-white/10 pb-2">
                      <dt className="text-white/70">Est. Annual Net Rent (~5.9% Net)</dt>
                      <dd className="font-semibold text-[#60c6f4] tabular-nums">
                        {formatPrice(netAnnualRent)} / yr
                      </dd>
                    </div>
                    <div className="flex items-center justify-between">
                      <dt className="text-white/70">Income, Capital Gains &amp; Property Tax</dt>
                      <dd className="font-semibold text-[#d8f1fd]">0% · 0% · 0%</dd>
                    </div>
                  </dl>

                  <p className="text-[11px] leading-relaxed text-white/55">
                    Indicative benchmark ({formatPrice(grossAnnualRent)}/yr gross at 6.8% before service charges). Exact figures depend on community &amp; developer schedule.
                  </p>

                  <Link
                    href="/calculators"
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-white px-4 py-2.5 text-xs font-semibold text-[#0e1925] transition-colors hover:bg-[#60c6f4]"
                  >
                    <span>Open Full Mortgage &amp; DLD Calculator</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>

      {/* Bottom 5-Corridor Architectural Quick-Select Rail */}
      <div className="relative z-10 border-t border-white/10 bg-[#0a131d]/70 px-4 py-3 sm:px-7">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
          {CORRIDORS.map((c, idx) => {
            const active = tab === "corridors" && idx === corridorIdx;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => selectCorridor(idx)}
                className={`group flex cursor-pointer items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left transition-all duration-200 ${
                  active
                    ? "border-[#60c6f4]/70 bg-[#2a92ce]/18 text-white"
                    : "border-white/8 bg-white/[0.02] text-white/65 hover:border-white/25 hover:bg-white/[0.06] hover:text-white"
                }`}
              >
                <span className="truncate text-[11.5px] font-medium">
                  <span className="mr-1.5 font-mono text-[10px] text-[#60c6f4]">{c.code}</span>
                  {c.shortLabel}
                </span>
                <span className="font-mono text-[10px] text-[#d8f1fd]/80 tabular-nums">
                  {c.grossYield}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
