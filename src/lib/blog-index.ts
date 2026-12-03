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
  covers: number
}

function normalizeBlogImage(image: string): string {
  if (!image) return "/og-default.jpg"
  if (image.startsWith("assets/images/")) return image.replace(/^assets\/images\//, "/img/")
  if (image.startsWith("/") || image.startsWith("https://")) return image
  return `/img/${image}`
}

/**
 * Every entry in blog-index.json is now a genuine, dated, human-written briefing authored by
 * the SWK Properties advisory team, so the Insights library is fully indexable and included in
 * sitemap.xml and llms.txt.
 */
export const INDEX_INSIGHTS_ARCHIVE = true

export const blogIndex: BlogIndexEntry[] = (blogIndexJson as Omit<BlogIndexEntry, "covers">[])
  .map((entry) => ({
    ...entry,
    covers: Number(entry.date.slice(0, 4)) || 2026,
    image: normalizeBlogImage(entry.image),
  }))
  .sort((a, b) => b.date.localeCompare(a.date))

export const blogCategories: string[] = [
  "All",
  ...Array.from(new Set(blogIndex.map((a) => a.category))),
]
