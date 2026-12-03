"use client";

import React, { Suspense, useEffect, useId, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Bookmark,
  Grid2x2,
  Map as MapIcon,
  Search,
  Share2,
  SlidersHorizontal,
  X,
} from "lucide-react";
import {
  LISTINGS,
  type FurnishedState,
  type ListingPurpose,
  type PropertyType,
} from "@/lib/listings";
import { communities } from "@/lib/swk";
import { usePrefs } from "@/lib/prefs";
import { acquireBodyScrollLock } from "@/lib/scroll-lock";
import { PropertyCard } from "@/components/site/property-card";
import { ListingsMap } from "@/components/site/listings-map";
import { SearchAlertPanel } from "@/components/site/search-alert-panel";
import { ListingDisclaimer } from "@/components/site/listing-disclaimer";
import { AvenloPageHeader } from "@/components/avenlo/page-header";
import { SmartSearchBar } from "@/components/investor/smart-search-bar";
import { communityPricing } from "@/lib/investor";
import { CtaBanner } from "@/components/avenlo/motion";

const QUICK_PILLS = [
  { id: "all", label: "All" },
  { id: "buy", label: "Secondary / Buy" },
  { id: "ready", label: "Handover & Ready" },
  { id: "rent", label: "Leasing" },
  { id: "off-plan", label: "Off-Plan" },
  { id: "Office", label: "Commercial Spaces" },
  { id: "Apartment", label: "Apartments" },
  { id: "Villa", label: "Villas" },
  { id: "Townhouse", label: "Townhouses" },
  { id: "Penthouse", label: "Penthouses" },
  { id: "Duplex", label: "Duplexes" },
] as const;

type QuickPillId = (typeof QUICK_PILLS)[number]["id"];

const VALID_PURPOSES = new Set<ListingPurpose>(["buy", "rent", "off-plan"]);
const VALID_COMPLETIONS = new Set<"Ready" | "Off-Plan">(["Ready", "Off-Plan"]);
const VALID_TYPES = new Set<PropertyType>(["Apartment", "Villa", "Townhouse", "Penthouse", "Duplex", "Office"]);
const VALID_SORTS = new Set(["featured", "price-asc", "price-desc", "area-desc", "yield"]);
const VALID_ZONES = new Set(["central", "coastal", "green-suburban", "creek-east"]);
const VALID_FURNISHED = new Set<FurnishedState>(["Furnished", "Partly furnished", "Unfurnished"]);
const VALID_BEDS = new Set(["0", "1", "2", "3", "4"]);
const VALID_BATHS = new Set(["1", "2", "3", "4"]);
type MapZone = "" | "central" | "coastal" | "green-suburban" | "creek-east";

const DEVELOPER_NAMES = Array.from(new Set(LISTINGS.map((l) => l.developer))).sort();
const VIEW_OPTIONS = Array.from(new Set(LISTINGS.flatMap((l) => l.views))).sort();
const FEATURE_OPTIONS = Array.from(new Set(LISTINGS.flatMap((l) => l.features))).sort();
const VALID_COMMUNITIES = new Set(communities.map((c) => c.slug));
const VALID_DEVS = new Set(DEVELOPER_NAMES);
const VALID_VIEWS = new Set(VIEW_OPTIONS);
const VALID_FEATURES = new Set(FEATURE_OPTIONS);

const SALE_BUDGETS = [
  { v: "500000", label: "Up to AED 500K" },
  { v: "1000000", label: "Up to AED 1M" },
  { v: "2000000", label: "Up to AED 2M" },
  { v: "5000000", label: "Up to AED 5M" },
  { v: "10000000", label: "Up to AED 10M" },
  { v: "25000000", label: "Up to AED 25M" },
];

const RENT_BUDGETS = [
  { v: "60000", label: "Up to AED 60K / yr" },
  { v: "100000", label: "Up to AED 100K / yr" },
  { v: "150000", label: "Up to AED 150K / yr" },
  { v: "250000", label: "Up to AED 250K / yr" },
  { v: "500000", label: "Up to AED 500K / yr" },
];

