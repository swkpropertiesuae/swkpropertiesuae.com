import { buildMeta, KW, breadcrumbLd, webPageLd } from "@/lib/seo";
import { JsonLd } from "@/components/seo/json-ld";

export const metadata = buildMeta({
  title: "Dubai Properties for Sale, Rent & Off-Plan | Map",
  description:
    "Search Dubai apartments, villas, townhouses, offices, and off-plan launches on one map. Filter by community, budget, beds, and handover.",
  path: "/properties",
  keywords: [...KW.buy, ...KW.rent].slice(0, 16),
});

export default function PropertiesLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <JsonLd
        data={[
          breadcrumbLd([
            { name: "Home", path: "/" },
            { name: "Properties", path: "/properties" },
          ]),
          webPageLd({
            name: "Dubai Properties for Sale, Rent & Off-Plan",
            description:
              "Search apartments, villas, townhouses, offices, and off-plan releases across Dubai with map and currency filters.",
            path: "/properties",
            type: "CollectionPage",
          }),
        ]}
      />
      {children}
    </>
  );
}
