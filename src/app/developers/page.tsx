import type { Metadata } from "next";
import { EnquiryForm } from "@/components/site/enquiry-form";
import { JsonLd } from "@/components/seo/json-ld";
import { developers } from "@/lib/developers";
import { breadcrumbLd, buildMeta, itemListLd, KEYWORDS, webPageLd } from "@/lib/seo";
import { SITE } from "@/lib/swk";
import { AvenloPageHeader } from "@/components/avenlo/page-header";
import { DevelopersDirectory } from "@/components/avenlo/developers-directory";
import { SectionEyebrow, SplitHeading } from "@/components/avenlo/motion";

const PAGE_DESCRIPTION =
  "Compare delivery records, escrow filings, and 2026 launches across Nakheel, Sobha, Emaar, Binghatti, DAMAC, Danube, Imtiaz, and Azizi with SWK Properties.";

export const metadata: Metadata = buildMeta({
  title: "Dubai & UAE Property Developers",
  description: PAGE_DESCRIPTION,
  path: "/developers",
  image: "/img/hero/banner-developers.webp",
  keywords: KEYWORDS.developers,
});

export default function DevelopersPage() {
  return (
    <div className="bg-transparent">
      <JsonLd
        data={[
          webPageLd({
            name: "Dubai & UAE Property Developers",
            description: PAGE_DESCRIPTION,
            path: "/developers",
            type: "CollectionPage",
          }),
          breadcrumbLd([
            { name: "Home", path: "/" },
            { name: "UAE Developers", path: "/developers" },
          ]),
          itemListLd(
            "Dubai & UAE Real Estate Developers",
            developers.map((d) => ({
              name: d.name,
              url: `${SITE.url}/developers/${d.slug}`,
            }))
          ),
        ]}
      />

      <AvenloPageHeader
        eyebrow="MASTER DEVELOPERS · DUBAI & UAE"
        title="The builders shaping"
        italic="the UAE skyline"
        lead="Compare delivery records, master communities, payment plans, and active releases across Nakheel, Sobha, Emaar, Binghatti, DAMAC, Danube, Imtiaz, Azizi, and specialist UAE builders — checked beyond the brochure."
        breadcrumb={[
          { label: "Home", href: "/" },
          { label: "Developers" },
        ]}
      />

      <DevelopersDirectory developers={developers} />

      <section className="border-t border-white/60 bg-white/24 backdrop-blur-[2px] py-20">
        <div className="mx-auto max-w-[1260px] px-4 sm:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 items-start">
            <div className="lg:col-span-5 space-y-5">
              <SectionEyebrow>DEVELOPER COMPARISON DESK</SectionEyebrow>
              <SplitHeading
                primary="Unsure which builder"
                muted="fits your brief?"
                size="md"
              />
              <p className="text-sm leading-relaxed text-[#44515f]">
                Tell us your budget in AED, target handover year, and whether you prioritise net rental yield, waterfront appreciation, or ready occupancy. We send a clean side-by-side comparison across 3 developers with DLD escrow and service-charge figures.
              </p>
            </div>
            <div className="lg:col-span-7">
              <EnquiryForm
                context="investment"
                heading="Request a side-by-side developer matrix"
                subheading="Independent guidance across Nakheel, Sobha, Emaar, Binghatti, DAMAC, Danube, Imtiaz, Azizi, and specialist UAE developers."
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
