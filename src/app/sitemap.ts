import type { MetadataRoute } from "next"
import { SITE, team } from "@/lib/swk"
import { communityGuides } from "@/lib/communities"
import { developers, projects } from "@/lib/developers"
import { services } from "@/lib/services"
import { listings, isPermitVerified } from "@/lib/listings"
import { GUIDES } from "@/lib/guides"
import { blogIndex, INDEX_INSIGHTS_ARCHIVE } from "@/lib/blog-index"
import { offPlanAreas } from "@/lib/areas"
import { ARABIC_TWINS, languageAlternates } from "@/lib/seo"

const UPDATED_CORE = new Date("2026-12-03T00:00:00Z")
const UPDATED_LEGAL = new Date("2026-11-25T00:00:00Z")

export default function sitemap(): MetadataRoute.Sitemap {
  const base = SITE.url
  const absImg = (src: string) => (src.startsWith("http") ? src : `${base}${src.startsWith("/") ? src : `/${src}`}`)

  const primaryStatic: { path: string; priority: number; freq: "daily" | "weekly" | "monthly" | "yearly"; mod: Date; locale?: "en" | "ar" }[] = [
    { path: "", priority: 1.0, freq: "daily", mod: UPDATED_CORE },
    { path: "/off-plan", priority: 0.95, freq: "daily", mod: UPDATED_CORE },
    { path: "/buy", priority: 0.9, freq: "daily", mod: UPDATED_CORE },
    { path: "/rent", priority: 0.9, freq: "daily", mod: UPDATED_CORE },
    { path: "/properties", priority: 0.9, freq: "daily", mod: UPDATED_CORE },
    { path: "/developers", priority: 0.9, freq: "weekly", mod: UPDATED_CORE },
    { path: "/communities", priority: 0.9, freq: "weekly", mod: UPDATED_CORE },
    { path: "/calculators", priority: 0.85, freq: "monthly", mod: UPDATED_CORE },
    { path: "/guides", priority: 0.85, freq: "monthly", mod: UPDATED_CORE },
    { path: "/insights", priority: 0.85, freq: "weekly", mod: UPDATED_CORE },
    { path: "/services", priority: 0.85, freq: "monthly", mod: UPDATED_CORE },
    { path: "/faq", priority: 0.85, freq: "monthly", mod: UPDATED_CORE },
    { path: "/about", priority: 0.8, freq: "monthly", mod: UPDATED_CORE },
    { path: "/agents", priority: 0.8, freq: "monthly", mod: UPDATED_CORE },
    { path: "/list-your-property", priority: 0.8, freq: "monthly", mod: UPDATED_CORE },
    { path: "/contact", priority: 0.85, freq: "monthly", mod: UPDATED_CORE },
    { path: "/ar", priority: 0.9, freq: "weekly", mod: UPDATED_CORE, locale: "ar" },
    { path: "/ar/contact", priority: 0.8, freq: "monthly", mod: UPDATED_CORE, locale: "ar" },
    { path: "/privacy", priority: 0.3, freq: "yearly", mod: UPDATED_LEGAL },
    { path: "/terms", priority: 0.3, freq: "yearly", mod: UPDATED_LEGAL },
    { path: "/cookies", priority: 0.3, freq: "yearly", mod: UPDATED_LEGAL },
  ]

  return [
    ...primaryStatic.map((item) => {
      const logicalPath = item.path || "/"
      const hasTwin = Boolean(ARABIC_TWINS[logicalPath] || item.locale === "ar")
      return {
        url: `${base}${item.path}`,
        lastModified: item.mod,
        changeFrequency: item.freq,
        priority: item.priority,
        ...(hasTwin ? { alternates: { languages: languageAlternates(logicalPath, item.locale ?? "en") } } : {}),
      }
    }),
    // Listings enter the sitemap once their DLD Trakheesi permit is verified (RERA advertising compliance).
    ...listings.filter(isPermitVerified).map((l) => ({
      url: `${base}/properties/${l.slug}`,
      lastModified: new Date(l.lastChecked),
      changeFrequency: "daily" as const,
      priority: 0.9,
      images: l.images.slice(0, 5).map(absImg),
    })),
    ...projects.map((p) => ({
      url: `${base}/off-plan/${p.slug}`,
      lastModified: UPDATED_CORE,
      changeFrequency: "weekly" as const,
      priority: p.priorityTarget ? 0.88 : 0.78,
      images: p.image ? [absImg(p.image)] : undefined,
    })),
    ...offPlanAreas.map((a) => ({
      url: `${base}/off-plan/in/${a.slug}`,
      lastModified: UPDATED_CORE,
      changeFrequency: "weekly" as const,
      priority: 0.86,
    })),
    ...developers.map((d) => ({
      url: `${base}/developers/${d.slug}`,
      lastModified: UPDATED_CORE,
      changeFrequency: "weekly" as const,
      priority: 0.85,
      images: d.coverImage ? [absImg(d.coverImage)] : undefined,
    })),
    ...communityGuides.map((c) => ({
      url: `${base}/communities/${c.slug}`,
      lastModified: UPDATED_CORE,
      changeFrequency: "weekly" as const,
      priority: 0.85,
      images: c.image ? [absImg(c.image)] : undefined,
    })),
    ...services.map((s) => ({
      url: `${base}/services/${s.slug}`,
      lastModified: UPDATED_CORE,
      changeFrequency: "monthly" as const,
      priority: 0.78,
    })),
    ...team.map((m) => ({
      url: `${base}/agents/${m.slug}`,
      lastModified: UPDATED_CORE,
      changeFrequency: "monthly" as const,
      priority: 0.75,
      images: m.photo ? [absImg(m.photo)] : undefined,
    })),
    ...GUIDES.map((g) => ({
      url: `${base}/guides/${g.slug}`,
      lastModified: new Date(g.updatedAt),
      changeFrequency: "monthly" as const,
      priority: 0.88,
      images: g.heroImage ? [absImg(g.heroImage)] : undefined,
    })),
    ...(INDEX_INSIGHTS_ARCHIVE ? blogIndex : []).map((b) => ({
      url: `${base}/insights/${b.slug}`,
      lastModified: new Date(b.updated || b.date),
      changeFrequency: "monthly" as const,
      priority: 0.84,
      images: b.image ? [absImg(b.image)] : undefined,
    })),
  ]
}
