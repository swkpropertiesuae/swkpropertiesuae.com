import communitiesJson from "@/data/communities.json";
import teamJson from "@/data/team.json";
import faqJson from "@/data/faq.json";
import testimonialsJson from "@/data/testimonials.json";
import siteUpdatesJson from "@/data/site-updates.json";

export const SITE = {
  name: "SWK Properties",
  legalName: "SWK Properties LLC",
  domain: "swkpropertiesuae.com",
  url: "https://www.swkpropertiesuae.com",
  phone: "+971 56 433 0448",
  phoneDisplay: "+971 56 433 0448",
  phoneRaw: "+971564330448",
  phoneTel: "+971564330448",
  whatsapp: "https://wa.me/971564330448",
  whatsappUrl: "https://wa.me/971564330448",
  /**
   * Sales desk: off-plan launches, secondary (resale) purchases, handover and mortgages.
   * The general desk (`phone` above) covers leasing, landlords, management and everything else.
   */
  salesPhone: "+971 55 155 4680",
  salesPhoneDisplay: "+971 55 155 4680",
  salesPhoneRaw: "+971551554680",
  salesWhatsappUrl: "https://wa.me/971551554680",
  ukAdvisoryPhone: "+44 7704 302019",
  ukAdvisoryPhoneRaw: "+447704302019",
  ukAdvisoryWhatsappUrl: "https://wa.me/447704302019",
  email: "info@swkpropertiesuae.com",
  address: {
    full: "25th Floor, Al Saqr Building, Sheikh Zayed Road, Dubai, UAE",
    street: "25th Floor, Al Saqr Building, Sheikh Zayed Road",
    city: "Dubai",
    country: "UAE",
  },
  hours: {
    weekdays: "Mon–Fri 10:00 AM – 7:00 PM GST",
    saturday: "Sat 10:00 AM – 4:00 PM GST",
    full: "Mon–Fri 10:00–19:00 · Sat 10:00–16:00 GST · Sun closed",
  },
  founded: 2008,
  orn: "51517",
  reraOrn: "51517",
  rera: "RERA ORN 51517",
  announcement:
    siteUpdatesJson.announcement ||
    "18+ Years UAE Experience · Direct Master Developer Access · Nakheel, Emaar, Binghatti, DAMAC, Azizi, Tarrad & More Across the UAE",
  liveUpdates: siteUpdatesJson,
  geo: {
    lat: 25.213925,
    lng: 55.277978,
  },
  instagram: "https://www.instagram.com/swk_properties_dubai/",
  linkedin: "https://www.linkedin.com/company/swk-properties-llc/",
  facebook: "https://www.facebook.com/p/SWK-Properties-61578332025615/",
  /**
   * Official profiles. Empty values are hidden everywhere; fill them in as profiles go live so they
   * flow into the footer and Organization `sameAs` (entity signals for Google, Bing and AI answers).
   */
  socials: {
    instagram: "https://www.instagram.com/swk_properties_dubai/",
    linkedin: "https://www.linkedin.com/company/swk-properties-llc/",
    facebook: "https://www.facebook.com/p/SWK-Properties-61578332025615/",
    youtube: "",
    tiktok: "",
    x: "",
    googleBusinessProfile: "",
    propertyFinder: "",
    bayut: "https://www.bayut.com/companies/s-w-k-properties-109232/",
    dubizzle: "https://uae.dubizzle.com/property-agencies/s-w-k-properties-300493/",
    topBrokers: "https://top-real-estate-brokers.com/dubai-agency/s-w-k-properties-l-l-c-51517",
  },
  /** Dubai Economy & Tourism (DET/DED) commercial licence number. Shown in the footer once set. */
  tradeLicense: "",
  tagline: "Property advisory across Dubai & the UAE",
} as const;

export const stats = [
  { label: "Years Advising UAE Buyers & Investors", value: 18, suffix: "+" },
  { label: "UAE Emirates Covered", value: 5, suffix: "" },
  { label: "Primary Launch Buyer Fee", value: 0, suffix: "%" },
  { label: "RERA Licensed Brokerage ORN", value: 51517, suffix: "" },
];

