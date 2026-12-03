import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { buildMetadata, breadcrumbSchema, itemListLd, webPageLd } from "@/lib/seo";
import { JsonLd } from "@/components/seo/json-ld";
import { blogIndex, blogCategories } from "@/lib/blog-index";
import { GUIDES } from "@/lib/guides";
import { EnquiryForm } from "@/components/site/enquiry-form";
import { AvenloPageHeader } from "@/components/avenlo/page-header";
import { BracketLink } from "@/components/avenlo/bracket-button";
import { SectionEyebrow, SplitHeading } from "@/components/avenlo/motion";
import { InsightsExplorer } from "@/components/insights/insights-explorer";
import { SpotlightCard } from "@/components/ui/spotlight-card";

const PAGE_DESCRIPTION =
  "Plain-English 2026 Dubai property briefings on RERA escrow checks, DLD fees, Golden Visa rules, flagship developer launches, and net rental yields.";

export const metadata: Metadata = buildMetadata({
  title: "Dubai Real Estate Insights & 2026 Briefings",
  description: PAGE_DESCRIPTION,
  path: "/insights",
  keywords: [
    "Dubai real estate market insights 2026",
    "Dubai off-plan escrow Oqood guide",
    "UAE Golden Visa AED 2M property",
    "Dubai Metro Blue Line real estate",
    "Dubai net rental yield analysis",
  ],
});

export default function InsightsPage() {
  return (
    <div className="bg-transparent">
      <JsonLd
        id="ld-insights"
        data={[
          webPageLd({
            name: "Dubai Real Estate Insights & 2026 Market Briefings",
            description: PAGE_DESCRIPTION,
            path: "/insights",
            type: "CollectionPage",
          }),
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Market Insights", path: "/insights" },
          ]),
          itemListLd(
            "Dubai Real Estate Market Briefings",
            blogIndex.map((a) => ({ name: a.title, path: `/insights/${a.slug}` }))
          ),
        ]}
      />

      <AvenloPageHeader
        eyebrow="DUBAI MARKET BRIEFINGS · 2026"
        title="Notes from the"
        italic="Sheikh Zayed Road desk"
        lead="Working briefs written by our RERA-licensed advisors covering 2026 developer launches, DLD transfer mechanics, Mollak service charges, Golden Visa thresholds, and building-level rental yields."
        breadcrumb={[
          { label: "Home", href: "/" },
          { label: "Insights" },
        ]}
        actions={
          <BracketLink href="/calculators" variant="light" size="md">
            DLD &amp; Yield Calculators
          </BracketLink>
        }
      />

      <InsightsExplorer entries={blogIndex} categories={blogCategories} />

      {/* Core Dubai Handbooks Strip */}
      <section className="border-y border-white/60 bg-white/24 backdrop-blur-[2px] py-16">
        <div className="mx-auto max-w-[1260px] px-4 sm:px-8">
          <SectionEyebrow>CORE HANDBOOKS</SectionEyebrow>
          <SplitHeading
            primary="Step-by-step"
            muted="transaction manuals"
            size="md"
            inline
            className="mt-4"
          />
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {GUIDES.map((g, idx) => (
              <SpotlightCard key={g.slug}>
                <Link
                  href={`/guides/${g.slug}`}
                  className="group flex h-full flex-col justify-between p-6"
                >
                  <div>
                    <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#156ea1]">
                      {String(idx + 1).padStart(2, "0")} · {g.eyebrow}
                    </p>
                    <h3 className="mt-2.5 text-lg font-medium tracking-[-0.02em] text-[#0e1925] transition-colors group-hover:text-[#156ea1]">
                      {g.title}
                    </h3>
                  </div>
                  <span className="mt-5 inline-flex items-center gap-1 text-xs font-semibold text-[#0e1925] transition-all group-hover:translate-x-0.5 group-hover:text-[#156ea1]">
                    Open Guide <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </Link>
              </SpotlightCard>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 py-16 sm:px-8">
        <EnquiryForm
          context="advisory"
          heading="Request a Dubai building or district brief"
          subheading="Tell us which community or developer you are comparing and we will send recent DLD transaction comparables."
        />
      </section>
    </div>
  );
}
