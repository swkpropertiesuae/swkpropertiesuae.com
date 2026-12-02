# SWK Properties — swkpropertiesuae.com

Corporate website of **SWK Properties LLC**, a RERA-licensed Dubai real estate brokerage (**ORN 51517**), 25th Floor, Al Saqr Building, Sheikh Zayed Road, Dubai, UAE.

Built with **Next.js 16** (App Router, React 19, Tailwind CSS 4, TypeScript) and deployed on **Cloudflare Workers** via `@opennextjs/cloudflare` (custom domains `swkpropertiesuae.com` / `www.swkpropertiesuae.com`) and **Vercel**.

## Commands

```bash
npm ci                     # install exact dependency versions
npm run dev                # local dev server on http://localhost:3000
npm run typecheck          # TypeScript check (tsc --noEmit)
npm run lint               # ESLint
npm run build              # production Next.js build
npm start                  # serve production build locally
npm run audit:seo          # crawl running build for broken links, titles, canonicals, h1
npm run build:cloudflare   # build + package for Cloudflare Workers (@opennextjs/cloudflare)
npm run preview:cloudflare # run the Cloudflare Worker locally
npm run deploy             # deploy the Cloudflare Worker
```

## Project Structure

```text
public/brand/              official SWK brand kit: horizontal & stacked lockups, light/dark emblems, mono vector icons
public/favicon*,           brand-kit favicons, Apple Touch Icon, PWA app icons, OG image
public/img/                high-resolution UAE real estate, developer, project & team photography
src/app/                   App Router pages, API route (/api/enquiries), dynamic SEO/AEO/GEO endpoints
                           (sitemap.ts, robots.ts, manifest.ts, llms.txt/, llms-full.txt/)
src/components/avenlo/     core layout sections, animated developers directory, page headers, motion
src/components/insights/   interactive Dubai market insights archive explorer
src/components/seo/        JSON-LD structured data (RealEstateAgent, FAQPage, Article, Speakable) & analytics
src/components/site/       header, footer, floating chrome, forms, property cards, popups, FAQ, map
src/components/ui/         WebGL Mesh Drift shader background, horizontal decks, interactive carousels & cards
src/data/                  typed Dubai inventory, master developers, communities, team, testimonials & blog shards
src/lib/                   data loaders, SEO/AEO/GEO helpers, llms.txt builder, calculators & pSEO utilities
worker/index.js            Cloudflare Worker entry: canonical www redirect, legacy redirects, R2 media & Next.js
scripts/seo-audit.mjs      automated link, canonical & metadata crawler
```

Brand palette (from the SWK brand kit): Deep Navy `#0E1925`, Midnight Slate `#162436`, Cerulean Blue `#2A92CE`, Sky Blue `#60C6F4`, Ice `#D8F1FD`, White. Tokens live in `src/app/globals.css`; UI typeface is Inter.

All brokerage facts (phones, Sheikh Zayed Road 25th Floor address, ORN `51517`, licence, social profiles) live in one source of truth: `src/lib/swk.ts` (`SITE`).

**Phone desks:** Sales (off-plan, secondary, handover, mortgages) `+971 55 155 4680`; General & Leasing `+971 56 433 0448`; UK & International (Rex) `+44 7704 302019`. Pages pick the right desk automatically via `deskContact()` / `deskForPath()` / `deskForPurpose()`.

Growth, SEO/AEO/GEO and security roadmap: [docs/GROWTH-STRATEGY.md](docs/GROWTH-STRATEGY.md). After each production deploy run `npm run indexnow`.

## Environment Variables

See `.env.example`:

| Variable | Purpose |
| --- | --- |
| `LEAD_WEBHOOK_URL`, `LEAD_WEBHOOK_SECRET` | Forward enquiries to SWK OS (or a CRM / Make / Zapier webhook) |
| `RESEND_API_KEY`, `LEAD_EMAIL_TO`, `LEAD_EMAIL_FROM` | Send enquiry notifications via Resend |
| `LEADS` (R2 binding -> `swk-leads`) | Dedicated private Cloudflare R2 bucket for enquiry archives (separate from `swk-media`) |
| `NEXT_PUBLIC_GTM_ID`, `NEXT_PUBLIC_GA_ID` | Single-source Consent Mode v2 analytics: GTM is loaded alone when set (manage GA4 inside GTM to prevent double-counting); `NEXT_PUBLIC_GA_ID` is a fallback only when GTM is unset |
| `NEXT_PUBLIC_*_VERIFICATION` | Google, Bing, Yandex, and Meta domain verification tags |

## SWK OS link

- **Enquiries into SWK OS:** set `LEAD_WEBHOOK_URL` to `https://<SWK OS host>/api/public/lead/<lead webhook secret>`. The secret is the one shown in SWK OS under Settings > Integrations. Every website enquiry then lands in SWK OS as a lead (source "Website"). A repeated delivery of the same enquiry does not create a second lead.
- **Inventory and hot offers from SWK OS:** Website Studio in SWK OS publishes by committing `src/data/listings-expanded.json` and `src/data/promotions.json` to `main`. The Trending spotlight reads `src/data/promotions.json`. Edit these two files through SWK OS, not by hand, or the next publish overwrites the change.

## Production Deployment

Merging into `main` triggers automatic production deployment on the single canonical host:

- **Cloudflare Workers Builds (`swkpropertiesuae-site`)**: runs `npm run build:cloudflare` & `npm run deploy` serving `https://www.swkpropertiesuae.com` (with `wrangler.jsonc`, Edge WAF + native rate limiters + per-request cryptographic CSP nonces via `HTMLRewriter` in `worker/index.js`).
- **Vercel (`vercel.json`)**: retired duplicate copy — any `*.vercel.app` host permanently `308` redirects at Vercel Edge straight to `https://www.swkpropertiesuae.com` with `X-Robots-Tag: noindex, nofollow`.
