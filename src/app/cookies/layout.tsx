import { buildMeta, breadcrumbLd, webPageLd } from "@/lib/seo";
import { JsonLd } from "@/components/seo/json-ld";

const PAGE_DESCRIPTION =
  "Control essential, preference, and analytics cookies at SWK Properties under UAE PDPL and review our complete browser storage inventory.";

export const metadata = buildMeta({
  title: "Cookie Policy & Settings",
  description: PAGE_DESCRIPTION,
  path: "/cookies",
});

export default function CookiesLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <JsonLd
        data={[
          webPageLd({
            name: "Cookie Policy & Settings",
            description: PAGE_DESCRIPTION,
            path: "/cookies",
            type: "WebPage",
          }),
          breadcrumbLd([
            { name: "Home", path: "/" },
            { name: "Cookie Settings", path: "/cookies" },
          ]),
        ]}
      />
      {children}
    </>
  );
}
