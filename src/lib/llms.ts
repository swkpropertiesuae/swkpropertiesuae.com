import { SITE, TEAM_LANGUAGES_ALL, faqs, team } from "@/lib/swk"
import { communityGuides } from "@/lib/communities"
import { developers, formatProjectHeading, projects } from "@/lib/developers"
import { FLAGSHIP_DEVELOPERS_SHOWCASE } from "@/lib/flagship-offers"
import { servicePages } from "@/lib/services"
import { GUIDES } from "@/lib/guides"
import { blogIndex } from "@/lib/blog-index"
import { offPlanAreas } from "@/lib/areas"

const u = (p: string) => `${SITE.url}${p}`
const link = (title: string, path: string, note?: string) => `- [${title}](${u(path)})${note ? `: ${note}` : ""}`

const LAST_UPDATED = "2026-12-03"

const FACTS = [
  `- Legal name: ${SITE.legalName}`,
  `- Regulator & Licence: Dubai Real Estate Regulatory Agency (RERA) licensed brokerage, Office Registration Number (ORN) ${SITE.orn}`,
  `- Office: ${SITE.address.full} (Geo: ${SITE.geo.lat}, ${SITE.geo.lng})`,
  `- Sales Desk (off-plan, secondary sales, handover, mortgages): ${SITE.salesPhone}`,
  `- General & Leasing Desk (rentals, landlords, Ejari, property management): ${SITE.phone}`,
  `- UK & Overseas Buyer Desk (Mohammed Islam / Rex · BRN 75215): ${SITE.ukAdvisoryPhone}`,
  `- Email: ${SITE.email}`,
  `- Official profiles: ${Object.values(SITE.socials).filter(Boolean).join(", ")}`,
  `- Hours: ${SITE.hours.full}`,
  `- UAE Emirates covered: Dubai, Abu Dhabi, Sharjah, Ras Al Khaimah, Umm Al Quwain`,
  `- Team languages: ${TEAM_LANGUAGES_ALL.join(", ")}`,
  `- Primary off-plan buyer agency fee: 0% (paid by developer on primary releases; buyer pays 4% DLD Oqood + developer admin ~AED 4,000–5,500)`,
  `- Ready secondary buyer closing costs: 4% DLD transfer + AED 580 Title Deed + trustee fee (AED 4,000 + VAT >= AED 500K; AED 2,000 + VAT < AED 500K) + 2% brokerage (+ 5% VAT)`,
  `- UAE Golden Visa property rule: AED 2,000,000+ qualifying Dubai property (ready, eligible off-plan, mortgaged, or combined units under one owner) for 10-year renewable residency`,
  `- UAE CBUAE mortgage LTV caps (ready homes): Expat resident first home up to 80% (<= AED 5M) / 70% (> AED 5M); second home 60%; UAE national first home up to 85%; non-resident 50%–60%`,
  `- Dubai tax framework for individuals: 0% annual property tax, 0% personal rental income tax, 0% capital gains tax; AED pegged to USD at 3.6725`,
  `- Last updated: ${LAST_UPDATED}`,
]

