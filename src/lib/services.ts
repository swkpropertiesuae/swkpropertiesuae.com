export type ServiceFaq = { question: string; answer: string; q: string; a: string }

export type ServiceStep = { step: string; text: string; title: string; body: string }

export type ServicePage = {
  slug: string
  title: string
  shortTitle: string
  short: string
  tagline: string
  eyebrow: string
  metaTitle: string
  metaDescription: string
  keywords: string[]
  image: string
  heroImage: string
  intro: string
  description: string
  scope: string[]
  whatIsIncluded: string[]
  process: { step: string; text: string }[]
  steps: ServiceStep[]
  fees: string
  feeTransparency: string
  whoFor: string[]
  whoItIsFor: string[]
  faqs: ServiceFaq[]
  ctaLabel: string
  related: string[]
}

type RawServicePage = Omit<
  ServicePage,
  | "shortTitle"
  | "tagline"
  | "heroImage"
  | "description"
  | "whatIsIncluded"
  | "steps"
  | "feeTransparency"
  | "whoItIsFor"
  | "faqs"
  | "ctaLabel"
> & {
  faqs: { question: string; answer: string }[]
}

const rawServicePages: RawServicePage[] = [
  {
    slug: "off-plan-advisory",
    title: "Off-plan advisory",
    short: "Early access to new launches, with the developer, payment plan and handover risk explained.",
    eyebrow: "Off-plan",
    metaTitle: "Dubai Off-Plan Advisory & New Launches",
    metaDescription:
      "Compare Dubai off-plan launches, payment plans, DLD escrow records, and handover timelines across Nakheel, Sobha, Emaar, Binghatti, DAMAC, Danube, Imtiaz & Azizi.",
    keywords: ["off plan properties Dubai", "new launches Dubai", "off plan payment plan Dubai", "Oqood registration", "escrow account off plan"],
    image: "/img/services/off-plan-advisory.webp",
    intro:
      "Off-plan means buying a home before it is finished, usually in stages tied to construction. It can put you into a community early on a structured payment plan, but it also means you carry delivery risk. We help you read a launch the way a lender would: who is building it, what has been delivered before, where your money sits, and what happens if dates slip.",
    scope: [
      "Direct primary releases across Nakheel, Sobha, Emaar, Binghatti, DAMAC, Danube, Imtiaz, Azizi, Omniyat, and Aldar",
      "Side-by-side comparison of payment plans, booking amounts and post-handover options",
      "Developer track-record review using handed-over communities, not brochures",
      "Escrow, Oqood and Sales & Purchase Agreement walk-through",
      "Unit selection support: floor, view, orientation and layout",
      "Resale and exit-route discussion before you commit",
    ],
    process: [
      { step: "Brief", text: "We agree budget, goal (living, rental or growth), timeline and the communities you are open to." },
      { step: "Shortlist", text: "You get two to four launches compared on the same sheet: location, developer record, payment plan and handover." },
      { step: "Visit", text: "We arrange sales gallery and site visits, and a visit to a completed community by the same developer where possible." },
      { step: "Reserve", text: "We review the booking form and SPA with you, confirm the project is registered, and explain every payment milestone." },
      { step: "Track", text: "We follow construction updates and prepare you for handover, snagging and registration." },
    ],
    fees:
      "Off-plan commission is normally paid by the developer, not added to your price. SWK confirms in writing before any reservation whether and how it is paid.",
    whoFor: [
      "First-time buyers who want a lower entry price and staged payments",
      "Investors comparing yield and capital growth across launches",
      "Overseas buyers who need remote, paperwork-led support",
    ],
    faqs: [
      {
        question: "Is off-plan property in Dubai safe?",
        answer:
          "Dubai regulates off-plan sales through RERA project registration and escrow accounts that hold buyer payments. That reduces risk but does not remove it. We still check the developer's delivered projects and confirm the project is registered before you pay.",
      },
      {
        question: "What is Oqood?",
        answer:
          "Oqood is the Dubai Land Department's registration of an off-plan sale. It records your interest in the unit until the Title Deed is issued at handover.",
      },
      {
        question: "Can I resell before handover?",
        answer:
          "Often yes, once a minimum percentage of the price has been paid and the developer issues a no-objection certificate, but rules differ by developer. We check the resale terms in the SPA before you reserve.",
      },
    ],
    related: ["investment-advisory", "mortgage-assistance", "legal-documentation"],
  },
  {
    slug: "secondary-market",
    title: "Buying & selling ready property",
    short: "Resale apartments, villas and townhouses: valuation, viewings, negotiation and DLD transfer.",
    eyebrow: "Secondary market",
    metaTitle: "Ready Property & Resale Brokerage Dubai",
    metaDescription:
      "Buy or sell ready apartments, villas, and townhouses in Dubai. Comparable valuation, viewings, Form F, NOC, and DLD trustee transfer with RERA ORN 51517.",
    keywords: ["secondary market property Dubai", "buy apartment in Dubai", "sell my property Dubai", "ready properties Dubai", "DLD transfer"],
    image: "/img/services/secondary-market.webp",
    intro:
      "Ready property means you can walk the unit, check how the building is maintained, and move or lease within weeks. Whether buying or selling, we price on closed DLD transfers, negotiate on evidence, and keep Form F, NOC, and trustee transfer moving without surprises.",
    scope: [
      "Market valuation based on recent closed DLD transfers, not optimistic asking prices",
      "Shortlisting with Mollak service charges, chiller terms, and rental outlook beside the price",
      "Viewings, offer negotiation, and RERA Form F (MOU)",
      "Mortgage coordination, seller NOC, and DLD registration trustee appointment",
      "For sellers: photography, Form A Trakheesi permit, viewings, and buyer qualification",
      "Handover of keys, DEWA, and Ejari where the unit is leased",
    ],
    process: [
      { step: "Brief or valuation", text: "Buyers share requirements; sellers receive a written valuation with recent DLD comparables." },
      { step: "Market", text: "Buyers tour a focused shortlist; sellers launch with an agreed asking price and presentation plan." },
      { step: "Offer", text: "We negotiate and sign Form F with the standard 10% security deposit cheque held until transfer." },
      { step: "Clear", text: "Seller NOC, bank liability or offer letters, and a final line-by-line closing statement." },
      { step: "Transfer", text: "Meet at the DLD Registration Trustee office, receive the Title Deed, and complete utility handover." },
    ],
    fees:
      "On ready resale purchases, buyers budget the 4% Dubai Land Department transfer fee, AED 580 Title Deed fee, DLD registration trustee fee (AED 4,000 + 5% VAT at or above AED 500,000; AED 2,000 + 5% VAT below), and 2% brokerage commission (+ 5% VAT). We confirm all fees in writing before Form F.",
    whoFor: [
      "Buyers who want to inspect the finished home and move in quickly",
      "Owners who want an accurate valuation and a clean, qualified sale",
      "Investors buying tenanted units for immediate rental income",
    ],
    faqs: [
      {
        question: "What are the total costs of buying a ready property in Dubai?",
        answer:
          "Alongside the purchase price, ready resale buyers budget the 4% DLD transfer fee, AED 580 Title Deed fee, trustee office fee (AED 4,200 including VAT at or above AED 500,000), and 2% brokerage commission (+ 5% VAT). If financed, add 0.25% mortgage registration (+ AED 290) plus bank arrangement and valuation charges.",
      },
      {
        question: "How long does a Dubai resale take to close?",
        answer:
          "A cash purchase usually transfers in two to four weeks once the seller's documents are ready. A mortgage purchase typically takes four to seven weeks for bank valuation, final offer, and liability clearance.",
      },
      {
        question: "Can foreigners buy ready property in Dubai?",
        answer:
          "Yes, in designated freehold zones including Downtown Dubai, Dubai Marina, Palm Jumeirah, Business Bay, Dubai Hills Estate, JVC, and Dubailand. Ownership is 100% freehold.",
      },
    ],
    related: ["mortgage-assistance", "legal-documentation", "property-management"],
  },
  {
    slug: "leasing-rental",
    title: "Leasing & rental",
    short: "Find a home to rent, or let yours to the right tenant, with Ejari and move-in handled.",
    eyebrow: "Leasing",
    metaTitle: "Dubai Residential Leasing & Ejari Services",
    metaDescription:
      "Rent an apartment or villa in Dubai or let your property with tenant screening, RERA tenancy contracts, Ejari registration, and renewals by SWK Properties.",
    keywords: ["apartments for rent in Dubai", "villas for rent in Dubai", "Ejari registration", "rent out property Dubai", "Dubai yearly rental"],
    image: "/img/services/leasing-rental.webp",
    intro:
      "Most Dubai tenancies run annually and must be registered through Ejari. For tenants we match buildings to your commute, budget, and chiller preference. For landlords we find vetted tenants, set a realistic rent, and get every clause right from day one.",
    scope: [
      "Tenant search by community, budget, commute, school catchment, and pet policy",
      "Viewings, offer negotiation, unified tenancy contract, and Ejari registration",
      "Landlord rent pricing benchmarked against the RERA Smart Rental Index",
      "Tenant verification and 1–4 cheque payment structuring",
      "Move-in condition report and DEWA/chiller activation support",
      "Lease renewals, RERA rent-cap checks, and statutory notices",
    ],
    process: [
      { step: "Requirements", text: "Budget, move-in date, area, bedrooms, and non-negotiables." },
      { step: "Viewings", text: "A focused shortlist viewed in a single trip where possible." },
      { step: "Offer & contract", text: "Rent, cheque count, and maintenance clauses agreed and drafted." },
      { step: "Ejari", text: "Contract registered on Ejari, required for DEWA and residency paperwork." },
      { step: "Move in", text: "Check-in inventory report, key handover, and utility activation." },
    ],
    fees:
      "Standard residential leasing commission is 5% of annual rent (+ 5% VAT, minimum AED 5,000), stated in writing before viewings. No hidden admin mark-ups.",
    whoFor: [
      "Professionals and families relocating to Dubai",
      "Landlords who want a vetted tenant and registered Ejari contract",
      "Investors converting a newly handed-over unit into rental income",
    ],
    faqs: [
      {
        question: "What is Ejari?",
        answer:
          "Ejari is Dubai's official tenancy contract registration system under RERA. You need it to activate DEWA utilities, support visa applications, and enforce tenancy rights.",
      },
      {
        question: "How is yearly rent usually paid in Dubai?",
        answer:
          "Annual rent is typically paid in one to four instalments via post-dated cheques or agreed bank transfers. Payment terms are negotiated upfront and written into the contract.",
      },
      {
        question: "Can I rent out a property while it has a mortgage?",
        answer:
          "Usually yes, though some lenders require formal notification or consent. We check before marketing the unit.",
      },
    ],
    related: ["property-management", "secondary-market", "legal-documentation"],
  },
  {
    slug: "investment-advisory",
    title: "Investment advisory",
    short: "Yield, growth and exit analysis, community by community, in plain numbers.",
    eyebrow: "Investment",
    metaTitle: "Dubai Property Investment Advisory & Yields",
    metaDescription:
      "Compare Dubai net rental yields, off-plan payment plans, Mollak service charges, exit liquidity, and Golden Visa thresholds with RERA-licensed SWK Properties.",
    keywords: ["Dubai property investment", "Dubai rental yield", "best areas to invest in Dubai", "Golden Visa property Dubai", "high ROI property Dubai"],
    image: "/img/services/investment-advisory.webp",
    intro:
      "A sound acquisition starts with one clear goal: steady rental income, five-year capital growth, or Golden Visa residency. We model each option on real rents, Mollak service charges, and holding costs — and tell you plainly when a launch does not add up.",
    scope: [
      "Community comparison on rental demand, upcoming supply, and service charges",
      "Net yield breakdown after service charges, vacancy, and management",
      "Off-plan cash-flow scheduling across 80/20, 60/40, 50/50, and 1% monthly plans",
      "UAE Golden Visa AED 2M threshold check for single or combined holdings",
      "Portfolio allocation across Dubai, Abu Dhabi, Sharjah, RAK, and UAQ",
      "Exit planning: assignment timing, handover leasing, and refinancing",
    ],
    process: [
      { step: "Objective", text: "Income, capital growth, residency, or a blend, plus your real hold period." },
      { step: "Model", text: "We build the numbers on conservative assumptions you can verify." },
      { step: "Compare", text: "Options ranked by net return, liquidity, and developer record — not commission." },
      { step: "Execute", text: "Reservation, financing, and DLD filings coordinated end-to-end." },
      { step: "Review", text: "Annual check-in on whether to hold, re-let, refinance, or sell." },
    ],
    fees:
      "Initial consultations carry no fee. If you proceed with an acquisition, brokerage terms follow the underlying transaction (0% buyer commission on primary off-plan; 2% + VAT on ready resales), confirmed in writing beforehand.",
    whoFor: [
      "Overseas investors building a UAE residential portfolio",
      "UAE residents deciding between renting and buying",
      "Existing owners weighing hold, refinance, or resale options",
    ],
    faqs: [
      {
        question: "What net rental yield can I realistically expect in Dubai?",
        answer:
          "Net yields vary widely by district, unit size, and building service charges — typically stronger in mid-market apartment zones like JVC, DLRC, and Business Bay, and lower on trophy beachfront villas where capital preservation drives returns. We show building-specific net math before you commit.",
      },
      {
        question: "Does buying property qualify me for a UAE Golden Visa?",
        answer:
          "Property valued at AED 2 million or more (ready, eligible off-plan, or multiple units combined) can qualify for a renewable 10-year UAE Golden Visa subject to current DLD and ICP rules. We verify eligibility against your exact unit before booking.",
      },
    ],
    related: ["off-plan-advisory", "mortgage-assistance", "property-management"],
  },
  {
    slug: "property-management",
    title: "Property management",
    short: "Tenants, rent collection, maintenance and renewals, managed so you do not have to.",
    eyebrow: "Management",
    metaTitle: "Dubai Property Management for Landlords",
    metaDescription:
      "Hands-off Dubai property management: vetted tenants, rent collection, maintenance quotes, Ejari renewals, and owner statements by RERA ORN 51517.",
    keywords: ["property management Dubai", "landlord services Dubai", "rent collection Dubai", "Ejari renewal"],
    image: "/img/services/property-management.webp",
    intro:
      "If you own in Dubai from overseas — or simply do not want calls about AC units, bounced cheques, and Ejari renewals — we manage the tenancy day to day and send clear statements showing every dirham in and out.",
    scope: [
      "Tenant sourcing, verification, and unified contract signing",
      "Cheque banking, rent tracking, and owner transfers",
      "Maintenance coordination with written quotes approved by you first",
      "Ejari registrations, renewals, and RERA Rental Index compliance",
      "Periodic property inspections with dated photo reports",
      "Clear owner statements detailing rent, service charges, and repairs",
    ],
    process: [
      { step: "Onboard", text: "Key handover, compliance documents, and baseline condition report." },
      { step: "Let", text: "Vetted tenant placed and Ejari registered." },
      { step: "Run", text: "Rent collection, maintenance, and tenant queries handled." },
      { step: "Report", text: "Regular owner statements with invoices attached." },
      { step: "Renew", text: "Renewal or re-let priced against current building comparables." },
    ],
    fees: "Management fees (typically 5%–8% of annual rent depending on scope) are agreed in writing before onboarding and itemised on every statement.",
    whoFor: ["Overseas owners", "Landlords holding multiple units", "Busy UAE owners wanting hands-off management"],
    faqs: [
      {
        question: "Do I approve maintenance repairs before work starts?",
        answer: "Yes. Routine repairs are quoted for your sign-off first. Genuine emergencies (such as water leaks) are contained immediately and reported with photos and invoices.",
      },
    ],
    related: ["leasing-rental", "interior-fitout", "legal-documentation"],
  },
  {
    slug: "mortgage-assistance",
    title: "Mortgage assistance",
    short: "Bank-agnostic mortgage structuring for residents and non-residents.",
    eyebrow: "Finance",
    metaTitle: "Dubai Mortgage Help: Residents & Non-Residents",
    metaDescription:
      "Compare UAE mortgage rates and LTV caps for residents and non-residents. Pre-approval, bank valuation, offer letters, and DLD mortgage registration.",
    keywords: ["Dubai mortgage for non residents", "UAE mortgage broker", "mortgage pre approval Dubai", "home loan Dubai"],
    image: "/img/services/mortgage-assistance.webp",
    intro:
      "UAE mortgage limits differ sharply between residents, nationals, and overseas buyers. We connect you with multiple local lenders, compare fixed vs EIBOR-linked terms side by side, and keep underwriting moving so financing never delays your transfer.",
    scope: [
      "LTV eligibility and debt-burden-ratio (DBR) affordability check",
      "Pre-approval comparisons across multiple UAE banks",
      "Resident, expat, and non-resident overseas borrower structures",
      "Bank valuation, final offer letter, and liability letter coordination",
      "DLD mortgage registration (0.25% + AED 290) alongside transfer",
    ],
    process: [
      { step: "Assess", text: "Income currency, existing liabilities, and deposit reviewed." },
      { step: "Compare", text: "Fixed introductory rates, EIBOR margins, and early-settlement terms side by side." },
      { step: "Apply", text: "Pre-approval submitted before you sign Form F." },
      { step: "Approve", text: "Independent bank valuation and final offer letter issued." },
      { step: "Register", text: "Mortgage registered at the DLD trustee office at transfer." },
    ],
    fees: "SWK acts as a referral partner; any referral arrangement is disclosed before application. Standard bank arrangement (up to 1% + VAT), valuation (~AED 3,000 + VAT), and DLD mortgage registration fees apply.",
    whoFor: ["First-time UAE buyers", "Non-resident overseas investors", "Existing owners refinancing"],
    faqs: [
      {
        question: "Can non-residents get a mortgage in Dubai?",
        answer: "Yes. Several UAE banks lend 50%–60% LTV to non-residents on ready properties depending on passport, country of income, and audited bank statements. We confirm eligibility before you place an offer.",
      },
    ],
    related: ["secondary-market", "off-plan-advisory", "investment-advisory"],
  },
  {
    slug: "legal-documentation",
    title: "Legal & documentation",
    short: "SPA review, DLD registration, power of attorney and Golden Visa paperwork.",
    eyebrow: "Legal",
    metaTitle: "Dubai Property Conveyancing & Legal Support",
    metaDescription:
      "SPA review, DLD Oqood and Title Deed registration, remote Power of Attorney, and UAE Golden Visa property filings coordinated by SWK Properties.",
    keywords: ["DLD registration", "SPA review Dubai", "power of attorney Dubai property", "Title Deed Dubai", "Golden Visa documents"],
    image: "/img/services/legal-documentation.webp",
    intro:
      "Dubai real estate paperwork is logical once someone walks you through it in order. Together with regulated conveyancing and legal partners, we make sure you understand every clause before you sign or wire funds.",
    scope: [
      "Sales & Purchase Agreement (SPA) walkthrough and plain-English summary",
      "DLD Oqood and Title Deed registration coordination",
      "Power of Attorney (POA / Dubai Courts e-POA) setup for remote buyers",
      "10-year UAE Golden Visa property documentation support",
      "Handover inspection, snagging coordination, and title issuance",
    ],
    process: [
      { step: "Review", text: "Contract clauses, handover dates, and penalty terms explained clearly." },
      { step: "Prepare", text: "KYC, passport, POA attestations, and escrow verification checked." },
      { step: "Register", text: "Oqood or DLD trustee transfer booked and executed." },
      { step: "Complete", text: "Digital Title Deed or Oqood certificate verified on Dubai REST." },
    ],
    fees: "Government DLD fees are paid directly at cost. Any third-party legal or POA attestation fees are quoted in writing before instruction.",
    whoFor: ["Overseas remote buyers", "First-time Dubai buyers", "Owners handling POA, gifting, or estate filings"],
    faqs: [
      {
        question: "Do I have to fly to Dubai to buy a property?",
        answer: "Not necessarily. Off-plan purchases can be completed remotely from abroad, and ready secondary transfers can close via a notarised and attested Power of Attorney or Dubai Courts e-POA.",
      },
    ],
    related: ["off-plan-advisory", "secondary-market", "mortgage-assistance"],
  },
  {
    slug: "interior-fitout",
    title: "Interior & fit-out",
    short: "Practical furnishing and snagging packages to get newly handed-over homes rental-ready.",
    eyebrow: "Fit-out",
    metaTitle: "Dubai Apartment Furnishing & Fit-Out Packages",
    metaDescription:
      "Practical furnishing, snagging, and fit-out packages for newly handed-over Dubai apartments and villas, quoted item-by-item before work starts.",
    keywords: ["apartment fit out Dubai", "furnishing packages Dubai", "interior design Dubai apartment", "rental ready furnishing"],
    image: "/img/services/interior-fitout.webp",
    intro:
      "A cleanly furnished apartment lets faster and avoids weeks of empty handover time. We scope packages around your target rent and tenant profile, oversee contractors on site, and hand back a unit ready for photography and Ejari.",
    scope: [
      "Room-by-room furnishing plan tied to target rent",
      "Furniture, lighting, curtains, and kitchen appliance packages",
      "Handover snagging coordination and contractor supervision",
      "Listing photography once installation is complete",
    ],
    process: [
      { step: "Brief", text: "Budget, unit layout, and whether you are living in it or leasing." },
      { step: "Quote", text: "Itemised room-by-room schedule approved before ordering." },
      { step: "Install", text: "Delivery, assembly, and snagging overseen on site." },
      { step: "Handover", text: "Final walk-through, inventory list, and marketing photos." },
    ],
    fees: "Fixed itemised contractor quotes agreed in writing before any deposit is paid.",
    whoFor: ["Overseas landlords preparing a handover for rent", "End-users moving into a new launch", "Owners refreshing older units before resale"],
    faqs: [
      {
        question: "Does furnishing always pay back higher rent?",
        answer: "Not in every building. Furnished studios and 1BRs in Business Bay, Marina, and JVC often let faster, whereas family villas in Dubai Hills or Arabian Ranches usually rent unfurnished. We tell you what works in your building before you spend.",
      },
    ],
    related: ["property-management", "leasing-rental", "off-plan-advisory"],
  },
]

