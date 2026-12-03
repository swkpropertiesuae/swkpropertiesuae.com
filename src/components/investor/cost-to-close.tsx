"use client";

import React, { useMemo, useState } from "react";
import { ExternalLink } from "lucide-react";
import type { PropertyListing } from "@/lib/listings";
import {
  BUYER_PROFILES,
  DEFAULT_BANK_MARGIN_PCT,
  EIBOR_REFERENCE_LABEL,
  ILLUSTRATIVE_EIBOR_3M_PCT,
  acquisitionCost,
  maxLtvPct,
  parsePaymentPlan,
  type BuyerProfile,
} from "@/lib/investor";
import { usePrefs } from "@/lib/prefs";
import { SITE } from "@/lib/swk";
import { RangeField, Segmented, aed, pct } from "@/components/investor/ui";

export function CostToClose({ listing }: { listing: PropertyListing }) {
  const { formatPrice, trackEvent } = usePrefs();
  const offPlan = listing.purpose === "off-plan" || listing.completion === "Off-Plan";
  const plan = parsePaymentPlan(listing.paymentPlan, listing.downPaymentPct);

  const [profile, setProfile] = useState<BuyerProfile>("resident-first");
  const [financed, setFinanced] = useState(!offPlan);
  const cap = maxLtvPct(profile, listing.priceAed, offPlan);
  const [ltv, setLtv] = useState(cap);
  const [eibor, setEibor] = useState(ILLUSTRATIVE_EIBOR_3M_PCT);
  const [margin, setMargin] = useState(DEFAULT_BANK_MARGIN_PCT);
  const [years, setYears] = useState(25);

  const effectiveLtv = Math.min(ltv, cap);

  const r = useMemo(
    () =>
      acquisitionCost({
        priceAed: listing.priceAed,
        offPlan,
        financed,
        profile,
        ltvPct: effectiveLtv,
        eiborPct: eibor,
        marginPct: margin,
        years,
        bookingPct: plan.bookingPct,
      }),
    [listing.priceAed, offPlan, financed, profile, effectiveLtv, eibor, margin, years, plan.bookingPct],
  );

  const summary = [
    `Hello SWK Properties, please confirm my cost-to-close for ${listing.title} (Ref ${listing.reference}):`,
    `• Price: ${aed(listing.priceAed)}`,
    ...r.lines.map((l) => `• ${l.label}: ${aed(l.aed)}`),
    offPlan
      ? `• Booking instalment (${plan.bookingPct}%): ${aed(r.downPaymentAed)}`
      : `• Down payment: ${aed(r.downPaymentAed)}`,
    `• Estimated cash to close: ${aed(r.cashToCloseAed)}`,
    r.monthlyAed ? `• Monthly instalment: ${aed(r.monthlyAed)} at ${r.ratePct.toFixed(2)}% over ${years} yrs` : "",
  ]
    .filter(Boolean)
    .join("\n");

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="space-y-5 lg:col-span-5">
        <div>
          <p className="mb-2 text-xs font-medium text-[#334155]">Buyer profile (sets the CBUAE LTV cap)</p>
          <select
            aria-label="Buyer profile"
            value={profile}
            onChange={(e) => {
              const next = e.target.value as BuyerProfile;
              setProfile(next);
              setLtv(maxLtvPct(next, listing.priceAed, offPlan));
            }}
            className="w-full rounded-lg border border-black/14 bg-white px-3 py-2.5 text-base sm:text-sm text-[#0e1925] focus:border-[#0e1925] focus:outline-none"
          >
            {BUYER_PROFILES.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
          </select>
        </div>

        {offPlan ? (
          <p className="rounded-xl bg-[#f4f8fb] p-3.5 text-xs leading-relaxed text-[#4a5768]">
            Off-plan: instalments go to the developer&apos;s RERA escrow account. Bank finance (max 50% LTV) is
            only drawn at handover, and there are no trustee or mortgage registration fees at booking.
          </p>
        ) : (
          <>
            <Segmented
              label="Payment method"
              value={financed ? "mortgage" : "cash"}
              options={[
                { id: "mortgage", label: "Mortgage" },
                { id: "cash", label: "Cash buyer" },
              ]}
              onChange={(v) => setFinanced(v === "mortgage")}
            />
            {financed ? (
              <div className="space-y-4">
                <RangeField
                  id="ctc-ltv"
                  label={`Loan-to-value (cap ${cap}%)`}
                  value={effectiveLtv}
                  min={0}
                  max={cap}
                  step={5}
                  display={`${effectiveLtv}%`}
                  onChange={setLtv}
                />
                <RangeField
                  id="ctc-eibor"
                  label="3-month EIBOR"
                  value={eibor}
                  min={0}
                  max={8}
                  step={0.05}
                  display={pct(eibor, 2)}
                  onChange={setEibor}
                />
                <RangeField
                  id="ctc-margin"
                  label="Bank margin over EIBOR"
                  value={margin}
                  min={0.5}
                  max={3.5}
                  step={0.05}
                  display={pct(margin, 2)}
                  onChange={setMargin}
                />
                <RangeField
                  id="ctc-years"
                  label="Tenure"
                  value={years}
                  min={5}
                  max={25}
                  step={1}
                  display={`${years} yrs`}
                  onChange={setYears}
                />
                <p className="text-[11px] leading-snug text-[#546272]">
                  EIBOR moves daily. Check today&apos;s fixing at the{" "}
                  <a
                    href="https://www.centralbank.ae/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-0.5 text-[#0e1925] underline"
                  >
                    Central Bank of the UAE <ExternalLink className="h-3 w-3" />
                  </a>
                  ; the default reflects 3M EIBOR {EIBOR_REFERENCE_LABEL}.
                </p>
              </div>
            ) : null}
          </>
        )}
      </div>

      <div className="lg:col-span-7">
        <div className="rounded-2xl bg-[#0e1925] p-6 text-white">
          <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#9bb2c9]">Cash needed to close</p>
          <p className="mt-2 text-3xl font-medium tracking-[-0.03em] text-[#60c6f4] sm:text-4xl">
            {formatPrice(r.cashToCloseAed)}
          </p>
          <p className="mt-1 text-xs text-white/75">
            {offPlan ? `${plan.bookingPct}% booking` : `${100 - r.ltvPct}% down payment`} + fees of{" "}
            {formatPrice(r.feesAed)} ({pct(r.feesPctOfPrice)} of price)
          </p>
          {r.monthlyAed > 0 ? (
            <div className="mt-5 flex flex-wrap gap-6 border-t border-white/10 pt-4">
              <div>
                <p className="text-[11px] uppercase tracking-[0.16em] text-[#9bb2c9]">Monthly instalment</p>
                <p className="mt-1 text-xl font-medium">{formatPrice(r.monthlyAed)}</p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-[0.16em] text-[#9bb2c9]">Loan</p>
                <p className="mt-1 text-xl font-medium">{formatPrice(r.loanAed)}</p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-[0.16em] text-[#9bb2c9]">Rate</p>
                <p className="mt-1 text-xl font-medium">{pct(r.ratePct, 2)}</p>
              </div>
            </div>
          ) : null}
        </div>

        <dl className="mt-4 divide-y divide-black/[0.07] rounded-2xl border border-black/[0.07] bg-white px-5 text-sm">
          <div className="flex items-center justify-between gap-4 py-3">
            <dt className="text-[#4a5768]">{offPlan ? `Booking instalment (${plan.bookingPct}%)` : "Down payment"}</dt>
            <dd className="font-mono font-medium text-[#0e1925]">{formatPrice(r.downPaymentAed)}</dd>
          </div>
          {r.lines.map((l) => (
            <div key={l.label} className="flex items-center justify-between gap-4 py-3">
              <dt className="text-[#4a5768]">
                {l.label}
                {l.note ? <span className="block text-[11px] text-[#5c6b7c]">{l.note}</span> : null}
              </dt>
              <dd className="font-mono font-medium text-[#0e1925]">{formatPrice(l.aed)}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-[11px] text-[#546272]">
            Fees per DLD &amp; CBUAE schedules; bank fees vary by lender.
          </p>
          <a
            href={`${SITE.salesWhatsappUrl}?text=${encodeURIComponent(summary)}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() =>
              trackEvent("whatsapp_click", {
                location: "cost_to_close",
                propertyRef: listing.reference,
              })
            }
            className="rounded-full bg-[#0e1925] px-4 py-2 text-[11px] font-medium uppercase tracking-[0.14em] text-white hover:bg-[#1c75ab]"
          >
            Get written cost sheet
          </a>
        </div>
      </div>
    </div>
  );
}