function parseZone(v: string | null): MapZone {
  return v && VALID_ZONES.has(v) ? (v as MapZone) : "";
}
function parsePurpose(v: string | null): "" | ListingPurpose {
  return v && VALID_PURPOSES.has(v as ListingPurpose) ? (v as ListingPurpose) : "";
}
function parseCompletion(v: string | null): "" | "Ready" | "Off-Plan" {
  return v && VALID_COMPLETIONS.has(v as "Ready" | "Off-Plan") ? (v as "Ready" | "Off-Plan") : "";
}
function parseType(v: string | null): "" | PropertyType {
  return v && VALID_TYPES.has(v as PropertyType) ? (v as PropertyType) : "";
}
function parseSort(v: string | null): string {
  return v && VALID_SORTS.has(v) ? v : "featured";
}
function parseBeds(v: string | null): string {
  return v && VALID_BEDS.has(v) ? v : "";
}
function parseBaths(v: string | null): string {
  return v && VALID_BATHS.has(v) ? v : "";
}
function parseFurnished(v: string | null): "" | FurnishedState {
  return v && VALID_FURNISHED.has(v as FurnishedState) ? (v as FurnishedState) : "";
}
function parsePositiveNumStr(v: string | null): string {
  if (!v) return "";
  const n = Number(v);
  return Number.isFinite(n) && n > 0 && n <= 1_000_000_000 ? String(Math.round(n)) : "";
}

const YIELD_BY_COMMUNITY = new Map<string, number>();
function estYield(slug: string): number {
  if (!YIELD_BY_COMMUNITY.has(slug)) {
    const y = communityPricing(slug).grossYieldPct;
    YIELD_BY_COMMUNITY.set(slug, Number.isFinite(y) ? y : 0);
  }
  return YIELD_BY_COMMUNITY.get(slug) ?? 0;
}

