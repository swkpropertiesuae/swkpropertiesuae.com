"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Search } from "lucide-react";
import { developers, projects } from "@/lib/developers";
import { offPlanAreas } from "@/lib/areas";
import { AvenloPageHeader } from "@/components/avenlo/page-header";
import { BracketLink } from "@/components/avenlo/bracket-button";
import { CtaBanner, SectionEyebrow, SplitHeading } from "@/components/avenlo/motion";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { ListingDisclaimer } from "@/components/site/listing-disclaimer";
import { JsonLd } from "@/components/seo/json-ld";
import { itemListLd } from "@/lib/seo";

const EMIRATES = ["All", "Dubai", "Abu Dhabi", "Sharjah", "Ras Al Khaimah", "Umm Al Quwain"] as const;
const PAGE_SIZE = 24;

export default function OffPlanPage() {
  const [emirate, setEmirate] = useState<(typeof EMIRATES)[number]>("All");
  const [devSlug, setDevSlug] = useState("");
  const [query, setQuery] = useState("");
  const [onlyPriority, setOnlyPriority] = useState(false);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const devMap = useMemo(() => new Map(developers.map((d) => [d.slug, d])), []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((p) => {
      if (onlyPriority && !p.priorityTarget) return false;
      if (devSlug && p.developerSlug !== devSlug) return false;
      if (emirate !== "All" && p.emirate !== emirate) return false;
      if (q) {
        const hay = `${p.name} ${p.developer} ${p.community} ${p.collection} ${p.tags.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [emirate, devSlug, query, onlyPriority]);

  const resetFilters = () => {
    setEmirate("All");
    setDevSlug("");
    setQuery("");
    setOnlyPriority(false);
    setVisibleCount(PAGE_SIZE);
  };

  const visibleProjects = filtered.slice(0, visibleCount);
  const hasMore = visibleCount < filtered.length;

  return (
    <div className="bg-transparent">
      <JsonLd
        data={itemListLd(
          "Off-plan projects in Dubai and the UAE",
          projects.slice(0, 50).map((p) => ({
            name: `${p.name} — ${p.devName}`,
            path: `/off-plan/${p.slug}`,
          })),
        )}
      />
      <AvenloPageHeader
        eyebrow="OFF-PLAN LAUNCHES · 8 FLAGSHIP UAE DEVELOPERS"
        title="New projects"
        italic="rising now"
        lead="Direct off-plan releases from Nakheel, Sobha, Emaar, Binghatti, DAMAC, Danube, Imtiaz, Azizi, Omniyat, Ellington, and Aldar — 0% buyer commission and RERA escrow verification before booking."
        breadcrumb={[
          { label: "Home", href: "/" },
          { label: "Off-Plan Launches" },
        ]}
        actions={
          <>
            <BracketLink href="/calculators" variant="light" size="md">
              Payment Plan Calculator
            </BracketLink>
            <BracketLink href="/developers" variant="light" size="md">
              Master Developers
            </BracketLink>
          </>
        }
      />

      {/* Emirate Filter Pills + Search & Developer Select */}
      <section className="mx-auto max-w-[1260px] px-4 py-12 sm:px-8">
        <div className="flex flex-wrap items-center justify-center gap-2">
          {EMIRATES.map((em) => (
            <button
              key={em}
              type="button"
              aria-pressed={emirate === em}
              onClick={() => {
                setEmirate(em);
                setVisibleCount(PAGE_SIZE);
              }}
              className={`min-h-[40px] cursor-pointer rounded-full px-5 py-2 text-xs font-medium transition-colors ${
                emirate === em
                  ? "bg-[#0e1925] text-white"
                  : "border border-black/12 bg-white text-[#4a5768] hover:border-[#0e1925] hover:text-[#0e1925]"
              }`}
            >
              {em === "All" ? "All UAE" : em}
            </button>
          ))}
          <button
            type="button"
            aria-pressed={onlyPriority}
            onClick={() => {
              setOnlyPriority((v) => !v);
              setVisibleCount(PAGE_SIZE);
            }}
            className={`min-h-[40px] cursor-pointer rounded-full px-5 py-2 text-xs font-medium transition-colors ${
              onlyPriority
                ? "bg-[#0e1925] text-[#60c6f4]"
                : "border border-black/12 bg-[#f4f8fb] text-[#0e1925] hover:border-[#0e1925]"
            }`}
          >
            Flagship Launches
          </button>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-3 rounded-2xl border border-white/80 bg-white/88 backdrop-blur-xl shadow-[0_14px_40px_rgba(12,56,96,0.08)] p-4 sm:grid-cols-12">
          <div className="relative sm:col-span-6">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#546272]" />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
              placeholder="Search Palm, Sobha Sanctuary, Bayz101, Imtiaz, Creek Harbour, Lagoons..."
              aria-label="Search off-plan projects"
              className="w-full rounded-lg border border-black/12 bg-white py-2.5 pr-4 pl-10 text-base sm:text-sm text-[#0e1925] placeholder:text-[#64748b] focus:border-[#0e1925] focus:outline-none"
            />
          </div>

          <select
            aria-label="Filter by developer"
            value={devSlug}
            onChange={(e) => {
              setDevSlug(e.target.value);
              setVisibleCount(PAGE_SIZE);
            }}
            className="sm:col-span-4 rounded-lg border border-black/12 bg-white px-3.5 py-2.5 text-base sm:text-sm text-[#0e1925] focus:border-[#0e1925] focus:outline-none"
          >
            <option value="">All Master Developers</option>
            {developers.map((d) => (
              <option key={d.slug} value={d.slug}>
                {d.name}
              </option>
            ))}
          </select>

          <div className="sm:col-span-2 flex items-center justify-between sm:justify-end gap-3 px-2 text-xs text-[#4a5768]">
            <span aria-live="polite" className="font-medium text-[#0e1925] tabular-nums">
              {filtered.length} {filtered.length === 1 ? "project" : "projects"}
            </span>
            {query || devSlug || emirate !== "All" || onlyPriority ? (
              <button
                type="button"
                onClick={resetFilters}
                className="cursor-pointer font-medium text-[#0f4f78] underline underline-offset-4"
              >
                Reset
              </button>
            ) : null}
          </div>
        </div>

        {/* Project Grid (Paginated 24 at a time for fast DOM rendering) */}
        {filtered.length === 0 ? (
          <div className="mt-12 rounded-2xl border border-white/80 bg-white/88 backdrop-blur-xl shadow-[0_14px_40px_rgba(12,56,96,0.08)] p-12 text-center">
            <h2 className="text-2xl font-medium tracking-[-0.03em] text-[#0e1925]">
              No matching off-plan launches
            </h2>
            <p className="mt-2 text-sm text-[#4a5768]">
              Clear your search filter or ask our off-plan desk for upcoming developer releases.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-6 cursor-pointer rounded-full bg-[#0e1925] px-6 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-white"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <>
            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {visibleProjects.map((proj) => {
                const dev = devMap.get(proj.developerSlug);
                return (
                  <SpotlightCard key={proj.slug}>
                    <Link
                      href={`/off-plan/${proj.slug}`}
                      className="group flex h-full flex-col"
                    >
                      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#e4ecf3]">
                        <img
                          src={proj.image}
                          alt={`${proj.name} by ${proj.developer}`}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                        />
                        <div className="absolute top-3.5 left-3.5 flex items-center gap-1.5">
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0e1925]/84 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.15em] text-white backdrop-blur-md">
                            <span className="h-1.5 w-1.5 rounded-[2px] bg-[#60c6f4]" aria-hidden="true" />
                            {proj.priorityTarget ? "Flagship Launch" : "Off-Plan"}
                          </span>
                          {proj.video ? (
                            <span className="rounded-full bg-[#60c6f4] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#08131f]">
                              3D Film
                            </span>
                          ) : null}
                        </div>
                      </div>

                      <div className="flex flex-1 flex-col justify-between p-6">
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            {dev?.logo ? (
                              <img
                                src={dev.logo}
                                alt={proj.developer}
                                loading="lazy"
                                className="h-6 w-auto max-w-[108px] object-contain"
                              />
                            ) : (
                              <span className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#546272]">
                                {proj.developer}
                              </span>
                            )}
                            <span className="truncate text-[11px] text-[#546272]">{proj.community}</span>
                          </div>
                          <h2 className="mt-3 text-[21px] font-medium tracking-[-0.03em] text-[#0e1925] group-hover:text-[#1c75ab] transition-colors">
                            {proj.name}
                          </h2>
                          <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#475569]">
                            {proj.summary}
                          </p>
                        </div>

                        <div className="mt-5 flex items-center justify-between gap-3 border-t border-black/[0.06] pt-4">
                          <div className="flex flex-wrap gap-1.5">
                            {proj.tags.slice(0, 2).map((tag) => (
                              <span
                                key={tag}
                                className="rounded-full bg-[#eef4f9] px-2.5 py-1 text-[10px] font-medium text-[#334155]"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                          <span className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-[#0e1925] group-hover:text-[#1c75ab]">
                            <span>View</span>
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </span>
                        </div>
                      </div>
                    </Link>
                  </SpotlightCard>
                );
              })}
            </div>

            {hasMore ? (
              <div className="mt-10 flex flex-col items-center gap-2">
                <button
                  type="button"
                  onClick={() => setVisibleCount((n) => n + PAGE_SIZE)}
                  className="cursor-pointer rounded-full bg-[#0e1925] px-7 py-3 text-xs font-semibold uppercase tracking-[0.15em] text-white transition-colors hover:bg-[#1c75ab]"
                >
                  Load More Projects ({filtered.length - visibleCount} remaining)
                </button>
                <p className="text-xs text-[#546272]">
                  Showing {visibleProjects.length} of {filtered.length} releases
                </p>
              </div>
            ) : null}
          </>
        )}

        <div className="mt-10">
          <ListingDisclaimer variant="off-plan" />
        </div>
      </section>

      {/* Browse Launches by Community Corridor */}
      <section className="border-t border-white/60 bg-white/24 backdrop-blur-[2px] py-20">
        <div className="mx-auto max-w-[1260px] px-4 sm:px-8">
          <SectionEyebrow>BROWSE BY CORRIDOR</SectionEyebrow>
          <SplitHeading
            primary="Off-plan launches"
            muted="by Dubai & UAE area"
            size="md"
            inline
            className="mt-4"
          />
          <div className="mt-8 flex flex-wrap gap-2.5">
            {offPlanAreas.map((area) => (
              <Link
                key={area.slug}
                href={`/off-plan/in/${area.slug}`}
                className="inline-flex items-center gap-2 rounded-full border border-black/12 bg-white px-4 py-2 text-xs font-medium text-[#0e1925] transition-colors hover:border-[#0e1925] hover:bg-[#0e1925] hover:text-white"
              >
                <span>{area.name}</span>
                <span className="font-mono text-[11px] opacity-65">{area.projects.length}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <CtaBanner />
    </div>
  );
}
