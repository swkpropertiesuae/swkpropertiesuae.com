"use client";

import React from "react";
import type { PropertyListing } from "@/lib/listings";
import { communityPricing, serviceChargeBenchmark } from "@/lib/investor";
import { usePrefs } from "@/lib/prefs";
import { pct } from "@/components/investor/ui";

const VERDICT = {
  below: { label: "Below area average", cls: "bg-[#e6f4fc] text-[#0f4f78]" },
  "in-line": { label: "In line with area", cls: "bg-[#eef3f8] text-[#0e1925]" },
  above: { label: "Above area average", cls: "bg-amber-100 text-amber-900" },
} as const;

export function ServiceChargeHeatbar({ listing }: { listing: PropertyListing }) {
  const { formatPrice } = usePrefs();
  const b = serviceChargeBenchmark(listing);
  const pricing = communityPricing(listing.communitySlug, listing.propertyType);
  const annualServiceCharge = listing.areaSqFt * listing.serviceChargePerSqFt;
  const isSale = listing.purpose !== "rent";

  const hasRentComps =
    isSale &&
    listing.priceAed > 0 &&
    pricing.rentCount > 0 &&
    Number.isFinite(pricing.rentMedianPsf);
  const estRent = hasRentComps ? pricing.rentMedianPsf * listing.areaSqFt : NaN;
  const grossYield = hasRentComps ? (estRent / listing.priceAed) * 100 : NaN;
  const netYield = hasRentComps
    ? ((estRent * 0.95 - annualServiceCharge) / listing.priceAed) * 100
    : NaN;
  const markerFor = (v: number) =>
    b.cityMax > b.cityMin
      ? Math.max(0, Math.min(100, ((v - b.cityMin) / (b.cityMax - b.cityMin)) * 100))
      : 50;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <div className="rounded-2xl border border-black/[0.08] bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-semibold text-[#0e1925]">Service charge vs the market</p>
          <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${VERDICT[b.verdict].cls}`}>
            {VERDICT[b.verdict].label}
          </span>
        </div>
        <p className="mt-3 text-3xl font-medium tracking-[-0.03em] text-[#0e1925]">
          AED {b.value.toFixed(1)}
          <span className="text-base text-[#546272]"> / sq ft / yr</span>
        </p>
        <p className="text-xs text-[#4a5768]">≈ {formatPrice(annualServiceCharge)} a year for this unit</p>

        <div className="relative mt-8">
          <div
            className="h-3 rounded-full"
            style={{
              background: "linear-gradient(to right, #0f4f78, #2a92ce 45%, #60c6f4 72%, #d97706)",
            }}
            aria-hidden="true"
          />
          {Number.isFinite(b.communityAvg) ? (
            <div
              className="absolute -top-1 h-5 w-0.5 bg-[#0e1925]"
              style={{ left: `${markerFor(b.communityAvg)}%` }}
              title="Community average"
              aria-hidden="true"
            />
          ) : null}
          <div
            className="absolute -top-2 h-7 w-7 -translate-x-1/2 rounded-full border-4 border-white bg-[#0e1925] shadow"
            style={{ left: `${b.positionPct}%` }}
            aria-hidden="true"
          />
          <div className="mt-3 flex justify-between font-mono text-[10.5px] text-[#546272]">
            <span>AED {b.cityMin.toFixed(0)}</span>
            <span>AED {b.cityMax.toFixed(0)}</span>
          </div>
        </div>

        <dl className="mt-5 grid grid-cols-2 gap-3 text-xs">
          <div className="rounded-xl bg-[#f4f8fb] p-3">
            <dt className="text-[#546272]">{listing.community} avg</dt>
            <dd className="mt-1 font-mono font-semibold text-[#0e1925]">
              {b.communityCount >= 2 ? `AED ${b.communityAvg.toFixed(1)}` : "Not enough data"}
            </dd>
          </div>
          <div className="rounded-xl bg-[#f4f8fb] p-3">
            <dt className="text-[#546272]">Dubai avg (our book)</dt>
            <dd className="mt-1 font-mono font-semibold text-[#0e1925]">AED {b.cityAvg.toFixed(1)}</dd>
          </div>
        </dl>
        <p className="mt-4 text-[11px] leading-snug text-[#546272]">
          Benchmarked against {b.communityCount >= 2 ? `${b.communityCount} ${listing.community} units and ` : ""}all
          matching listings SWK currently markets. Confirm the current budget on the DLD Mollak service-charge
          index before signing.
        </p>
      </div>

      <div className="rounded-2xl border border-black/[0.08] bg-white p-6">
        <p className="text-sm font-semibold text-[#0e1925]">
          {isSale ? "Estimated net yield" : "What the landlord pays"}
        </p>
        {isSale && hasRentComps ? (
          <>
            <div className="mt-4 grid grid-cols-2 gap-4">
              <div>
                <p className="text-[11px] uppercase tracking-[0.16em] text-[#546272]">Gross</p>
                <p className="mt-1 text-3xl font-medium tracking-[-0.03em] text-[#0e1925]">{pct(grossYield)}</p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-[0.16em] text-[#546272]">Net</p>
                <p className="mt-1 text-3xl font-medium tracking-[-0.03em] text-[#0f4f78]">{pct(netYield)}</p>
              </div>
            </div>
            <div className="mt-5 space-y-2 text-xs">
              {[
                ["Est. annual rent", estRent],
                ["– Service charge", -annualServiceCharge],
                ["– Management (5%)", -estRent * 0.05],
              ].map(([k, v]) => (
                <div key={k as string} className="flex justify-between gap-3 text-[#4a5768]">
                  <span>{k}</span>
                  <span className="font-mono text-[#0e1925]">{formatPrice(v as number)}</span>
                </div>
              ))}
              <div className="flex justify-between gap-3 border-t border-black/[0.07] pt-2 font-semibold text-[#0e1925]">
                <span>Net income</span>
                <span className="font-mono">{formatPrice(estRent * 0.95 - annualServiceCharge)}</span>
              </div>
            </div>
            <p className="mt-4 text-[11px] leading-snug text-[#546272]">
              Rent estimate uses the median asking rent per sq ft of {pricing.rentCount} {listing.community} rental
              listing{pricing.rentCount === 1 ? "" : "s"} on our book. Ask for recent Ejari rents before committing.
            </p>
          </>
        ) : isSale ? (
          <p className="mt-4 text-sm leading-relaxed text-[#4a5768]">
            We don&apos;t currently market enough {listing.community} rentals to estimate a yield reliably. Ask the
            desk for recent Ejari-registered rents in {listing.building}.
          </p>
        ) : (
          <p className="mt-4 text-sm leading-relaxed text-[#4a5768]">
            Service charges are paid by the owner, not the tenant. Chiller / district cooling and DEWA are normally
            tenant costs — ask your advisor which provider serves {listing.building}.
          </p>
        )}
      </div>
    </div>
  );
}
