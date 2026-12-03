"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, CheckCircle2, Flame, ShieldCheck, X } from "lucide-react";
import { usePrefs } from "@/lib/prefs";
import { SITE } from "@/lib/swk";
import { acquireBodyScrollLock } from "@/lib/scroll-lock";
import { WhatsAppIcon } from "@/components/site/whatsapp-icon";
import promotionsJson from "@/data/promotions.json";

interface TrendingDeal {
  id: string;
  tab: "off-plan" | "secondary" | "commercial";
  eyebrow: string;
  title: string;
  shortTitle: string;
  developer: string;
  community: string;
  priceGuide: string;
  planHighlight: string;
  image: string;
  href: string;
  benefits: string[];
}

const TRENDING_DEALS = promotionsJson as TrendingDeal[];

const EXIT_BENEFITS = [
  "0% buyer commission on direct Dubai off-plan launches",
  "RERA escrow account and Oqood / Title Deed checks before you pay a booking deposit",
  "Net rental yield & Mollak service-charge comparison in AED",
  "Direct allocations with Nakheel, Sobha, Emaar, Binghatti, DAMAC, Danube, Imtiaz & Azizi",
  "10-Year UAE Golden Visa (AED 2M+) & UAE mortgage structuring support",
];

const EXIT_EXCLUDED_PREFIXES = ["/contact", "/thank-you", "/ar/contact", "/privacy", "/terms", "/cookies"];

