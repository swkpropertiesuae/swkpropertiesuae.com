"use client";

import React from "react";
import type { PropertyListing } from "@/lib/listings";
import { communityPricing, serviceChargeBenchmark } from "@/lib/investor";
import { aed, pct } from "@/components/investor/ui";

const VERDICT = {
  below: { label: "Below area average", cls: "bg-emerald-100 text-emerald-800" },
  "in-line": { label: "In line with area", cls: "bg-[#f3ede1] text-[#0e1925]" },
  above: { label: "Above area average", cls: "bg-amber-100 text-amber-800" },
} as const;

export function ServiceChargeHeatbar({ listing }: { listing: PropertyListing }) {
  const b = serviceChargeBenchmark(listing);
  const pricing = communityPricing(listing.communitySlug, listing.propertyType);
  const annualServiceCharge = listing.areaSqFt * listing.serviceChargePerSqFt;
  const isSale = listing.purpose !== "rent";

  const hasRentComps = isSale && pricing.rentCount > 0 && Number.isFinite(pricing.rentMedianPsf);
  const estRent = hasRentComps ? pricing.rentMedianPsf * listing.areaSqFt : NaN;
  const grossYield = hasRentComps ? (estRent / listing.priceAed) * 100 : NaN;
  const netYield = hasRentComps ? ((estRent * 0.95 - annualServiceCharge) / listing.priceAed) * 100 : NaN;
  const markerFor = (v: number) =>
    b.cityMax > b.cityMin ? Math.max(0, Math.min(100, ((v - b.cityMin) / (b.cityMax - b.cityMin)) * 100)) : 50;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <div className="rounded-2xl border border-black/[0.07] bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-semibold text-[#0e1925]">Service charge vs the market</p>
          <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${VERDICT[b.verdict].cls}`}>
            {VERDICT[b.verdict].label}
          </span>
        </div>
        <p className="mt-3 text-3xl font-medium tracking-[-0.03em] text-[#0e1925]">
          AED {b.value.toFixed(1)}
          <span className="text-base text-[#7b7d82]"> / sq ft / yr</span>
        </p>
        <p className="text-xs text-[#4a4d53]">≈ {aed(annualServiceCharge)} a year for this unit</p>

        <div className="relative mt-8">
          <div
            className="h-3 rounded-full"
            style={{ background: "linear-gradient(to right, #34d399, #e8dcc3 45%, #fbbf24 75%, #f87171)" }}
            aria-hidden
          />
          {Number.isFinite(b.communityAvg) ? (
            <div
              className="absolute -top-1 h-5 w-0.5 bg-[#4a4d53]"
              style={{ left: `${markerFor(b.communityAvg)}%` }}
              title="Community average"
              aria-hidden
            />
          ) : null}
          <div
            className="absolute -top-2 h-7 w-7 -translate-x-1/2 rounded-full border-4 border-white bg-[#0e1925] shadow"
            style={{ left: `${b.positionPct}%` }}
            aria-hidden
          />
          <div className="mt-3 flex justify-between font-mono text-[10px] text-[#7b7d82]">
            <span>AED {b.cityMin.toFixed(0)}</span>
            <span>AED {b.cityMax.toFixed(0)}</span>
          </div>
        </div>

        <dl className="mt-5 grid grid-cols-2 gap-3 text-xs">
          <div className="rounded-xl bg-[#f6f4ef] p-3">
            <dt className="text-[#7b7d82]">{listing.community} avg</dt>
            <dd className="mt-1 font-mono font-semibold text-[#0e1925]">
              {b.communityCount >= 2 ? `AED ${b.communityAvg.toFixed(1)}` : "Not enough data"}
            </dd>
          </div>
          <div className="rounded-xl bg-[#f6f4ef] p-3">
            <dt className="text-[#7b7d82]">Dubai avg (our book)</dt>
            <dd className="mt-1 font-mono font-semibold text-[#0e1925]">AED {b.cityAvg.toFixed(1)}</dd>
          </div>
        </dl>
        <p className="mt-4 text-[11px] leading-snug text-[#7b7d82]">
          Benchmarked against {b.communityCount >= 2 ? `${b.communityCount} ${listing.community} units and ` : ""}all
          residential sale listings SWK currently markets. Confirm the latest figure on the DLD Mollak service-charge
          index before purchase.
        </p>
      </div>

      <div className="rounded-2xl border border-black/[0.07] bg-white p-6">
        <p className="text-sm font-semibold text-[#0e1925]">
          {isSale ? "Estimated net yield" : "What the landlord pays"}
        </p>
        {isSale && hasRentComps ? (
          <>
            <div className="mt-4 grid grid-cols-2 gap-4">
              <div>
                <p className="text-[11px] uppercase tracking-[0.16em] text-[#7b7d82]">Gross</p>
                <p className="mt-1 text-3xl font-medium tracking-[-0.03em] text-[#0e1925]">{pct(grossYield)}</p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-[0.16em] text-[#7b7d82]">Net</p>
                <p className="mt-1 text-3xl font-medium tracking-[-0.03em] text-[#8a6a3c]">{pct(netYield)}</p>
              </div>
            </div>
            <div className="mt-5 space-y-2 text-xs">
              {[
                ["Est. annual rent", estRent],
                ["– Service charge", -annualServiceCharge],
                ["– Management (5%)", -estRent * 0.05],
              ].map(([k, v]) => (
                <div key={k as string} className="flex justify-between gap-3 text-[#4a4d53]">
                  <span>{k}</span>
                  <span className="font-mono text-[#0e1925]">{aed(v as number)}</span>
                </div>
              ))}
              <div className="flex justify-between gap-3 border-t border-black/[0.07] pt-2 font-semibold text-[#0e1925]">
                <span>Net income</span>
                <span className="font-mono">{aed(estRent * 0.95 - annualServiceCharge)}</span>
              </div>
            </div>
            <p className="mt-4 text-[11px] leading-snug text-[#7b7d82]">
              Rent estimate uses the median asking rent per sq ft of {pricing.rentCount} {listing.community} rental
              listing{pricing.rentCount === 1 ? "" : "s"} on our book. Ask for verified Ejari comparables before you
              commit.
            </p>
          </>
        ) : isSale ? (
          <p className="mt-4 text-sm leading-relaxed text-[#4a4d53]">
            We don&apos;t currently market enough {listing.community} rentals to estimate a yield honestly. Ask the
            desk for Ejari-registered rents in {listing.building}.
          </p>
        ) : (
          <p className="mt-4 text-sm leading-relaxed text-[#4a4d53]">
            Service charges are paid by the owner, not the tenant. Chiller / district-cooling and DEWA are usually
            tenant costs — ask the advisor which provider serves {listing.building}.
          </p>
        )}
      </div>
    </div>
  );
}
