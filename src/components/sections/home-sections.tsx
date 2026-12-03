"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ArrowUpRight, FileText, ShieldCheck, X } from "lucide-react";
import { HomeSearch } from "@/components/site/home-search";
import { SmartSearchBar } from "@/components/investor/smart-search-bar";
import {
  communities,
  SITE,
  stats,
  team,
  testimonials,
  YEARS_IN_MARKET,
} from "@/lib/swk";
import { developers } from "@/lib/developers";
import type { BlogIndexEntry } from "@/lib/blog-index";
import { acquireBodyScrollLock } from "@/lib/scroll-lock";
import { BracketLink } from "@/components/avenlo/bracket-button";
import {
  BlurReveal,
  LiveStatusDot,
  ScrollRevealStatement,
  SectionEyebrow,
  SplitHeading,
} from "@/components/avenlo/motion";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { LogoCloudMarquee } from "@/components/ui/logo-cloud-marquee";
import { CommunityFlipCard } from "@/components/ui/perspective-flip-card";
import {
  AnimatedTestimonials,
  type Testimonial,
} from "@/components/ui/animated-testimonials";
import { HoverExpand, type HoverExpandItem } from "@/components/ui/hover-expand";
import { DubaiGlobalAdvantageCard } from "@/components/site/dubai-global-advantage-card";

const LOGO_DEVELOPERS = developers
  .filter((d) => Boolean(d.logo))
  .map((d) => ({
    slug: d.slug,
    name: d.name,
    logo: d.logo as string,
    knownFor: d.knownFor,
  }));

