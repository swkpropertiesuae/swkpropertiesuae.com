import { INDEXNOW_KEY } from "@/lib/seo"

// IndexNow ownership file (Bing, Copilot, Yandex, Seznam, Naver). The key is public by design.
export const dynamic = "force-static"

export function GET() {
  return new Response(INDEXNOW_KEY, { headers: { "Content-Type": "text/plain; charset=utf-8" } })
}