export function TrendingProjectPopups() {
  const pathname = usePathname();
  const prefersReducedMotion = useReducedMotion();
  const { cookieConsent, hydrated, attribution, trackEvent } = usePrefs();
  const consentSettled = hydrated && cookieConsent.decided;
  const [tickerIdx, setTickerIdx] = useState(0);
  const [pillDismissed, setPillDismissed] = useState(false);
  const [spotlightOpen, setSpotlightOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"off-plan" | "secondary" | "commercial">("off-plan");
  const [selectedDealId, setSelectedDealId] = useState<string | null>(null);
  const [exitOpen, setExitOpen] = useState(false);

  // Exit-intent brief request form
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [marketingConsent, setMarketingConsent] = useState(false);
  const [companyWebsite, setCompanyWebsite] = useState("");
  const [formLoadedAt] = useState<number>(() => Date.now());
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const hasDeals = TRENDING_DEALS.length > 0;
  const isExitExcluded = EXIT_EXCLUDED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname?.startsWith(`${prefix}/`),
  );

  // Rotate live ticker only when visible and interactive
  useEffect(() => {
    if (TRENDING_DEALS.length <= 1 || pillDismissed || spotlightOpen || exitOpen) return;
    const id = window.setInterval(() => {
      setTickerIdx((v) => (v + 1) % TRENDING_DEALS.length);
    }, 6500);
    return () => window.clearInterval(id);
  }, [pillDismissed, spotlightOpen, exitOpen]);

  // Ref-counted scroll lock while any modal is open
  useEffect(() => {
    if (!hasDeals || (!spotlightOpen && !exitOpen)) return;
    return acquireBodyScrollLock();
  }, [hasDeals, spotlightOpen, exitOpen]);

  // Desktop Exit-Intent listener (non-intrusive: once per session, skipped on contact/legal routes)
  useEffect(() => {
    if (!hasDeals || isExitExcluded) return;
    const handleMouseLeave = (e: MouseEvent) => {
      if (e.clientY > 6) return;
      try {
        if (sessionStorage.getItem("swk_exit_seen")) return;
        sessionStorage.setItem("swk_exit_seen", "1");
      } catch {
        return;
      }
      setSpotlightOpen(false);
      setExitOpen(true);
    };

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSpotlightOpen(false);
        setExitOpen(false);
      }
    };

    document.addEventListener("mouseleave", handleMouseLeave);
    window.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mouseleave", handleMouseLeave);
      window.removeEventListener("keydown", handleKey);
    };
  }, [hasDeals, isExitExcluded]);

  const currentPillDeal = TRENDING_DEALS[tickerIdx] ?? TRENDING_DEALS[0];
  const tabDeals = TRENDING_DEALS.filter((d) => d.tab === activeTab);
  const featuredDeal =
    (selectedDealId ? tabDeals.find((d) => d.id === selectedDealId) : undefined) ??
    tabDeals[0] ??
    TRENDING_DEALS[0];

  const handleTabChange = (tabKey: "off-plan" | "secondary" | "commercial") => {
    setActiveTab(tabKey);
    setSelectedDealId(null);
  };

  const handleExitSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const digitsOnly = phone.replace(/\D/g, "");
    if (digitsOnly.length < 7 || digitsOnly.length > 15) {
      setErrorMsg("Enter a valid phone or WhatsApp number (at least 7 digits).");
      return;
    }
    const trimmedEmail = email.trim();
    if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmedEmail)) {
      setErrorMsg("Enter a valid email address or leave email blank.");
      return;
    }
    if (!marketingConsent) {
      setErrorMsg("Tick the consent box so our advisor may send your brief.");
      return;
    }
    setSending(true);
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          context: "exit-intent-brief",
          name: name.trim() || "Dubai Property Buyer",
          countryCode: phone.trim().startsWith("+") ? undefined : "+971",
          phone: phone.trim(),
          email: trimmedEmail,
          marketingConsent: true,
          companyWebsite,
          formLoadedAt,
          attribution,
          message: "Requested current Dubai flagship off-plan & ready shortlist.",
          pageUrl: typeof window !== "undefined" ? window.location.pathname : "/",
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setErrorMsg(
          data.error ||
            `Instant dispatch is offline — message us directly on WhatsApp (${SITE.salesPhoneDisplay}) for immediate floor plans.`,
        );
      } else {
        setSent(true);
        trackEvent("enquiry_success", { context: "exit-intent-brief" });
      }
    } catch {
      setErrorMsg(
        `Network issue — message our Sheikh Zayed Road desk on WhatsApp at ${SITE.salesPhoneDisplay}.`,
      );
    } finally {
      setSending(false);
    }
  };

  if (!currentPillDeal) return null;

  const dealWhatsappHref = `${SITE.salesWhatsappUrl}?text=${encodeURIComponent(
    `Hello SWK Properties, please share unit availability, floor plans, and payment schedule for ${featuredDeal.title} (${featuredDeal.developer}).`,
  )}`;

  return (
    <>
      {/* 1. Non-Colliding Desktop Launch Ticker Pill (lg+ bottom-left, never overlaps centered bottom nav or mobile footer) */}
      {consentSettled && !pillDismissed && !spotlightOpen && !exitOpen ? (
        <div className="hidden lg:flex fixed left-5 bottom-4 z-[45] items-center justify-between gap-2 rounded-full border border-black/10 bg-white/95 py-1.5 pl-2 pr-2 text-[#0e1925] shadow-[0_14px_36px_rgba(12,35,58,0.16)] backdrop-blur-2xl transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_22px_48px_rgba(12,35,58,0.22)]">
          <button
            type="button"
            onClick={() => {
              setActiveTab(currentPillDeal.tab);
              setSelectedDealId(currentPillDeal.id);
              setSpotlightOpen(true);
            }}
            className="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5 text-left"
          >
            <span className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#0e1925] text-[#60c6f4]">
              <Flame className="h-4 w-4" />
              <span className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-[#2a92ce] ring-2 ring-white" />
            </span>
            <span className="min-w-0 max-w-[230px]">
              <span className="block font-mono text-[9.5px] font-semibold uppercase tracking-[0.15em] text-[#1c75ab] truncate">
                Current Releases ({TRENDING_DEALS.length})
              </span>
              <span className="block truncate text-xs font-semibold text-[#0e1925]">
                {currentPillDeal.title}
              </span>
            </span>
            <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#1c75ab]" />
          </button>
          <button
            type="button"
            aria-label="Dismiss current releases ticker"
            onClick={() => setPillDismissed(true)}
            className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full bg-black/[0.06] text-[#0e1925] transition-colors hover:bg-[#0e1925] hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ) : null}

      {/* 2. Flagship Developer Offers Modal (User-triggered only, never forced on timer) */}
      <AnimatePresence>
        {spotlightOpen ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[120] flex items-center justify-center bg-[#060f1a]/82 p-3 sm:p-6 backdrop-blur-xl"
            onClick={() => setSpotlightOpen(false)}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Current Dubai Developer Releases"
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.96, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 10 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative flex max-h-[82dvh] sm:max-h-[88dvh] w-full max-w-[360px] sm:max-w-[600px] lg:max-w-3xl flex-col overflow-hidden rounded-[20px] sm:rounded-[24px] border border-white/25 bg-white text-[#0e1925] shadow-[0_30px_80px_rgba(0,0,0,0.45)]"
            >
              {/* Pinned Top Bar */}
              <div className="shrink-0 border-b border-black/[0.08] bg-white px-4 py-3 sm:px-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#0e1925] px-2.5 py-1 font-mono text-[9.5px] font-semibold uppercase tracking-[0.14em] text-[#60c6f4] whitespace-nowrap">
                    <Flame className="h-3 w-3 shrink-0" />
                    <span>CURRENT DEVELOPER OFFERS</span>
                  </span>

                  <div className="flex items-center gap-2 shrink-0">
                    <div className="hidden sm:flex items-center gap-1.5" role="tablist" aria-label="Property segment">
                      {(
                        [
                          ["off-plan", "Off-Plan"],
                          ["secondary", "Ready & Resale"],
                          ["commercial", "Commercial"],
                        ] as const
                      ).map(([tabKey, label]) => (
                        <button
                          key={tabKey}
                          type="button"
                          role="tab"
                          aria-selected={activeTab === tabKey}
                          onClick={() => handleTabChange(tabKey)}
                          className={`cursor-pointer rounded-full px-3 py-1.5 text-[11px] font-semibold transition-all ${
                            activeTab === tabKey
                              ? "bg-[#0e1925] text-white"
                              : "border border-black/10 bg-white text-[#475569] hover:border-[#0e1925] hover:text-[#0e1925]"
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      aria-label="Close offers dialog"
                      onClick={() => setSpotlightOpen(false)}
                      className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-black/15 bg-white text-[#0e1925] transition-colors hover:bg-[#0e1925] hover:text-white"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Mobile Tab Bar */}
                <div className="mt-2.5 grid grid-cols-3 gap-1.5 sm:hidden" role="tablist" aria-label="Property segment">
                  {(
                    [
                      ["off-plan", "Off-Plan"],
                      ["secondary", "Ready"],
                      ["commercial", "Commercial"],
                    ] as const
                  ).map(([tabKey, label]) => (
                    <button
                      key={tabKey}
                      type="button"
                      role="tab"
                      aria-selected={activeTab === tabKey}
                      onClick={() => handleTabChange(tabKey)}
                      className={`min-h-[36px] cursor-pointer rounded-full px-2 py-1 text-[11px] font-semibold transition-all ${
                        activeTab === tabKey
                          ? "bg-[#0e1925] text-white"
                          : "border border-black/10 bg-[#f8fafc] text-[#475569]"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Scrollable Body */}
              <div className="flex-1 overflow-y-auto overscroll-contain">
                <div className="grid grid-cols-1 lg:grid-cols-12">
                  <div className="relative h-[140px] sm:h-[190px] lg:col-span-5 lg:h-auto lg:min-h-[340px] bg-[#0a1624]">
                    <img
                      src={featuredDeal.image}
                      alt={featuredDeal.title}
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#060f1a]/92 via-[#060f1a]/35 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 text-white">
                      <p className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.14em] text-[#60c6f4] truncate">
                        {featuredDeal.developer} · {featuredDeal.community}
                      </p>
                      <p className="mt-1 text-lg sm:text-xl font-medium tracking-[-0.03em]">
                        {featuredDeal.priceGuide}
                      </p>
                      <p className="mt-0.5 text-[11px] text-white/85 line-clamp-1">
                        {featuredDeal.planHighlight}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col justify-between p-4 sm:p-5 lg:col-span-7">
                    <div>
                      <p className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.14em] text-[#1c75ab]">
                        {featuredDeal.eyebrow}
                      </p>
                      <h2 className="mt-1 text-lg sm:text-xl font-medium leading-[1.15] tracking-[-0.03em] text-[#0e1925]">
                        {featuredDeal.title}
                      </h2>

                      <ul className="mt-3 space-y-1.5">
                        {featuredDeal.benefits.map((b) => (
                          <li
                            key={b}
                            className="flex items-start gap-2 text-[12.5px] leading-snug text-[#334155]"
                          >
                            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1c75ab]" />
                            <span>{b}</span>
                          </li>
                        ))}
                      </ul>

                      {tabDeals.length > 1 ? (
                        <div className="mt-4 flex flex-wrap gap-1.5">
                          {tabDeals.map((deal) => (
                            <button
                              key={deal.id}
                              type="button"
                              aria-pressed={deal.id === featuredDeal.id}
                              onClick={() => setSelectedDealId(deal.id)}
                              className={`cursor-pointer rounded-full border px-2.5 py-1.5 text-[11px] font-medium transition-all ${
                                deal.id === featuredDeal.id
                                  ? "border-[#0e1925] bg-[#0e1925] text-white"
                                  : "border-black/10 bg-[#f8fafc] text-[#0e1925] hover:border-[#0e1925]"
                              }`}
                            >
                              {deal.developer}: {deal.shortTitle}
                            </button>
                          ))}
                        </div>
                      ) : null}
                    </div>

                    <div className="mt-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-2 border-t border-black/[0.08] pt-3.5">
                      <Link
                        href={featuredDeal.href}
                        onClick={() => setSpotlightOpen(false)}
                        className="inline-flex flex-1 min-h-[42px] items-center justify-center gap-1.5 rounded-full bg-[#0e1925] px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.13em] text-white transition-all hover:bg-[#1c75ab]"
                      >
                        <span>View Project Details</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </Link>
                      <a
                        href={dealWhatsappHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() =>
                          trackEvent("whatsapp_click", {
                            location: "offers_modal",
                            project: featuredDeal.id,
                          })
                        }
                        className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-full border border-[#1c75ab]/35 bg-[#1c75ab]/10 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.13em] text-[#0f4f78] transition-all hover:bg-[#1c75ab] hover:text-white"
                      >
                        <WhatsAppIcon className="h-3.5 w-3.5" />
                        <span>WhatsApp Desk</span>
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* 3. Desktop Exit-Intent Shortlist Request Modal */}
      <AnimatePresence>
        {exitOpen ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[125] flex items-center justify-center bg-[#060f1a]/86 p-3 sm:p-6 backdrop-blur-xl"
            onClick={() => setExitOpen(false)}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Request a Dubai property shortlist"
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.95, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 10 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative flex max-h-[84dvh] w-full max-w-[360px] sm:max-w-[540px] md:max-w-2xl flex-col overflow-hidden rounded-[20px] sm:rounded-[24px] border border-white/25 bg-white text-[#0e1925] shadow-[0_30px_80px_rgba(0,0,0,0.5)]"
            >
              {/* Mobile Header */}
              <div className="flex md:hidden shrink-0 items-center justify-between gap-2 bg-[#0a1624] px-4 py-3 text-white border-b border-white/12">
                <span className="inline-flex items-center gap-1.5 font-mono text-[9.5px] font-semibold uppercase tracking-[0.15em] text-[#60c6f4]">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  DIRECT FROM SHEIKH ZAYED ROAD
                </span>
                <button
                  type="button"
                  aria-label="Close shortlist dialog"
                  onClick={() => setExitOpen(false)}
                  className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white text-[#0e1925]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Desktop Close Button */}
              <button
                type="button"
                aria-label="Close shortlist dialog"
                onClick={() => setExitOpen(false)}
                className="hidden md:inline-flex absolute top-3.5 right-3.5 z-20 h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-black/15 bg-white text-[#0e1925] shadow-sm transition-colors hover:bg-[#0e1925] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="flex-1 overflow-y-auto overscroll-contain">
                <div className="grid grid-cols-1 md:grid-cols-12">
                  {/* Left Dark Column */}
                  <div className="flex flex-col justify-between bg-[#0a1624] p-5 md:p-6 text-white md:col-span-6">
                    <div>
                      <span className="hidden md:inline-flex items-center gap-1.5 rounded-full border border-[#60c6f4]/30 bg-[#60c6f4]/10 px-2.5 py-1 font-mono text-[9.5px] font-semibold uppercase tracking-[0.14em] text-[#60c6f4]">
                        <ShieldCheck className="h-3 w-3" />
                        DIRECT FROM SHEIKH ZAYED ROAD
                      </span>
                      <h2 className="md:mt-3.5 text-lg md:text-xl font-medium leading-[1.18] tracking-[-0.03em]">
                        Want current floor plans and a net AED cost sheet?
                      </h2>
                      <ul className="mt-3.5 space-y-2">
                        {EXIT_BENEFITS.map((benefit) => (
                          <li
                            key={benefit}
                            className="flex items-start gap-2 text-[12px] leading-snug text-white/88"
                          >
                            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#60c6f4]" />
                            <span>{benefit}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <p className="hidden sm:block mt-5 border-t border-white/12 pt-3 text-[10.5px] leading-snug text-white/65">
                      {SITE.legalName} · RERA ORN {SITE.reraOrn} · {SITE.address.full}
                    </p>
                  </div>

                  {/* Right Shortlist Request Form */}
                  <div className="flex flex-col justify-center p-5 md:p-6 md:col-span-6">
                    {sent ? (
                      <div className="space-y-3 py-4 text-center">
                        <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-[#1c75ab]/12 text-[#1c75ab]">
                          <CheckCircle2 className="h-6 w-6" />
                        </span>
                        <h3 className="text-lg font-medium leading-tight tracking-[-0.03em] text-[#0e1925]">
                          Your brief is with our desk
                        </h3>
                        <p className="text-xs text-[#475569]">
                          An advisor at our Sheikh Zayed Road office will send current floor plans, payment schedules, and DLD comparables shortly.
                        </p>
                        <button
                          type="button"
                          onClick={() => setExitOpen(false)}
                          className="mt-1 cursor-pointer rounded-full bg-[#0e1925] px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-white hover:bg-[#1c75ab]"
                        >
                          Return to Page
                        </button>
                      </div>
                    ) : (
                      <>
                        <p className="pr-9 font-mono text-[9.5px] font-semibold uppercase tracking-[0.14em] text-[#1c75ab]">
                          SHORTLIST ON REQUEST · NO OBLIGATION
                        </p>
                        <h3 className="mt-1.5 text-lg font-medium leading-tight tracking-[-0.03em] text-[#0e1925]">
                          Get today&apos;s off-plan &amp; ready investor brief
                        </h3>
                        <p className="mt-1.5 text-[12px] leading-snug text-[#475569]">
                          Compare live payment plans and yields across Nakheel, Sobha, Emaar, Binghatti, DAMAC, Danube, Imtiaz, and Azizi.
                        </p>

                        <form onSubmit={handleExitSubmit} className="mt-3.5 space-y-2.5" noValidate>
                          <div className="sr-only" aria-hidden="true">
                            <label htmlFor="exit-hp-url">Company website</label>
                            <input
                              id="exit-hp-url"
                              type="text"
                              tabIndex={-1}
                              autoComplete="off"
                              value={companyWebsite}
                              onChange={(e) => setCompanyWebsite(e.target.value)}
                            />
                          </div>
                          <input
                            type="text"
                            aria-label="Your name"
                            maxLength={100}
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Your name"
                            className="w-full rounded-lg border border-black/14 bg-white px-3 py-2.5 text-base sm:text-[13px] text-[#0e1925] placeholder:text-[#64748b] focus:border-[#0e1925] focus:outline-none"
                          />
                          <input
                            type="tel"
                            aria-label="WhatsApp or phone number"
                            required
                            maxLength={32}
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder="WhatsApp / Phone (+971 50 000 0000)"
                            className="w-full rounded-lg border border-black/14 bg-white px-3 py-2.5 text-base sm:text-[13px] text-[#0e1925] placeholder:text-[#64748b] focus:border-[#0e1925] focus:outline-none"
                          />
                          <input
                            type="email"
                            aria-label="Email address (optional)"
                            maxLength={200}
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="Email (optional, for PDF floor plans)"
                            className="w-full rounded-lg border border-black/14 bg-white px-3 py-2.5 text-base sm:text-[13px] text-[#0e1925] placeholder:text-[#64748b] focus:border-[#0e1925] focus:outline-none"
                          />
                          <label className="flex cursor-pointer items-start gap-2 text-[11px] leading-snug text-[#475569]">
                            <input
                              type="checkbox"
                              checked={marketingConsent}
                              onChange={(e) => setMarketingConsent(e.target.checked)}
                              className="mt-0.5 h-4 w-4 shrink-0 accent-[#0e1925]"
                            />
                            <span>
                              I agree to SWK Properties contacting me with this shortlist under UAE PDPL ({" "}
                              <Link href="/privacy" onClick={() => setExitOpen(false)} className="underline">
                                Privacy
                              </Link>{" "}
                              ·{" "}
                              <Link href="/terms" onClick={() => setExitOpen(false)} className="underline">
                                Terms
                              </Link>
                              ).
                            </span>
                          </label>
                          {errorMsg ? (
                            <p className="text-xs text-rose-700" role="alert">
                              {errorMsg}
                            </p>
                          ) : null}
                          <button
                            type="submit"
                            disabled={sending}
                            className="w-full min-h-[42px] cursor-pointer rounded-full bg-[#0e1925] px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-white transition-all hover:bg-[#1c75ab] disabled:opacity-60"
                          >
                            {sending ? "Sending Brief Request..." : "Send Me The Brief"}
                          </button>
                        </form>

                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#546272]">
                          <Link
                            href="/off-plan"
                            onClick={() => setExitOpen(false)}
                            className="font-medium text-[#0e1925] underline underline-offset-4 hover:text-[#1c75ab]"
                          >
                            Browse Off-Plan ↗
                          </Link>
                          <button
                            type="button"
                            onClick={() => setExitOpen(false)}
                            className="cursor-pointer font-medium text-[#0e1925]/80 hover:text-[#0e1925]"
                          >
                            Close &amp; continue
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