const CTA_LABEL_BY_SLUG: Record<string, string> = {
  "off-plan-advisory": "Speak with our Off-Plan Desk",
  "secondary-market": "Speak with our Ready Sales Desk",
  "leasing-rental": "Speak with our Leasing Desk",
  "investment-advisory": "Speak with our Investment Desk",
  "property-management": "Speak with our Property Management Desk",
  "mortgage-assistance": "Speak with our Mortgage Desk",
  "legal-documentation": "Speak with our Conveyancing Desk",
  "interior-fitout": "Speak with our Fit-Out & Handover Desk",
}

export const servicePages: ServicePage[] = rawServicePages.map((s) => ({
  ...s,
  shortTitle: s.title,
  tagline: s.short,
  heroImage: s.image,
  description: s.intro,
  whatIsIncluded: s.scope,
  steps: s.process.map((p) => ({
    step: p.step,
    text: p.text,
    title: p.step,
    body: p.text,
  })),
  feeTransparency: s.fees,
  whoItIsFor: s.whoFor,
  faqs: s.faqs.map((f) => ({
    ...f,
    q: f.question,
    a: f.answer,
  })),
  ctaLabel: CTA_LABEL_BY_SLUG[s.slug] ?? `Speak with our ${s.eyebrow} Desk`,
}))

export const services = servicePages
export const getService = (slug: string) => servicePages.find((s) => s.slug === slug)
export const getServicePage = getService