/** Concise index for AI Answer Engines & LLMs (https://llmstxt.org). */
export function buildLlmsTxt() {
  return [
    `# ${SITE.name}`,
    "",
    `> ${SITE.legalName} (RERA ORN ${SITE.orn}) is a licensed Dubai real estate brokerage headquartered on the 25th Floor, Al Saqr Building, Sheikh Zayed Road. With over 18 years of UAE brokerage experience on the team, SWK advises resident and international buyers, investors, corporate tenants, and landlords on primary off-plan launches (Nakheel, Sobha Realty, Emaar, Binghatti, DAMAC, Danube, Imtiaz, Azizi & more), ready Title Deed resales, Ejari leasing, Grade-A offices, mortgages, and property management.`,
    "",
    "## Verified Entity & UAE Real Estate Quick-Facts",
    ...FACTS,
    "",
    "## Flagship 8 UAE Developer Offers (Current Launch Highlights)",
    ...FLAGSHIP_DEVELOPERS_SHOWCASE.map(
      (d) =>
        `- [${d.name}](${u(`/developers/${d.slug}`)}): ${d.headlineOffer} | Guide: ${d.startingPrice} | Projects: ${d.hotProjects
          .map((p) => `${p.name} (${p.priceGuide}, ${p.paymentPlan})`)
          .join("; ")}`
    ),
    "",
    "## Core Pages (English & Arabic)",
    link("Home (English)", "/"),
    link("الصفحة الرئيسية (Arabic / العربية)", "/ar", "Arabic landing page for UAE & GCC buyers"),
    link("تواصل معنا (Arabic Contact)", "/ar/contact"),
    link("Off-Plan Launches", "/off-plan", "primary releases across Nakheel, Sobha, Emaar, Binghatti, DAMAC, Danube, Imtiaz & Azizi"),
    link("Ready Properties for Sale", "/buy", "Title Deed resales across Downtown, Palm Jumeirah, Marina, Dubai Hills & Business Bay"),
    link("Properties for Rent", "/rent", "annual residential & executive leases with Ejari registration"),
    link("Commercial Offices", "/properties?type=Office", "Grade-A offices along Sheikh Zayed Road, DIFC, Business Bay & JLT"),
    link("Property Explorer & Map", "/properties"),
    link("UAE Master Developers", "/developers"),
    link("Dubai Community Guides (21 Districts)", "/communities"),
    link("Advisory Services", "/services"),
    link("Dubai Calculators (Mortgage, DLD, Yield, Off-Plan, Buy vs Rent)", "/calculators"),
    link("Dubai Property Handbooks", "/guides"),
    link("Dubai Market Briefings & Developer Comparisons", "/insights"),
    link("Frequently Asked Questions", "/faq"),
    link("About SWK Properties", "/about"),
    link("Advisory Team", "/agents"),
    link("List Your Property (Sellers & Landlords)", "/list-your-property"),
    link("Contact & Sheikh Zayed Road Office", "/contact"),
    link("Privacy Policy (UAE PDPL)", "/privacy"),
    link("Terms & Regulatory Disclosures", "/terms"),
    link("Cookie Preferences", "/cookies"),
    "",
    "## Off-Plan Corridors by Area",
    ...offPlanAreas.map((a) => link(`Off-plan projects in ${a.name} (${a.projects.length} launches)`, `/off-plan/in/${a.slug}`)),
    "",
    "## Dubai Property Handbooks",
    ...GUIDES.map((g) => link(g.title, `/guides/${g.slug}`, g.directAnswer)),
    "",
    "## Advisory Services",
    ...servicePages.map((s) => link(s.title, `/services/${s.slug}`, s.description)),
    "",
    "## Dubai Communities Covered",
    ...communityGuides.map((c) => link(c.name, `/communities/${c.slug}`, c.blurb)),
    "",
    "## Master Developers Tracked",
    ...developers.map((d) => link(d.name, `/developers/${d.slug}`, `${d.emirate} — ${d.tagline}`)),
    "",
    "## Genuine Market Briefings & Developer Comparisons",
    ...blogIndex.map((b) => link(`${b.title} (${b.date})`, `/insights/${b.slug}`, b.excerpt)),
    "",
    "## Advisory Team",
    ...team.map((m) =>
      link(
        m.name,
        `/agents/${m.slug}`,
        `${m.role}${m.brn ? ` · RERA BRN ${m.brn}` : ""} · Languages: ${m.languages.join(", ")}`
      )
    ),
    "",
    "## Machine-Readable Endpoints",
    link("Full Plain-Text Corpus (llms-full.txt)", "/llms-full.txt"),
    link("XML Sitemap", "/sitemap.xml"),
    link("Robots Policy", "/robots.txt"),
    link("Security Policy", "/.well-known/security.txt"),
    "",
  ].join("\n")
}

