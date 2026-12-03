"use client";

import React, { useId, useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Building2, MapPin, Search } from "lucide-react";
import type { Developer } from "@/lib/developers";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { LogoCloudMarquee } from "@/components/ui/logo-cloud-marquee";

const FILTER_TABS = [
  { id: "All", label: "All UAE Developers" },
  { id: "Dubai", label: "Dubai" },
  { id: "Branded & Waterfront", label: "Branded & Waterfront" },
  { id: "Abu Dhabi", label: "Abu Dhabi" },
  { id: "Sharjah", label: "Sharjah" },
  { id: "Ras Al Khaimah", label: "Ras Al Khaimah" },
  { id: "Umm Al Quwain", label: "Umm Al Quwain" },
] as const;

type FilterTabId = (typeof FILTER_TABS)[number]["id"];

const FEATURED_SLUGS = ["nakheel", "sobha", "emaar", "binghatti", "damac", "danube", "imtiaz", "azizi"];

export function DevelopersDirectory({ developers }: { developers: Developer[] }) {
  const uid = useId();
  const [activeTab, setActiveTab] = useState<FilterTabId>("All");
  const [query, setQuery] = useState("");
  const [spotlightSlug, setSpotlightSlug] = useState("nakheel");

  const logoDevelopers = useMemo(
    () =>
      developers
        .filter((d) => Boolean(d.logo))
        .map((d) => ({
          slug: d.slug,
          name: d.name,
          logo: d.logo as string,
          knownFor: d.knownFor,
        })),
    [developers]
  );

  const featuredDevs = useMemo(
    () =>
      FEATURED_SLUGS.map((s) => developers.find((d) => d.slug === s)).filter(
        (d): d is Developer => Boolean(d)
      ),
    [developers]
  );

  const activeSpotlight =
    featuredDevs.find((d) => d.slug === spotlightSlug) ?? featuredDevs[0] ?? developers[0];

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return developers.filter((d) => {
      if (activeTab === "Dubai") {
        const buildsInDubai = d.emirate === "Dubai" || d.emirate === "UAE" || d.projects.some((p) => p.emirate === "Dubai");
        if (!buildsInDubai) return false;
      }
      if (
        activeTab === "Abu Dhabi" ||
        activeTab === "Sharjah" ||
        activeTab === "Ras Al Khaimah" ||
        activeTab === "Umm Al Quwain"
      ) {
        const buildsInEmirate = d.emirate === activeTab || d.projects.some((p) => p.emirate === activeTab);
        if (!buildsInEmirate) return false;
      }
      if (activeTab === "Branded & Waterfront") {
        const hayTier = `${d.knownFor} ${d.tagline} ${d.flagshipAreas.join(" ")}`.toLowerCase();
        if (!/waterfront|island|palm|branded|luxury|lagoon|beach|marina/.test(hayTier)) return false;
      }
      if (q) {
        const projectNames = d.projects.map((p) => `${p.name} ${p.community}`).join(" ");
        const hay = `${d.name} ${d.tagline} ${d.knownFor} ${d.flagshipAreas.join(" ")} ${d.emirate} ${projectNames}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [developers, activeTab, query]);

  return (
    <section className="mx-auto max-w-[1260px] px-4 py-12 sm:px-8 space-y-12">
      <LogoCloudMarquee developers={logoDevelopers} />

      {activeSpotlight ? (
        <div className="rounded-[28px] border border-[#0e1925]/10 bg-white/95 p-6 sm:p-8 shadow-[0_18px_48px_rgba(14,25,37,0.08)]">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-black/[0.06] pb-5">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#1c75ab]">
              FLAGSHIP 8 DEVELOPERS · DIRECT ACCESS
            </p>
            <div className="flex flex-nowrap sm:flex-wrap gap-1.5 overflow-x-auto pb-1 w-full sm:w-auto no-scrollbar">
              {featuredDevs.map((dev) => {
                const isSelected = dev.slug === activeSpotlight.slug;
                return (
                  <button
                    key={dev.slug}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setSpotlightSlug(dev.slug)}
                    className={`relative min-h-[40px] shrink-0 cursor-pointer rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                      isSelected
                        ? "text-white"
                        : "border border-[#0e1925]/15 bg-white text-[#3f4e5e] hover:border-[#0e1925] hover:text-[#0e1925]"
                    }`}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId={`${uid}-spotlight-pill`}
                        transition={{ type: "spring", stiffness: 380, damping: 32 }}
                        className="absolute inset-0 rounded-full bg-[#0e1925]"
                      />
                    )}
                    <span className="relative z-10">{dev.name.split(" ")[0]}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeSpotlight.slug}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="mt-6 grid grid-cols-1 items-center gap-8 lg:grid-cols-12"
            >
              <div className="lg:col-span-4 flex flex-col items-center justify-center rounded-2xl border border-[#0e1925]/[0.08] bg-[#f4f8fb] p-8 min-h-[196px]">
                {activeSpotlight.logo ? (
                  <img
                    src={activeSpotlight.logo}
                    alt={activeSpotlight.name}
                    className="max-h-18 max-w-[210px] object-contain"
                  />
                ) : (
                  <span className="text-3xl font-medium tracking-[-0.04em] text-[#0e1925]">
                    {activeSpotlight.name}
                  </span>
                )}
                <span className="mt-5 rounded-full bg-[#0e1925] px-3.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#d8f1fd]">
                  {activeSpotlight.emirate} · {activeSpotlight.projects.length} tracked launches
                </span>
              </div>

              <div className="lg:col-span-8 space-y-4">
                <h2 className="text-2xl sm:text-3xl font-medium tracking-[-0.03em] text-[#0e1925]">
                  {activeSpotlight.name}
                </h2>
                <p className="text-sm sm:text-base leading-relaxed text-[#3f4e5e]">
                  {activeSpotlight.about}
                </p>

                <div className="flex flex-wrap gap-2 pt-1">
                  {activeSpotlight.flagshipAreas.slice(0, 5).map((area) => (
                    <span
                      key={area}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#0e1925]/12 bg-[#f8fbfd] px-3 py-1 text-xs font-medium text-[#0e1925]"
                    >
                      <MapPin className="h-3 w-3 text-[#1c75ab]" />
                      {area}
                    </span>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <Link
                    href={`/developers/${activeSpotlight.slug}`}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#0e1925] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-white transition-colors hover:bg-[#1c75ab]"
                  >
                    <span>Explore {activeSpotlight.name} Projects</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4a5a6b]">
                    <Building2 className="h-3.5 w-3.5 text-[#1c75ab]" />
                    HQ: {activeSpotlight.headquarters}
                  </span>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      ) : null}

      <div>
        <div className="flex flex-wrap items-center justify-center gap-2">
          {FILTER_TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                aria-pressed={active}
                onClick={() => setActiveTab(tab.id)}
                className={`relative min-h-[42px] cursor-pointer rounded-full px-5 py-2 text-xs font-semibold transition-colors ${
                  active
                    ? "text-white"
                    : "border border-[#0e1925]/12 bg-white/92 text-[#334155] hover:border-[#0e1925] hover:text-[#0e1925]"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId={`${uid}-filter-pill`}
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-[#0e1925] shadow-sm"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="mx-auto mt-6 max-w-xl relative">
          <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[#4a5a6b]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Nakheel, Sobha, Emaar, Binghatti, DAMAC, Danube, Imtiaz, Azizi..."
            aria-label="Search UAE developers or project names"
            className="w-full min-h-[46px] rounded-full border border-[#0e1925]/15 bg-white py-3 pr-5 pl-11 text-base sm:text-sm text-[#0e1925] placeholder:text-[#5c6d7e] shadow-xs focus:border-[#0e1925] focus:outline-none"
          />
        </div>

        {filtered.length === 0 ? (
          <div className="mt-10 rounded-3xl border border-[#0e1925]/10 bg-white/95 p-12 text-center">
            <h3 className="text-xl font-medium text-[#0e1925]">No developers match that search</h3>
            <p className="mt-2 text-sm text-[#4a5a6b]">
              Reset the emirate filter or clear the search box to see all {developers.length} UAE developers.
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveTab("All");
                setQuery("");
              }}
              className="mt-5 min-h-[44px] cursor-pointer rounded-full bg-[#0e1925] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-white hover:bg-[#1c75ab]"
            >
              Reset Filter
            </button>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((dev) => (
              <SpotlightCard key={dev.slug} className="h-full">
                <Link
                  href={`/developers/${dev.slug}`}
                  className="group flex h-full flex-col justify-between"
                >
                  <div>
                    <div className="flex flex-col justify-between gap-3 border-b border-black/[0.06] bg-[#f4f8fb] p-4 min-h-[172px]">
                      <div className="flex items-center justify-between gap-2">
                        <span className="shrink-0 rounded-full bg-[#0e1925] px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-white">
                          {dev.emirate}
                        </span>
                        <span className="truncate rounded-full border border-[#0e1925]/12 bg-white px-2.5 py-1 text-[10.5px] font-medium text-[#3f4e5e]">
                          {dev.knownFor}
                        </span>
                      </div>

                      <div className="flex flex-1 items-center justify-center py-4">
                        {dev.logo ? (
                          <img
                            src={dev.logo}
                            alt={dev.name}
                            loading="lazy"
                            className="max-h-14 max-w-[185px] object-contain transition-transform duration-300 group-hover:scale-105"
                          />
                        ) : (
                          <span className="text-2xl font-medium tracking-[-0.03em] text-[#0e1925] transition-colors group-hover:text-[#1c75ab]">
                            {dev.name}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="p-6">
                      <h3 className="text-xl font-medium tracking-[-0.025em] text-[#0e1925] transition-colors group-hover:text-[#1c75ab]">
                        {dev.name}
                      </h3>
                      <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#3f4e5e]">
                        {dev.tagline}
                      </p>

                      {dev.flagshipAreas.length > 0 ? (
                        <div className="mt-4 flex flex-wrap gap-1.5">
                          {dev.flagshipAreas.slice(0, 3).map((area) => (
                            <span
                              key={area}
                              className="rounded-full border border-[#0e1925]/10 bg-[#f8fbfd] px-2.5 py-1 text-[10.5px] font-medium text-[#3f4e5e]"
                            >
                              {area}
                            </span>
                          ))}
                        </div>
                      ) : null}
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-black/[0.06] px-6 py-4 text-xs font-medium text-[#0e1925]">
                    <span className="text-[#4a5a6b]">
                      {dev.projects.length} {dev.projects.length === 1 ? "project" : "projects"}
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold transition-all duration-200 group-hover:translate-x-0.5 group-hover:text-[#1c75ab]">
                      Explore Projects <ArrowUpRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </Link>
              </SpotlightCard>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