const img = (p: string) => {
  const clean = p.replace(/^assets\/images\//, "");
  return clean.startsWith("/") ? clean : `/img/${clean}`;
};

export const communities = communitiesJson.map((c) => {
  const imagePath = c.image.startsWith("/")
    ? c.image
    : img(`communities/${c.id}-hd.webp`);
  return {
    id: c.id,
    slug: c.id,
    name: c.name,
    blurb: c.blurb,
    tagline: c.blurb,
    image: imagePath,
    thumb: imagePath,
  };
});

const TEAM_LANGUAGES: Record<string, string[]> = {
  "mohammad-haseeb": ["English", "Urdu", "Hindi", "Punjabi"],
  "mohammed-islam": ["English", "Bengali", "Hindi", "Urdu", "Punjabi"],
  "talha-shabbir": ["English", "Urdu", "Punjabi"],
  "fareed-choudhary": ["English", "Urdu", "Hindi"],
  "issaadi-chahrazed": ["English", "French", "Arabic", "Dutch", "Turkish"],
  saifullah: ["English", "Urdu", "Hindi", "Pashto"],
  "mohammad-umar": ["English", "Urdu", "Hindi"],
  "sanket-katariya": ["English", "Hindi", "Marathi"],
  "mohd-shahid-khan": ["English", "Hindi", "Urdu", "Malayalam", "Arabic"],
};

const TEAM_ADDON_LANGUAGES: Record<string, string[]> = {
  "mohammed-islam": ["Arabic"],
};

type RawTeamMember = (typeof teamJson)[number] & {
  phone?: string;
  phoneDisplay?: string;
  whatsappUrl?: string;
  languages?: string[];
  addonLanguages?: string[];
  bayutUrl?: string;
};

export const team = (teamJson as RawTeamMember[]).map((m) => {
  const slug = m.name
    .toLowerCase()
    .replace(/\([^)]*\)/g, "")
    .trim()
    .replace(/\s+/g, "-");
  const primaryLanguages = m.languages ?? TEAM_LANGUAGES[slug] ?? ["English", "Arabic"];
  const addonLanguages = m.addonLanguages ?? TEAM_ADDON_LANGUAGES[slug] ?? [];
  const allLanguages = [
    ...primaryLanguages,
    ...addonLanguages.map((l) => `${l} (Add-on)`),
  ];
  const directPhone = Boolean(m.phone);
  return {
    ...m,
    slug,
    focus: m.bio,
    languages: primaryLanguages,
    addonLanguages,
    allLanguages,
    directPhone,
    phoneRaw: m.phone ?? SITE.phoneRaw,
    phoneDisplay: m.phoneDisplay ?? SITE.phone,
    whatsappUrl: m.whatsappUrl ?? SITE.whatsappUrl,
    photo: img(m.photo),
  };
});

export type Desk = "sales" | "general";

/** Paths whose enquiries belong to the sales desk (off-plan, secondary/resale, handover, mortgages). */
const SALES_PATH = /^\/(off-plan|buy|developers|calculators|mortgage|services\/(off-plan-advisory|secondary-market|investment-advisory|handover[^/]*|mortgage[^/]*))(\/|$)/;
const SALES_CONTEXTS = new Set(["buying", "off-plan", "mortgage", "hot-project", "brochure", "selling", "advisory"]);

/** Which desk a page path belongs to. Rent, leasing, landlords and general pages use the general desk. */
export function deskForPath(pathname: string | null | undefined): Desk {
  return pathname && SALES_PATH.test(pathname) ? "sales" : "general";
}

const GENERAL_CONTEXTS = new Set(["renting", "renting-out", "management", "commercial"]);

/**
 * Which desk an enquiry context (enquiry form `context`) belongs to, or `fallback` when the context
 * does not decide it (e.g. "general", "callback", "property").
 */
