# SWK Properties: growth plan to become a top UAE agency

Owner: management · Last reviewed: 29 November 2026

The website is now strong technically. It passes a full crawl with no broken links or duplicate titles, it has security headers and edge rate limits, and it carries structured data, llms.txt and a sitemap. What separates SWK from the leading agencies (Allsopp & Allsopp, Betterhomes, Driven, fäm) is **trust signals, verified inventory, reviews and reach**. This plan is ordered by impact.

## 1. Contact numbers (implemented)

| Desk | Number | Covers |
| --- | --- | --- |
| Sales Desk | +971 55 155 4680 | Off-plan, secondary (resale), handover, mortgages, investment |
| General & Leasing Desk | +971 56 433 0448 | Rentals, landlords, property management, general enquiries |
| UK & International (Rex) | +44 7704 302019 | Rex's clients and listings |

The numbers are stored once in `src/lib/swk.ts` (`SITE`, `deskContact`, `deskForPath`, `deskForContext`, `deskForPurpose`). Each page chooses its number automatically: off-plan, buy, developers, calculators and sales services use the sales desk. Rent and everything else use the general desk, and Rex's listings keep his own line. Use the same split in Google Business Profile, Bayut, Dubizzle, Instagram and email signatures.

## 2. Compliance and trust (weeks 1–2): the biggest blocker

1. **Trakheesi permit and QR on every listing.** Enter the real permit number in SWK OS and set `dld.permitVerified: true`. Until then, listings stay `noindex` and out of the sitemap by design, so **none of the 57 listings can rank yet**. This is the single largest SEO gain available.
2. **BRN for every agent** in `src/data/team.json` (`brn`). RERA requires it and buyers check it.
3. **DET trade licence number** in `SITE.tradeLicense`. It then appears in the footer and the schema.
4. **Opening hours**: the site now shows Mon–Fri 10:00–19:00, Sat 10:00–16:00, Sunday closed, which matches SWK OS. Confirm these hours and use the same ones in Google Business Profile.
5. **"Since 2008 / 18+ years"**: keep this only if it can be documented, for example the founder's career or the licence history. Advertising rules require such claims to be accurate.

## 3. Reviews and reputation (weeks 1–4)

- Create and verify a **Google Business Profile**: category "Real estate agency", the Al Saqr Building address, both numbers and photos of the office and team. Add its URL to `SITE.socials.googleBusinessProfile`.
- After every closed deal, use the SWK OS review-request feature (`docs/REVIEW-REQUESTS.md` in SWKOS) to send clients to Google. Target 50 reviews in 90 days and 200 in 12 months, and reply to every review.
- Ask for reviews on Bayut and Dubizzle as well. Aim for Property Finder "SuperAgent" status, then add the profile to `SITE.socials.propertyFinder`.
- Add `aggregateRating` to the schema **only** with genuine Google review data. Never fabricate it.

## 4. SEO, AEO, GEO and AI search

Already in place: canonical tags, en-AE hreflang, RealEstateAgent, LocalBusiness, FAQ, Article and Breadcrumb schema, `llms.txt` and `llms-full.txt`, AI crawlers allowed, and two ContactPoints (sales and general). The `sameAs` list now includes LinkedIn, Instagram, Facebook, Bayut, Dubizzle and top-real-estate-brokers.com.

Done in this round:
- **Templated insights archive set to noindex.** The 622 templated, back-dated posts are dropped from the sitemap and llms.txt (`INDEX_INSIGHTS_ARCHIVE` in `src/lib/blog-index.ts`). This protects the domain from Google's scaled-content demotion.
- **IndexNow.** The key is served at `/indexnow-key.txt`. Run `npm run indexnow` after every deploy, and Bing, Copilot and Yandex recrawl within minutes.
- Bulk scrapers (Bytespider, Diffbot and others) are blocked, and `/thank-you` is disallowed.

To do:
1. **Search consoles**: verify the domain in Google Search Console (DNS TXT record via Cloudflare) and in Bing Webmaster Tools (import from GSC). If you use meta tags, set `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` and `NEXT_PUBLIC_BING_SITE_VERIFICATION` as build variables. Submit `https://www.swkpropertiesuae.com/sitemap.xml` to both. Set `NEXT_PUBLIC_FACEBOOK_DOMAIN_VERIFICATION` for Meta ads.
2. **Real content, 2–4 pieces a month**, each written by a named agent with their BRN:
   - Monthly "Dubai market pulse" built from SWK OS's DLD transaction sync: real AED per sq ft, volumes and yields by community.
   - Honest launch reviews, for example "Binghatti X: who it suits, payment plan, risks".
   - Answer-first guides for questions people ask AI assistants: Golden Visa through property, DLD fees, buying from the UK or India, and mortgages for non-residents.
