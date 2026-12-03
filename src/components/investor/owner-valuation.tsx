"use client";

import React, { useMemo, useState } from "react";
import { Gauge } from "lucide-react";
import { communities, SITE } from "@/lib/swk";
import { VIEW_PREMIUMS, ownerValuation, type ValuationInputs } from "@/lib/investor";
import { usePrefs } from "@/lib/prefs";
import { CARD, Eyebrow, Segmented, aed } from "@/components/investor/ui";
import { WhatsAppIcon } from "@/components/site/whatsapp-icon";

const TYPES = ["Apartment", "Villa", "Townhouse", "Penthouse"] as const;

export function OwnerValuation() {
  const { formatPrice, trackEvent } = usePrefs();
  const [building, setBuilding] = useState("");
  const [inputs, setInputs] = useState<ValuationInputs>({
    communitySlug: "dubai-marina",
    propertyType: "Apartment",
    areaSqFt: 1200,
    floor: "mid",
    viewId: "standard",
    condition: "original",
  });
  const [revealed, setRevealed] = useState(false);
  const set = <K extends keyof ValuationInputs>(k: K, v: ValuationInputs[K]) => {
    setInputs((prev) => ({ ...prev, [k]: v }));
  };

  const result = useMemo(() => ownerValuation(inputs), [inputs]);
  const communityName = communities.find((c) => c.slug === inputs.communitySlug)?.name ?? inputs.communitySlug;

  const message = [
    "Hello SWK Properties, I'd like a DLD-evidenced valuation and to discuss listing exclusively:",
    `• Building / community: ${building.trim().slice(0, 80) || "—"}, ${communityName}`,
    `• ${inputs.propertyType}, ${inputs.areaSqFt.toLocaleString("en-US")} sq ft, ${inputs.floor} floor, ${
      VIEW_PREMIUMS.find((v) => v.id === inputs.viewId)?.label
    } view, ${inputs.condition}`,
    result.ok ? `• Online indicative band: ${aed(result.lowAed)} – ${aed(result.highAed)}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  return (
    <section id="valuation" className="mx-auto max-w-[1260px] px-4 py-14 sm:px-8">
      <div className={`${CARD} grid grid-cols-1 gap-8 p-6 sm:p-10 lg:grid-cols-12`}>
        <form
          className="space-y-5 lg:col-span-6"
          onSubmit={(e) => {
            e.preventDefault();
            setRevealed(true);
          }}
        >
          <div className="flex items-center gap-2">
            <Gauge className="h-5 w-5 text-[#1c75ab]" aria-hidden="true" />
            <Eyebrow>60-second owner valuation</Eyebrow>
          </div>
          <h2 className="text-3xl font-medium tracking-[-0.035em] text-[#0e1925]">What is my property worth?</h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block text-xs font-medium text-[#334155]">
              Building or project
              <input
                value={building}
                maxLength={80}
                onChange={(e) => setBuilding(e.target.value)}
                placeholder="e.g. Marina Gate 2"
                className="mt-1.5 w-full rounded-lg border border-black/14 bg-white px-3 py-2.5 text-base sm:text-sm text-[#0e1925] placeholder:text-[#64748b] focus:border-[#0e1925] focus:outline-none"
              />
            </label>
            <label className="block text-xs font-medium text-[#334155]">
              Community
              <select
                value={inputs.communitySlug}
                onChange={(e) => set("communitySlug", e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-black/14 bg-white px-3 py-2.5 text-base sm:text-sm text-[#0e1925] focus:border-[#0e1925] focus:outline-none"
              >
                {communities.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-xs font-medium text-[#334155]">
              Property type
              <select
                value={inputs.propertyType}
                onChange={(e) => set("propertyType", e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-black/14 bg-white px-3 py-2.5 text-base sm:text-sm text-[#0e1925] focus:border-[#0e1925] focus:outline-none"
              >
                {TYPES.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </label>
            <label className="block text-xs font-medium text-[#334155]">
              Built-up area (sq ft)
              <input
                type="number"
                inputMode="numeric"
                min={200}
                max={50000}
                value={inputs.areaSqFt || ""}
                onChange={(e) => {
                  const n = Number(e.target.value);
                  set("areaSqFt", Number.isFinite(n) ? Math.max(0, Math.min(50000, Math.round(n))) : 0);
                }}
                className="mt-1.5 w-full rounded-lg border border-black/14 bg-white px-3 py-2.5 text-base sm:text-sm text-[#0e1925] focus:border-[#0e1925] focus:outline-none"
              />
            </label>
          </div>

          <div>
            <p className="mb-2 text-xs font-medium text-[#334155]">View</p>
            <Segmented
              label="View"
              value={inputs.viewId}
              options={VIEW_PREMIUMS.map((v) => ({ id: v.id, label: v.label }))}
              onChange={(v) => set("viewId", v)}
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <p className="mb-2 text-xs font-medium text-[#334155]">Floor</p>
              <Segmented
                label="Floor"
                value={inputs.floor}
                options={[
                  { id: "low", label: "Low" },
                  { id: "mid", label: "Mid" },
                  { id: "high", label: "High" },
                ]}
                onChange={(v) => set("floor", v)}
              />
            </div>
            <div>
              <p className="mb-2 text-xs font-medium text-[#334155]">Condition</p>
              <Segmented
                label="Condition"
                value={inputs.condition}
                options={[
                  { id: "original", label: "Original" },
                  { id: "upgraded", label: "Upgraded" },
                ]}
                onChange={(v) => set("condition", v)}
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full cursor-pointer rounded-full bg-[#0e1925] px-6 py-3.5 text-xs font-medium uppercase tracking-[0.16em] text-white hover:bg-[#1c75ab] sm:w-auto"
          >
            Show my valuation band
          </button>
        </form>

        <div className="lg:col-span-6" aria-live="polite">
          <div className="flex h-full flex-col rounded-2xl bg-[#0e1925] p-6 text-white sm:p-8">
            <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#9bb2c9]">
              Indicative asking-price band
            </p>
            {revealed && result.ok ? (
              <>
                <p className="mt-4 text-3xl font-medium tracking-[-0.03em] text-[#60c6f4] sm:text-4xl">
                  {formatPrice(result.lowAed, { compact: true })} –{" "}
                  {formatPrice(result.highAed, { compact: true })}
                </p>
                <p className="mt-1 text-sm text-white/80">Mid-point {formatPrice(result.midAed)}</p>

                <dl className="mt-6 space-y-2 text-xs text-white/82">
                  <div className="flex justify-between gap-3">
                    <dt>Base asking AED / sq ft</dt>
                    <dd className="font-mono">AED {Math.round(result.basePsf).toLocaleString("en-US")}</dd>
                  </div>
                  {result.adjustments.map((a) => (
                    <div key={a.label} className="flex justify-between gap-3">
                      <dt>{a.label}</dt>
                      <dd className="font-mono">
                        {a.pct > 0 ? "+" : ""}
                        {a.pct}%
                      </dd>
                    </div>
                  ))}
                </dl>
                <p className="mt-5 text-[11px] leading-relaxed text-white/70">
                  Based on {result.sampleSize} comparable {result.usedCityFallback ? "Dubai-wide" : communityName}{" "}
                  asking prices on SWK&apos;s book — not DLD transfers. Our advisors replace this with achieved DLD
                  sales in your building before you sign RERA Form A.
                </p>
              </>
            ) : revealed ? (
              <p className="mt-4 text-sm text-white/80">
                Enter the built-up area so we can size the band — or message the desk for a DLD-evidenced figure.
              </p>
            ) : (
              <p className="mt-4 text-sm leading-relaxed text-white/80">
                Pick your community, size, and view. We benchmark against comparable stock SWK is marketing today and
                show a band immediately — no phone number needed.
              </p>
            )}

            <div className="mt-auto flex flex-col gap-3 pt-8 sm:flex-row">
              <a
                href={`${SITE.salesWhatsappUrl}?text=${encodeURIComponent(message)}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent("whatsapp_click", { location: "owner_valuation" })}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#60c6f4] px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#0e1925] hover:bg-white"
              >
                <WhatsAppIcon className="h-4 w-4" />
                List exclusively
              </a>
              <a
                href="#list-form"
                className="inline-flex flex-1 items-center justify-center rounded-full border border-white/25 px-5 py-3 text-xs font-medium uppercase tracking-[0.14em] text-white hover:bg-white/10"
              >
                Get DLD valuation
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
