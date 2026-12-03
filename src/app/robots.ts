import type { MetadataRoute } from "next"
import { SITE } from "@/lib/swk"

// Welcome search engines and AI answer engines explicitly for citations across
// Google AI Overviews, Bing Copilot, ChatGPT Search, Perplexity, Claude, Gemini, Meta AI, and Apple Intelligence.
const AI_AND_SEARCH_AGENTS = [
  "Googlebot",
  "Googlebot-Image",
  "GoogleOther",
  "Google-Extended",
  "Bingbot",
  "DuckDuckBot",
  "DuckAssistBot",
  "BraveBot",
  "YandexBot",
  "Baiduspider",
  "Applebot",
  "Applebot-Extended",
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-User",
  "Claude-SearchBot",
  "anthropic-ai",
  "PerplexityBot",
  "Perplexity-User",
  "Meta-ExternalAgent",
  "Meta-ExternalFetcher",
  "FacebookBot",
  "facebookexternalhit",
  "Twitterbot",
  "LinkedInBot",
  "WhatsApp",
  "TelegramBot",
  "Slackbot",
  "Amazonbot",
  "MistralAI-User",
  "cohere-ai",
  "AI2Bot",
  "Timpibot",
  "Kagibot",
  "DeepSeekBot",
  "xAI-Bot",
  "CCBot",
  "YouBot",
  "PhindBot",
]

const BLOCKED_SCRAPERS = ["Bytespider", "Diffbot", "Scrapy", "PetalBot", "DataForSeoBot", "MJ12bot"]

// Keep /api/ private; leave /thank-you crawlable so bots can honour its noindex meta directive.
const PRIVATE = ["/api/"]

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: AI_AND_SEARCH_AGENTS, allow: "/", disallow: PRIVATE },
      { userAgent: BLOCKED_SCRAPERS, disallow: "/" },
      { userAgent: "*", allow: "/", disallow: PRIVATE },
    ],
    sitemap: `${SITE.url}/sitemap.xml`,
    host: SITE.url,
  }
}