function PropertiesExplorer() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { notify, trackEvent } = usePrefs();
  const drawerUid = useId();

  const [query, setQuery] = useState((searchParams.get("q") || "").slice(0, 120));
  const [purpose, setPurpose] = useState<"" | ListingPurpose>(() => parsePurpose(searchParams.get("purpose")));
  const [completion, setCompletion] = useState<"" | "Ready" | "Off-Plan">(() =>
    parseCompletion(searchParams.get("completion")),
  );
  const [propertyType, setPropertyType] = useState<"" | PropertyType>(() => parseType(searchParams.get("type")));
  const [community, setCommunity] = useState(() => {
    const c = searchParams.get("community") || "";
    return VALID_COMMUNITIES.has(c) ? c : "";
  });
  const [bedrooms, setBedrooms] = useState(() => parseBeds(searchParams.get("beds")));
  const [maxPrice, setMaxPrice] = useState(() => parsePositiveNumStr(searchParams.get("maxPrice")));
  const [sortBy, setSortBy] = useState(() => parseSort(searchParams.get("sort")));
  const [viewMode, setViewMode] = useState<"grid" | "map">("grid");
  const [alertOpen, setAlertOpen] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);

  // Advanced drawer filters — synced to URL query params too
  const [developer, setDeveloper] = useState(() => {
    const d = searchParams.get("dev") || "";
    return VALID_DEVS.has(d) ? d : "";
  });
  const [minBaths, setMinBaths] = useState(() => parseBaths(searchParams.get("baths")));
  const [furnished, setFurnished] = useState<"" | FurnishedState>(() =>
    parseFurnished(searchParams.get("furnished")),
  );
  const [nearMetroOnly, setNearMetroOnly] = useState(() => searchParams.get("metro") === "1");
  const [petFriendlyOnly, setPetFriendlyOnly] = useState(() => searchParams.get("pets") === "1");
  const [maxServiceCharge, setMaxServiceCharge] = useState(() =>
    parsePositiveNumStr(searchParams.get("maxSc")),
  );
  const [selectedView, setSelectedView] = useState(() => {
    const v = searchParams.get("view") || "";
    return VALID_VIEWS.has(v) ? v : "";
  });
  const [selectedFeature, setSelectedFeature] = useState(() => {
    const f = searchParams.get("feature") || "";
    return VALID_FEATURES.has(f) ? f : "";
  });
  const [mapZone, setMapZone] = useState<MapZone>(() => parseZone(searchParams.get("zone")));
  const [postHandoverOnly, setPostHandoverOnly] = useState(
    () => searchParams.get("plan") === "post-handover",
  );

  const spKey = searchParams.toString();
  const urlJustChanged = useRef(false);
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    const sp = new URLSearchParams(spKey);
    urlJustChanged.current = true;

    const nextQ = (sp.get("q") || "").slice(0, 120);
    const nextPurpose = parsePurpose(sp.get("purpose"));
    const nextComp = parseCompletion(sp.get("completion"));
    const nextType = parseType(sp.get("type"));
    const rawComm = sp.get("community") || "";
    const nextComm = VALID_COMMUNITIES.has(rawComm) ? rawComm : "";
    const nextBeds = parseBeds(sp.get("beds"));
    const nextMaxPrice = parsePositiveNumStr(sp.get("maxPrice"));
    const nextSort = parseSort(sp.get("sort"));
    const nextZone = parseZone(sp.get("zone"));
    const nextPost = sp.get("plan") === "post-handover";
    const rawDev = sp.get("dev") || "";
    const nextDev = VALID_DEVS.has(rawDev) ? rawDev : "";
    const nextBaths = parseBaths(sp.get("baths"));
    const nextFurnished = parseFurnished(sp.get("furnished"));
    const nextMetro = sp.get("metro") === "1";
    const nextPets = sp.get("pets") === "1";
    const nextMaxSc = parsePositiveNumStr(sp.get("maxSc"));
    const rawView = sp.get("view") || "";
    const nextView = VALID_VIEWS.has(rawView) ? rawView : "";
    const rawFeature = sp.get("feature") || "";
    const nextFeature = VALID_FEATURES.has(rawFeature) ? rawFeature : "";

    setQuery((p) => (p === nextQ ? p : nextQ));
    setPurpose((p) => (p === nextPurpose ? p : nextPurpose));
    setCompletion((p) => (p === nextComp ? p : nextComp));
    setPropertyType((p) => (p === nextType ? p : nextType));
    setCommunity((p) => (p === nextComm ? p : nextComm));
    setBedrooms((p) => (p === nextBeds ? p : nextBeds));
    setMaxPrice((p) => (p === nextMaxPrice ? p : nextMaxPrice));
    setSortBy((p) => (p === nextSort ? p : nextSort));
    setMapZone((p) => (p === nextZone ? p : nextZone));
    setPostHandoverOnly((p) => (p === nextPost ? p : nextPost));
    setDeveloper((p) => (p === nextDev ? p : nextDev));
    setMinBaths((p) => (p === nextBaths ? p : nextBaths));
    setFurnished((p) => (p === nextFurnished ? p : nextFurnished));
    setNearMetroOnly((p) => (p === nextMetro ? p : nextMetro));
    setPetFriendlyOnly((p) => (p === nextPets ? p : nextPets));
    setMaxServiceCharge((p) => (p === nextMaxSc ? p : nextMaxSc));
    setSelectedView((p) => (p === nextView ? p : nextView));
    setSelectedFeature((p) => (p === nextFeature ? p : nextFeature));
  }, [spKey]);
  /* eslint-enable react-hooks/set-state-in-effect */

  // Ref-counted body scroll lock + Escape close for advanced filter drawer
  useEffect(() => {
    if (!filtersOpen) return;
    const release = acquireBodyScrollLock();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setFiltersOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      release();
      window.removeEventListener("keydown", onKey);
    };
  }, [filtersOpen]);

  const activePill: QuickPillId = useMemo(() => {
    if (completion === "Ready" && !purpose && !propertyType) return "ready";
    if (purpose) return purpose;
    if (
      propertyType === "Office" ||
      propertyType === "Apartment" ||
      propertyType === "Villa" ||
      propertyType === "Townhouse" ||
      propertyType === "Penthouse" ||
      propertyType === "Duplex"
    ) {
      return propertyType;
    }
    return "all";
  }, [purpose, propertyType, completion]);

  const applyQuickPill = (id: QuickPillId) => {
    if (id === "all") {
      setPurpose("");
      setCompletion("");
      setPropertyType("");
    } else if (id === "ready") {
      setPurpose("");
      setCompletion("Ready");
      setPropertyType("");
    } else if (id === "buy" || id === "rent" || id === "off-plan") {
      if (id === "rent" && Number(maxPrice) > 500_000) setMaxPrice("");
      if (id !== "rent" && maxPrice && Number(maxPrice) < 500_000) setMaxPrice("");
      setPurpose(id);
      setCompletion("");
      setPropertyType("");
    } else {
      setPurpose("");
      setCompletion("");
      setPropertyType(id);
    }
  };

  // Sync ALL filter state to URL params while preserving attribution params
  useEffect(() => {
    if (urlJustChanged.current) {
      urlJustChanged.current = false;
      return;
    }
    const p = new URLSearchParams();
    for (const [k, v] of new URLSearchParams(spKey).entries()) {
      if (k.startsWith("utm_") || k === "gclid" || k === "fbclid" || k === "msclkid") {
        p.set(k, v);
      }
    }
    if (query.trim()) p.set("q", query.trim());
    if (purpose) p.set("purpose", purpose);
    if (completion) p.set("completion", completion);
    if (propertyType) p.set("type", propertyType);
    if (community) p.set("community", community);
    if (bedrooms) p.set("beds", bedrooms);
    if (maxPrice) p.set("maxPrice", maxPrice);
    if (sortBy && sortBy !== "featured") p.set("sort", sortBy);
    if (mapZone) p.set("zone", mapZone);
    if (postHandoverOnly) p.set("plan", "post-handover");
    if (developer) p.set("dev", developer);
    if (minBaths) p.set("baths", minBaths);
    if (furnished) p.set("furnished", furnished);
    if (nearMetroOnly) p.set("metro", "1");
    if (petFriendlyOnly) p.set("pets", "1");
    if (maxServiceCharge) p.set("maxSc", maxServiceCharge);
    if (selectedView) p.set("view", selectedView);
    if (selectedFeature) p.set("feature", selectedFeature);

    const qs = p.toString();
    if (qs !== spKey) {
      router.replace(qs ? `/properties?${qs}` : "/properties", { scroll: false });
    }
  }, [
    query,
    purpose,
    completion,
    propertyType,
    community,
    bedrooms,
    maxPrice,
    sortBy,
    mapZone,
    postHandoverOnly,
    developer,
    minBaths,
    furnished,
    nearMetroOnly,
    petFriendlyOnly,
    maxServiceCharge,
    selectedView,
    selectedFeature,
    router,
    spKey,
  ]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = LISTINGS.filter((item) => {
      if (purpose && item.purpose !== purpose) return false;
      if (completion && item.completion !== completion) return false;
      if (propertyType && item.propertyType !== propertyType) return false;
      if (community && item.communitySlug !== community) return false;
      if (bedrooms !== "") {
        const b = Number(bedrooms);
        if (b === 0 && item.propertyType === "Office") return false;
        if (b === 4 ? item.bedrooms < 4 : item.bedrooms !== b) return false;
      }
      if (maxPrice) {
        const mp = Number(maxPrice);
        if (Number.isFinite(mp) && item.priceAed > mp) return false;
      }
      if (developer && item.developer !== developer) return false;
      if (minBaths) {
        const mb = Number(minBaths);
        if (Number.isFinite(mb) && item.bathrooms < mb) return false;
      }
      if (furnished && item.furnished !== furnished) return false;
      if (nearMetroOnly && !item.nearMetro) return false;
      if (petFriendlyOnly && item.petPolicy !== "Pet-friendly") return false;
      if (maxServiceCharge) {
        const msc = Number(maxServiceCharge);
        if (Number.isFinite(msc) && msc >= 0 && item.serviceChargePerSqFt > msc) return false;
      }
      if (selectedView && !item.views.includes(selectedView)) return false;
      if (selectedFeature && !item.features.includes(selectedFeature)) return false;
      if (mapZone && item.mapZone !== mapZone) return false;
      if (postHandoverOnly && !/post[-\s]?handover/i.test(item.paymentPlan || "")) return false;
      if (q) {
        const hay =
          `${item.title} ${item.community} ${item.building} ${item.developer} ${item.reference} ${item.propertyType}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === "price-asc") return [...list].sort((a, b) => a.priceAed - b.priceAed);
    if (sortBy === "price-desc") return [...list].sort((a, b) => b.priceAed - a.priceAed);
    if (sortBy === "area-desc") return [...list].sort((a, b) => b.areaSqFt - a.areaSqFt);
    if (sortBy === "yield") return [...list].sort((a, b) => estYield(b.communitySlug) - estYield(a.communitySlug));
    return list;
  }, [
    query,
    purpose,
    completion,
    propertyType,
    community,
    bedrooms,
    maxPrice,
    developer,
    minBaths,
    furnished,
    nearMetroOnly,
    petFriendlyOnly,
    maxServiceCharge,
    selectedView,
    selectedFeature,
    mapZone,
    postHandoverOnly,
    sortBy,
  ]);

  const activeAdvancedCount = [
    developer,
    minBaths,
    furnished,
    nearMetroOnly ? "1" : "",
    petFriendlyOnly ? "1" : "",
    maxServiceCharge,
    selectedView,
    selectedFeature,
    mapZone,
    postHandoverOnly ? "1" : "",
  ].filter(Boolean).length;

  const hasAnyFilter = Boolean(
    query || purpose || completion || propertyType || community || bedrooms || maxPrice || activeAdvancedCount > 0,
  );

  const resetAll = () => {
    setQuery("");
    setPurpose("");
    setCompletion("");
    setPropertyType("");
    setCommunity("");
    setBedrooms("");
    setMaxPrice("");
    setDeveloper("");
    setMinBaths("");
    setFurnished("");
    setNearMetroOnly(false);
    setPetFriendlyOnly(false);
    setMaxServiceCharge("");
    setSelectedView("");
    setSelectedFeature("");
    setMapZone("");
    setPostHandoverOnly(false);
    setSortBy("featured");
  };

  const handleSaveSearch = () => {
    try {
      const parsed: unknown = JSON.parse(localStorage.getItem("swk_saved_searches") || "[]");
      const existing = Array.isArray(parsed) ? parsed : [];
      const entry = {
        id: Date.now(),
        label: query || community || purpose || "All Dubai Properties",
        url: window.location.pathname + window.location.search,
        savedAt: new Date().toISOString(),
      };
      localStorage.setItem("swk_saved_searches", JSON.stringify([entry, ...existing].slice(0, 12)));
      trackEvent("property_search", { results: filtered.length });
      notify("Search saved. Add your WhatsApp or email for new matches.");
      setAlertOpen(true);
    } catch {
      notify("Could not save search");
    }
  };

  const handleShareSearch = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      notify("Search link copied");
    } catch {
      notify("Copy the URL from your browser bar");
    }
  };

  const budgetOptions = purpose === "rent" ? RENT_BUDGETS : SALE_BUDGETS;

  const alertSummary = [
    purpose === "rent"
      ? "Rent"
      : purpose === "off-plan"
        ? "Off-plan"
        : purpose === "buy"
          ? "Buy"
          : "All purposes",
    communities.find((c) => c.slug === community)?.name ?? "All areas",
    bedrooms === ""
      ? "Any beds"
      : bedrooms === "0"
        ? "Studio"
        : bedrooms === "4"
          ? "4+ beds"
          : `${bedrooms} beds`,
    maxPrice ? `Up to AED ${Number(maxPrice).toLocaleString("en-US")}${purpose === "rent" ? "/yr" : ""}` : "Any budget",
    ...(propertyType ? [propertyType] : []),
    ...(developer ? [developer] : []),
    ...(minBaths ? [`${minBaths}+ baths`] : []),
    ...(furnished ? [furnished] : []),
    ...(nearMetroOnly ? ["Near Metro"] : []),
    ...(petFriendlyOnly ? ["Pet-friendly"] : []),
    ...(postHandoverOnly ? ["Post-handover plan"] : []),
    ...(selectedView ? [selectedView] : []),
    ...(selectedFeature ? [selectedFeature] : []),
    ...(query ? [`"${query}"`] : []),
  ].join(" · ");

  return (
    <>
      <section className="mx-auto max-w-[1260px] px-4 py-10 sm:px-8">
        <SmartSearchBar className="mb-8" />
        <div className="flex flex-wrap items-center justify-center gap-2">
          {QUICK_PILLS.map((pill) => {
            const active = activePill === pill.id;
            return (
              <button
                key={pill.id}
                type="button"
                aria-pressed={active}
                onClick={() => applyQuickPill(pill.id)}
                className={`min-h-[40px] cursor-pointer rounded-full px-5 py-2 text-xs font-medium transition-colors ${
                  active
                    ? "bg-[#0e1925] text-white"
                    : "border border-black/12 bg-white text-[#4a5768] hover:border-[#0e1925] hover:text-[#0e1925]"
                }`}
              >
                {pill.label}
              </button>
            );
          })}
        </div>

        {/* Search, Community, Beds, Price & Utility Row */}
        <div className="mt-8 rounded-2xl border border-white/80 bg-white/88 backdrop-blur-xl shadow-[0_14px_40px_rgba(12,56,96,0.08)] p-4 sm:p-5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
            <div className="relative lg:col-span-4">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#546272]" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search tower, community, developer or ref..."
                aria-label="Search properties"
                className="w-full rounded-lg border border-black/12 bg-white py-2.5 pr-3.5 pl-10 text-base sm:text-sm text-[#0e1925] placeholder:text-[#64748b] focus:border-[#0e1925] focus:outline-none"
              />
            </div>

            <select
              aria-label="Filter by community"
              value={community}
              onChange={(e) => setCommunity(e.target.value)}
              className="lg:col-span-2 rounded-lg border border-black/12 bg-white px-3 py-2.5 text-base sm:text-sm text-[#0e1925] focus:border-[#0e1925] focus:outline-none"
            >
              <option value="">All Communities</option>
              {communities.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by bedrooms"
              value={bedrooms}
              onChange={(e) => setBedrooms(e.target.value)}
              className="lg:col-span-2 rounded-lg border border-black/12 bg-white px-3 py-2.5 text-base sm:text-sm text-[#0e1925] focus:border-[#0e1925] focus:outline-none"
            >
              <option value="">Any Bedrooms</option>
              <option value="0">Studio</option>
              <option value="1">1 Bedroom</option>
              <option value="2">2 Bedrooms</option>
              <option value="3">3 Bedrooms</option>
              <option value="4">4+ Bedrooms</option>
            </select>

            <select
              aria-label="Maximum AED budget"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              className="lg:col-span-2 rounded-lg border border-black/12 bg-white px-3 py-2.5 text-base sm:text-sm text-[#0e1925] focus:border-[#0e1925] focus:outline-none"
            >
              <option value="">{purpose === "rent" ? "Any Annual Rent" : "Any Budget (AED)"}</option>
              {budgetOptions.map((opt) => (
                <option key={opt.v} value={opt.v}>
                  {opt.label}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setFiltersOpen(true)}
              className="lg:col-span-2 inline-flex min-h-[42px] cursor-pointer items-center justify-center gap-2 rounded-lg border border-black/14 bg-white px-4 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-[#0e1925] hover:bg-[#0e1925] hover:text-white transition-colors"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>More Filters{activeAdvancedCount > 0 ? ` (${activeAdvancedCount})` : ""}</span>
            </button>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-black/[0.06] pt-3.5 text-xs text-[#4a5768]">
            <div className="flex flex-wrap items-center gap-3">
              <span aria-live="polite" className="font-medium text-[#0e1925] tabular-nums">
                Showing {filtered.length} of {LISTINGS.length}{" "}
                {filtered.length === 1 ? "listing" : "listings"}
              </span>
              <span className="hidden sm:inline text-[#546272]">
                · Additional off-market stock available on request
              </span>
              {hasAnyFilter ? (
                <button
                  type="button"
                  onClick={resetAll}
                  className="cursor-pointer font-medium text-[#0f4f78] underline underline-offset-4 hover:text-[#0e1925]"
                >
                  Reset all
                </button>
              ) : null}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="Sort properties"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="rounded-lg border border-black/12 bg-white px-2.5 py-2 text-xs text-[#0e1925]"
              >
                <option value="featured">Featured order</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="area-desc">Largest Area</option>
                <option value="yield">Est. Community Yield</option>
              </select>

              <button
                type="button"
                onClick={handleSaveSearch}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-black/12 bg-white px-3 py-2 text-xs font-medium text-[#0e1925] hover:bg-[#e4ecf3]"
              >
                <Bookmark className="h-3.5 w-3.5" />
                <span>Save &amp; alerts</span>
              </button>

              <button
                type="button"
                onClick={handleShareSearch}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-black/12 bg-white px-3 py-2 text-xs font-medium text-[#0e1925] hover:bg-[#e4ecf3]"
              >
                <Share2 className="h-3.5 w-3.5" />
                <span>Share</span>
              </button>

              <div className="inline-flex rounded-lg border border-black/12 bg-white p-0.5">
                <button
                  type="button"
                  aria-pressed={viewMode === "grid"}
                  onClick={() => setViewMode("grid")}
                  className={`inline-flex cursor-pointer items-center gap-1 rounded-md px-3 py-1.5 text-xs font-medium ${
                    viewMode === "grid" ? "bg-[#0e1925] text-white" : "text-[#4a5768]"
                  }`}
                >
                  <Grid2x2 className="h-3.5 w-3.5" />
                  <span>Grid</span>
                </button>
                <button
                  type="button"
                  aria-pressed={viewMode === "map"}
                  onClick={() => setViewMode("map")}
                  className={`inline-flex cursor-pointer items-center gap-1 rounded-md px-3 py-1.5 text-xs font-medium ${
                    viewMode === "map" ? "bg-[#0e1925] text-white" : "text-[#4a5768]"
                  }`}
                >
                  <MapIcon className="h-3.5 w-3.5" />
                  <span>Map</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {alertOpen ? (
          <SearchAlertPanel
            purpose={purpose}
            summary={alertSummary}
            onClose={() => setAlertOpen(false)}
          />
        ) : null}

        {/* Map View Mode */}
        {viewMode === "map" ? (
          <div className="mt-8 space-y-6">
            <div className="flex flex-wrap gap-2">
              {(
                [
                  ["", "All Dubai Corridors"],
                  ["central", "Downtown & Business Bay"],
                  ["coastal", "Palm Jumeirah & Marina"],
                  ["green-suburban", "Dubai Hills & JVC"],
                  ["creek-east", "Dubai Creek Harbour"],
                ] as const
              ).map(([z, label]) => (
                <button
                  key={label}
                  type="button"
                  aria-pressed={mapZone === z}
                  onClick={() => setMapZone(z)}
                  className={`cursor-pointer rounded-full px-4 py-2 text-xs font-medium ${
                    mapZone === z
                      ? "bg-[#0e1925] text-white"
                      : "border border-black/12 bg-[#f4f8fb] text-[#4a5768]"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <ListingsMap listings={filtered} />
          </div>
        ) : null}

        {/* Results Grid */}
        {filtered.length === 0 ? (
          <div className="mt-12 rounded-2xl border border-white/80 bg-white/88 backdrop-blur-xl shadow-[0_14px_40px_rgba(12,56,96,0.08)] p-12 text-center">
            <h2 className="text-2xl font-medium tracking-[-0.03em] text-[#0e1925]">
              No listings match those exact filters
            </h2>
            <p className="mt-2 text-sm text-[#4a5768]">
              Clear a filter or ask our Sheikh Zayed Road desk for off-market stock in your target building.
            </p>
            <button
              type="button"
              onClick={resetAll}
              className="mt-6 cursor-pointer rounded-full bg-[#0e1925] px-6 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-white"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="mt-10 space-y-8">
            {filtered.length >= 2 && viewMode === "grid" ? (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                {filtered.slice(0, 2).map((listing) => (
                  <PropertyCard key={listing.slug} listing={listing} featured />
                ))}
              </div>
            ) : null}
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {(filtered.length >= 2 && viewMode === "grid" ? filtered.slice(2) : filtered).map(
                (listing) => (
                  <PropertyCard key={listing.slug} listing={listing} />
                ),
              )}
            </div>
            <div className="mt-8">
              <ListingDisclaimer variant="general" />
            </div>
          </div>
        )}
      </section>

      {/* Slide-Over Advanced Filters Drawer */}
      {filtersOpen ? (
        <div
          className="fixed inset-0 z-[95] flex justify-end bg-[#0e1925]/45 backdrop-blur-xs"
          onClick={() => setFiltersOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby={`${drawerUid}-title`}
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-md flex-col bg-white text-[#0e1925] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-black/[0.08] px-6 py-5">
              <h2 id={`${drawerUid}-title`} className="text-lg font-medium tracking-[-0.02em]">
                Advanced Filters
              </h2>
              <button
                type="button"
                onClick={() => setFiltersOpen(false)}
                aria-label="Close advanced filters"
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-black/12"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto p-6 text-sm">
              <div>
                <label htmlFor={`${drawerUid}-dev`} className="mb-1.5 block text-xs font-medium text-[#334155]">
                  Developer
                </label>
                <select
                  id={`${drawerUid}-dev`}
                  value={developer}
                  onChange={(e) => setDeveloper(e.target.value)}
                  className="w-full rounded-lg border border-black/14 bg-white px-3 py-2.5 text-base sm:text-sm"
                >
                  <option value="">All Developers</option>
                  {DEVELOPER_NAMES.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor={`${drawerUid}-baths`} className="mb-1.5 block text-xs font-medium text-[#334155]">
                    Min Bathrooms
                  </label>
                  <select
                    id={`${drawerUid}-baths`}
                    value={minBaths}
                    onChange={(e) => setMinBaths(e.target.value)}
                    className="w-full rounded-lg border border-black/14 bg-white px-3 py-2.5 text-base sm:text-sm"
                  >
                    <option value="">Any</option>
                    <option value="1">1+</option>
                    <option value="2">2+</option>
                    <option value="3">3+</option>
                    <option value="4">4+</option>
                  </select>
                </div>

                <div>
                  <label htmlFor={`${drawerUid}-furn`} className="mb-1.5 block text-xs font-medium text-[#334155]">
                    Furnishing
                  </label>
                  <select
                    id={`${drawerUid}-furn`}
                    value={furnished}
                    onChange={(e) => setFurnished(e.target.value as "" | FurnishedState)}
                    className="w-full rounded-lg border border-black/14 bg-white px-3 py-2.5 text-base sm:text-sm"
                  >
                    <option value="">Any</option>
                    <option value="Furnished">Furnished</option>
                    <option value="Partly furnished">Partly furnished</option>
                    <option value="Unfurnished">Unfurnished</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor={`${drawerUid}-view`} className="mb-1.5 block text-xs font-medium text-[#334155]">
                  Primary View
                </label>
                <select
                  id={`${drawerUid}-view`}
                  value={selectedView}
                  onChange={(e) => setSelectedView(e.target.value)}
                  className="w-full rounded-lg border border-black/14 bg-white px-3 py-2.5 text-base sm:text-sm"
                >
                  <option value="">Any View</option>
                  {VIEW_OPTIONS.map((v) => (
                    <option key={v} value={v}>
                      {v}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor={`${drawerUid}-feat`} className="mb-1.5 block text-xs font-medium text-[#334155]">
                  Feature / Amenity
                </label>
                <select
                  id={`${drawerUid}-feat`}
                  value={selectedFeature}
                  onChange={(e) => setSelectedFeature(e.target.value)}
                  className="w-full rounded-lg border border-black/14 bg-white px-3 py-2.5 text-base sm:text-sm"
                >
                  <option value="">Any Feature</option>
                  {FEATURE_OPTIONS.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor={`${drawerUid}-sc`} className="mb-1.5 block text-xs font-medium text-[#334155]">
                  Max Service Charge (AED / sq ft)
                </label>
                <input
                  id={`${drawerUid}-sc`}
                  type="number"
                  min={0}
                  max={60}
                  value={maxServiceCharge}
                  onChange={(e) => setMaxServiceCharge(e.target.value)}
                  placeholder="e.g. 25"
                  className="w-full rounded-lg border border-black/14 bg-white px-3 py-2.5 text-base sm:text-sm"
                />
              </div>

              <div className="space-y-3 pt-2">
                <label className="flex cursor-pointer items-center gap-2.5 text-sm">
                  <input
                    type="checkbox"
                    checked={nearMetroOnly}
                    onChange={(e) => setNearMetroOnly(e.target.checked)}
                    className="h-4 w-4 accent-[#0e1925]"
                  />
                  <span>Near Dubai Metro station</span>
                </label>
                <label className="flex cursor-pointer items-center gap-2.5 text-sm">
                  <input
                    type="checkbox"
                    checked={petFriendlyOnly}
                    onChange={(e) => setPetFriendlyOnly(e.target.checked)}
                    className="h-4 w-4 accent-[#0e1925]"
                  />
                  <span>Pet-friendly building</span>
                </label>
                <label className="flex cursor-pointer items-center gap-2.5 text-sm">
                  <input
                    type="checkbox"
                    checked={postHandoverOnly}
                    onChange={(e) => setPostHandoverOnly(e.target.checked)}
                    className="h-4 w-4 accent-[#0e1925]"
                  />
                  <span>Post-handover payment plan</span>
                </label>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-black/[0.08] px-6 py-4">
              <button
                type="button"
                onClick={resetAll}
                className="cursor-pointer text-xs font-medium text-[#4a5768] underline underline-offset-4"
              >
                Clear all
              </button>
              <button
                type="button"
                onClick={() => setFiltersOpen(false)}
                className="cursor-pointer rounded-full bg-[#0e1925] px-6 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-white"
              >
                Show {filtered.length} {filtered.length === 1 ? "Listing" : "Listings"}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      <CtaBanner />
    </>
  );
}

export default function PropertiesPage() {
  return (
    <div className="bg-transparent">
      <AvenloPageHeader
        eyebrow="PROPERTIES · DUBAI & UAE"
        title="Properties we are"
        italic="advising on now"
        lead="Ready apartments, beachfront villas, townhouses, annual leases, commercial offices, and off-plan launches across Dubai and the UAE."
        breadcrumb={[
          { label: "Home", href: "/" },
          { label: "Properties" },
        ]}
      />
      <Suspense fallback={<div className="min-h-[60vh] bg-transparent" />}>
        <PropertiesExplorer />
      </Suspense>
    </div>
  );
}
