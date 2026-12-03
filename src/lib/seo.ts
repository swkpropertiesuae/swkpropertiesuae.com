import type { Metadata } from "next"
import { SITE, TEAM_LANGUAGES_ALL, TEAM_LANGUAGE_CODES, getTeamMember, team } from "@/lib/swk"

export const SITE_URL = SITE.url
export const OG_DEFAULT = "/og-default.jpg"

const CURRENT_YEAR = new Date().getUTCFullYear()

/** Comprehensive Search, Answer Engine (AEO), AI Search (AIO) & Geo keyword clusters. */
export const KEYWORDS = {
  core: [
    "Dubai real estate",
    "Dubai property",
    "UAE real estate brokerage",
    "RERA registered broker Dubai",
    "RERA ORN 51517",
    "SWK Properties Dubai",
    "Sheikh Zayed Road real estate",
    "freehold property Dubai",
  ],
  home: [
    "Dubai real estate",
    "SWK Properties Dubai",
    "off plan properties Dubai",
    "buy apartment in Dubai",
    "buy villa in Dubai",
    "Nakheel Palm Jebel Ali",
    "Sobha Sanctuary Dubai",
    "Emaar Dubai Creek Harbour",
    "Binghatti Dubai",
    "DAMAC Islands",
    "Danube 1 percent monthly payment plan",
    "Imtiaz Developments Dubai",
    "Azizi Venice Dubai South",
    "RERA ORN 51517",
  ],
  offPlan: [
    "off plan properties Dubai",
    `off plan projects Dubai ${CURRENT_YEAR}`,
    "new launches Dubai",
    "0 percent commission off plan Dubai",
    "Dubai off plan payment plan",
    "1 percent monthly payment plan Dubai",
    "post handover payment plan Dubai",
    "50 50 payment plan Dubai",
    "60 40 payment plan Dubai",
    "80 20 payment plan Dubai",
    "DLD Oqood registration Dubai",
    "RERA escrow account verification Dubai",
    "furnished off plan apartments Dubai",
    "branded residences Dubai",
    "off plan vs ready property Dubai",
  ],
  buy: [
    "buy apartment in Dubai",
    "buy villa in Dubai",
    "buy townhouse in Dubai",
    "buy penthouse in Dubai",
    "ready properties Dubai",
    "secondary market property Dubai",
    "Dubai property for sale",
    "foreigners buying property in Dubai",
    "buy Dubai property from UK",
    "buy Dubai property from India",
    "buy Dubai property remotely POA",
    "freehold areas Dubai",
    "DLD transfer fee 4 percent",
    "RERA Form F Dubai",
    "Grade A office for sale Sheikh Zayed Road",
  ],
  rent: [
    "apartments for rent in Dubai",
    "villas for rent in Dubai",
    "townhouses for rent in Dubai",
    "offices for rent Sheikh Zayed Road DIFC",
    "Dubai yearly rental",
    "Ejari registration Dubai",
    "RERA Smart Rental Index",
    "chiller free apartments Dubai",
    "property management Dubai",
    "landlord services Dubai",
  ],
  invest: [
    "Dubai property investment",
    "best areas to invest in Dubai",
    "Dubai net rental yield",
    "high ROI apartments Dubai",
    "UAE Golden Visa property AED 2 million",
    "Golden Visa off plan mortgaged property Dubai",
    `property investment UAE ${CURRENT_YEAR}`,
    "Dubai mortgage for non residents",
    "UAE resident mortgage 80 percent LTV",
    "Mollak service charges Dubai",
    "buy Dubai property with USDT",
    "zero property tax Dubai",
  ],
  communities: [
    "Downtown Dubai apartments",
    "Dubai Marina apartments",
    "Palm Jumeirah villas",
    "Palm Jebel Ali beachfront villas",
    "Dubai Islands apartments",
    "Business Bay canal apartments",
    "Dubai Hills Estate villas",
    "Jumeirah Village Circle JVC studios",
    "Dubai Creek Harbour Blue Line",
    "Dubai South Azizi Venice",
    "Dubailand DLRC properties",
    "DAMAC Lagoons townhouses",
    "Emaar Beachfront apartments",
    "MBR City Sobha Hartland",
    "DIFC offices and apartments",
    "Tilal Al Ghaf villas",
    "Arabian Ranches villas",
    "Al Furjan villas Metro",
    "JLT apartments and offices",
    "Bluewaters Island apartments",
    "Sheikh Zayed Road commercial offices",
    "Al Marjan Island Ras Al Khaimah",
    "Yas Island Saadiyat Island Abu Dhabi",
    "Aljada Masaar Sharjah",
    "Sobha Siniya Island Umm Al Quwain",
  ],
  services: [
    "off-plan advisory Dubai",
    "secondary market brokerage Dubai",
    "residential leasing Ejari Dubai",
    "Dubai property management overseas landlords",
    "UAE mortgage broker residents non-residents",
    "Dubai property conveyancing SPA POA",
    "Dubai apartment furnishing fit-out",
  ],
  developers: [
    "Nakheel Dubai Palm Jebel Ali",
    "Sobha Realty Dubai Sanctuary SeaHaven",
    "Emaar Properties Dubai Creek Harbour Oasis",
    "Binghatti Dubai Mercedes-Benz Bugatti",
    "DAMAC Properties Islands Lagoons",
    "Danube Properties 1 percent monthly Bayz101",
    "Imtiaz Developments furnished Sea Cliff KORE",
    "Azizi Developments Venice Milan Riviera",
    "Omniyat Dubai",
    "Ellington Properties Dubai",
    "Aldar Properties Abu Dhabi",
    "Arada Sharjah",
  ],
  arabic: [
    "عقارات دبي",
    "شقق للبيع في دبي",
    "فلل للبيع في دبي",
    "مشاريع على الخارطة دبي",
    "وسيط عقاري مرخص ريرا دبي",
    "إس دبليو كي العقارية",
    "الإقامة الذهبية العقارية الإمارات",
    "نخيل نخلة جبل علي",
    "شوبا العقارية دبي",
    "إعمار العقارية دبي",
    "بن غاطي دبي",
    "داماك العقارية",
    "دانوب العقارية خطة 1 بالمئة",
    "امتياز للتطوير العقاري",
    "عزيزي فينيسيا دبي الجنوب",
  ],
} as const

