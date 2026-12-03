"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Heart, Menu, X } from "lucide-react";
import { BrandLockup } from "@/components/site/brand-lockup";
import { BracketLink } from "@/components/avenlo/bracket-button";
import { CURRENCY_RATES, type CurrencyCode, usePrefs } from "@/lib/prefs";
import { SITE, deskContact } from "@/lib/swk";
import { ARABIC_TWINS } from "@/lib/seo";
import { acquireBodyScrollLock } from "@/lib/scroll-lock";

/** English <-> Arabic switch: links to the twin page when one exists, else the other language's home. */
function LanguageSwitch({ pathname, className }: { pathname: string | null; className?: string }) {
  const isArabic = pathname === "/ar" || Boolean(pathname?.startsWith("/ar/"));
  if (isArabic) {
    const en = Object.keys(ARABIC_TWINS).find((k) => ARABIC_TWINS[k] === pathname) ?? "/";
    return (
      <Link href={en} hrefLang="en" lang="en" className={className}>
        English
      </Link>
    );
  }
  return (
    <Link href={ARABIC_TWINS[pathname ?? "/"] ?? "/ar"} hrefLang="ar" lang="ar" className={className}>
      العربية
    </Link>
  );
}

const PROPERTIES_MENU = [
  {
    href: "/off-plan",
    label: "Off-Plan Launches",
    desc: "Direct allocations from Nakheel, Sobha, Emaar, Binghatti, DAMAC, Danube, Imtiaz & Azizi",
  },
  {
    href: "/buy",
    label: "Secondary (Ready Homes)",
    desc: "Resale apartments, villas & penthouses with verified Title Deeds",
  },
  {
    href: "/properties?completion=Ready",
    label: "Handover & Ready Transfer",
    desc: "Move-in-ready homes with direct DLD Trustee transfer & keys",
  },
  {
    href: "/rent",
    label: "Leasing & Rentals",
    desc: "Annual Dubai leasing with Ejari registration and handover checks",
  },
  {
    href: "/properties?type=Office",
    label: "Commercial Spaces",
    desc: "Fitted offices and executive floors along Sheikh Zayed Road & Business Bay",
  },
  {
    href: "/properties",
    label: "All Properties & Map Search",
    desc: "Filter the full UAE portfolio by community, budget, area, or map pin",
  },
];

const TOP_NAV = [
  { href: "/developers", label: "Developers" },
  { href: "/services", label: "Services" },
  { href: "/about", label: "About" },
];

const PAGES_COLUMNS = [
  {
    heading: "Properties",
    links: [
      { href: "/", label: "Home" },
      { href: "/off-plan", label: "Off-Plan Launches" },
      { href: "/buy", label: "Secondary Market" },
      { href: "/properties?completion=Ready", label: "Handover & Ready" },
      { href: "/rent", label: "Leasing & Rentals" },
      { href: "/properties?type=Office", label: "Commercial Spaces" },
      { href: "/list-your-property", label: "List Your Property" },
    ],
  },
  {
    heading: "Market & Advice",
    links: [
      { href: "/developers", label: "Master Developers" },
      { href: "/communities", label: "Dubai Communities" },
      { href: "/services", label: "Advisory Services" },
      { href: "/agents", label: "Our Advisory Team" },
      { href: "/insights", label: "Market Briefings" },
      { href: "/guides", label: "Dubai Buyer Guides" },
    ],
  },
  {
    heading: "Tools & Firm",
    links: [
      { href: "/calculators", label: "Mortgage & DLD Calculator" },
      { href: "/about", label: "About SWK Properties" },
      { href: "/faq", label: "FAQ" },
      { href: "/contact", label: "Contact & Office" },
      { href: "/privacy", label: "Privacy Policy" },
      { href: "/terms", label: "Terms & Disclosures" },
    ],
  },
];

