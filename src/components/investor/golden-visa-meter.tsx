"use client";

import React from "react";
import Link from "next/link";
import { BadgeCheck, Plane } from "lucide-react";
import { GOLDEN_VISA_THRESHOLD_AED, goldenVisaStatus, goldenVisaTopUps } from "@/lib/investor";
import { aed, aedCompact } from "@/components/investor/ui";

/**
 * Progress towards the AED 2M real-estate threshold for the 10-year UAE Golden Visa.
 * Values can be combined across several properties, which is why we suggest add-ons.
 */
export function GoldenVisaMeter({
  totalAed,
  excludeSlugs = [],
  label = "This property",
  compact = false,
  onNavigate,
}: {
  totalAed: number;
  excludeSlugs?: string[];
  label?: string;
  compact?: boolean;
  onNavigate?: () => void;
}) {
  const status = goldenVisaStatus(totalAed);
  const topUps = compact ? [] : goldenVisaTopUps(status.gapAed, excludeSlugs, 3);

  return (
    <div
      className={`rounded-2xl border p-5 ${
        status.eligible
          ? "border-[#2a92ce]/30 bg-gradient-to-br from-[#0e1925] to-[#162436] text-white"
          : "border-black/[0.07] bg-[#f4f8fb] text-[#0e1925]"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          {status.eligible ? (
            <BadgeCheck className="h-5 w-5 text-[#60c6f4]" aria-hidden />
          ) : (
            <Plane className="h-5 w-5 text-[#2a92ce]" aria-hidden />
          )}
          <p className="text-sm font-semibold">10-Year UAE Golden Visa</p>
        </div>
        <span
          className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
            status.eligible ? "bg-[#60c6f4] text-[#0e1925]" : "bg-white text-[#4a5768]"
          }`}
        >
          {status.eligible ? "Threshold met" : `${status.progressPct}%`}
        </span>
      </div>

      <div
        className={`mt-4 h-2 overflow-hidden rounded-full ${status.eligible ? "bg-white/15" : "bg-[#dbe5ee]"}`}
        role="progressbar"
        aria-label="Progress to AED 2 million Golden Visa threshold"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={status.progressPct}
      >
        <div
          className="h-full rounded-full bg-gradient-to-r from-[#2a92ce] to-[#60c6f4] transition-[width] duration-500"
          style={{ width: `${status.progressPct}%` }}
        />
      </div>

      <p className={`mt-3 text-xs leading-relaxed ${status.eligible ? "text-white/75" : "text-[#4a5768]"}`}>
        {status.eligible ? (
          <>
            {label} at {aedCompact(status.totalAed)} meets the {aedCompact(GOLDEN_VISA_THRESHOLD_AED)} property
            threshold. Mortgaged and off-plan units can qualify subject to bank NOC and ICP rules.
          </>
        ) : (
          <>
            Add <strong className="text-[#0e1925]">{aed(status.gapAed)}</strong> more in UAE property to reach the{" "}
            {aedCompact(GOLDEN_VISA_THRESHOLD_AED)} threshold. Values across several properties can be combined.
          </>
        )}
      </p>

      {topUps.length > 0 ? (
        <div className="mt-4 space-y-2">
          <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#7a8797]">
            Add-ons that close the gap
          </p>
          {topUps.map((l) => (
            <Link
              key={l.slug}
              href={`/properties/${l.slug}`}
              onClick={onNavigate}
              className="flex items-center justify-between gap-3 rounded-xl border border-black/[0.06] bg-white px-3.5 py-2.5 text-xs hover:border-[#0e1925]"
            >
              <span className="min-w-0 truncate font-medium text-[#0e1925]">
                {l.bedrooms === 0 ? "Studio" : `${l.bedrooms} BR`} · {l.building}
              </span>
              <span className="shrink-0 font-mono text-[#4a5768]">{aedCompact(l.priceAed)}</span>
            </Link>
          ))}
        </div>
      ) : null}

      <p className={`mt-3 text-[10px] leading-snug ${status.eligible ? "text-white/50" : "text-[#7a8797]"}`}>
        Based on asking price; eligibility uses the DLD-registered value and is decided by ICP / GDRFA. Guidance only, not immigration advice.
      </p>
    </div>
  );
}