3. **Programmatic pages done right**: the community × property-type × purpose pages, such as "2-bed apartments for rent in Dubai Marina", should only go live when they contain real listings.
4. **Arabic site** (`/ar`, right-to-left) with hreflang `ar-AE`. Add Russian and Chinese landing pages for investor campaigns later.
5. **Entity consistency**: name, address and phone must match exactly across the site, Google Business Profile, Bayut, Dubizzle, LinkedIn, Facebook, Instagram and directories.
6. **Digital PR and links**: commentary for Gulf News, Khaleej Times, Arabian Business, Zawya and PropertyFinder blogs. Seek developer partner-page links, plus UK and Indian investor publications for Rex's desk.

## 5. Inventory and listing quality

- Publish **all** live mandates from SWK OS automatically, not a curated 57.
- Each listing needs 15+ real photos, a floor plan, a short vertical video, and a 360° tour for listings above AED 3M. Stop reusing community stock images.
- Syndicate the same inventory, with the same reference numbers, to Bayut, Dubizzle and Property Finder.

## 6. Conversion

Done in this round:
- The cookie banner, trending pill and full-screen popups no longer stack on phones, and the automatic popup is off on mobile because Google penalises intrusive pop-ups on mobile.
- Hero call-to-action changed to "Find a Property".
- Direct WhatsApp button on the agent in the listing header.
- 127 oversized images recompressed, saving about 21 MB.
- Longer image caching.

Next:
- A homepage search bar (buy, rent or off-plan, then area, beds and budget), map search, and saved searches with WhatsApp or email alerts.
- A seller valuation tool on `/list-your-property`, built from SWK OS DLD comparables.
- A response-time promise: WhatsApp reply within 5 minutes during working hours. Measure it in SWK OS.

## 7. Paid and social (from month 2)

- **Google Ads**: search campaigns for high-intent terms, such as "off plan Dubai", "[project] price" and "buy apartment Dubai Marina". Send them to matching landing pages, and record enquiries and WhatsApp clicks as conversions in GA4/GTM (the events are already tracked).
- **Meta and Instagram**: lead ads for launches, plus 3–4 reels a week of property tours and "AED X gets you…" formats. Retarget site visitors.
- **LinkedIn**: weekly market data posts and Rex's UK investor content.
- **YouTube**: one community or launch walkthrough a week. Add the channel to `SITE.socials.youtube`.
- Every link to the site should carry UTM tags. The enquiry form already passes UTM and click-ID values to SWK OS.

## 8. Security (done and to do)

The site already has strict CSP and HSTS, Cloudflare edge rate limits (60 requests per 10 s and 240 per minute per IP; 6 enquiries per minute), attack-signature blocking, a same-origin check on the enquiry API, a bot trap (honeypot field) and HMAC-signed webhooks.

To do (owner):
1. **Make `swkpropertiesuae/SWKOS` private now.** It is public and exposes staff emails and phones, the starting password pattern and the demo login. Rotate any password that ever followed `Firstname@swk2026`, confirm `DEMO_ENABLED=false`, and turn on authenticator codes (TOTP) for the Owner and Admin accounts.
2. Make this website repo private too.
3. Check that SWK OS `WEBSITE_GITHUB_REPO=swkpropertiesuae/swkpropertiesuae.com`. The code default, `swkproperty.com`, is wrong.
4. Check that `LEAD_WEBHOOK_URL` and the Resend email settings are set on the Cloudflare Worker, so every enquiry reaches SWK OS and email.
5. Turn on Cloudflare Bot Fight Mode and the managed WAF rules. Enable DNSSEC, and set a DMARC policy of `p=quarantine` for the email domain.

## 9. KPIs to review monthly

Leads by desk and source, WhatsApp-to-meeting rate, average response time, Google review count and rating, indexed pages and non-brand clicks (Search Console), Core Web Vitals, deals closed and GCI.
