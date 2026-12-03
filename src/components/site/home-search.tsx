"use client";

import React, { useId, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, Search } from "lucide-react";
import { LISTINGS, type ListingPurpose } from "@/lib/listings";
import { communities } from "@/lib/swk";
import { usePrefs } from "@/lib/prefs";

type Locale = "en" | "ar";

const SALE_STEPS = ["1000000", "2000000", "3500000", "5000000", "10000000", "25000000"];
const RENT_STEPS = ["60000", "100000", "150000", "250000", "500000"];

const T = {
  en: {
    tabs: { buy: "Buy", rent: "Rent", "off-plan": "Off-Plan" } as Record<ListingPurpose, string>,
    tablist: "What are you looking for?",
    form: "Search properties",
    area: "Area",
    allAreas: "All areas",
    bedsLabel: "Bedrooms",
    beds: ["Any beds", "Studio", "1 bed", "2 beds", "3 beds", "4+ beds"],
    budgetLabel: "Budget",
    anyBudget: "Any budget",
    upTo: (v: string, rent: boolean) =>
      `Up to AED ${Number(v) >= 1e6 ? `${Number(v) / 1e6}M` : `${Number(v) / 1e3}K`}${rent ? " / yr" : ""}`,
    search: "Search",
  },
  ar: {
    tabs: { buy: "شراء", rent: "إيجار", "off-plan": "على الخارطة" } as Record<ListingPurpose, string>,
    tablist: "عمّ تبحث؟",
    form: "ابحث عن عقار",
    area: "المنطقة",
    allAreas: "جميع المناطق",
    bedsLabel: "غرف النوم",
    beds: ["أي عدد غرف", "استوديو", "غرفة واحدة", "غرفتان", "3 غرف", "4 غرف أو أكثر"],
    budgetLabel: "الميزانية",
    anyBudget: "أي ميزانية",
    upTo: (v: string, rent: boolean) =>
      `حتى ${Number(v) >= 1e6 ? `${Number(v) / 1e6} مليون` : `${Number(v) / 1e3} ألف`} درهم${rent ? " سنويًا" : ""}`,
    search: "بحث",
  },
};

const BED_VALUES = ["", "0", "1", "2", "3", "4"];

const fieldClass =
  "h-12 w-full cursor-pointer appearance-none rounded-xl border border-black/12 bg-white ps-3.5 pe-9 text-base sm:text-sm text-[#0e1925] outline-none transition-colors focus:border-[#0e1925]";

export function HomeSearch({ locale = "en" }: { locale?: Locale }) {
  const t = T[locale];
  const router = useRouter();
  const { trackEvent } = usePrefs();
  const id = useId();
  const [purpose, setPurpose] = useState<ListingPurpose>("buy");
  const [community, setCommunity] = useState("");
  const [beds, setBeds] = useState("");
  const [maxPrice, setMaxPrice] = useState("");

  const areas = useMemo(() => {
    const live = new Set(LISTINGS.filter((l) => l.purpose === purpose).map((l) => l.communitySlug));
    return communities.filter((c) => live.has(c.slug)).sort((a, b) => a.name.localeCompare(b.name));
  }, [purpose]);

  const isRent = purpose === "rent";
  const budgets = [
    { v: "", label: t.anyBudget },
    ...(isRent ? RENT_STEPS : SALE_STEPS).map((v) => ({ v, label: t.upTo(v, isRent) })),
  ];
  const TABS = (["buy", "rent", "off-plan"] as ListingPurpose[]).map((tabId) => ({
    id: tabId,
    label: t.tabs[tabId],
  }));
  const BEDS = BED_VALUES.map((v, i) => ({ v, label: t.beds[i] }));

  const choosePurpose = (p: ListingPurpose) => {
    setPurpose(p);
    setCommunity("");
    setMaxPrice("");
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const p = new URLSearchParams({ purpose });
    if (community) p.set("community", community);
    if (beds) p.set("beds", beds);
    if (maxPrice) p.set("maxPrice", maxPrice);
    trackEvent("property_search", {
      location: "home_hero",
      purpose,
      community: community || "any",
      beds: beds || "any",
      maxPrice: maxPrice || "any",
    });
    router.push(`/properties?${p.toString()}`);
  };

  return (
    <form
      onSubmit={submit}
      role="search"
      aria-label={t.form}
      className="mx-auto w-full max-w-4xl rounded-2xl border border-white/85 bg-white/90 p-3 text-start shadow-[0_18px_48px_rgba(12,56,96,0.12)] backdrop-blur-xl sm:p-4"
    >
      <div role="tablist" aria-label={t.tablist} className="flex gap-1 rounded-xl bg-[#eef3f8] p-1">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            id={`${id}-tab-${tab.id}`}
            type="button"
            role="tab"
            aria-selected={purpose === tab.id}
            aria-controls={`${id}-search-fields`}
            onClick={() => choosePurpose(tab.id)}
            className={`flex-1 min-h-[40px] cursor-pointer rounded-lg px-3 py-2 text-xs font-semibold uppercase tracking-[0.14em] transition-colors ${
              purpose === tab.id ? "bg-[#0e1925] text-white" : "text-[#4a5768] hover:text-[#0e1925]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div
        id={`${id}-search-fields`}
        role="tabpanel"
        aria-labelledby={`${id}-tab-${purpose}`}
        className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-[1.4fr_1fr_1fr_auto]"
      >
        <div className="relative col-span-2 sm:col-span-1">
          <label className="sr-only" htmlFor={`${id}-area`}>
            {t.area}
          </label>
          <select
            id={`${id}-area`}
            value={community}
            onChange={(e) => setCommunity(e.target.value)}
            className={fieldClass}
          >
            <option value="">{t.allAreas}</option>
            {areas.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
          <ChevronDown
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 end-3 h-4 w-4 -translate-y-1/2 text-[#4a5768]"
          />
        </div>

        <div className="relative">
          <label className="sr-only" htmlFor={`${id}-beds`}>
            {t.bedsLabel}
          </label>
          <select
            id={`${id}-beds`}
            value={beds}
            onChange={(e) => setBeds(e.target.value)}
            className={fieldClass}
          >
            {BEDS.map((b) => (
              <option key={b.v} value={b.v}>
                {b.label}
              </option>
            ))}
          </select>
          <ChevronDown
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 end-3 h-4 w-4 -translate-y-1/2 text-[#4a5768]"
          />
        </div>

        <div className="relative">
          <label className="sr-only" htmlFor={`${id}-budget`}>
            {t.budgetLabel}
          </label>
          <select
            id={`${id}-budget`}
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            className={fieldClass}
          >
            {budgets.map((b) => (
              <option key={b.v} value={b.v}>
                {b.label}
              </option>
            ))}
          </select>
          <ChevronDown
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 end-3 h-4 w-4 -translate-y-1/2 text-[#4a5768]"
          />
        </div>

        <button
          type="submit"
          className="col-span-2 sm:col-span-1 inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#0e1925] px-6 text-xs font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:bg-[#1c75ab]"
        >
          <Search className="h-4 w-4" aria-hidden="true" />
          {t.search}
        </button>
      </div>
    </form>
  );
}
