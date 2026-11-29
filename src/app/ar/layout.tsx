import { IBM_Plex_Sans_Arabic } from "next/font/google";
import { HtmlLang } from "@/components/site/html-lang";

const arabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-arabic",
});

/** Arabic section: right-to-left content in an Arabic typeface; the site header and footer stay as they are. */
export default function ArabicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div lang="ar" dir="rtl" className={`${arabic.variable} ${arabic.className}`}>
      {/* Set lang before first paint for crawlers that read the rendered DOM. */}
      <script dangerouslySetInnerHTML={{ __html: "document.documentElement.lang='ar'" }} />
      <HtmlLang lang="ar" />
      {children}
    </div>
  );
}
