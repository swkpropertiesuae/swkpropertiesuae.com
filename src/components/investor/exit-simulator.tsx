"use client";

import React, { useMemo, useState } from "react";
import type { PropertyListing } from "@/lib/listings";
import { communityPricing, parsePaymentPlan, simulateExits } from "@/lib/investor";
import { RangeField, aed, pct } from "@/components/investor/ui";

function monthsToHandover(listing: PropertyListing): number {
  const year = Number((listing.handover.match(/20\d{2}/) || [])[0]);
  const from = new Date(listing.listedAt || "2026-01-01");
  if (!Number.isFinite(year) || Number.isNaN(from.getTime())) return 24;
  const q = listing.handover.match(/Q([1-4])/i);
  const handoverMonth = q ? Number(q[1]) * 3 - 1 : 9; // mid-quarter, or Q4 when no quarter given
  const months = (year - from.getFullYear()) * 12 + (handoverMonth - from.getMonth());
  return Math.max(6, Math.min(60, months));
}

export function ExitSimulator({ listing }: { listing: PropertyListing }) {
  const plan = parsePaymentPlan(listing.paymentPlan, listing.downPaymentPct);
  const pricing = communityPricing(listing.communitySlug);
  const yieldFromInventory =
    Number.isFinite(pricing.grossYieldPct) && pricing.grossYieldPct >= 3 && pricing.grossYieldPct <= 12;
  const defaultYield = yieldFromInventory ? Math.round(pricing.grossYieldPct * 10) / 10 : 6.5;

  const [exitAt, setExitAt] = useState(40);
  const [appreciation, setAppreciation] = useState(6);
  const [grossYield, setGrossYield] = useState(defaultYield);
  const [holdYears, setHoldYears] = useState(5);
  const [constructionMonths, setConstructionMonths] = useState(() => monthsToHandover(listing));

  const scenarios = useMemo(
    () =>
      simulateExits({
        priceAed: listing.priceAed,
        areaSqFt: listing.areaSqFt,
        serviceChargePerSqFt: listing.serviceChargePerSqFt,
        plan,
        constructionMonths,
        exitAtPct: exitAt,
        appreciationPct: appreciation,
        grossYieldPct: grossYield,
        holdYears,
        mortgageRatePct: 5.25,
        readyLtvPct: 80,
      }),
    // plan is derived from stable listing props
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [listing, constructionMonths, exitAt, appreciation, grossYield, holdYears]
  );

  const best = scenarios.reduce((a, b) => (b.annualisedPct > a.annualisedPct ? b : a));

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="space-y-5 lg:col-span-4">
        <div className="rounded-xl bg-[#f6f4ef] p-4 text-xs text-[#4a4d53]">
          <p className="font-medium text-[#0e1925]">Payment plan on this unit</p>
          <div className="mt-2 flex h-2.5 overflow-hidden rounded-full" aria-hidden>
            <div className="bg-[#0e1925]" style={{ width: `${plan.bookingPct}%` }} />
            <div className="bg-[#8a6a3c]" style={{ width: `${plan.constructionPct}%` }} />
            <div className="bg-[#e8dcc3]" style={{ width: `${plan.handoverPct}%` }} />
            <div className="bg-[#efe7d6]" style={{ width: `${plan.postHandoverPct}%` }} />
          </div>
          <p className="mt-2">
            {plan.bookingPct}% booking · {plan.constructionPct}% construction · {plan.handoverPct}% handover
            {plan.postHandoverPct ? ` · ${plan.postHandoverPct}% post-handover` : ""}
          </p>
        </div>
        <RangeField
          id="ex-exit"
          label="Flip exit point (construction %)"
          value={exitAt}
          min={10}
          max={95}
          step={5}
          display={`${exitAt}%`}
          onChange={setExitAt}
        />
        <RangeField
          id="ex-months"
          label="Months to handover"
          value={constructionMonths}
          min={6}
          max={60}
          step={1}
          display={`${constructionMonths} mo`}
          onChange={setConstructionMonths}
        />
        <RangeField
          id="ex-growth"
          label="Capital appreciation / year"
          value={appreciation}
          min={-5}
          max={15}
          step={0.5}
          display={pct(appreciation)}
          onChange={setAppreciation}
        />
        <RangeField
          id="ex-yield"
          label="Gross rental yield"
          value={grossYield}
          min={3}
          max={12}
          step={0.1}
          display={pct(grossYield)}
          onChange={setGrossYield}
        />
        <RangeField
          id="ex-hold"
          label="Years held after handover"
          value={holdYears}
          min={1}
          max={10}
          step={1}
          display={`${holdYears} yrs`}
          onChange={setHoldYears}
        />
      </div>

      <div className="space-y-4 lg:col-span-8">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {scenarios.map((s) => {
            const top = s.id === best.id;
            return (
              <div
                key={s.id}
                className={`flex flex-col rounded-2xl border p-5 ${
                  top ? "border-[#0e1925] bg-[#0e1925] text-white" : "border-black/[0.07] bg-white text-[#0e1925]"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-semibold leading-snug">{s.title}</p>
                  {top ? (
                    <span className="shrink-0 rounded-full bg-[#e8dcc3] px-2 py-0.5 text-[10px] font-semibold text-[#0e1925]">
                      Best p.a.
                    </span>
                  ) : null}
                </div>
                <p className={`mt-4 text-3xl font-medium tracking-[-0.03em] ${top ? "text-[#e8dcc3]" : ""}`}>
                  {pct(s.annualisedPct)}
                </p>
                <p className={`text-[11px] ${top ? "text-white/60" : "text-[#7b7d82]"}`}>
                  annualised · {pct(s.roiPct, 0)} total over {s.years.toFixed(1)} yrs
                </p>
                <dl className={`mt-4 space-y-1.5 text-xs ${top ? "text-white/80" : "text-[#4a4d53]"}`}>
                  <div className="flex justify-between gap-2">
                    <dt>Cash in</dt>
                    <dd className="font-mono">{aed(s.cashInAed)}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt>Net profit</dt>
                    <dd className={`font-mono ${s.profitAed < 0 ? "text-rose-500" : ""}`}>{aed(s.profitAed)}</dd>
                  </div>
                </dl>
                <ul className={`mt-auto space-y-1 pt-4 text-[11px] leading-snug ${top ? "text-white/55" : "text-[#7b7d82]"}`}>
                  {s.notes.map((n) => (
                    <li key={n}>· {n}</li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
        <p className="text-[11px] leading-relaxed text-[#7b7d82]">
          Projections, not promises. Net profit deducts 4% DLD, developer admin, 2% + VAT agency on exit, service
          charges and 5% management; the ready scenario assumes an 80% mortgage at 5.25%. {yieldFromInventory
            ? `Default yield is the median asking rent ÷ asking price across SWK's current ${listing.community} listings.`
            : "Default yield is a 6.5% Dubai-wide assumption; adjust it to your own rent estimate."} Off-plan resale is subject to the developer&apos;s assignment policy.
        </p>
      </div>
    </div>
  );
}