export function SiteHeader() {
  const pathname = usePathname();
  const {
    currency,
    setCurrency,
    areaUnit,
    setAreaUnit,
    savedSlugs,
    compareSlugs,
    setDrawerOpen,
    trackEvent,
  } = usePrefs();

  const [navUi, setNavUi] = useState<{
    pathname: string;
    openMenu: "properties" | "pages" | null;
    mobileOpen: boolean;
  }>({ pathname, openMenu: null, mobileOpen: false });
  const [scrolled, setScrolled] = useState(false);
  const navRef = useRef<HTMLDivElement>(null);

  const openMenu = navUi.pathname === pathname ? navUi.openMenu : null;
  const mobileOpen = navUi.pathname === pathname ? navUi.mobileOpen : false;

  const setOpenMenu = (
    value:
      | "properties"
      | "pages"
      | null
      | ((prev: "properties" | "pages" | null) => "properties" | "pages" | null),
  ) => {
    setNavUi((curr) => {
      const currentMenu = curr.pathname === pathname ? curr.openMenu : null;
      const currentMobile = curr.pathname === pathname ? curr.mobileOpen : false;
      const nextMenu = typeof value === "function" ? value(currentMenu) : value;
      return { pathname, openMenu: nextMenu, mobileOpen: currentMobile };
    });
  };

  const setMobileOpen = (value: boolean | ((prev: boolean) => boolean)) => {
    setNavUi((curr) => {
      const currentMenu = curr.pathname === pathname ? curr.openMenu : null;
      const currentMobile = curr.pathname === pathname ? curr.mobileOpen : false;
      const nextMobile = typeof value === "function" ? value(currentMobile) : value;
      return { pathname, openMenu: currentMenu, mobileOpen: nextMobile };
    });
  };

  const isActive = (href: string) => {
    if (href.includes("?")) return false;
    return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
  };

  const propertiesActive =
    pathname.startsWith("/properties") ||
    pathname.startsWith("/off-plan") ||
    pathname.startsWith("/buy") ||
    pathname.startsWith("/rent");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setNavUi((curr) => ({ ...curr, openMenu: null }));
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setNavUi((curr) => ({ ...curr, openMenu: null, mobileOpen: false }));
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClickOutside);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    return acquireBodyScrollLock();
  }, [mobileOpen]);

  const shortlistCount = new Set([...savedSlugs, ...compareSlugs]).size;

  const handleDesktopNavBlur = (e: React.FocusEvent<HTMLDivElement>) => {
    if (!openMenu) return;
    if (navRef.current && !navRef.current.contains(e.relatedTarget as Node | null)) {
      setOpenMenu(null);
    }
  };

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-all duration-300 ${
        scrolled || mobileOpen
          ? "bg-white/88 backdrop-blur-2xl border-b border-black/[0.08] shadow-[0_12px_36px_rgba(12,56,96,0.08)]"
          : "bg-white/65 backdrop-blur-xl border-b border-white/60"
      }`}
    >
      <div className="mx-auto flex h-[88px] sm:h-[96px] max-w-[1260px] items-center justify-between gap-4 px-4 sm:px-8">
        {/* Left: SWK Properties brand lockup */}
        <Link
          href="/"
          className="group flex shrink-0 items-center rounded-2xl px-2 py-1.5 transition-colors duration-200 hover:bg-white/75 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0e1925]"
          aria-label="SWK Properties — Home"
        >
          <BrandLockup priority className="text-[13px] sm:text-[15.5px] lg:text-[14px] xl:text-[16px]" />
        </Link>

        {/* Center-Right: Architectural Navigation */}
        <div
          ref={navRef}
          onBlur={handleDesktopNavBlur}
          className="hidden lg:flex items-center gap-3 xl:gap-8"
        >
          <nav aria-label="Primary navigation" className="flex items-center gap-1 xl:gap-7">
            {/* "+ PROPERTIES" Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setOpenMenu((m) => (m === "properties" ? null : "properties"))}
                aria-expanded={openMenu === "properties"}
                aria-controls="swk-properties-panel"
                className={`group inline-flex cursor-pointer items-center gap-1.5 rounded-full px-2.5 xl:px-3 py-2 text-[12px] font-medium uppercase tracking-[0.1em] xl:tracking-[0.12em] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#0c233a]/[0.07] ${
                  openMenu === "properties" || propertiesActive
                    ? "bg-[#0c233a]/[0.06] text-[#0e1925]"
                    : "text-[#0e1925]/82 hover:text-[#0e1925]"
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`text-[13px] font-light transition-transform duration-200 ${
                    openMenu === "properties"
                      ? "rotate-45 text-[#1c75ab]"
                      : propertiesActive
                        ? "text-[#1c75ab]"
                        : "text-[#546272] group-hover:rotate-90"
                  }`}
                >
                  +
                </span>
                <span>Properties</span>
              </button>

              {openMenu === "properties" ? (
                <div
                  id="swk-properties-panel"
                  className="absolute left-0 top-[calc(100%+22px)] z-50 w-[640px] max-w-[calc(100vw-2rem)] rounded-2xl border border-black/[0.08] bg-white p-6 shadow-[0_24px_60px_rgba(14,25,37,0.14)]"
                >
                  <div className="mb-4 flex items-center justify-between border-b border-black/[0.06] pb-3">
                    <span className="text-[10px] font-medium uppercase tracking-[0.22em] text-[#546272]">
                      UAE PROPERTY PORTFOLIO
                    </span>
                    <Link
                      href="/list-your-property"
                      onClick={() => setOpenMenu(null)}
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-[#1c75ab] hover:underline"
                    >
                      <span>List Your Property</span>
                      <ArrowUpRight className="h-3 w-3" />
                    </Link>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    {PROPERTIES_MENU.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setOpenMenu(null)}
                        className="group rounded-xl border border-transparent bg-[#f4f8fb] p-4 transition-all hover:border-black/15 hover:bg-white hover:shadow-sm"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-medium tracking-[-0.015em] text-[#0e1925] group-hover:text-[#1c75ab]">
                            {item.label}
                          </span>
                          <ArrowUpRight className="h-3.5 w-3.5 text-[#546272] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#0e1925]" />
                        </div>
                        <p className="mt-1.5 text-[11.5px] leading-snug text-[#475569]">
                          {item.desc}
                        </p>
                      </Link>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>

            {/* + DEVELOPERS, + SERVICES, + ABOUT */}
            {TOP_NAV.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpenMenu(null)}
                  aria-current={active ? "page" : undefined}
                  className={`group inline-flex items-center gap-1.5 rounded-full px-2.5 xl:px-3 py-2 text-[12px] font-medium uppercase tracking-[0.1em] xl:tracking-[0.12em] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#0c233a]/[0.07] ${
                    active ? "bg-[#0c233a]/[0.06] text-[#0e1925]" : "text-[#0e1925]/82 hover:text-[#0e1925]"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`text-[13px] font-light transition-transform duration-200 group-hover:rotate-90 ${
                      active ? "text-[#1c75ab]" : "text-[#546272]"
                    }`}
                  >
                    +
                  </span>
                  <span>{item.label}</span>
                </Link>
              );
            })}

            {/* "+ PAGES" 3-Column Mega Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setOpenMenu((m) => (m === "pages" ? null : "pages"))}
                aria-expanded={openMenu === "pages"}
                aria-controls="swk-pages-panel"
                className={`group inline-flex cursor-pointer items-center gap-1.5 rounded-full px-2.5 xl:px-3 py-2 text-[12px] font-medium uppercase tracking-[0.1em] xl:tracking-[0.12em] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#0c233a]/[0.07] ${
                  openMenu === "pages" ? "bg-[#0c233a]/[0.06] text-[#0e1925]" : "text-[#0e1925]/82 hover:text-[#0e1925]"
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`text-[13px] font-light transition-transform duration-200 ${
                    openMenu === "pages" ? "rotate-45 text-[#0e1925]" : "text-[#546272]"
                  }`}
                >
                  +
                </span>
                <span>Pages</span>
              </button>

              {openMenu === "pages" ? (
                <div
                  id="swk-pages-panel"
                  className="absolute right-0 top-[calc(100%+22px)] z-50 w-[680px] max-w-[calc(100vw-2rem)] rounded-2xl border border-black/[0.08] bg-white p-8 shadow-[0_24px_60px_rgba(14,25,37,0.14)]"
                >
                  <div className="grid grid-cols-3 gap-x-10 gap-y-5">
                    {PAGES_COLUMNS.map((col) => (
                      <div key={col.heading}>
                        <p className="mb-3.5 text-[10px] font-medium uppercase tracking-[0.22em] text-[#546272]">
                          {col.heading}
                        </p>
                        <ul className="space-y-2.5">
                          {col.links.map((lnk) => (
                            <li key={lnk.href}>
                              <Link
                                href={lnk.href}
                                onClick={() => setOpenMenu(null)}
                                className={`block text-[14px] tracking-[-0.015em] transition-colors ${
                                  isActive(lnk.href)
                                    ? "font-medium text-[#0e1925]"
                                    : "text-[#44515f] hover:text-[#0e1925]"
                                }`}
                              >
                                {lnk.label}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>

                  {/* Utility Footer inside Mega Panel */}
                  <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-black/[0.08] pt-5 text-xs">
                    <div className="flex items-center gap-2.5">
                      <label className="sr-only" htmlFor="header-currency">
                        Display currency
                      </label>
                      <select
                        id="header-currency"
                        value={currency}
                        onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                        className="rounded-lg border border-black/10 bg-[#f4f8fb] px-2.5 py-1.5 text-xs font-medium text-[#0e1925] focus:border-[#0e1925] focus:outline-none"
                      >
                        {(Object.keys(CURRENCY_RATES) as CurrencyCode[]).map((code) => (
                          <option key={code} value={code}>
                            {code}
                          </option>
                        ))}
                      </select>

                      <button
                        type="button"
                        onClick={() => setAreaUnit(areaUnit === "sqft" ? "sqm" : "sqft")}
                        className="cursor-pointer rounded-lg border border-black/10 bg-[#f4f8fb] px-2.5 py-1.5 text-xs font-medium text-[#0e1925] hover:bg-[#e4ecf3]"
                      >
                        {areaUnit === "sqft" ? "sq ft" : "sq m"}
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setOpenMenu(null);
                          setDrawerOpen(true);
                        }}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-black/10 bg-[#f4f8fb] px-2.5 py-1.5 text-xs font-medium text-[#0e1925] hover:bg-[#e4ecf3]"
                      >
                        <Heart className="h-3.5 w-3.5" />
                        <span>Shortlist ({shortlistCount})</span>
                      </button>
                    </div>

                    <span className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#546272]">
                      RERA ORN {SITE.reraOrn}
                    </span>
                  </div>
                </div>
              ) : null}
            </div>
          </nav>

          <LanguageSwitch
            pathname={pathname}
            className="inline-flex min-h-[40px] items-center px-1 text-sm font-medium text-[#0e1925] hover:text-[#1c75ab]"
          />

          {/* Right Corner-Bracketed Primary CTA */}
          <BracketLink href="/contact" variant="light" size="sm">
            Book a Call
          </BracketLink>
        </div>

        {/* Mobile Actions */}
        <div className="flex items-center gap-2.5 lg:hidden">
          <LanguageSwitch
            pathname={pathname}
            className="inline-flex min-h-[44px] items-center px-1.5 text-sm font-medium text-[#0e1925]"
          />
          <BracketLink href="/contact" variant="light" size="sm" className="hidden sm:inline-flex">
            Book a Call
          </BracketLink>
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-expanded={mobileOpen}
            aria-controls="swk-mobile-drawer"
            aria-label="Toggle navigation menu"
            className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border border-black/10 bg-[#f4f8fb] text-[#0e1925]"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer + Backdrop */}
      {mobileOpen ? (
        <>
          <div
            aria-hidden="true"
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 top-[88px] sm:top-[96px] z-40 bg-[#0e1925]/35 backdrop-blur-[2px] lg:hidden"
          />
          <div
            id="swk-mobile-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Site navigation"
            className="relative z-50 lg:hidden max-h-[calc(100dvh-88px)] sm:max-h-[calc(100dvh-96px)] overflow-y-auto overscroll-contain border-t border-black/[0.08] bg-white px-4 py-6 shadow-xl"
          >
            <p className="mb-2.5 text-[10px] font-medium uppercase tracking-[0.22em] text-[#546272]">
              Properties
            </p>
            <div className="grid grid-cols-2 gap-2">
              {[
                { href: "/off-plan", label: "Off-Plan" },
                { href: "/buy", label: "Secondary" },
                { href: "/properties?completion=Ready", label: "Handover" },
                { href: "/rent", label: "Leasing" },
                { href: "/properties?type=Office", label: "Commercial" },
                { href: "/properties", label: "All Properties" },
              ].map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex min-h-[44px] items-center justify-between rounded-xl px-3.5 py-2 text-sm font-medium transition-colors ${
                    isActive(item.href)
                      ? "bg-[#0e1925] text-white"
                      : "bg-[#f4f8fb] text-[#0e1925] hover:bg-[#e4ecf3]"
                  }`}
                >
                  <span>{item.label}</span>
                  <span className="text-xs opacity-60">→</span>
                </Link>
              ))}
            </div>

            <p className="mt-5 mb-2.5 text-[10px] font-medium uppercase tracking-[0.22em] text-[#546272]">
              Explore
            </p>
            <div className="grid grid-cols-2 gap-2">
              {[
                { href: "/developers", label: "Developers" },
                { href: "/services", label: "Services" },
                { href: "/about", label: "About SWK" },
                { href: "/communities", label: "Communities" },
                { href: "/agents", label: "Our Team" },
                { href: "/calculators", label: "Calculators" },
                { href: "/insights", label: "Briefings" },
                { href: "/contact", label: "Contact" },
              ].map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex min-h-[44px] items-center justify-between rounded-xl px-3.5 py-2 text-sm font-medium transition-colors ${
                    isActive(item.href)
                      ? "bg-[#0e1925] text-white"
                      : "bg-[#f4f8fb] text-[#0e1925] hover:bg-[#e4ecf3]"
                  }`}
                >
                  <span>{item.label}</span>
                  <span className="text-xs opacity-60">→</span>
                </Link>
              ))}
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-black/[0.08] pt-4">
              <div className="flex items-center gap-2">
                <select
                  aria-label="Select display currency"
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                  className="min-h-[44px] rounded-lg border border-black/10 bg-[#f4f8fb] px-3 py-2 text-xs font-medium text-[#0e1925]"
                >
                  {(Object.keys(CURRENCY_RATES) as CurrencyCode[]).map((code) => (
                    <option key={code} value={code}>
                      {code}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  aria-label={`Switch area unit to ${areaUnit === "sqft" ? "square metres" : "square feet"}`}
                  onClick={() => setAreaUnit(areaUnit === "sqft" ? "sqm" : "sqft")}
                  className="min-h-[44px] cursor-pointer rounded-lg border border-black/10 bg-[#f4f8fb] px-3.5 py-2 text-xs font-medium text-[#0e1925]"
                >
                  {areaUnit === "sqft" ? "sq ft" : "sq m"}
                </button>
                <button
                  type="button"
                  aria-label={`Open shortlist (${shortlistCount} saved)`}
                  onClick={() => {
                    setMobileOpen(false);
                    setDrawerOpen(true);
                  }}
                  className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-lg border border-black/10 bg-[#f4f8fb] px-3.5 py-2 text-xs font-medium text-[#0e1925]"
                >
                  <Heart className="h-3.5 w-3.5" />
                  <span>{shortlistCount}</span>
                </button>
              </div>
              <div className="flex flex-col items-end gap-1.5 text-right">
                {(["sales", "general"] as const).map((k) => {
                  const d = deskContact(k);
                  return (
                    <a
                      key={k}
                      href={`tel:${d.phoneRaw}`}
                      onClick={() => trackEvent("phone_click", { location: "mobile_menu", desk: k })}
                      className="inline-flex min-h-[36px] items-center text-xs font-medium text-[#0e1925] underline underline-offset-4"
                    >
                      <span className="mr-1 font-normal text-[#4a5768] no-underline">
                        {k === "sales" ? "Sales:" : "Leasing:"}
                      </span>
                      {d.phone}
                    </a>
                  );
                })}
              </div>
            </div>
          </div>
        </>
      ) : null}
    </header>
  );
}
