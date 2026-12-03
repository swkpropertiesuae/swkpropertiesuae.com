import { buildMeta, KW, breadcrumbLd, webPageLd } from "@/lib/seo";
import { JsonLd } from "@/components/seo/json-ld";

export const metadata = buildMeta({
  title: "Dubai & UAE Off-Plan Projects | Payment Plans 2026",
  description:
    "Compare Dubai off-plan launches from Nakheel, Sobha, Emaar, Binghatti, DAMAC, Danube, Imtiaz & Azizi — 0% buyer fee and RERA escrow checks.",
  path: "/off-plan",
  keywords: KW.offPlan,
});

export default function OffPlanLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <JsonLd
        data={[
          breadcrumbLd([
            { name: "Home", path: "/" },
            { name: "Off-Plan Projects", path: "/off-plan" },
          ]),
          webPageLd({
            name: "Dubai & UAE Off-Plan Projects",
            description:
              "Direct developer off-plan launches across Nakheel, Sobha, Emaar, Binghatti, DAMAC, Danube, Imtiaz, and Azizi with 0% buyer fee.",
            path: "/off-plan",
            type: "CollectionPage",
          }),
        ]}
      />
      {children}
    </>
  );
}