const flat = (...k: (keyof typeof KEYWORDS)[]) => k.flatMap((x) => [...KEYWORDS[x]])

export type PageMeta = {
  title: string
  description: string
  path: string
  keywords?: readonly string[]
  image?: string
  ogImage?: string
  type?: "website" | "article"
  noindex?: boolean
  noIndex?: boolean
  publishedTime?: string
  modifiedTime?: string
  locale?: "en" | "ar"
}

export const ARABIC_TWINS: Record<string, string> = {
  "/": "/ar",
  "/contact": "/ar/contact",
}

const absPath = (p: string) => `${SITE_URL}${p === "/" ? "" : p}`

export function languageAlternates(path: string, locale: "en" | "ar" = "en"): Record<string, string> {
  const en = locale === "ar" ? Object.keys(ARABIC_TWINS).find((k) => ARABIC_TWINS[k] === path) ?? "/" : path
  const ar = ARABIC_TWINS[en]
  return { "en-AE": absPath(en), ...(ar ? { "ar-AE": absPath(ar) } : {}), "x-default": absPath(en) }
}

const BRAND_SUFFIX = " | SWK Properties"
const TITLE_MAX = 60
const DESC_MAX = 160

const cutAtWord = (text: string, max: number) => {
  if (text.length <= max) return text
  const cut = text.slice(0, max - 1)
  let trimmed = cut.slice(0, Math.max(cut.lastIndexOf(" "), Math.floor(max * 0.6)))
  // Avoid leaving an unclosed parenthesis like "(Palm…"
  const openIdx = trimmed.lastIndexOf("(")
  if (openIdx > trimmed.lastIndexOf(")")) {
    trimmed = trimmed.slice(0, openIdx)
  }
  return `${trimmed.replace(/[\s,;:—|–(-]+$/, "")}…`
}

