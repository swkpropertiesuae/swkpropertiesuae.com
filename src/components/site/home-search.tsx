"use client";

import React, { useId, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { LISTINGS, type ListingPurpose } from "@/lib/listings";
import { communities } from "@/lib/swk";
import { usePrefs } from "@/lib/prefs";

const TABS: { id: ListingPurpose; label: string }[] = [
  { id: "buy", label: "Buy" },
  { id: "rent", label: "Rent" },
  { id: "off-plan", label: "Off-Plan" },
];

const BEDS = [
  { v: "", label: "Any beds" },
  { v: "0", label: "Studio" },
  { v: "1", label: "1 bed" },
  { v: "2", label: "2 beds" },
  { v: "3", label: "3 beds" },
  { v: "4", label: "4+ beds" },
];

const BUDGETS: Record<"sale" | "rent", { v: string; label: string }[]> = {
  sale: [
    { v: "", label: "Any budget" },
    { v: "1000000", label: "Up to AED 1M" },
    { v: "2000000", label: "Up to AED 2M" },
    { v: "3500000", label: "Up to AED 3.5M" },
    { v: "5000000", label: "Up to AED 5M" },
    { v: "10000000", label: "Up to AED 10M" },
    { v: "25000000", label: "Up to AED 25M" },
  ],
  rent: [
    { v: "", label: "Any budget" },
    { v: "60000", label: "Up to AED 60K / yr" },
    { v: "100000", label: "Up to AED 100K / yr" },
    { v: "150000", label: "Up to AED 150K / yr" },
    { v: "250000", label: "Up to AED 250K / yr" },
    { v: "500000", label: "Up to AED 500K / yr" },
  ],
};

const fieldClass =
  "h-12 w-full cursor-pointer appearance-none rounded-xl border border-black/10 bg-white px-3.5 text-sm text-[#121212] outline-none transition-colors focus:border-[#121212]";

/** Homepage property search: purpose tabs, then area, beds and budget, sent to /properties as URL filters. */
export function HomeSearch() {
  const router = useRouter();
  const { trackEvent } = usePrefs();
  const id = useId();
  const [purpose, setPurpose] = useState<ListingPurpose>("buy");
  const [community, setCommunity] = useState("");
  const [beds, setBeds] = useState("");
  const [maxPrice, setMaxPrice] = useState("");

  // Only offer areas that currently have listings for the chosen purpose.
  const areas = useMemo(() => {
    const live = new Set(LISTINGS.filter((l) => l.purpose === purpose).map((l) => l.communitySlug));
    return communities.filter((c) => live.has(c.slug)).sort((a, b) => a.name.localeCompare(b.name));
  }, [purpose]);

  const budgets = BUDGETS[purpose === "rent" ? "rent" : "sale"];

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
    trackEvent("property_search", { location: "home_hero", purpose, community: community || "any", beds: beds || "any", maxPrice: maxPrice || "any" });
    router.push(`/properties?${p.toString()}`);
  };

  return (
    <form
      onSubmit={submit}
      role="search"
      aria-label="Search properties"
      className="mx-auto w-full max-w-4xl rounded-2xl border border-white/85 bg-white/86 p-3 text-left shadow-[0_18px_48px_rgba(12,56,96,0.12)] backdrop-blur-xl sm:p-4"
    >
      <div role="tablist" aria-label="What are you looking for?" className="flex gap-1 rounded-xl bg-[#f1f4f7] p-1">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={purpose === t.id}
            onClick={() => choosePurpose(t.id)}
            className={`flex-1 cursor-pointer rounded-lg px-3 py-2 text-xs font-semibold uppercase tracking-[0.14em] transition-colors ${
              purpose === t.id ? "bg-[#121212] text-white" : "text-[#525252] hover:text-[#121212]"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-[1.4fr_1fr_1fr_auto]">
        <label className="sr-only" htmlFor={`${id}-area`}>Area</label>
        <select id={`${id}-area`} value={community} onChange={(e) => setCommunity(e.target.value)} className={`${fieldClass} col-span-2 sm:col-span-1`}>
          <option value="">All areas</option>
          {areas.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>

        <label className="sr-only" htmlFor={`${id}-beds`}>Bedrooms</label>
        <select id={`${id}-beds`} value={beds} onChange={(e) => setBeds(e.target.value)} className={fieldClass}>
          {BEDS.map((b) => (
            <option key={b.v} value={b.v}>
              {b.label}
            </option>
          ))}
        </select>

        <label className="sr-only" htmlFor={`${id}-budget`}>Budget</label>
        <select id={`${id}-budget`} value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} className={fieldClass}>
          {budgets.map((b) => (
            <option key={b.v} value={b.v}>
              {b.label}
            </option>
          ))}
        </select>

        <button
          type="submit"
          className="col-span-2 sm:col-span-1 inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#121212] px-6 text-xs font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:bg-[#0e9f6e]"
        >
          <Search className="h-4 w-4" aria-hidden="true" />
          Search
        </button>
      </div>
    </form>
  );
}