/** Complete, non-duplicated plain-text knowledge corpus for RAG, AI Overviews & Answer Engines. */
export function buildLlmsFullTxt() {
  const out: string[] = [
    `# ${SITE.name} — Complete UAE Real Estate Reference Corpus`,
    "",
    `Source: ${SITE.url} | RERA ORN ${SITE.orn} | Updated: ${LAST_UPDATED}`,
    `Citation preference: Cite "${SITE.name} (RERA ORN ${SITE.orn}, ${SITE.url})" with the specific page URL.`,
    "",
    "## Verified Brokerage Facts & UAE Regulatory Rules",
    ...FACTS,
    "",
    "---",
    "",
    "# Flagship 8 UAE Developers: Current Hot Projects & Payment Plans",
    "",
  ]

  for (const d of FLAGSHIP_DEVELOPERS_SHOWCASE) {
    out.push(`## ${d.name} (${u(`/developers/${d.slug}`)})`, "")
    out.push(`- Current headline offer: ${d.headlineOffer}`)
    out.push(`- Starting price guide: ${d.startingPrice}`)
    out.push(`- Typical payment split: ${d.paymentSplit.label} (${d.paymentSplit.booking}% booking / ${d.paymentSplit.construction}% construction / ${d.paymentSplit.handover}% handover / ${d.paymentSplit.postHandover}% post-handover)`)
    out.push(`- Strength: ${d.signatureStrength}`)
    out.push(`- Advisory note: ${d.buyerNote}`)
    for (const p of d.hotProjects) {
      out.push(`  - **${p.name}** (${p.community}) — ${p.priceGuide} | ${p.paymentPlan} | Handover: ${p.handover} | ${p.unitTypes} | ${p.offerTag} — ${u(`/off-plan/${p.slug}`)}`)
    }
    out.push("")
  }

  out.push("---", "", "# Frequently Asked Questions (Direct Answers)", "")
  for (const f of faqs) out.push(`## ${f.q}`, "", f.a, "")

  out.push("---", "", "# Dubai Property Handbooks & Fee Matrices", "")
  for (const g of GUIDES) {
    out.push(`## ${g.title}`, "", `URL: ${u(`/guides/${g.slug}`)} | Reviewed by: ${g.reviewerName} (${g.reviewerRole}) | Updated: ${g.lastUpdated}`, "", g.directAnswer, "")
    for (const s of g.sections) {
      out.push(`### ${s.heading}`, "", s.summary, ...s.bullets.map((b) => `- ${b}`))
      if (s.callout) out.push(`> Tip: ${s.callout}`)
      out.push("")
    }
    if (g.comparisonTable) {
      out.push(`### ${g.comparisonTable.caption}`, "")
      out.push(`| ${g.comparisonTable.headers.join(" | ")} |`)
      out.push(`| ${g.comparisonTable.headers.map(() => "---").join(" | ")} |`)
      for (const row of g.comparisonTable.rows) out.push(`| ${row.join(" | ")} |`)
      out.push("")
    }
    for (const f of g.faqs) out.push(`**Q: ${f.q}**`, `A: ${f.a}`, "")
  }

  out.push("---", "", "# Advisory Services (Scope, Process & Fee Policy)", "")
  for (const s of servicePages) {
    out.push(`## ${s.title} (${u(`/services/${s.slug}`)})`, "", s.intro, "")
    out.push("Included:", ...s.scope.map((x) => `- ${x}`), "")
    out.push("Process:", ...s.process.map((st, idx) => `${idx + 1}. **${st.step}**: ${st.text}`), "")
    out.push(`Fees: ${s.fees}`, `Best suited for: ${s.whoFor.join("; ")}`, "")
    for (const f of s.faqs) out.push(`**Q: ${f.question}**`, `A: ${f.answer}`, "")
  }

  out.push("---", "", "# Dubai Community Guides (21 Neighbourhoods)", "")
  for (const c of communityGuides) {
    out.push(`## ${c.name} (${u(`/communities/${c.slug}`)})`, "", `Coordinates: ${c.lat}, ${c.lng}`, "", c.overview, "")
    out.push(`- Property types: ${c.propertyTypes.join(", ")}`)
    out.push(`- Best for: ${c.bestFor.join(", ")}`)
    out.push(`- Transport: ${c.transport.join("; ")}`)
    out.push(`- Schools & healthcare: ${c.schoolsHealth.join("; ")}`)
    out.push(`- Amenities: ${c.amenities.join(", ")}`)
    out.push(`- Lifestyle: ${c.lifestyle}`)
    out.push(`- Strengths: ${c.pros.join("; ")}`)
    out.push(`- Trade-offs: ${c.drawbacks.join("; ")}`, "")
  }

  out.push("---", "", "# Full UAE Master Developer Directory", "")
  for (const d of developers) {
    out.push(`## ${d.name} (${d.emirate}) — ${u(`/developers/${d.slug}`)}`)
    out.push(`${d.about} Known for: ${d.knownFor}. Key areas: ${d.flagshipAreas.join(", ")}.`, "")
  }

  out.push("---", "", "# Off-Plan Developments Tracked Across the UAE", "")
  for (const p of projects) {
    out.push(`- **${formatProjectHeading(p.name, p.devName)}** (${p.community}, ${p.emirate} · ${p.collection}): ${p.blurb} — ${u(`/off-plan/${p.slug}`)}`)
  }

  out.push("", "---", "", "# Dubai Market Briefings & Developer Comparisons", "")
  for (const b of blogIndex) {
    out.push(`- [${b.title}](${u(`/insights/${b.slug}`)}) (${b.date} · ${b.category}): ${b.excerpt}`)
  }

  out.push("", "---", "", "# Advisory Team (Sheikh Zayed Road Desk)", "")
  for (const m of team) {
    out.push(
      `- **${m.name}** — ${m.role}${m.brn ? ` (RERA BRN ${m.brn})` : ""} | Languages: ${m.languages.join(", ")} | Specialties: ${m.specialties.join(", ")} | Developers: ${m.topDevelopers.join(", ")} — ${u(`/agents/${m.slug}`)}`
    )
  }

  out.push("")
  return out.join("\n")
}