export function fitTitle(raw: string, locale: "en" | "ar" = "en") {
  const cleaned = raw.replace(/\s*[|—–-]\s*SWK Properties(?: Dubai)?\s*$/i, "").trim()
  if (locale === "ar") {
    return cleaned.length <= TITLE_MAX ? cleaned : cutAtWord(cleaned, TITLE_MAX)
  }
  const withBrand = (x: string) =>
    x.length + BRAND_SUFFIX.length <= TITLE_MAX && !/SWK/i.test(x) ? `${x}${BRAND_SUFFIX}` : x
  if (cleaned.length + BRAND_SUFFIX.length <= TITLE_MAX) return withBrand(cleaned)
  if (cleaned.length <= TITLE_MAX) return cleaned
  const parts = cleaned.split(/\s+[|—–]\s+/)
  let acc = parts[0]
  for (const part of parts.slice(1)) {
    if (`${acc} | ${part}`.length > TITLE_MAX) break
    acc = `${acc} | ${part}`
  }
  return acc.length >= 20 && acc.length <= TITLE_MAX ? withBrand(acc) : cutAtWord(cleaned, TITLE_MAX)
}

export const fitDescription = (d: string) => cutAtWord(d.replace(/\s+/g, " ").trim(), DESC_MAX)

export function buildMeta({
  title,
  description,
  path,
  keywords = [],
  image,
  ogImage,
  type = "website",
  noindex = false,
  noIndex = false,
  publishedTime,
  modifiedTime,
  locale = "en",
}: PageMeta): Metadata {
  const fittedTitle = fitTitle(title, locale)
  const fittedDesc = fitDescription(description)
  const resolvedImage = ogImage || image || OG_DEFAULT
  const isNoIndex = noindex || noIndex
  const url = `${SITE_URL}${path === "/" ? "" : path}`
  const imageUrl = resolvedImage.startsWith("http") ? resolvedImage : `${SITE_URL}${resolvedImage}`
  const baseKeywords = locale === "ar" ? [...KEYWORDS.arabic] : [...flat("core")]
  const mergedKeywords = Array.from(new Set([...keywords, ...baseKeywords])).slice(0, 28)

  return {
    title: { absolute: fittedTitle },
    description: fittedDesc,
    keywords: mergedKeywords,
    alternates: {
      canonical: url,
      languages: languageAlternates(path, locale),
    },
    robots: isNoIndex
      ? { index: false, follow: true }
      : { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
    openGraph: {
      type,
      url,
      siteName: locale === "ar" ? "إس دبليو كي العقارية — SWK Properties" : SITE.name,
      locale: locale === "ar" ? "ar_AE" : "en_AE",
      ...(ARABIC_TWINS[path] || locale === "ar" ? { alternateLocale: locale === "ar" ? ["en_AE"] : ["ar_AE"] } : {}),
      title: fittedTitle,
      description: fittedDesc,
      images: [
        resolvedImage === OG_DEFAULT
          ? { url: imageUrl, width: 1200, height: 630, alt: fittedTitle }
          : { url: imageUrl, alt: fittedTitle },
      ],
      ...(type === "article" ? { publishedTime, modifiedTime: modifiedTime ?? publishedTime } : {}),
    },
    twitter: { card: "summary_large_image", title: fittedTitle, description: fittedDesc, images: [imageUrl] },
  }
}

export const buildMetadata = buildMeta

export const KW = {
  home: [...KEYWORDS.home, ...KEYWORDS.core],
  offPlan: flat("offPlan", "developers"),
  buy: flat("buy", "communities"),
  rent: flat("rent", "communities"),
  invest: flat("invest", "communities"),
  developers: flat("developers", "offPlan"),
  communities: flat("communities", "invest"),
  arabic: [...KEYWORDS.arabic],
}

/* ------------------------------------------------------------- JSON-LD */
const abs = (p: string) => {
  if (!p) return SITE_URL
  if (/^https?:\/\//i.test(p)) return p
  if (p.startsWith("//")) return `${SITE_URL}/${p.replace(/^\/+/, "")}`
  return `${SITE_URL}${p.startsWith("/") ? p : `/${p}`}`
}

export const organizationLd = {
  "@context": "https://schema.org",
  "@type": ["RealEstateAgent", "LocalBusiness"],
  "@id": `${SITE_URL}/#organization`,
  name: SITE.name,
  legalName: SITE.legalName,
  url: SITE_URL,
  logo: { "@type": "ImageObject", url: abs("/brand/swk-icon-square-1080.png"), width: 1080, height: 1080 },
  image: abs(OG_DEFAULT),
  description:
    "SWK Properties LLC (RERA ORN 51517) is a licensed Dubai real estate brokerage on Sheikh Zayed Road advising on direct off-plan launches across Nakheel, Sobha, Emaar, Binghatti, DAMAC, Danube, Imtiaz & Azizi, secondary ready homes, Ejari leasing, commercial offices, mortgages, and property management.",
  telephone: SITE.phone,
  email: SITE.email,
  foundingDate: String(SITE.founded),
  identifier: [
    { "@type": "PropertyValue", name: "RERA ORN", value: SITE.orn },
    ...(SITE.tradeLicense ? [{ "@type": "PropertyValue", name: "Dubai commercial licence", value: SITE.tradeLicense }] : []),
  ],
  address: {
    "@type": "PostalAddress",
    streetAddress: SITE.address.street,
    addressLocality: SITE.address.city,
    addressRegion: SITE.address.city,
    addressCountry: "AE",
  },
  geo: { "@type": "GeoCoordinates", latitude: SITE.geo.lat, longitude: SITE.geo.lng },
  openingHoursSpecification: [
    { "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], opens: "10:00", closes: "19:00" },
    { "@type": "OpeningHoursSpecification", dayOfWeek: "Saturday", opens: "10:00", closes: "16:00" },
  ],
  areaServed: [
    { "@type": "City", name: "Dubai" },
    { "@type": "City", name: "Abu Dhabi" },
    { "@type": "City", name: "Sharjah" },
    { "@type": "City", name: "Ras Al Khaimah" },
    { "@type": "City", name: "Umm Al Quwain" },
    { "@type": "Country", name: "United Arab Emirates" },
  ],
  knowsLanguage: TEAM_LANGUAGE_CODES,
  sameAs: Object.values(SITE.socials).filter(Boolean),
  hasMap: `https://www.google.com/maps?q=${SITE.geo.lat},${SITE.geo.lng}`,
  slogan: SITE.tagline,
  priceRange: "AED 550,000 - AED 40,000,000",
  currenciesAccepted: "AED",
  paymentAccepted: "Bank transfer, Manager's cheque, Escrow transfer",
  knowsAbout: [
    "Dubai off-plan property launches",
    "Nakheel Palm Jebel Ali & Dubai Islands",
    "Sobha Realty Dubai & Siniya Island",
    "Emaar Dubai Creek Harbour & The Oasis",
    "Binghatti Dubai branded & JVC residences",
    "DAMAC Islands & DAMAC Lagoons",
    "Danube Properties 1% monthly payment plans",
    "Imtiaz Developments furnished residences",
    "Azizi Venice Dubai South & Azizi Milan",
    "Dubai secondary market Title Deed transfers",
    "Ejari tenancy registration & RERA Smart Rental Index",
    "UAE Golden Visa through AED 2M property investment",
    "UAE mortgages for residents and non-residents",
    "RERA Mollak service charges & net rental yields",
    "Property management in Dubai",
  ],
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "SWK Properties UAE Real Estate Desks",
    itemListElement: [
      { "@type": "Offer", itemOffered: { "@type": "Service", name: "Primary Off-Plan Launch Advisory (0% Buyer Commission)", url: abs("/off-plan") } },
      { "@type": "Offer", itemOffered: { "@type": "Service", name: "Ready Secondary Market Sales & Resales", url: abs("/buy") } },
      { "@type": "Offer", itemOffered: { "@type": "Service", name: "Residential & Commercial Leasing (Ejari)", url: abs("/rent") } },
      { "@type": "Offer", itemOffered: { "@type": "Service", name: "Dubai Property Management for Overseas Landlords", url: abs("/services/property-management") } },
      { "@type": "Offer", itemOffered: { "@type": "Service", name: "UAE Resident & Non-Resident Mortgage Introductions", url: abs("/services/mortgage-assistance") } },
    ],
  },
  employee: team.map((m) => ({
    "@type": "Person",
    "@id": abs(`/agents/${m.slug}#person`),
    name: m.name,
    jobTitle: m.role,
    url: abs(`/agents/${m.slug}`),
  })),
  contactPoint: [
    {
      "@type": "ContactPoint",
      telephone: SITE.salesPhone,
      contactType: "sales",
      name: "Sales Desk: off-plan, secondary, handover & mortgages",
      areaServed: "AE",
      availableLanguage: TEAM_LANGUAGES_ALL,
    },
    {
      "@type": "ContactPoint",
      telephone: SITE.phone,
      contactType: "customer service",
      name: "General & Leasing Desk: rentals, landlords, management & general enquiries",
      areaServed: "AE",
      availableLanguage: TEAM_LANGUAGES_ALL,
    },
    {
      "@type": "ContactPoint",
      telephone: SITE.ukAdvisoryPhone,
      contactType: "sales",
      name: "UK & Overseas Buyer Advisory Desk",
      areaServed: ["GB", "AE"],
      availableLanguage: getTeamMember("mohammed-islam")?.languages ?? ["English"],
    },
  ],
}

export const websiteLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${SITE_URL}/#website`,
  url: SITE_URL,
  name: SITE.name,
  publisher: { "@id": `${SITE_URL}/#organization` },
  inLanguage: ["en-AE", "ar-AE"],
  potentialAction: {
    "@type": "SearchAction",
    target: { "@type": "EntryPoint", urlTemplate: `${SITE_URL}/properties?q={search_term_string}` },
    "query-input": "required name=search_term_string",
  },
}

export function breadcrumbLd(items: { name: string; path?: string; url?: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: abs(it.path ?? it.url ?? "/"),
    })),
  }
}