/* -------------------------------------------------------------------------- */
/* 01. HERO WITH UNIFIED SINGLE SEARCH BAR (GUIDED OR PLAIN-ENGLISH MODE)     */
/* -------------------------------------------------------------------------- */
export function AvenloHero() {
  const prefersReducedMotion = useReducedMotion();
  const [searchMode, setSearchMode] = useState<"guided" | "plain">("guided");
  const [briefOpen, setBriefOpen] = useState(false);

  useEffect(() => {
    if (!briefOpen) return;
    const release = acquireBodyScrollLock();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setBriefOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      release();
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [briefOpen]);

  return (
    <section className="relative overflow-hidden bg-transparent pt-12 pb-0 sm:pt-18">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-0 h-[520px] bg-[radial-gradient(ellipse_at_top,rgba(255,255,255,0.68)_0%,rgba(255,255,255,0.22)_58%,transparent_100%)]"
      />

      <div className="relative z-10 mx-auto max-w-[1260px] px-4 sm:px-8">
        <div className="mx-auto max-w-5xl text-center">
          <div className="inline-flex items-center gap-2.5 rounded-full border border-white/85 bg-white/80 px-4 py-1.5 shadow-[0_8px_24px_rgba(12,56,96,0.08)] backdrop-blur-xl">
            <span className="h-2 w-2 rounded-full bg-[#1c75ab]" aria-hidden="true" />
            <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#0c233a]">
              RERA ORN {SITE.reraOrn} · SHEIKH ZAYED ROAD, DUBAI
            </span>
          </div>

          <h1 className="mt-6 text-[44px] sm:text-[72px] md:text-[96px] lg:text-[114px] font-medium leading-[0.96] tracking-[-0.048em] text-[#0a1624] drop-shadow-[0_1px_0_rgba(255,255,255,0.5)]">
            Own the{" "}
            <span className="italic font-light text-[#0f3457]">skyline</span>
            <br />
            before it rises
          </h1>

          {/* Single Unified Search Box with Mode Toggle */}
          <div className="mt-8 sm:mt-9">
            <div className="mb-3 inline-flex rounded-full border border-black/10 bg-white/86 p-1 text-xs shadow-xs backdrop-blur-xl">
              <button
                type="button"
                aria-pressed={searchMode === "guided"}
                onClick={() => setSearchMode("guided")}
                className={`cursor-pointer rounded-full px-4 py-1.5 font-medium transition-colors ${
                  searchMode === "guided"
                    ? "bg-[#0e1925] text-white"
                    : "text-[#475569] hover:text-[#0e1925]"
                }`}
              >
                Filter Search
              </button>
              <button
                type="button"
                aria-pressed={searchMode === "plain"}
                onClick={() => setSearchMode("plain")}
                className={`cursor-pointer rounded-full px-4 py-1.5 font-medium transition-colors ${
                  searchMode === "plain"
                    ? "bg-[#0e1925] text-white"
                    : "text-[#475569] hover:text-[#0e1925]"
                }`}
              >
                Describe What You Want
              </button>
            </div>

            {searchMode === "guided" ? (
              <HomeSearch />
            ) : (
              <SmartSearchBar className="mx-auto max-w-4xl text-left" maxExamples={3} />
            )}
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3.5">
            <Link
              href="#flagship-developers"
              className="group inline-flex items-center gap-2 rounded-full bg-[#0e1925] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.15em] text-white shadow-[0_12px_28px_rgba(12,35,58,0.22)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#1c75ab]"
            >
              <span>Inspect 8 Flagship Developers (3D Views)</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/off-plan"
              className="inline-flex items-center gap-2 rounded-full border border-black/12 bg-white/88 px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.15em] text-[#0c233a] backdrop-blur-xl transition-all duration-200 hover:border-[#0e1925] hover:bg-white"
            >
              <span>All Off-Plan Projects</span>
            </Link>
          </div>
        </div>

        {/* Lower Meta Row: Team Portraits + Honest 3-Check Brief Trigger */}
        <div className="mt-12 sm:mt-16 grid grid-cols-1 items-end gap-8 md:grid-cols-12">
          <div className="md:col-span-6 flex flex-col items-start gap-4">
            <Link
              href="/agents"
              className="group inline-flex flex-wrap items-center gap-2 rounded-2xl border border-white/85 bg-white/88 p-2.5 shadow-[0_18px_46px_rgba(12,56,96,0.1)] backdrop-blur-2xl transition-all duration-200 hover:-translate-y-0.5 hover:border-[#1c75ab]/40 hover:bg-white"
              aria-label="Meet the SWK Properties Dubai Advisory Team"
            >
              <div className="flex items-center -space-x-2">
                {team.map((member) => (
                  <div
                    key={member.slug}
                    title={`${member.name} — ${member.role}`}
                    className="relative h-9 w-9 sm:h-11 sm:w-11 md:h-12 md:w-12 shrink-0 overflow-hidden rounded-full border-2 border-white bg-[#eaf3f9] shadow-xs"
                  >
                    <img
                      src={member.photo}
                      alt={`${member.name} — ${member.role}`}
                      className="h-full w-full object-cover object-top"
                    />
                  </div>
                ))}
              </div>
              <div className="pl-2 pr-3">
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#0f4f78]">
                  OUR DUBAI DESK
                </p>
                <p className="mt-0.5 inline-flex items-center gap-1 text-xs font-semibold text-[#0a1624] group-hover:text-[#1c75ab]">
                  <span>Meet our advisory team</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </p>
              </div>
            </Link>

            <div className="inline-flex items-baseline gap-4 rounded-2xl border border-white/85 bg-white/82 px-5 py-3 shadow-[0_12px_32px_rgba(12,56,96,0.08)] backdrop-blur-xl">
              <div className="text-[36px] sm:text-[44px] font-medium leading-none tracking-[-0.045em] text-[#0a1624] tabular-nums">
                {YEARS_IN_MARKET}+
              </div>
              <p className="max-w-[240px] text-[13px] leading-snug text-[#273849]">
                Years advising residential, waterfront, and commercial buyers across the UAE
              </p>
            </div>
          </div>

          <div className="md:col-span-5 md:col-start-8 flex flex-col items-start md:items-end text-left md:text-right">
            <button
              type="button"
              onClick={() => setBriefOpen(true)}
              className="group inline-flex cursor-pointer items-center gap-2.5 rounded-full border border-black/12 bg-white/92 px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#0a1624] shadow-[0_14px_34px_rgba(12,56,96,0.12)] backdrop-blur-xl transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#0e1925] hover:text-white"
            >
              <FileText className="h-4 w-4 text-[#1c75ab] group-hover:text-[#60c6f4]" />
              <span>How We Check Every Deal</span>
            </button>
            <div className="mt-3.5 max-w-[380px] rounded-2xl border border-white/85 bg-white/84 px-5 py-3.5 shadow-[0_12px_32px_rgba(12,56,96,0.08)] backdrop-blur-xl">
              <p className="text-[14px] leading-[1.5] text-[#0a1624]">
                Direct allocations with{" "}
                <span className="font-semibold text-[#0f4f78]">
                  Nakheel, Sobha, Emaar, Binghatti, DAMAC, Danube, Imtiaz &amp; Azizi
                </span>
                , backed by RERA escrow checks and written AED cost sheets.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Master developer partners over "Since 2008" watermark */}
      <div className="relative z-10 mt-10 sm:mt-14 w-full overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none select-none text-center text-[19vw] xl:text-[220px] font-medium leading-[0.82] tracking-[-0.055em] text-[#0a233d]/[0.07]"
        >
          Since 2008
        </div>

        <div className="relative z-10 mx-auto -mt-[8vw] sm:-mt-[90px] max-w-[1260px] px-4 sm:px-8">
          <LogoCloudMarquee developers={LOGO_DEVELOPERS} />
        </div>
      </div>

      {/* 3-Check Due Diligence Modal */}
      <AnimatePresence>
        {briefOpen ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[120] flex items-center justify-center bg-[#08131f]/80 p-3 sm:p-4 backdrop-blur-md"
            onClick={() => setBriefOpen(false)}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="briefing-dialog-title"
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="flex max-h-[84dvh] w-full max-w-[390px] sm:max-w-2xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#0c1624] text-white shadow-2xl"
            >
              <div className="flex shrink-0 items-center justify-between border-b border-white/10 px-4 py-3.5 sm:px-6 sm:py-4">
                <SectionEyebrow tone="dark">OUR 3-CHECK PROCESS</SectionEyebrow>
                <button
                  type="button"
                  onClick={() => setBriefOpen(false)}
                  aria-label="Close briefing"
                  className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white/12 text-white transition-colors hover:bg-[#60c6f4] hover:text-[#0c1624]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto overscroll-contain p-5 sm:p-8 space-y-4 sm:space-y-5">
                <h2 id="briefing-dialog-title" className="text-2xl sm:text-3xl font-medium tracking-[-0.03em]">
                  Three checks we run before any booking deposit
                </h2>
                <p className="text-sm leading-relaxed text-white/80">
                  Across Nakheel, Sobha, Emaar, Binghatti, DAMAC, Danube, Imtiaz, and Azizi, the gap between a good buy and a costly headache comes down to three plain facts: delivered build track record, verified RERA Law No. 8 escrow account status, and net rental yield after Mollak service charges.
                </p>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 pt-2">
                  {[
                    { k: "0% Buyer Fee", v: "On direct developer off-plan releases" },
                    { k: "Escrow Verified", v: "Under Dubai Law No. 8 of 2007" },
                    { k: "5 Emirates", v: "Dubai, Abu Dhabi, Sharjah, RAK & UAQ" },
                  ].map((item) => (
                    <div key={item.k} className="rounded-xl bg-white/[0.06] border border-white/10 p-4">
                      <p className="text-sm font-medium text-[#60c6f4]">{item.k}</p>
                      <p className="mt-1 text-xs text-white/78">{item.v}</p>
                    </div>
                  ))}
                </div>
                <div className="flex flex-wrap items-center gap-4 pt-3">
                  <BracketLink
                    href="/off-plan"
                    variant="white"
                    size="sm"
                    onClick={() => setBriefOpen(false)}
                  >
                    Explore Launches
                  </BracketLink>
                  <BracketLink
                    href="/contact"
                    variant="dark"
                    size="sm"
                    onClick={() => setBriefOpen(false)}
                  >
                    Book a Call
                  </BracketLink>
                </div>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* 02. EDITORIAL STANDARD + GLOBAL YIELD / TAX BENCHMARK BENTO                */
/* -------------------------------------------------------------------------- */
export function EditorialBento() {
  return (
    <section className="relative overflow-hidden bg-white/22 py-20 sm:py-24 backdrop-blur-[2px]">
      <div className="relative mx-auto max-w-[1160px] px-4 sm:px-8">
        <div className="mx-auto max-w-4xl rounded-3xl border border-white/85 bg-white/82 p-7 sm:p-11 shadow-[0_20px_60px_rgba(12,56,96,0.09)] backdrop-blur-2xl">
          <ScrollRevealStatement text="We work for buyers who read past developer brochures — checking recent DLD sales, escrow registration, and real net yield after service charges before you pay a dirham." />

          <div className="mt-8 flex flex-wrap items-center gap-2.5">
            {[
              "Direct Developer Allocations",
              "RERA Escrow & Title Deed Checks",
              "Net Yield & Exit Sheets",
              "Residential & Commercial",
            ].map((pillar) => (
              <span
                key={pillar}
                className="rounded-full border border-[#1c75ab]/25 bg-white px-4 py-2 text-xs font-medium text-[#0c233a] shadow-xs"
              >
                {pillar}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
          <SpotlightCard>
            <div className="flex min-h-[420px] sm:min-h-[460px] flex-col justify-between p-7 sm:p-10">
              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-2 rounded-full border border-[#1c75ab]/25 bg-[#1c75ab]/10 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#0f4f78]">
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  Written Cost Sheet First
                </span>
                <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#546272]">
                  RERA ORN {SITE.reraOrn}
                </span>
              </div>

              <div className="my-7 space-y-4">
                <h2 className="text-[24px] sm:text-[28px] font-medium leading-[1.2] tracking-[-0.03em] text-[#0e1925]">
                  Every AED accounted for before you reserve a unit.
                </h2>
                <p className="text-sm leading-[1.65] text-[#475569]">
                  Before any booking cheque is written, we lay out the 4% DLD registration fee, developer admin charge (approx. AED 4,000–5,500), zero off-plan mortgage registration or trustee fees at booking, and the official RERA escrow IBAN.
                </p>
                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div className="rounded-xl border border-black/[0.07] bg-white p-3.5">
                    <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#0f4f78]">
                      Off-Plan Buyer Fee
                    </p>
                    <p className="mt-1 text-lg font-semibold text-[#0e1925]">0%</p>
                  </div>
                  <div className="rounded-xl border border-black/[0.07] bg-white p-3.5">
                    <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#0f4f78]">
                      Escrow Law
                    </p>
                    <p className="mt-1 text-lg font-semibold text-[#0e1925]">Law No. 8</p>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-black/[0.07] pt-5">
                <Link
                  href="/calculators"
                  className="text-xs font-semibold text-[#0e1925] underline underline-offset-4 hover:text-[#1c75ab]"
                >
                  Open UAE Mortgage &amp; DLD Calculator →
                </Link>
                <Link
                  href="/terms"
                  className="text-xs font-medium text-[#546272] hover:text-[#0e1925]"
                >
                  Terms &amp; Disclosures
                </Link>
              </div>
            </div>
          </SpotlightCard>

          <DubaiGlobalAdvantageCard />
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* 03. SLOW INFINITE HORIZONTAL SHOWCASE ACROSS ALL 8 FLAGSHIP DEVELOPERS     */
/* -------------------------------------------------------------------------- */
const SHOWCASE_PANELS = [
  {
    title: "Palm Jebel Ali",
    developer: "Nakheel",
    status: "NAKHEEL WATERFRONT",
    tone: "launch" as const,
    specs: "PALM JEBEL ALI  ·  PRIVATE BEACH FROND VILLAS",
    href: "/off-plan/palm-jebel-ali",
    image: "/img/showcase/nakheel-palm-jebel-ali.webp",
  },
  {
    title: "Sobha Sanctuary",
    developer: "Sobha Realty",
    status: "SOBHA FLAGSHIP",
    tone: "offer" as const,
    specs: "DUBAILAND  ·  CRYSTAL LAGOON VILLAS · 60/40 PLAN",
    href: "/off-plan/sobha-sanctuary",
    image: "/img/showcase/sobha-sanctuary.webp",
  },
  {
    title: "Dubai Creek Harbour",
    developer: "Emaar Properties",
    status: "EMAAR WATERFRONT",
    tone: "launch" as const,
    specs: "CREEK HARBOUR  ·  METRO BLUE LINE AXIS",
    href: "/off-plan/creek-haven",
    image: "/img/showcase/emaar-creek-harbour.webp",
  },
  {
    title: "Mercedes-Benz Places",
    developer: "Binghatti",
    status: "DOWNTOWN ICON",
    tone: "launch" as const,
    specs: "DOWNTOWN DUBAI  ·  65-STOREY BRANDED TOWER",
    href: "/off-plan/mercedes-benz-places",
    image: "/img/showcase/binghatti-mercedes-benz-places.webp",
  },
  {
    title: "DAMAC Islands",
    developer: "DAMAC Properties",
    status: "ISLAND TOWNHOUSES",
    tone: "offer" as const,
    specs: "DUBAILAND  ·  LAGOON CLUSTERS FROM AED 2.35M*",
    href: "/off-plan/damac-islands",
    image: "/img/showcase/damac-islands.webp",
  },
  {
    title: "Bayz101",
    developer: "Danube Properties",
    status: "1% MONTHLY PLAN",
    tone: "offer" as const,
    specs: "BUSINESS BAY  ·  101 STOREYS · POST-HANDOVER",
    href: "/off-plan/bayz101",
    image: "/img/showcase/danube-bayz101.webp",
  },
  {
    title: "Sea Cliff by Imtiaz",
    developer: "Imtiaz Developments",
    status: "FULLY FURNISHED",
    tone: "launch" as const,
    specs: "DUBAI ISLANDS  ·  BEACHFRONT TURNKEY HOMES",
    href: "/off-plan/sea-cliff-by-imtiaz",
    image: "/img/showcase/imtiaz-sea-cliff.webp",
  },
  {
    title: "Azizi Venice",
    developer: "Azizi Developments",
    status: "50/50 LAGOON PLAN",
    tone: "offer" as const,
    specs: "DUBAI SOUTH  ·  18 KM LAGOON · FROM AED 680K*",
    href: "/off-plan/azizi-venice",
    image: "/img/showcase/azizi-venice.webp",
  },
];

export function FullBleedResidences() {
  const [activeIndex, setActiveIndex] = useState(0);
  const current = SHOWCASE_PANELS[activeIndex] ?? SHOWCASE_PANELS[0];
  const marqueePanels = useMemo(
    () => [
      ...SHOWCASE_PANELS.map((p, idx) => ({
        ...p,
        originalIdx: idx,
        isDuplicate: false,
        loopKey: `a-${p.title}`,
      })),
      ...SHOWCASE_PANELS.map((p, idx) => ({
        ...p,
        originalIdx: idx,
        isDuplicate: true,
        loopKey: `b-${p.title}`,
      })),
    ],
    [],
  );

  return (
    <section
      aria-label="Featured UAE Developer Projects Showcase"
      className="relative overflow-hidden bg-gradient-to-b from-[#07111d]/96 via-[#0a1829]/95 to-[#0b131e]/97 py-20 sm:py-24 text-white backdrop-blur-xl border-b border-white/10"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 h-[540px] w-[860px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(96,198,244,0.14)_0%,rgba(28,117,171,0.06)_42%,transparent_72%)] blur-3xl"
      />

      <div className="relative z-10 mx-auto max-w-[1260px] px-4 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <LiveStatusDot label={current.status} tone={current.tone} surface="dark" />
            <h2 className="mt-4 text-[32px] sm:text-[46px] md:text-[54px] font-medium leading-[1.04] tracking-[-0.04em] text-white">
              {current.title}
            </h2>
            <p className="mt-2.5 text-[11px] sm:text-[12px] font-medium uppercase tracking-[0.2em] text-white/75">
              {current.specs}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <BracketLink href={current.href} variant="white" size="md">
              Inspect Project
            </BracketLink>
          </div>
        </div>
      </div>

      {/* Horizontal Showcase Marquee (Pauses on Hover & Focus) */}
      <div
        className="group/res-marquee relative z-10 mt-10 w-full overflow-hidden py-5"
        style={{
          maskImage:
            "linear-gradient(to right, transparent 0%, black 5%, black 95%, transparent 100%)",
          WebkitMaskImage:
            "linear-gradient(to right, transparent 0%, black 5%, black 95%, transparent 100%)",
        }}
      >
        <div className="animate-residence-marquee gap-6 pr-6 group-hover/res-marquee:[animation-play-state:paused] group-focus-within/res-marquee:[animation-play-state:paused]">
          {marqueePanels.map((panel) => {
            const isHighlighted = panel.originalIdx === activeIndex;
            return (
              <Link
                key={panel.loopKey}
                href={panel.href}
                aria-hidden={panel.isDuplicate ? true : undefined}
                tabIndex={panel.isDuplicate ? -1 : undefined}
                onMouseEnter={() => setActiveIndex(panel.originalIdx)}
                onFocus={() => setActiveIndex(panel.originalIdx)}
                className={`group/rcard relative flex h-[380px] sm:h-[470px] w-[275px] sm:w-[390px] lg:w-[430px] shrink-0 flex-col justify-between overflow-hidden rounded-[24px] border bg-[#0d1928] transition-all duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] sm:hover:-translate-y-2 hover:border-[#60c6f4]/80 ${
                  isHighlighted
                    ? "border-[#60c6f4]/55 shadow-[0_24px_64px_rgba(0,0,0,0.55)]"
                    : "border-white/15 shadow-[0_18px_46px_rgba(0,0,0,0.4)]"
                }`}
              >
                <img
                  src={panel.image}
                  alt={`${panel.title} by ${panel.developer}`}
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover/rcard:scale-105"
                />

                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#050d17]/94 via-[#050d17]/28 to-[#050d17]/45"
                />

                <div className="relative z-10 flex items-center justify-between gap-3 p-5 sm:p-6">
                  <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-[#08131f]/78 px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-white backdrop-blur-md">
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        panel.tone === "offer" ? "bg-[#f59e0b]" : "bg-[#60c6f4]"
                      }`}
                      aria-hidden="true"
                    />
                    {panel.status}
                  </span>
                  <span className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-[#08131f]/72 font-mono text-xs font-semibold text-white/90 backdrop-blur-md">
                    0{panel.originalIdx + 1}
                  </span>
                </div>

                <div className="relative z-10 p-5 sm:p-6">
                  <p className="text-[10.5px] font-semibold uppercase tracking-[0.22em] text-[#60c6f4]">
                    {panel.developer}
                  </p>
                  <h3 className="mt-1.5 text-[24px] sm:text-[28px] font-medium leading-[1.08] tracking-[-0.03em] text-white">
                    {panel.title}
                  </h3>
                  <p className="mt-2 text-[11px] font-medium uppercase tracking-[0.15em] text-white/78">
                    {panel.specs}
                  </p>

                  <div className="mt-4 flex items-center justify-between gap-3 border-t border-white/15 pt-4">
                    <span className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0a1624] transition-colors group-hover/rcard:bg-[#60c6f4]">
                      <span>Open Project</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </span>
                    <span className="text-[10.5px] font-medium uppercase tracking-[0.16em] text-white/70">
                      0% Buyer Fee
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Direct Quick Links to All 8 Flagship Projects */}
      <div className="relative z-10 mx-auto mt-5 max-w-[1260px] px-4 sm:px-8">
        <div className="flex flex-nowrap sm:flex-wrap items-center justify-start sm:justify-center gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {SHOWCASE_PANELS.map((panel, idx) => {
            const active = idx === activeIndex;
            return (
              <Link
                key={panel.title}
                href={panel.href}
                onMouseEnter={() => setActiveIndex(idx)}
                className={`shrink-0 rounded-full px-3.5 py-2 text-[10.5px] font-semibold uppercase tracking-[0.13em] transition-colors ${
                  active
                    ? "bg-white text-[#0a1624]"
                    : "border border-white/20 bg-white/[0.08] text-white/88 hover:border-[#60c6f4]/70 hover:bg-white/16 hover:text-white"
                }`}
              >
                <span className="mr-1.5 font-mono opacity-65">0{idx + 1}</span>
                {panel.title}
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* 04. SERVICES BAND + ADVISORY DESKS + TRACK RECORD                          */
/* -------------------------------------------------------------------------- */
const CORE_SERVICES = [
  {
    num: "01",
    title: "Off-Plan Advisory",
    href: "/services/off-plan-advisory",
    items: [
      "Direct access to Nakheel, Sobha, Emaar, Binghatti, DAMAC, Danube, Imtiaz & Azizi",
      "Side-by-side payment schedule & layout comparison",
      "RERA Law No. 8 escrow & Oqood verification",
      "Launch-day booking & resale exit planning",
    ],
  },
  {
    num: "02",
    title: "Secondary & Ready Homes",
    href: "/services/secondary-market",
    items: [
      "Pricing anchored to recent DLD Title Deed transfers",
      "Qualified viewings & offer negotiation",
      "Form F (MOU), Developer NOC & Trustee transfer",
      "Handover snagging, DEWA & utility transfer",
    ],
  },
  {
    num: "03",
    title: "Leasing & Commercial Spaces",
    href: "/services/leasing-rental",
    items: [
      "Residential leasing & Grade-A office representation",
      "Cheque structure & corporate tenancy negotiation",
      "Ejari contract drafting & DLD registration",
      "Renewal checks against the RERA Rental Index",
    ],
  },
  {
    num: "04",
    title: "Investment & Portfolio Advisory",
    href: "/services/investment-advisory",
    items: [
      "Net rental yield after Mollak service charges",
      "Growth corridors across 5 UAE emirates",
      "UAE Golden Visa (AED 2M+) eligibility mapping",
      "Annual hold, refinance, or resale review",
    ],
  },
];

const BEYOND_EXPAND_ITEMS: HoverExpandItem[] = [
  {
    id: "mortgage-assistance",
    title: "Mortgage Assistance",
    tag: "FINANCING DESK",
    description:
      "Pre-approval comparisons across UAE resident and non-resident banks before you sign Form F or lock in a developer handover milestone.",
    image: "/img/beyond/mortgage-villa.webp",
    href: "/services/mortgage-assistance",
  },
  {
    id: "property-management",
    title: "Property Management",
    tag: "LANDLORD ASSET CARE",
    description:
      "Tenant vetting, Ejari registration, maintenance oversight, and annual RERA rental index reviews for overseas landlords.",
    image: "/img/beyond/management-lobby.webp",
    href: "/services/property-management",
  },
  {
    id: "legal-golden-visa",
    title: "Legal, Golden Visa & Fit-Out",
    tag: "CONVEYANCING & RESIDENCY",
    description:
      "DLD Trustee transfers, Power of Attorney coordination, AED 2M+ 10-year UAE Golden Visa document guidance, and trusted fit-out contractors.",
    image: "/img/beyond/legal-pavilion.webp",
    href: "/services/legal-documentation",
  },
  {
    id: "private-office-desk",
    title: "Al Saqr Private Office",
    tag: "25TH FLOOR · SHEIKH ZAYED RD",
    description:
      "One-to-one portfolio reviews and developer launch briefings hosted at our Sheikh Zayed Road office.",
    image: "/img/about/contact-reception.webp",
    href: "/contact",
  },
  {
    id: "branded-residences",
    title: "Branded Residences Desk",
    tag: "ULTRA-PRIME ALLOCATIONS",
    description:
      "Floor plans and availability for Bugatti, Mercedes-Benz Places, Four Seasons, Baccarat, Armani, and Dorchester Collection towers.",
    image: "/img/projects/hh-development/four-seasons-branded-residences.webp",
    href: "/off-plan",
  },
];

function CredentialLaurel({ top, bottom }: { top: string; bottom: string }) {
  return (
    <div className="flex flex-col items-center text-center">
      <div className="flex h-24 w-24 items-center justify-center rounded-full border border-dashed border-[#60c6f4]/45 bg-white/[0.06] backdrop-blur-md">
        <div className="text-center px-2">
          <div className="text-sm font-medium tracking-[-0.02em] text-white">{top}</div>
        </div>
      </div>
      <p className="mt-3 max-w-[125px] text-[11px] leading-snug text-[#cbd5e1]">{bottom}</p>
    </div>
  );
}

export function ServicesAndTrackRecord() {
  return (
    <section className="bg-[#0b131e]/95 py-20 sm:py-28 text-white backdrop-blur-xl">
      <div className="mx-auto max-w-[1260px] px-4 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <SectionEyebrow tone="dark">WHAT WE DO</SectionEyebrow>
            <SplitHeading
              tone="dark"
              primary="Taking the guesswork"
              muted="out of Dubai property"
              className="mt-5"
            />
          </div>
          <BracketLink href="/services" variant="white" size="sm">
            All Services
          </BracketLink>
        </div>

        <div className="mt-12 divide-y divide-white/[0.1] border-y border-white/[0.1]">
          {CORE_SERVICES.map((srv) => (
            <Link
              key={srv.num}
              href={srv.href}
              className="group grid grid-cols-1 items-center gap-6 px-3 py-8 sm:py-10 md:grid-cols-12 rounded-2xl transition-all duration-200 hover:bg-white/[0.05] hover:px-5"
            >
              <div className="md:col-span-5 flex items-baseline gap-6">
                <span className="font-mono text-sm text-[#60c6f4]">{srv.num}</span>
                <h3 className="text-2xl sm:text-[26px] font-medium tracking-[-0.03em] text-white transition-colors group-hover:text-[#60c6f4]">
                  {srv.title}
                </h3>
              </div>
              <ul className="md:col-span-5 space-y-2 text-sm text-[#d6e0ea]">
                {srv.items.map((pt) => (
                  <li key={pt} className="flex items-start gap-2.5">
                    <span className="text-[#60c6f4]" aria-hidden="true">
                      +
                    </span>
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
              <div className="md:col-span-2 flex md:justify-end">
                <span className="inline-flex h-14 w-12 items-center justify-center rounded-xl border border-white/15 bg-white/[0.06] text-white transition-all duration-200 group-hover:border-[#60c6f4] group-hover:bg-[#60c6f4] group-hover:text-[#0a1624]">
                  <ArrowRight className="h-4 w-4" />
                </span>
              </div>
            </Link>
          ))}
        </div>

        <div className="mt-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SplitHeading
              tone="dark"
              size="md"
              primary="Support beyond"
              muted="buying and selling"
            />
            <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#60c6f4]">
              SELECT ANY DESK TO INSPECT
            </span>
          </div>
          <HoverExpand
            items={BEYOND_EXPAND_ITEMS}
            orientation="horizontal"
            expandedFlex={4.2}
            collapsedFlex={1}
            className="mt-8"
          />
        </div>

        <div className="mt-24 border-t border-white/[0.1] pt-16">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5 grid grid-cols-3 gap-4">
              <CredentialLaurel
                top={`ORN ${SITE.reraOrn}`}
                bottom="RERA Registered Dubai Brokerage"
              />
              <CredentialLaurel
                top="Direct Desk"
                bottom="8 Flagship UAE Developers"
              />
              <CredentialLaurel
                top="Est. 2008"
                bottom="Al Saqr Building · SZR"
              />
            </div>

            <div className="lg:col-span-7">
              <h2 className="text-[28px] sm:text-[40px] md:text-[46px] font-medium leading-[1.1] tracking-[-0.04em] text-white">
                {YEARS_IN_MARKET} years advising Dubai buyers and investors —{" "}
                <span className="text-[#9bb2c9]">
                  matching DLD transfer records with building-level reality.
                </span>
              </h2>
            </div>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2">
            {stats.map((st) => (
              <SpotlightCard key={st.label} className="bg-white/95">
                <div className="flex min-h-[130px] items-center justify-between gap-6 px-7 py-6 sm:px-9 text-[#0e1925]">
                  <p className="max-w-[230px] text-sm leading-snug text-[#475569]">
                    {st.label}
                  </p>
                  <p className="text-[40px] sm:text-[52px] font-medium leading-none tracking-[-0.045em] text-[#0a1624] tabular-nums">
                    {st.value}
                    {st.suffix}
                  </p>
                </div>
              </SpotlightCard>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* 05. MARQUEE TICKER + 3D FLIP DUBAI COMMUNITIES                             */
/* -------------------------------------------------------------------------- */
const TICKER_ITEMS = [
  `RERA ORN ${SITE.reraOrn}`,
  "NAKHEEL · SOBHA · EMAAR · BINGHATTI · DAMAC · DANUBE · IMTIAZ · AZIZI",
  "ESCROW-REGISTERED OFF-PLAN · 0% BUYER FEE",
  "25TH FLOOR · AL SAQR BUILDING · SHEIKH ZAYED ROAD",
  "RESIDENTIAL, LEASING & COMMERCIAL SPACES",
  "DLD TRANSFER & EJARI ADVISORY",
];

export function CommunitiesAndTicker() {
  return (
    <section className="relative bg-white/18 backdrop-blur-[1px]">
      <div className="overflow-hidden border-b border-white/70 bg-white/70 py-5 backdrop-blur-xl">
        <div className="swk-marquee-track flex items-center gap-8 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#0c233a]">
          {[...TICKER_ITEMS, ...TICKER_ITEMS].map((item, idx) => (
            <React.Fragment key={`${item}-${idx}`}>
              <span
                className="whitespace-nowrap"
                aria-hidden={idx >= TICKER_ITEMS.length ? true : undefined}
              >
                {item}
              </span>
              <span className="h-[5px] w-[5px] shrink-0 bg-[#1c75ab]" aria-hidden="true" />
            </React.Fragment>
          ))}
        </div>
      </div>

      <div className="mx-auto max-w-[1260px] px-4 py-20 sm:px-8 sm:py-24">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <SectionEyebrow>DUBAI DISTRICTS</SectionEyebrow>
            <SplitHeading
              primary="Key Dubai areas,"
              muted="known building by building"
              className="mt-5"
            />
          </div>
          <BracketLink href="/communities" variant="light" size="md">
            All Community Guides
          </BracketLink>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {communities.slice(0, 8).map((comm) => (
            <CommunityFlipCard
              key={comm.slug}
              name={comm.name}
              slug={comm.slug}
              image={comm.image}
              blurb={comm.blurb}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* 06. STAGES OF ACQUISITION — 4 CLEAR STEPS                                  */
/* -------------------------------------------------------------------------- */
const ACQUISITION_STAGES = [
  {
    num: "01",
    title: "Brief & Shortlist",
    body: "We align on yield, lifestyle, or Golden Visa goals, then narrow active launches and ready homes to a clear 3–5 contender sheet.",
    dashed: true,
    offset: "lg:mt-0",
  },
  {
    num: "02",
    title: "Viewings & DLD Check",
    body: "Sales gallery visits or ready-unit inspections paired with RERA escrow status, developer handover track record, and Mollak service charges.",
    dashed: false,
    offset: "lg:mt-14",
  },
  {
    num: "03",
    title: "Booking, Form F & SPA",
    body: "We anchor offers on recent DLD comparables, walk through SPA or Form F terms in plain English, and coordinate UAE mortgage pre-approval.",
    dashed: true,
    offset: "lg:mt-4",
  },
  {
    num: "04",
    title: "Transfer, Oqood & Keys",
    body: "Developer NOC, DLD Trustee transfer or Oqood registration, handover snagging, DEWA setup, and Ejari leasing handled end to end.",
    dashed: false,
    offset: "lg:mt-16",
  },
];

export function AcquisitionStagesWave() {
  return (
    <section className="border-t border-white/60 bg-white/24 py-20 sm:py-24 backdrop-blur-[2px]">
      <div className="mx-auto max-w-[1260px] px-4 sm:px-8">
        <div className="text-center">
          <SectionEyebrow align="center">HOW A PURCHASE RUNS</SectionEyebrow>
          <SplitHeading
            align="center"
            primary="From first brief"
            muted="to Title Deed"
            inline
            className="mt-5"
          />
        </div>

        <div className="mt-14 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 items-start">
          {ACQUISITION_STAGES.map((stage) => (
            <BlurReveal key={stage.num} className={stage.offset}>
              <SpotlightCard className="h-full">
                <div className="flex min-h-[280px] flex-col justify-between p-7 sm:p-8">
                  {stage.dashed ? (
                    <div className="flex h-16 w-16 items-center justify-center rounded-full border border-dashed border-[#1c75ab]/45 bg-[#eef7fc]/85 font-mono text-sm font-semibold text-[#0c233a]">
                      {stage.num}
                    </div>
                  ) : (
                    <span className="font-mono text-xs font-semibold tracking-[0.18em] text-[#0f4f78]">
                      STAGE {stage.num}
                    </span>
                  )}

                  <div className="mt-8">
                    <h3 className="text-[20px] font-medium tracking-[-0.025em] text-[#0e1925]">
                      {stage.title}
                    </h3>
                    <p className="mt-3 text-sm leading-[1.6] text-[#475569]">
                      {stage.body}
                    </p>
                  </div>
                </div>
              </SpotlightCard>
            </BlurReveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* 07. INTERNATIONAL CLIENT PERSPECTIVES                                      */
/* -------------------------------------------------------------------------- */
const TRUSTED_MASTER_DEVELOPERS = [
  "Nakheel",
  "Sobha Realty",
  "Emaar Properties",
  "Binghatti",
  "DAMAC",
  "Danube Properties",
  "Imtiaz Developments",
  "Azizi Developments",
  "Omniyat",
  "Ellington",
  "Aldar",
];

export function ClientVoices() {
  const internationalReviews = useMemo<Testimonial[]>(() => {
    return testimonials.map((item) => ({
      id: item.id,
      region: item.city,
      context: item.role,
      content: item.quote,
      rating: item.rating ?? 5,
      avatar: item.image,
    }));
  }, []);

  return (
    <AnimatedTestimonials
      badgeText="Client Feedback"
      title="Judged on numbers and outcomes"
      subtitle="Unattributed feedback from international buyers advised across Dubai and the UAE — representing India, Bangladesh, the UK, Mauritius, and Singapore."
      testimonials={internationalReviews}
      autoRotateInterval={7000}
      trustedCompanies={TRUSTED_MASTER_DEVELOPERS}
      trustedCompaniesTitle="Advising buyers across the UAE's flagship master developers"
      defaultCollapsed
    />
  );
}

/* -------------------------------------------------------------------------- */
/* 08. DUBAI MARKET BRIEFINGS PREVIEW (SERVER-FED — ZERO CLIENT INDEX BLOB)   */
/* -------------------------------------------------------------------------- */
const HOME_INSIGHT_TABS = [
  { id: "latest", label: "Latest Briefings" },
  { id: "Off-Plan & Launches", label: "Off-Plan & Launches" },
  { id: "Rental Yields & Leasing", label: "Rental Yields" },
  { id: "Buying & DLD Law", label: "Buying & DLD Law" },
] as const;

export function InsightsPreview({ articles }: { articles: BlogIndexEntry[] }) {
  const [tab, setTab] = useState<string>("latest");

  const visibleArticles = useMemo(() => {
    const pool =
      tab === "latest"
        ? articles
        : articles.filter((a) => a.category === tab);
    return pool.slice(0, 6);
  }, [articles, tab]);

  return (
    <section className="bg-white/24 py-20 sm:py-24 backdrop-blur-[2px]">
      <div className="mx-auto max-w-[1260px] px-4 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <SectionEyebrow>DUBAI MARKET BRIEFINGS</SectionEyebrow>
            <SplitHeading
              primary="Notes from Sheikh"
              muted="Zayed Road"
              className="mt-5"
            />
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/guides/buying"
              className="rounded-full border border-black/10 bg-white/90 px-4 py-2.5 text-xs font-medium text-[#0e1925] shadow-xs transition-colors hover:border-[#0e1925] hover:bg-[#0e1925] hover:text-white"
            >
              Buying Guide
            </Link>
            <Link
              href="/guides/investing"
              className="rounded-full border border-black/10 bg-white/90 px-4 py-2.5 text-xs font-medium text-[#0e1925] shadow-xs transition-colors hover:border-[#0e1925] hover:bg-[#0e1925] hover:text-white"
            >
              Investor Guide
            </Link>
            <BracketLink href="/insights" variant="light" size="sm">
              All {articles.length} Briefings
            </BracketLink>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-2">
          {HOME_INSIGHT_TABS.map((t) => {
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                aria-pressed={active}
                onClick={() => setTab(t.id)}
                className={`cursor-pointer rounded-full px-4 py-2 text-xs font-medium transition-colors ${
                  active
                    ? "bg-[#0e1925] text-white shadow-md"
                    : "border border-black/10 bg-white/88 text-[#334155] hover:border-[#0e1925] hover:bg-white hover:text-[#0e1925]"
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {visibleArticles.map((art) => (
            <SpotlightCard key={art.slug}>
              <Link
                href={`/insights/${art.slug}`}
                className="group flex h-full flex-col justify-between"
              >
                <div>
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#e7f2f9]">
                    <img
                      src={art.image}
                      alt={art.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-6">
                    <p className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#0f4f78]">
                      {art.category} · {art.readTime}
                    </p>
                    <h3 className="mt-2.5 text-[19px] font-medium leading-[1.25] tracking-[-0.025em] text-[#0e1925] group-hover:text-[#1c75ab] transition-colors">
                      {art.title}
                    </h3>
                    <p className="mt-2.5 line-clamp-3 text-xs leading-relaxed text-[#475569]">
                      {art.excerpt}
                    </p>
                  </div>
                </div>
                <div className="flex items-center justify-between border-t border-black/[0.06] px-6 py-4 text-xs font-medium text-[#0e1925]">
                  <span className="font-mono text-[11px] text-[#546272]">{art.date}</span>
                  <span className="inline-flex items-center gap-1 transition-all group-hover:translate-x-0.5 group-hover:text-[#1c75ab]">
                    Read <ArrowUpRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            </SpotlightCard>
          ))}
        </div>
      </div>
    </section>
  );
}
