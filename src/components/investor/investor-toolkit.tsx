"use client";

import React, { useState } from "react";
import type { PropertyListing } from "@/lib/listings";
import { SectionEyebrow, SplitHeading } from "@/components/avenlo/motion";
import { CostToClose } from "@/components/investor/cost-to-close";
import { ExitSimulator } from "@/components/investor/exit-simulator";
import { ServiceChargeHeatbar } from "@/components/investor/service-charge-heatbar";
import { CARD } from "@/components/investor/ui";

type Tab = "cost" | "exit" | "charges";

/** Listing-specific investor tools, pre-loaded with this unit's price, plan, size and service charge. */
export function InvestorToolkit({ listing }: { listing: PropertyListing }) {
  const isSale = listing.purpose !== "rent";
  const isOffPlan = listing.purpose === "off-plan" || listing.completion === "Off-Plan";
  const tabs: { id: Tab; label: string }[] = [
    ...(isSale ? [{ id: "cost" as const, label: "True cost to close" }] : []),
    ...(isOffPlan ? [{ id: "exit" as const, label: "Off-plan vs ready ROI" }] : []),
    { id: "charges", label: isSale ? "Service charge & net yield" : "Service charge" },
  ];
  const [tab, setTab] = useState<Tab>(tabs[0].id);

  return (
    <section id="investor-toolkit" className="mx-auto max-w-[1260px] px-4 py-14 sm:px-8">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <SectionEyebrow>INVESTOR TOOLKIT</SectionEyebrow>
          <SplitHeading primary="Run the numbers" muted="on this exact unit" size="md" className="mt-4" />
        </div>
        {tabs.length > 1 ? (
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Investor tools">
            {tabs.map((t) => (
              <button
                key={t.id}
                id={`tk-tab-${t.id}`}
                type="button"
                role="tab"
                aria-selected={tab === t.id}
                aria-controls={`tk-panel-${t.id}`}
                onClick={() => setTab(t.id)}
                className={`cursor-pointer rounded-full px-5 py-2.5 text-xs font-medium transition-colors ${
                  tab === t.id
                    ? "bg-[#0e1925] text-white"
                    : "border border-black/10 bg-white text-[#4a4d53] hover:text-[#0e1925]"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      <div
        id={`tk-panel-${tab}`}
        role="tabpanel"
        aria-labelledby={`tk-tab-${tab}`}
        className={`${CARD} mt-8 p-5 sm:p-8`}
      >
        {tab === "cost" ? (
          <CostToClose listing={listing} />
        ) : tab === "exit" ? (
          <ExitSimulator listing={listing} />
        ) : (
          <ServiceChargeHeatbar listing={listing} />
        )}
      </div>
    </section>
  );
}
