// Pushes every sitemap URL (or the URLs given as arguments) to IndexNow so Bing, Copilot, Yandex,
// Seznam and Naver recrawl within minutes instead of days. Run after each production deploy:
//   npm run indexnow                      # whole sitemap
//   npm run indexnow -- /off-plan /buy    # specific paths
import { readFileSync } from "node:fs"

const HOST = "www.swkpropertiesuae.com"
const BASE = `https://${HOST}`
const key = readFileSync(new URL("../src/lib/seo.ts", import.meta.url), "utf8").match(/INDEXNOW_KEY = "([0-9a-f]+)"/)?.[1]
if (!key) throw new Error("INDEXNOW_KEY not found in src/lib/seo.ts")

let urls = process.argv.slice(2).map((p) => (p.startsWith("http") ? p : BASE + p))
if (!urls.length) {
  const xml = await (await fetch(`${BASE}/sitemap.xml`)).text()
  urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])
}

for (let i = 0; i < urls.length; i += 10_000) {
  const res = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({ host: HOST, key, keyLocation: `${BASE}/indexnow-key.txt`, urlList: urls.slice(i, i + 10_000) }),
  })
  console.log(`IndexNow: ${res.status} for ${Math.min(10_000, urls.length - i)} URLs`)
  if (res.status >= 400) process.exitCode = 1
}
