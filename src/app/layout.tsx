import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { Inter, Geist_Mono } from "next/font/google";
import "./globals.css";
import { PrefsProvider } from "@/lib/prefs";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { FloatingChrome } from "@/components/site/floating-chrome";
import { TrendingProjectPopups } from "@/components/site/trending-project-popups";
import { ShaderBackground } from "@/components/ui/shader-background";
import { JsonLd } from "@/components/seo/json-ld";
import { Analytics } from "@/components/seo/analytics";
import { GA_ID, GTM_ID, USE_DIRECT_GA } from "@/lib/analytics-config";
import { KEYWORDS, OG_DEFAULT, languageAlternates, organizationLd, websiteLd } from "@/lib/seo";
import { SITE } from "@/lib/swk";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
  themeColor: "#0e1925",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: "SWK Properties | RERA-Licensed Dubai Real Estate Broker",
    template: "%s | SWK Properties",
  },
  description:
    "SWK Properties LLC (RERA ORN 51517): Dubai brokerage on Sheikh Zayed Road for Nakheel, Sobha, Emaar, Binghatti, DAMAC, Danube, Imtiaz & Azizi launches and ready homes.",
  keywords: [...KEYWORDS.home],
  alternates: {
    canonical: SITE.url,
    languages: languageAlternates("/"),
  },
  applicationName: SITE.name,
  authors: [{ name: SITE.legalName, url: SITE.url }],
  creator: SITE.legalName,
  publisher: SITE.legalName,
  category: "Real Estate",
  formatDetection: { telephone: true, email: true, address: true },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
    other: {
      ...(process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION
        ? { "msvalidate.01": process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION }
        : {}),
      ...(process.env.NEXT_PUBLIC_YANDEX_VERIFICATION
        ? { "yandex-verification": process.env.NEXT_PUBLIC_YANDEX_VERIFICATION }
        : {}),
      ...(process.env.NEXT_PUBLIC_FACEBOOK_DOMAIN_VERIFICATION
        ? { "facebook-domain-verification": process.env.NEXT_PUBLIC_FACEBOOK_DOMAIN_VERIFICATION }
        : {}),
    },
  },
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon-48x48.png", sizes: "48x48", type: "image/png" },
      { url: "/favicon-96x96.png", sizes: "96x96", type: "image/png" },
      { url: "/android-chrome-192x192.png", sizes: "192x192", type: "image/png" },
      { url: "/android-chrome-512x512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
    shortcut: ["/favicon.ico"],
  },
  openGraph: {
    type: "website",
    locale: "en_AE",
    url: SITE.url,
    siteName: SITE.name,
    title: "SWK Properties | RERA-Licensed Dubai Real Estate Broker",
    description:
      "Direct Dubai off-plan launches across Nakheel, Sobha, Emaar, Binghatti, DAMAC, Danube, Imtiaz & Azizi, ready homes, and Ejari leasing from Sheikh Zayed Road.",
    images: [
      {
        url: `${SITE.url}${OG_DEFAULT}`,
        width: 1200,
        height: 630,
        alt: "SWK Properties — RERA-licensed Dubai real estate brokerage",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "SWK Properties | RERA-Licensed Dubai Real Estate Broker",
    description:
      "Off-plan launches, ready Title Deed resales, and Ejari leasing across Downtown Dubai, Palm Jumeirah, Dubai Marina, Dubai Hills & Dubai Islands.",
    images: [`${SITE.url}${OG_DEFAULT}`],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className="overflow-x-clip">
      <head>
        <link rel="alternate" type="text/plain" title="LLMs.txt" href="/llms.txt" />
        <link rel="alternate" type="text/plain" title="LLMs Full Corpus" href="/llms-full.txt" />
        <meta name="geo.region" content="AE-DU" />
        <meta name="geo.placename" content="Dubai, United Arab Emirates" />
        <meta name="geo.position" content={`${SITE.geo.lat};${SITE.geo.lng}`} />
        <meta name="ICBM" content={`${SITE.geo.lat}, ${SITE.geo.lng}`} />
      </head>
      <body
        className={`${inter.variable} ${geistMono.variable} min-h-screen overflow-x-clip bg-transparent text-[#0e1925] antialiased selection:bg-[#0e1925] selection:text-[#60c6f4]`}
      >
        <Script
          id="swk-consent-default"
          src="/scripts/consent-init.js"
          strategy="beforeInteractive"
          data-ga-id={USE_DIRECT_GA ? GA_ID : undefined}
          data-gtm-id={GTM_ID || undefined}
        />
        {GTM_ID ? (
          <Script
            id="swk-gtm"
            src={`https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(GTM_ID)}`}
            strategy="afterInteractive"
          />
        ) : USE_DIRECT_GA ? (
          <Script
            id="swk-ga4"
            src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`}
            strategy="afterInteractive"
          />
        ) : null}

        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0 h-full w-full overflow-hidden"
        >
          <ShaderBackground className="h-full w-full" />
        </div>

        <JsonLd data={[organizationLd, websiteLd]} />
        <PrefsProvider>
          <div className="relative z-10 flex min-h-screen flex-col">
            <a
              href="#main-content"
              className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[140] focus:rounded-full focus:bg-[#0e1925] focus:px-4 focus:py-2 focus:text-xs focus:font-medium focus:text-white"
            >
              Skip to main content
            </a>
            <SiteHeader />
            <main id="main-content" className="min-h-[70vh] flex-1">
              {children}
            </main>
            <SiteFooter />
            <FloatingChrome />
            <TrendingProjectPopups />
            <Analytics />
          </div>
        </PrefsProvider>
      </body>
    </html>
  );
}