export const breadcrumbSchema = breadcrumbLd

export function faqLd(
  faqs: { question?: string; answer?: string; q?: string; a?: string }[],
  inLanguage: "en-AE" | "ar-AE" = "en-AE"
) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    inLanguage,
    speakable: { "@type": "SpeakableSpecification", cssSelector: ["h1", "[data-speakable]"] },
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.question ?? f.q ?? "",
      acceptedAnswer: { "@type": "Answer", text: f.answer ?? f.a ?? "" },
    })),
  }
}

export const faqSchema = faqLd

export function articleLd(a: {
  title: string
  description: string
  path?: string
  slug?: string
  image: string
  date?: string
  datePublished?: string
  dateModified?: string
  category?: string
  authorName?: string
  authorRole?: string
  authorSlug?: string
  reviewerName?: string
  keywords?: string[]
  wordCount?: number
  schemaType?: "Article" | "BlogPosting"
}) {
  const pub = a.datePublished ?? a.date ?? "2026-12-01"
  const mod = a.dateModified ?? pub
  const p = a.path ?? (a.slug?.startsWith("/") ? a.slug : `/insights/${a.slug ?? ""}`)
  return {
    "@context": "https://schema.org",
    "@type": a.schemaType ?? "BlogPosting",
    headline: a.title,
    description: a.description,
    image: { "@type": "ImageObject", url: abs(a.image) },
    datePublished: pub,
    dateModified: mod,
    articleSection: a.category ?? "Dubai Market Briefing",
    ...(a.keywords?.length ? { keywords: a.keywords.join(", ") } : {}),
    ...(a.wordCount ? { wordCount: a.wordCount } : {}),
    mainEntityOfPage: { "@type": "WebPage", "@id": abs(p) },
    author: a.authorName
      ? {
          "@type": "Person",
          name: a.authorName,
          ...(a.authorRole ? { jobTitle: a.authorRole } : {}),
          ...(a.authorSlug ? { url: abs(`/agents/${a.authorSlug}`), "@id": abs(`/agents/${a.authorSlug}#person`) } : {}),
          worksFor: { "@id": `${SITE_URL}/#organization` },
        }
      : { "@type": "Organization", name: SITE.name, "@id": `${SITE_URL}/#organization` },
    ...(a.reviewerName
      ? {
          reviewedBy: {
            "@type": "Person",
            name: a.reviewerName,
            worksFor: { "@id": `${SITE_URL}/#organization` },
          },
        }
      : {}),
    publisher: { "@id": `${SITE_URL}/#organization` },
    inLanguage: "en-AE",
    speakable: { "@type": "SpeakableSpecification", cssSelector: ["h1", "[data-speakable]"] },
  }
}

