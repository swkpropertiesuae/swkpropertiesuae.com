import { buildMeta, KW, breadcrumbLd, webPageLd } from "@/lib/seo";
import { JsonLd } from "@/components/seo/json-ld";

export const metadata = buildMeta({
  title: "Dubai Mortgage, DLD Fee & Rental Yield Calculators",
  description:
    "Calculate UAE mortgage repayments, Dubai 4% DLD upfront costs, off-plan payment plans, net rental yield, and 5-year buy-vs-rent outcomes in AED.",
  path: "/calculators",
  keywords: [
    "Dubai mortgage calculator",
    "DLD fee calculator",
    "Dubai rental yield calculator",
    ...KW.invest,
  ].slice(0, 16),
});

export default function CalculatorsLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <JsonLd
        data={[
          breadcrumbLd([
            { name: "Home", path: "/" },
            { name: "Calculators", path: "/calculators" },
          ]),
          {
            ...webPageLd({
              name: "Dubai Property Calculators",
              description: "UAE mortgage, DLD 4% fee, off-plan schedule, rental yield, and buy-vs-rent calculators.",
              path: "/calculators",
            }),
            mainEntity: {
              "@type": "WebApplication",
              name: "SWK Dubai Property Calculators",
              applicationCategory: "FinanceApplication",
              operatingSystem: "Any",
              offers: { "@type": "Offer", price: "0", priceCurrency: "AED" },
            },
          },
        ]}
      />
      {children}
    </>
  );
}
