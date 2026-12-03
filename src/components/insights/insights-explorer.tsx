"use client";

import React, { useId, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight, Search } from "lucide-react";
import type { BlogIndexEntry } from "@/lib/blog-index";
import { SpotlightCard } from "@/components/ui/spotlight-card";

const PAGE_SIZE = 12;

function formatBriefingDate(iso: string): string {
  const dt = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(dt.getTime())) return iso;
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(dt);
}

export function InsightsExplorer({
  entries,
  categories,
}: {
  entries: BlogIndexEntry[];
  categories: string[];
}) {
  const uid = useId();
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return entries.filter((item) => {
      if (category !== "All" && item.category !== category) return false;
      if (q) {
        const hay = `${item.title} ${item.excerpt} ${item.category} ${item.keywords.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [entries, category, query]);

  const showFeatured = page === 1 && !query && category === "All" && filtered.length > 0;
  const featured = showFeatured ? filtered[0] : null;
  const remaining = featured ? filtered.slice(1) : filtered;
  const totalPages = Math.max(1, Math.ceil(remaining.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const gridItems = remaining.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const resetFilters = () => {
    setCategory("All");
    setQuery("");
    setPage(1);
  };

  const scrollToTop = () => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 280, behavior: reduced ? "auto" : "smooth" });
  };

  return (
    <section className="mx-auto max-w-[1260px] px-4 py-12 sm:px-8 space-y-10">
      <div className="rounded-[26px] border border-[#0e1925]/10 bg-white/95 p-5 sm:p-6 shadow-[0_14px_38px_rgba(14,25,37,0.06)] space-y-4">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1 max-w-lg">
            <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[#4a5a6b]" />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search Nakheel, Sobha, Danube 1%, Golden Visa, Mollak, DLD..."
              aria-label="Search Dubai property briefings"
              className="w-full min-h-[44px] rounded-full border border-[#0e1925]/15 bg-white py-2.5 pr-5 pl-11 text-base sm:text-sm text-[#0e1925] placeholder:text-[#5c6d7e] focus:border-[#0e1925] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {categories.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setCategory(cat);
                    setPage(1);
                  }}
                  className={`relative min-h-[40px] cursor-pointer rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                    active
                      ? "text-white"
                      : "border border-[#0e1925]/12 bg-white text-[#334155] hover:border-[#0e1925] hover:text-[#0e1925]"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId={`${uid}-insights-category-pill`}
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-[#0e1925]"
                    />
                  )}
                  <span className="relative z-10">{cat}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {featured ? (
        <SpotlightCard>
          <Link
            href={`/insights/${featured.slug}`}
            className="group grid grid-cols-1 overflow-hidden lg:grid-cols-12"
          >
            <div className="relative aspect-[16/10] lg:aspect-auto lg:min-h-[340px] lg:col-span-6 overflow-hidden bg-[#eef4f9]">
              <img
                src={featured.image}
                alt={featured.title}
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <span className="absolute top-4 left-4 rounded-full bg-[#0e1925]/90 px-3.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#d8f1fd]">
                LATEST BRIEFING · {formatBriefingDate(featured.date)}
              </span>
            </div>
            <div className="flex flex-col justify-between p-7 sm:p-10 lg:col-span-6">
              <div>
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#1c75ab]">
                  {featured.category} · {featured.readTime}
                </p>
                <h2 className="mt-3 text-2xl sm:text-3xl font-medium leading-[1.15] tracking-[-0.03em] text-[#0e1925] transition-colors group-hover:text-[#1c75ab]">
                  {featured.title}
                </h2>
                <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#3f4e5e]">
                  {featured.excerpt}
                </p>
              </div>
              <div className="mt-6 flex items-center justify-between border-t border-black/[0.06] pt-5 text-xs font-semibold text-[#0e1925]">
                <span className="font-mono uppercase tracking-[0.14em] text-[#4a5a6b]">
                  Updated {formatBriefingDate(featured.updated || featured.date)}
                </span>
                <span className="inline-flex items-center gap-1.5 transition-all group-hover:translate-x-0.5 group-hover:text-[#1c75ab]">
                  Read Full Briefing <ArrowUpRight className="h-4 w-4" />
                </span>
              </div>
            </div>
          </Link>
        </SpotlightCard>
      ) : null}

      {gridItems.length === 0 ? (
        <div className="rounded-3xl border border-[#0e1925]/10 bg-white/95 p-12 text-center">
          <h2 className="text-xl font-medium text-[#0e1925]">No briefings match that search</h2>
          <p className="mt-2 text-sm text-[#4a5a6b]">
            Reset the topic filter or try a broader search term.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-5 min-h-[44px] cursor-pointer rounded-full bg-[#0e1925] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-white hover:bg-[#1c75ab]"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div>
          <h2 className="sr-only">Dubai real estate briefings</h2>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {gridItems.map((art) => (
              <SpotlightCard key={art.slug} className="h-full">
                <Link
                  href={`/insights/${art.slug}`}
                  className="group flex h-full flex-col justify-between"
                >
                  <div>
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#eef4f9]">
                      <img
                        src={art.image}
                        alt={art.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                      <span className="absolute top-3 left-3 rounded-full bg-[#0e1925]/88 px-2.5 py-1 font-mono text-[10px] font-semibold tracking-[0.1em] text-white">
                        {formatBriefingDate(art.date)}
                      </span>
                    </div>
                    <div className="p-6">
                      <p className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#1c75ab]">
                        {art.category} · {art.readTime}
                      </p>
                      <h3 className="mt-2.5 text-[19px] font-medium leading-[1.25] tracking-[-0.025em] text-[#0e1925] transition-colors group-hover:text-[#1c75ab]">
                        {art.title}
                      </h3>
                      <p className="mt-2.5 line-clamp-3 text-xs leading-relaxed text-[#3f4e5e]">
                        {art.excerpt}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between border-t border-black/[0.06] px-6 py-4 text-xs font-medium text-[#0e1925]">
                    <span className="font-mono text-[11px] text-[#4a5a6b]">{art.readTime}</span>
                    <span className="inline-flex items-center gap-1 font-semibold transition-all group-hover:translate-x-0.5 group-hover:text-[#1c75ab]">
                      Read Briefing <ArrowUpRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </Link>
              </SpotlightCard>
            ))}
          </div>
        </div>
      )}

      {totalPages > 1 ? (
        <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => {
              setPage((p) => Math.max(1, p - 1));
              scrollToTop();
            }}
            className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full border border-[#0e1925]/15 bg-white px-4 py-2 text-xs font-semibold text-[#0e1925] transition-colors hover:bg-[#0e1925] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Previous</span>
          </button>

          <span className="rounded-full border border-[#0e1925]/12 bg-white px-4 py-2 font-mono text-xs font-semibold text-[#0e1925]">
            Page {safePage} of {totalPages}
          </span>

          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => {
              setPage((p) => Math.min(totalPages, p + 1));
              scrollToTop();
            }}
            className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full border border-[#0e1925]/15 bg-white px-4 py-2 text-xs font-semibold text-[#0e1925] transition-colors hover:bg-[#0e1925] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
          >
            <span>Next</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      ) : null}
    </section>
  );
}