export const articleSchema = articleLd

export function howToLd(h: {
  name: string
  description: string
  path: string
  steps: { name: string; text: string }[]
}) {
  return {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: h.name,
    description: h.description,
    url: abs(h.path),
    step: h.steps.map((s, i) => ({
      "@type": "HowToStep",
      position: i + 1,
      name: s.name,
      text: s.text,
    })),
  }
}

export function personLd(p: {
  slug: string
  name: string
  role: string
  description: string
  image: string
  languages: string[]
  telephone: string
  brn?: string
  sameAs?: string[]
  specialties?: string[]
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": abs(`/agents/${p.slug}#person`),
    name: p.name,
    jobTitle: p.role,
    description: p.description,
    image: abs(p.image),
    url: abs(`/agents/${p.slug}`),
    telephone: p.telephone,
    email: SITE.email,
    knowsLanguage: p.languages,
    ...(p.specialties?.length ? { knowsAbout: p.specialties } : {}),
    ...(p.brn
      ? {
          hasCredential: {
            "@type": "EducationalOccupationalCredential",
            credentialCategory: "RERA Broker Registration Number (BRN)",
            identifier: p.brn,
            recognizedBy: { "@type": "GovernmentOrganization", name: "Dubai Land Department (RERA)" },
          },
        }
      : {}),
    ...(p.sameAs?.length ? { sameAs: p.sameAs } : {}),
    worksFor: { "@id": `${SITE_URL}/#organization` },
  }
}

