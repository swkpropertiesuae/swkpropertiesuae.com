import communitiesJson from "@/data/communities.json";
import teamJson from "@/data/team.json";
import faqJson from "@/data/faq.json";
import testimonialsJson from "@/data/testimonials.json";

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
    sunday: "Sun Closed",
    full: "Mon–Fri 10:00–19:00 · Sat 10:00–16:00 GST · Sun closed",
  },
  founded: 2008,
  orn: "51517",
  reraOrn: "51517",
  rera: "RERA ORN 51517",
  geo: {
    lat: 25.213925,
    lng: 55.277978,
  },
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
  tradeLicense: "",
  tagline: "Dubai & UAE property brokerage",
} as const;

export const YEARS_IN_MARKET = Math.max(18, new Date().getUTCFullYear() - SITE.founded);

export const stats = [
  { label: "Years Advising UAE Buyers & Investors", value: YEARS_IN_MARKET, suffix: "+" },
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
  "mohammed-islam": ["English", "Bengali", "Hindi", "Urdu"],
  "talha-shabbir": ["English", "Urdu", "Punjabi"],
  "fareed-choudhary": ["English", "Urdu", "Hindi"],
  "issaadi-chahrazed": ["English", "French", "Arabic", "Dutch", "Turkish"],
  saifullah: ["English", "Urdu", "Hindi", "Pashto"],
  "mohammad-umar": ["English", "Urdu", "Hindi"],
  "sanket-katariya": ["English", "Hindi", "Marathi"],
  "mohd-shahid-khan": ["English", "Hindi", "Urdu", "Malayalam", "Arabic"],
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
  const addonLanguages = m.addonLanguages ?? [];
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

const SALES_PATH =
  /^\/(off-plan|buy|developers|calculators|services\/(off-plan-advisory|secondary-market|investment-advisory|mortgage-assistance))(\/|$)/;
const SALES_CONTEXTS = new Set([
  "buying",
  "off-plan",
  "investment",
  "viewing",
  "mortgage",
  "hot-project",
  "brochure",
  "selling",
  "advisory",
  "exit-intent-brief",
  "saved-search",
]);

export function deskForPath(pathname: string | null | undefined): Desk {
  return pathname && SALES_PATH.test(pathname) ? "sales" : "general";
}

const GENERAL_CONTEXTS = new Set(["renting", "renting-out", "management", "commercial"]);

export function deskForContext(context: string | null | undefined, fallback: Desk = "general"): Desk {
  if (context && SALES_CONTEXTS.has(context)) return "sales";
  if (context && GENERAL_CONTEXTS.has(context)) return "general";
  return fallback;
}

export function deskForPurpose(purpose: string | null | undefined): Desk {
  return purpose === "rent" ? "general" : "sales";
}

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

export const TEAM_LANGUAGES_ALL: string[] = Array.from(
  new Set(["English", "Arabic", ...team.flatMap((m) => [...m.languages, ...m.addonLanguages])])
);

const LANGUAGE_CODES: Record<string, string> = {
  English: "en",
  Arabic: "ar",
  Hindi: "hi",
  Bengali: "bn",
  Urdu: "ur",
  Punjabi: "pa",
  Pashto: "ps",
  Marathi: "mr",
  French: "fr",
  Dutch: "nl",
  Turkish: "tr",
  Malayalam: "ml",
};

export const TEAM_LANGUAGE_CODES: string[] = TEAM_LANGUAGES_ALL.map((l) => LANGUAGE_CODES[l]).filter(Boolean);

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
  "South Asia": { city: "South Asia", code: "IN / BD", lat: 23.81, lng: 90.41 },
  "United Kingdom": { city: "United Kingdom", code: "UK", lat: 51.51, lng: -0.13 },
  Mauritius: { city: "Mauritius", code: "MU", lat: -20.16, lng: 57.5 },
  Singapore: { city: "Singapore", code: "SG", lat: 1.35, lng: 103.82 },
  UAE: { city: "UAE", code: "AE", lat: 25.2, lng: 55.27 },
};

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
