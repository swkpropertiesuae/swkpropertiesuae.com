import {
  AvenloHero,
  EditorialBento,
  FullBleedResidences,
  ServicesAndTrackRecord,
  CommunitiesAndTicker,
  AcquisitionStagesWave,
  ClientVoices,
  InsightsPreview,
} from "@/components/sections/home-sections";
import { FlagshipDevelopersShowcase } from "@/components/sections/flagship-developers-showcase";
import { DubaiMarketIntelligenceSuite } from "@/components/sections/showcase-sections";
import { Faq } from "@/components/site/faq";
import { CtaBanner } from "@/components/avenlo/motion";
import { JsonLd } from "@/components/seo/json-ld";
import { faqSchema, itemListLd, webPageLd } from "@/lib/seo";
import { FLAGSHIP_DEVELOPERS_SHOWCASE } from "@/lib/flagship-offers";
import { blogIndex } from "@/lib/blog-index";
import { faqs } from "@/lib/swk";

export default function Home() {
  return (
    <>
      <JsonLd
        id="ld-home-aeo"
        data={[
          webPageLd({
            name: "SWK Properties | RERA-Licensed Dubai Real Estate Broker",
            description:
              "RERA-licensed Dubai real estate brokerage (ORN 51517) on Sheikh Zayed Road advising on off-plan launches from Nakheel, Sobha, Emaar, Binghatti, DAMAC, Danube, Imtiaz & Azizi, plus ready homes and leasing.",
            path: "/",
            type: "WebPage",
          }),
          itemListLd(
            "Flagship UAE Master Developers — Live 2026 Offers",
            FLAGSHIP_DEVELOPERS_SHOWCASE.map((dev) => ({
              name: `${dev.name} — ${dev.headlineOffer}`,
              url: `/developers/${dev.slug}`,
            })),
          ),
          faqSchema(faqs),
        ]}
      />

      {/* 01 · Hero with Unified Search Bar & Master Developer Partner Strip */}
      <AvenloHero />

      {/* 02 · Interactive 8-Flagship-Developer 3D Views, Films, Offers & 24 Hot Projects */}
      <FlagshipDevelopersShowcase />

      {/* 03 · Written Cost-Sheet Standard & Global Yield vs Tax Advantage */}
      <EditorialBento />

      {/* 04 · 8-Developer Infinite Visual Showcase Strip */}
      <FullBleedResidences />

      {/* 05 · Dubai Area Benchmarks: Yields, Demand Index & Mollak Service Charges */}
      <DubaiMarketIntelligenceSuite />

      {/* 06 · Advisory Services, Support Desks & 18-Year Track Record */}
      <ServicesAndTrackRecord />

      {/* 07 · Ticker & 8 Dubai 3D-Flip Community Guides */}
      <CommunitiesAndTicker />

      {/* 08 · Four Steps from Brief to Title Deed */}
      <AcquisitionStagesWave />

      {/* 09 · Searchable DLD & RERA FAQ */}
      <Faq />

      {/* 10 · Server-Fed Dubai Market Briefings */}
      <InsightsPreview articles={blogIndex} />

      {/* 11 · Direct Contact CTA Banner */}
      <CtaBanner />

      {/* 12 · Collapsible International Client Perspectives */}
      <ClientVoices />
    </>
  );
}
