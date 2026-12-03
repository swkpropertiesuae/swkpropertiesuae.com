"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { team } from "@/lib/swk";

type MetricView = "yield" | "tax";

const CITIES = [
  {
    name: "Dubai (Freehold)",
    highlight: true,
    yieldPct: 6.8,
    yieldLabel: "6.8% · 0% Income Tax",
    taxLabel: "4% DLD · 0% CGT · 0% Annual",
    taxBarPct: 12,
  },
  {
    name: "New York (Prime)",
    highlight: false,
    yieldPct: 3.8,
    yieldLabel: "3.8% · Taxed Income",
    taxLabel: "Up to ~38% CGT + ~1–2%/yr Property Tax",
    taxBarPct: 68,
  },
  {
    name: "London (Prime)",
    highlight: false,
    yieldPct: 3.4,
    yieldLabel: "3.4% · Taxed Income",
    taxLabel: "Up to 19% SDLT + 24% CGT",
    taxBarPct: 76,
  },
  {
    name: "Singapore (Foreign)",
    highlight: false,
    yieldPct: 3.1,
    yieldLabel: "3.1% · Taxed Income",
    taxLabel: "60% Foreign Buyer ABSD",
    taxBarPct: 96,
  },
] as const;

export function DubaiGlobalAdvantageCard() {
  const [view, setView] = useState<MetricView>("yield");

  return (
    <div className="relative flex min-h-[420px] sm:min-h-[460px] flex-col justify-between overflow-hidden rounded-2xl border border-white/80 bg-[#0e1925] p-6 sm:p-8 text-white shadow-[0_20px_54px_rgba(12,56,96,0.16)]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_85%_0%,rgba(42,146,206,0.24)_0%,transparent_58%)]"
      />

      <div className="relative z-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#60c6f4]">
            HOW DUBAI COMPARES GLOBALLY
          </span>
          <div className="inline-flex rounded-full border border-white/15 bg-white/[0.06] p-0.5 text-[11px]">
            <button
              type="button"
              aria-pressed={view === "yield"}
              onClick={() => setView("yield")}
              className={`cursor-pointer rounded-full px-3 py-1.5 font-medium transition-colors ${
                view === "yield" ? "bg-[#60c6f4] text-[#0e1925]" : "text-white/80 hover:text-white"
              }`}
            >
              Gross Yield
            </button>
            <button
              type="button"
              aria-pressed={view === "tax"}
              onClick={() => setView("tax")}
              className={`cursor-pointer rounded-full px-3 py-1.5 font-medium transition-colors ${
                view === "tax" ? "bg-[#60c6f4] text-[#0e1925]" : "text-white/80 hover:text-white"
              }`}
            >
              Buyer Tax Burden
            </button>
          </div>
        </div>

        <h3 className="mt-3 text-[20px] sm:text-[23px] font-medium leading-snug tracking-[-0.03em] text-white">
          {view === "yield"
            ? "Roughly double the rental yield of major Western capitals — with 0% income tax."
            : "One-time 4% DLD transfer vs. heavy overseas stamp duty and capital gains taxes."}
        </h3>

        <div className="mt-5 space-y-3.5">
          {CITIES.map((city) => {
            const pct = view === "yield" ? Math.round((city.yieldPct / 7.5) * 100) : city.taxBarPct;
            const detail = view === "yield" ? city.yieldLabel : city.taxLabel;
            return (
              <div key={city.name} className="space-y-1.5">
                <div className="flex items-baseline justify-between gap-2 text-xs">
                  <span className={city.highlight ? "font-semibold text-white" : "text-white/80"}>
                    {city.name}
                  </span>
                  <span
                    className={`font-mono text-[11px] tabular-nums ${
                      city.highlight ? "font-semibold text-[#60c6f4]" : "text-white/75"
                    }`}
                  >
                    {detail}
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-white/12">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      city.highlight
                        ? "bg-gradient-to-r from-[#2a92ce] to-[#60c6f4]"
                        : "bg-white/35"
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
        <p className="mt-4 text-[11px] leading-snug text-white/70">
          Indicative average gross yields and headline rates for non-resident individuals; actual returns and tax depend on the property and your tax residency.
        </p>
      </div>

      <div className="relative z-10 mt-6 rounded-2xl border border-white/15 bg-[#162436]/90 p-4 sm:p-5 backdrop-blur-xl">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center -space-x-1.5">
            {team.slice(0, 5).map((advisor) => (
              <img
                key={advisor.slug}
                src={advisor.photo}
                alt={advisor.name}
                loading="lazy"
                className="h-8 w-8 sm:h-9 sm:w-9 rounded-full border border-white/60 object-cover object-top"
              />
            ))}
          </div>
          <Link
            href="/agents"
            className="inline-flex shrink-0 whitespace-nowrap items-center gap-1 rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-white transition-colors hover:bg-[#60c6f4] hover:text-[#0e1925]"
          >
            <span>Our Team</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-3.5 flex items-end justify-between gap-4">
          <p className="max-w-[260px] text-xs leading-snug text-white/88">
            Direct developer allocations, resale negotiations, and DLD transfer support under one roof.
          </p>
          <div className="shrink-0 text-right leading-none">
            <span className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#60c6f4]">
              Sheikh Zayed Rd
            </span>
            <span className="mt-1 block text-xs text-white/80">
              25th Fl · Al Saqr
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
