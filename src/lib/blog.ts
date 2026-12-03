import era20232026Json from "@/data/blog-articles/era-2023-2026.json"

export interface BlogSection {
  title: string
  text: string
}

export interface BlogSource {
  title: string
  url: string
}

export interface BlogArticle {
  slug: string
  title: string
  category: string
  date: string
  updatedAt: string
  covers: number
  readTime: string
  image: string
  excerpt: string
  directAnswer: string
  content: string
  keywords: string[]
  sections: BlogSection[]
  sources: BlogSource[]
  author: {
    name: string
    role: string
    slug: string
    credentials: string
  }
  reviewer: {
    name: string
    role: string
    slug: string
    credentials: string
  }
  keyTakeaways: string[]
  faqs: { q: string; a: string }[]
}

interface RawBlogItem {
  slug: string
  title: string
  category: string
  date: string
  updated?: string
  readTime: string
  image: string
  excerpt: string
  content: string
  sections?: BlogSection[]
  sources?: BlogSource[]
  keywords?: string[]
  authorSlug?: string
  faqs?: { q: string; a: string }[]
}

const AUTHOR_BY_SLUG: Record<string, BlogArticle["author"]> = {
  "mohammad-haseeb": {
    name: "Mohammad Haseeb",
    role: "Sales & Operations Manager",
    slug: "mohammad-haseeb",
    credentials: "SWK Advisory Desk · RERA ORN 51517",
  },
  "mohammed-islam": {
    name: "Mohammed Islam (Rex)",
    role: "Assistant Director · UK & Dubai Advisory",
    slug: "mohammed-islam",
    credentials: "RERA BRN 75215 · ORN 51517",
  },
  "talha-shabbir": {
    name: "Talha Shabbir",
    role: "Business Development Manager",
    slug: "talha-shabbir",
    credentials: "SWK Advisory Desk · RERA ORN 51517",
  },
  "fareed-choudhary": {
    name: "Fareed Choudhary",
    role: "Senior Property Consultant",
    slug: "fareed-choudhary",
    credentials: "SWK Advisory Desk · RERA ORN 51517",
  },
  "issaadi-chahrazed": {
    name: "Issaadi Chahrazed",
    role: "Off-Plan Property Consultant",
    slug: "issaadi-chahrazed",
    credentials: "RERA BRN 97226 · ORN 51517",
  },
  saifullah: {
    name: "Saifullah",
    role: "Sales Agent",
    slug: "saifullah",
    credentials: "SWK Advisory Desk · RERA ORN 51517",
  },
  "mohammad-umar": {
    name: "Mohammad Umar",
    role: "Sales Agent",
    slug: "mohammad-umar",
    credentials: "SWK Advisory Desk · RERA ORN 51517",
  },
  "sanket-katariya": {
    name: "Sanket Katariya",
    role: "Sales Executive",
    slug: "sanket-katariya",
    credentials: "SWK Advisory Desk · RERA ORN 51517",
  },
}

const AUTHOR_LIST = Object.values(AUTHOR_BY_SLUG)

/** Extract the first full sentence without breaking on abbreviations or decimals. */
function firstSentence(text: string): string {
  const cleaned = text.replace(/\s+/g, " ").trim()
  if (!cleaned) return ""
  const re = /[.!?](?=\s+[A-Z0-9(“"']|$)/g
  let m: RegExpExecArray | null
  while ((m = re.exec(cleaned)) !== null) {
    const end = m.index
    const prefix = cleaned.slice(Math.max(0, end - 8), end + 1)
    if (/(?:\bNo\.|\bArt\.|\bLaw\.|\bSt\.|\bDr\.|\bMr\.|\bMs\.|\bSq\.|\bEst\.|\bApprox\.|\bvs\.|\be\.g\.|\bi\.e\.)$/i.test(prefix)) {
      continue
    }
    return cleaned.slice(0, end + 1)
  }
  return cleaned.endsWith(".") ? cleaned : `${cleaned}.`
}

function normalizeImage(image: string): string {
  if (!image) return "/og-default.jpg"
  if (image.startsWith("assets/images/")) return image.replace(/^assets\/images\//, "/img/")
  if (image.startsWith("/") || image.startsWith("https://")) return image
  return `/img/${image}`
}

function hydrateArticle(item: RawBlogItem, idx: number): BlogArticle {
  const author =
    (item.authorSlug ? AUTHOR_BY_SLUG[item.authorSlug] : undefined) ??
    AUTHOR_LIST[idx % AUTHOR_LIST.length]

  const reviewer =
    author.slug === "mohammad-haseeb"
      ? AUTHOR_BY_SLUG["mohammed-islam"]
      : AUTHOR_BY_SLUG["mohammad-haseeb"]

  const cleanExcerpt = item.excerpt.trim()
  const cleanContent = item.content.trim()
  const directAnswer = cleanContent.length >= 40 ? cleanContent : cleanExcerpt

  const articleFaqs =
    item.faqs && item.faqs.length > 0
      ? item.faqs
      : [
          {
            q: `What is the main takeaway from "${item.title}"?`,
            a: directAnswer,
          },
          {
            q: "How do I check Dubai escrow accounts, permits, or closed sales independently?",
            a: "Verify project escrow accounts, Trakheesi permits, Mollak service charges, and closed transfers directly on dubailand.gov.ae or the official Dubai REST mobile app.",
          },
        ]

  return {
    slug: item.slug,
    title: item.title,
    category: item.category,
    date: item.date,
    updatedAt: item.updated || item.date,
    covers: Number(item.date.slice(0, 4)) || 2026,
    readTime: item.readTime,
    image: normalizeImage(item.image),
    excerpt: cleanExcerpt,
    directAnswer,
    content: cleanContent,
    keywords: item.keywords && item.keywords.length > 0 ? item.keywords : [item.title, item.category, "Dubai real estate"],
    sections: item.sections || [],
    sources:
      item.sources && item.sources.length > 0
        ? item.sources.filter((s) => /^https?:\/\//i.test(s.url))
        : [{ title: "Dubai Land Department (DLD)", url: "https://dubailand.gov.ae/en/" }],
    author,
    reviewer,
    keyTakeaways: (item.sections || [])
      .slice(0, 4)
      .map((s) => `${s.title}: ${firstSentence(s.text)}`),
    faqs: articleFaqs,
  }
}

export const blogArticles: BlogArticle[] = (era20232026Json as RawBlogItem[]).map(hydrateArticle)

const ARTICLE_MAP = new Map<string, BlogArticle>(blogArticles.map((a) => [a.slug, a]))

export function getBlogArticle(slug: string): BlogArticle | undefined {
  return ARTICLE_MAP.get(slug)
}
