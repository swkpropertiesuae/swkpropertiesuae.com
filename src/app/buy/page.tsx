import type { Metadata } from "next";
import { PropertyCard } from "@/components/site/property-card";
import { EnquiryForm } from "@/components/site/enquiry-form";
import { JsonLd } from "@/components/seo/json-ld";
import { LISTINGS } from "@/lib/listings";
import { breadcrumbLd, buildMeta, itemListLd, KW, webPageLd } from "@/lib/seo";
import { AvenloPageHeader } from "@/components/avenlo/page-header";
import { BracketLink } from "@/components/avenlo/bracket-button";
import { SectionEyebrow, SplitHeading } from "@/components/avenlo/motion";
import { ListingDisclaimer } from "@/components/site/listing-disclaimer";

const PAGE_DESCRIPTION =
  "Buy ready apartments, villas, townhouses, and offices in Dubai with RERA Form F, NOC, and DLD Trustee transfer support from SWK Properties (ORN 51517).";

export const metadata: Metadata = buildMeta({
  title: "Buy Ready Property in Dubai | Secondary Market Homes",
  description: PAGE_DESCRIPTION,
  path: "/buy",
  image: "/img/hero/banner-buy.webp",
  keywords: KW.buy,
});

export default function BuyPage() {
  const buyListings = LISTINGS.filter((l) => l.purpose === "buy");

  return (
    <div className="bg-transparent">
      <JsonLd
        data={[
          webPageLd({
            name: "Buy Ready Property in Dubai | Secondary Market Homes",
            description: PAGE_DESCRIPTION,
            path: "/buy",
            type: "CollectionPage",
          }),
          breadcrumbLd([
            { name: "Home", path: "/" },
            { name: "Properties", path: "/properties" },
            { name: "Buy Ready Property", path: "/buy" },
          ]),
          ...(buyListings.length > 0
            ? [
                itemListLd(
                  "Ready Properties for Sale in Dubai",
                  buyListings.map((l) => ({ name: l.title, path: `/properties/${l.slug}` }))
                ),
              ]
            : []),
        ]}
      />

      <AvenloPageHeader
        eyebrow="SECONDARY MARKET · READY HOMES"
        title="Buy ready homes across"
        italic="Dubai freehold districts"
        lead="Every secondary resale advised by SWK Properties is checked for Title Deed status, RERA Mollak service-charge history, and recent DLD comparable transfers."
        breadcrumb={[
          { label: "Home", href: "/" },
          { label: "Properties", href: "/properties" },
          { label: "Buy Ready" },
        ]}
        actions={
          <>
            <BracketLink href="/properties?purpose=buy" variant="light" size="md">
              Filter Ready Inventory
            </BracketLink>
            <BracketLink href="/guides/buying" variant="light" size="md">
              Dubai Buying Guide
            </BracketLink>
          </>
        }
      />

      <section className="mx-auto max-w-[1260px] px-4 py-16 sm:px-8">
        {buyListings.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {buyListings.map((listing) => (
              <PropertyCard key={listing.slug} listing={listing} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-white/85 bg-white/90 p-10 text-center shadow-[0_14px_40px_rgba(12,56,96,0.08)]">
            <h2 className="text-xl font-medium text-[#0e1925]">Ready stock updates daily</h2>
            <p className="mt-2 text-sm text-[#475569]">
              Share your target building, bedroom count, and AED budget below to receive verified ready resales from our Sheikh Zayed Road desk.
            </p>
            <div className="mt-5">
              <BracketLink href="#buy-enquire" variant="light" size="sm">
                Request Ready Shortlist
              </BracketLink>
            </div>
          </div>
        )}
        <div className="mt-10">
          <ListingDisclaimer variant="secondary" />
        </div>
      </section>

      {/* Upfront Cost Summary + Form F Strip */}
      <section id="buy-enquire" className="border-t border-white/60 bg-white/24 backdrop-blur-[2px] py-20">
        <div className="mx-auto max-w-[1260px] px-4 sm:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 items-start">
            <div className="lg:col-span-5 space-y-6">
              <SectionEyebrow>UPFRONT TRANSACTION COSTS</SectionEyebrow>
              <SplitHeading
                primary="Know every fee"
                muted="before signing Form F"
                size="md"
              />
              <p className="text-sm leading-relaxed text-[#3a4756]">
                On Dubai secondary resales, buyers budget 4% DLD transfer fee, DLD Trustee registration (AED 4,200 for properties ≥ AED 500K), Title Deed issuance (AED 580), and 2% brokerage commission (+ 5% VAT).
              </p>
              <div className="grid grid-cols-2 gap-4">
                {[
                  { v: "4%", l: "DLD Transfer Fee" },
                  { v: "AED 4,200", l: "DLD Trustee Office" },
                  { v: "2–4 Wks", l: "Typical Cash Transfer" },
                  { v: "100%", l: "Freehold Title Deed" },
                ].map((m) => (
                  <div key={m.l} className="rounded-2xl border border-white/85 bg-white/90 backdrop-blur-xl shadow-[0_14px_40px_rgba(12,56,96,0.08)] p-5">
                    <p className="text-2xl font-medium tracking-[-0.03em] text-[#0e1925]">{m.v}</p>
                    <p className="mt-1 text-xs text-[#475569]">{m.l}</p>
                  </div>
                ))}
              </div>
              <BracketLink href="/calculators" variant="light" size="sm">
                Open DLD Cost Calculator
              </BracketLink>
            </div>

            <div className="lg:col-span-7">
              <EnquiryForm
                context="buying"
                heading="Request a ready-home shortlist"
                subheading="Tell us your target Dubai district, budget in AED, and cash or mortgage timeline."
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
