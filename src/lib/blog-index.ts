import blogIndexJson from "@/data/blog-index.json"

export interface BlogIndexEntry {
  slug: string
  title: string
  category: string
  date: string
  updated: string
  readTime: string
  image: string
  excerpt: string
  keywords: string[]
  authorSlug: string
  shard: string
  /** The market year the article looks back on (e.g. 2013). Not a publish date. */
  covers: number
}

/**
 * The whole archive was written and published on this date (git: 81268eb). The source JSON carries
 * back-filled "dates" that match the year each article covers; those are not real publish dates, so
 * they are exposed only as `covers` and every article's published/updated date is this one.
 */
export const ARCHIVE_PUBLISHED = "2026-11-23"

export function coverageYear(entry: { title: string; date: string }): number {
  const fromTitle = entry.title.match(/\((20\d{2})\)\s*$/)
  return Number(fromTitle ? fromTitle[1] : entry.date.slice(0, 4))
}

function normalizeBlogImage(image: string): string {
  if (!image) return "/og-default.jpg"
  if (image.startsWith("assets/images/")) return image.replace(/^assets\/images\//, "/img/")
  if (image.startsWith("/") || image.startsWith("https://")) return image
  return `/img/${image}`
}

/**
 * The 622-entry archive is templated, programmatic copy with back-filled dates (exactly 32 per year
 * since 2008). Google's scaled-content policy can demote a whole domain for that, so the archive
 * stays reachable for visitors but is kept out of search indexes, the sitemap and llms.txt.
 * Flip to true only once the archive has been replaced by genuine, dated, reviewed research.
 */
export const INDEX_INSIGHTS_ARCHIVE = false

export const blogIndex: BlogIndexEntry[] = (blogIndexJson as Omit<BlogIndexEntry, "covers">[])
  .map((entry) => ({
    ...entry,
    covers: coverageYear(entry),
    date: ARCHIVE_PUBLISHED,
    updated: ARCHIVE_PUBLISHED,
    image: normalizeBlogImage(entry.image),
  }))
  .sort((a, b) => b.covers - a.covers)

export const blogCategories: string[] = [
  "All",
  ...Array.from(new Set(blogIndex.map((a) => a.category))),
]

export const BLOG_ERAS = [
  { id: "all", label: "All Years", minYear: 2008, maxYear: 2026 },
  { id: "2025-2026", label: "2025 – 2026", minYear: 2025, maxYear: 2026 },
  { id: "2023-2024", label: "2023 – 2024", minYear: 2023, maxYear: 2024 },
  { id: "2020-2022", label: "2020 – 2022", minYear: 2020, maxYear: 2022 },
  { id: "2015-2019", label: "2015 – 2019", minYear: 2015, maxYear: 2019 },
  { id: "2008-2014", label: "2008 – 2014", minYear: 2008, maxYear: 2014 },
] as const