export function realEstateListingLd(l: {
  name: string
  description: string
  path: string
  images: string[]
  priceAed?: number
  purpose?: "buy" | "rent" | "off-plan"
  propertyType?: string
  community: string
  emirate?: string
  bedrooms?: number
  bathrooms?: number
  areaSqFt?: number
  lat?: number
  lng?: number
  amenities?: string[]
  petFriendly?: boolean
  datePosted?: string
}) {
  const residenceType =
    l.propertyType === "Villa" || l.propertyType === "Townhouse"
      ? "SingleFamilyResidence"
      : l.propertyType === "Office"
        ? "Office"
        : l.propertyType === "Apartment" || l.propertyType === "Penthouse" || l.propertyType === "Duplex"
          ? "Apartment"
          : "Residence"

  const locality = l.emirate || "Dubai"

  return {
    "@context": "https://schema.org",
    "@type": "RealEstateListing",
    name: l.name,
    description: l.description,
    url: abs(l.path),
    image: l.images.filter(Boolean).map(abs),
    ...(l.datePosted ? { datePosted: l.datePosted } : {}),
    inLanguage: "en-AE",
    mainEntity: {
      "@type": residenceType,
      name: l.name,
      address: {
        "@type": "PostalAddress",
        streetAddress: l.community,
        addressLocality: locality,
        addressRegion: locality,
        addressCountry: "AE",
      },
      ...(typeof l.lat === "number" && typeof l.lng === "number"
        ? { geo: { "@type": "GeoCoordinates", latitude: l.lat, longitude: l.lng } }
        : {}),
      ...(typeof l.areaSqFt === "number" && l.areaSqFt > 0
        ? { floorSize: { "@type": "QuantitativeValue", value: l.areaSqFt, unitCode: "FTK" } }
        : {}),
      ...(typeof l.bedrooms === "number" ? { numberOfBedrooms: l.bedrooms } : {}),
      ...(typeof l.bathrooms === "number" ? { numberOfBathroomsTotal: l.bathrooms } : {}),
      ...(typeof l.petFriendly === "boolean" ? { petsAllowed: l.petFriendly } : {}),
      ...(l.amenities?.length
        ? {
            amenityFeature: l.amenities.slice(0, 8).map((a) => ({
              "@type": "LocationFeatureSpecification",
              name: a,
              value: true,
            })),
          }
        : {}),
    },
    ...(typeof l.priceAed === "number" && l.priceAed > 0
      ? {
          offers: {
            "@type": "Offer",
            price: l.priceAed,
            priceCurrency: "AED",
            availability: "https://schema.org/InStock",
            businessFunction: l.purpose === "rent" ? "http://purl.org/goodrelations/v1#LeaseOut" : "http://purl.org/goodrelations/v1#Sell",
            seller: { "@id": `${SITE_URL}/#organization` },
            url: abs(l.path),
          },
        }
      : {}),
  }
}