export function deskForContext(context: string | null | undefined, fallback: Desk = "general"): Desk {
  if (context && SALES_CONTEXTS.has(context)) return "sales";
  if (context && GENERAL_CONTEXTS.has(context)) return "general";
  return fallback;
}

/** Which desk a listing belongs to: sale and off-plan to sales, rentals to general. */
export function deskForPurpose(purpose: string | null | undefined): Desk {
  return purpose === "rent" ? "general" : "sales";
}

/** Phone, tel: value and WhatsApp link for a desk. */
export function deskContact(desk: Desk) {
  return desk === "sales"
    ? {
        desk,
        label: "Sales Desk",
        scope: "Off-plan, secondary, handover & mortgages",
        phone: SITE.salesPhone,
        phoneRaw: SITE.salesPhoneRaw,
        whatsappUrl: SITE.salesWhatsappUrl,
      }
    : {
        desk,
        label: "General & Leasing Desk",
        scope: "Rentals, landlords, management & general enquiries",
        phone: SITE.phone,
        phoneRaw: SITE.phoneRaw,
        whatsappUrl: SITE.whatsappUrl,
      };
}

/** Every language the advisory team speaks, English first (drives schema, llms.txt and page copy). */
export const TEAM_LANGUAGES_ALL: string[] = Array.from(
  new Set(["English", "Arabic", ...team.flatMap((m) => [...m.languages, ...m.addonLanguages])])
);

const LANGUAGE_CODES: Record<string, string> = {
  English: "en", Arabic: "ar", Hindi: "hi", Bengali: "bn", Urdu: "ur", Punjabi: "pa", Pashto: "ps",
  Marathi: "mr", French: "fr", Dutch: "nl", Turkish: "tr", Malayalam: "ml",
};

/** ISO 639-1 codes for TEAM_LANGUAGES_ALL (languages without a mapped code are skipped). */
export const TEAM_LANGUAGE_CODES: string[] = TEAM_LANGUAGES_ALL.map((l) => LANGUAGE_CODES[l]).filter(Boolean);

/** "A, B, C and D" */
export const teamLanguagesSentence = (sep = ", ", last = " and ") =>
  TEAM_LANGUAGES_ALL.slice(0, -1).join(sep) + last + TEAM_LANGUAGES_ALL[TEAM_LANGUAGES_ALL.length - 1];

export function getTeamMember(slug: string) {
  return team.find((m) => m.slug === slug);
}

export const faqs = faqJson.map((f) => ({
  ...f,
  q: f.question,
  a: f.answer,
}));

const COORDS: Record<string, { city: string; code: string; lat: number; lng: number }> = {
  "South Asia": { city: "South Asia", code: "SA", lat: 23.81, lng: 90.41 },
  "United Kingdom": { city: "United Kingdom", code: "GB", lat: 51.51, lng: -0.13 },
  Mauritius: { city: "Mauritius", code: "MU", lat: -20.16, lng: 57.5 },
  Singapore: { city: "Singapore", code: "SG", lat: 1.35, lng: 103.82 },
  UAE: { city: "UAE", code: "AE", lat: 25.2, lng: 55.27 },
};

/** 5 international client stories — zero personal names, realistic bespoke non-generic portraits. */
export const testimonials = testimonialsJson
  .filter((t) => t.approved)
  .map((t, i) => {
    const geo = COORDS[t.region] ?? COORDS.UAE;
    return {
      id: t.id || `t-${i}`,
      quote: t.quote,
      role: t.context,
      city: t.region,
      country: t.flag || geo.code,
      lat: geo.lat,
      lng: geo.lng,
      image: t.image,
      rating: t.rating,
    };
  });

/** Architectural photography paths (unique per section — zero repetition). */
export const officeImage = img("about/al-saqr-suite.webp");
export const skylineImage = img("hero/uae-skyline-flagship.webp");
export const cinematicImage = img("hero/banner-services.webp");