export function developerOrgLd(d: {
  name: string
  description: string
  path: string
  logo?: string
  sameAs?: string
  emirate: string
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: d.name,
    description: d.description,
    url: abs(d.path),
    ...(d.logo ? { logo: abs(d.logo) } : {}),
    ...(d.sameAs ? { sameAs: [d.sameAs] } : {}),
    areaServed: { "@type": "City", name: d.emirate },
  }
}

export function serviceLd(s: { name: string; description: string; path?: string; slug?: string }) {
  const p = s.path ?? `/services/${s.slug ?? ""}`
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: s.name,
    description: s.description,
    url: abs(p),
    provider: { "@id": `${SITE_URL}/#organization` },
    areaServed: { "@type": "Country", name: "United Arab Emirates" },
    serviceType: s.name,
  }
}

export function placeLd(p: {
  name: string
  description: string
  path?: string
  slug?: string
  image: string
  lat?: number
  lng?: number
}) {
  const urlPath = p.path ?? `/communities/${p.slug ?? ""}`
  const hasGeo = typeof p.lat === "number" && Number.isFinite(p.lat) && typeof p.lng === "number" && Number.isFinite(p.lng)
  const displayName = /dubai/i.test(p.name) ? p.name : `${p.name}, Dubai`
  return {
    "@context": "https://schema.org",
    "@type": "Place",
    name: displayName,
    description: p.description,
    url: abs(urlPath),
    image: abs(p.image),
    ...(hasGeo ? { geo: { "@type": "GeoCoordinates", latitude: p.lat, longitude: p.lng } } : {}),
    containedInPlace: { "@type": "City", name: "Dubai" },
  }
}

export function itemListLd(name: string, items: { name: string; path?: string; url?: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    numberOfItems: items.length,
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      url: abs(it.path ?? it.url ?? "/"),
    })),
  }
}

export function webPageLd(p: {
  name: string
  description: string
  path: string
  type?: "WebPage" | "AboutPage" | "ContactPage" | "CollectionPage" | "FAQPage"
  inLanguage?: "en-AE" | "ar-AE"
}) {
  return {
    "@context": "https://schema.org",
    "@type": p.type ?? "WebPage",
    name: p.name,
    description: p.description,
    url: abs(p.path),
    isPartOf: { "@id": `${SITE_URL}/#website` },
    about: { "@id": `${SITE_URL}/#organization` },
    inLanguage: p.inLanguage ?? "en-AE",
    speakable: { "@type": "SpeakableSpecification", cssSelector: ["h1", "[data-speakable]"] },
  }
}

/** IndexNow key (public by design): served at /indexnow-key.txt, used by scripts/indexnow.mjs. */
export const INDEXNOW_KEY = "098aa29216a357a88c774d2ca265e879"
