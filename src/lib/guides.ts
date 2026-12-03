export interface GuideSection {
  id: string;
  heading: string;
  summary: string;
  body: string;
  bullets: string[];
  callout?: string;
}

export interface GuideTable {
  caption: string;
  headers: string[];
  rows: string[][];
}

export interface RealEstateGuide {
  slug: "buying" | "renting" | "selling" | "investing";
  badge: string;
  eyebrow: string;
  title: string;
  metaTitle: string;
  metaDescription: string;
  subtitle: string;
  directAnswer: string;
  heroImage: string;
  lastUpdated: string;
  updatedAt: string;
  reviewedBy: string;
  reviewerName: string;
  reviewerRole: string;
  reviewerSlug: string;
  readTime: string;
  keyTakeaways: string[];
  sections: GuideSection[];
  comparisonTable: GuideTable;
  faqs: { q: string; a: string }[];
}

type RawGuide = Omit<RealEstateGuide, "eyebrow" | "updatedAt" | "keyTakeaways" | "sections"> & {
  sections: Omit<GuideSection, "body">[];
};

const RAW_GUIDES: Record<RealEstateGuide["slug"], RawGuide> = {
  buying: {
    slug: "buying",
    badge: "SWK Buyer's Handbook · Dubai & UAE",
    title: "Complete Guide to Buying Property in Dubai",
    metaTitle: "How to Buy Property in Dubai (Ready & Off-Plan)",
    metaDescription:
      "Step-by-step Dubai buying guide: 4% DLD transfer vs Oqood costs, Form F, developer NOC, RERA escrow checks, and mortgage vs cash timelines.",
    subtitle: "How RERA & DLD transfers work from budget and bank pre-approval to Form F, SPA, NOC, and Title Deed.",
    directAnswer:
      "Both UAE residents and non-resident foreign nationals can buy 100% freehold property in designated Dubai zones. On primary off-plan launches, budget 4% DLD Oqood plus roughly AED 4,000–5,500 in developer admin fees, with 0% buyer agency commission and no trustee fee. On ready resales, budget 4% DLD transfer, AED 580 Title Deed, trustee fee (AED 4,000 + VAT at/above AED 500K), and 2% brokerage (+ 5% VAT).",
    heroImage: "/img/hero/banner-buy.webp",
    lastUpdated: "2026-12-02",
    reviewedBy: "Mohammad Haseeb · Sales & Operations Manager (RERA ORN 51517)",
    reviewerName: "Mohammad Haseeb",
    reviewerRole: "Sales & Operations Manager",
    reviewerSlug: "mohammad-haseeb",
    readTime: "7 min read",
    sections: [
      {
        id: "mandate-and-budget",
        heading: "1. Set Your Goal, Freehold Zone & Full Cash Budget",
        summary:
          "Decide upfront whether you are buying to live in, generate annual rent, or hold through construction — and confirm whether you are paying cash or using a UAE mortgage.",
        bullets: [
          "Foreigners can buy full freehold title in Downtown Dubai, Dubai Marina, Palm Jumeirah, Palm Jebel Ali, Dubai Islands, Business Bay, Dubai Hills Estate, JVC, Dubai Creek Harbour, Dubai South, and Dubailand.",
          "Mortgage buyers should secure written bank pre-approval before signing RERA Form F so you do not risk the 10% security deposit cheque.",
          "Check annual RERA Mollak service charges early — typically AED 4–7/sq ft for villas and townhouses and AED 14–30/sq ft for apartments.",
        ],
        callout: "Always check the DLD Title Deed or Oqood number and RERA escrow account on the Dubai REST app before transferring funds.",
      },
      {
        id: "off-plan-vs-secondary",
        heading: "2. Off-Plan Launch vs Ready Secondary Resale",
        summary:
          "Off-plan units are bought directly from the developer under a Sales & Purchase Agreement (SPA) backed by a project escrow account; ready resales use RERA Form F via Dubai REST.",
        bullets: [
          "Off-plan: Typically 10%–20% on booking + 4% DLD Oqood fee, followed by construction-linked milestones (80/20, 70/30, 60/40, 50/50, or 1% monthly) paid strictly into the project's DLD escrow IBAN.",
          "Ready secondary: Buyer and seller sign RERA Form F electronically and lodge the standard 10% deposit cheque until transfer day.",
          "Developer NOC: On resales, the seller obtains a No Objection Certificate (AED 500–5,000) confirming all service charges are cleared.",
        ],
      },
      {
        id: "dld-trustee-transfer",
        heading: "3. Valuation, NOC & DLD Trustee Transfer",
        summary:
          "Once the Developer NOC is ready (and your bank's final offer letter is signed if financed), buyer, seller, and licensed broker meet at an authorised DLD Registration Trustee office.",
        bullets: [
          "Payment at transfer is settled by UAE bank manager's cheques or approved DLD e-payment.",
          "The digital Title Deed (ready) or Oqood certificate (off-plan) is issued with a verifiable DLD QR code.",
          "Properties valued at AED 2,000,000 or more qualify the owner to apply for the 10-year renewable UAE Golden Visa subject to DLD and ICP rules.",
        ],
      },
    ],
    comparisonTable: {
      caption: "Upfront Buyer Costs in Dubai (Indicative · Subject to Developer & DLD Schedules)",
      headers: ["Fee Item", "Ready Secondary Purchase", "Off-Plan Developer Purchase", "Paid To"],
      rows: [
        ["DLD Transfer / Oqood Fee", "4% of price + AED 580 Title Deed", "4% of price (Oqood registration)", "Dubai Land Department (DLD)"],
        ["Developer Admin / NOC", "Developer NOC (AED 500–5,000, seller-paid)", "Approx. AED 4,000 – 5,500 (varies by developer)", "Master Developer"],
        ["Trustee Fee", "AED 4,000 + VAT (>= AED 500K) or AED 2,000 + VAT", "AED 0 (not applicable on primary off-plan)", "DLD Registration Trustee"],
        ["Brokerage Commission", "2% of purchase price + 5% VAT", "0% buyer commission on primary launches", "RERA Licensed Brokerage"],
        ["Mortgage Registration", "0.25% of loan + AED 290 (if financed)", "AED 0 during construction (only if financed at handover)", "Dubai Land Department"],
      ],
    },
    faqs: [
      {
        q: "Can a non-resident buy property in Dubai remotely?",
        a: "Yes. Off-plan reservations, KYC, SPA signing, and escrow wires happen remotely from abroad. Ready secondary transfers can also close remotely through a notarised, attested Power of Attorney or Dubai Courts e-POA.",
      },
      {
        q: "How do I check that a Dubai listing or brokerage is licensed?",
        a: "Check the listing's DLD Trakheesi permit and verify the brokerage's RERA ORN (SWK Properties: ORN 51517) directly on dubailand.gov.ae or the Dubai REST app.",
      },
    ],
  },
  renting: {
    slug: "renting",
    badge: "SWK Tenant & Leasing Guide · Dubai",
    title: "Complete Guide to Renting Property in Dubai",
    metaTitle: "Renting in Dubai: Ejari, Cheques & RERA Rights",
    metaDescription:
      "How Dubai residential leases work: Ejari registration, 1–4 cheque rent terms, DEWA & chiller deposits, 90-day renewal notices, and RERA Rental Index.",
    subtitle: "How annual leases work in Dubai — unified tenancy contracts, Ejari, DEWA, chiller charges, and RERA renewal rules.",
    directAnswer:
      "Residential leases in Dubai run under RERA and must be registered on Ejari. Tenants normally pay annual rent in 1 to 4 cheques, lodge a refundable deposit (5% unfurnished or 10% furnished), pay a 5% agency fee (+ 5% VAT, min AED 5,000), and activate DEWA (AED 2,000 apartment / AED 4,000 villa refundable deposit).",
    heroImage: "/img/hero/banner-rent.webp",
    lastUpdated: "2026-12-02",
    reviewedBy: "Fareed Choudhary · Senior Property Consultant (RERA ORN 51517)",
    reviewerName: "Fareed Choudhary",
    reviewerRole: "Senior Property Consultant",
    reviewerSlug: "fareed-choudhary",
    readTime: "6 min read",
    sections: [
      {
        id: "documents-and-cheques",
        heading: "1. Documents & Rent Cheque Terms",
        summary:
          "Annual residential leases require valid UAE residency paperwork and a UAE bank chequebook (or approved corporate transfer).",
        bullets: [
          "Required documents: Passport, UAE Residence Visa, Emirates ID, plus the landlord's Title Deed and ID.",
          "Cheque count: Paying in 1 cheque often secures a sharper rent than 4 or 6 cheques.",
          "Security deposit: 5% of annual rent unfurnished or 10% furnished, refundable at checkout subject to condition.",
        ],
      },
      {
        id: "ejari-dewa-chiller",
        heading: "2. Ejari, DEWA, District Cooling & Move-In",
        summary:
          "Once both parties sign the RERA Unified Tenancy Contract, registering Ejari automatically opens your DEWA activation.",
        bullets: [
          "Ejari fee: Roughly AED 175 online via Dubai REST or ~AED 220 at an Ejari centre.",
          "DEWA deposit: AED 2,000 for apartments or AED 4,000 for villas (refundable), plus AED 130 activation.",
          "Chiller check: Always verify whether the tower is chiller-free or billed separately via Empower, Emicool, or Tabreed.",
          "Dubai Municipality housing fee: 5% of annual rent, collected in 12 monthly slices on your DEWA bill.",
        ],
      },
      {
        id: "renewals-and-rera-index",
        heading: "3. Renewals, 90-Day Notice & RERA Rental Index",
        summary:
          "Dubai tenancy law sets clear notice periods and renewal caps to protect both tenants and landlords.",
        bullets: [
          "Any change to rent or lease terms requires at least 90 days' written notice before expiry.",
          "Permitted rent increases at renewal are checked against the official DLD RERA Smart Rental Index.",
          "Maintenance split: Minor repairs up to AED 500–1,000 are usually tenant-paid; major MEP and structural repairs sit with the landlord.",
        ],
      },
    ],
    comparisonTable: {
      caption: "Upfront Costs When Renting in Dubai",
      headers: ["Item", "Apartment", "Villa / Townhouse", "Refundable?"],
      rows: [
        ["Security Deposit (Unfurnished / Furnished)", "5% / 10% of annual rent", "5% / 10% of annual rent", "Yes (at checkout)"],
        ["Ejari Registration", "AED 175–220", "AED 175–220", "No"],
        ["DEWA Deposit + Activation", "AED 2,000 + AED 130", "AED 4,000 + AED 130", "Deposit refundable"],
        ["District Cooling Deposit (if applicable)", "AED 1,000–2,000", "Usually DEWA AC", "Deposit refundable"],
        ["Agency Commission", "5% of annual rent + 5% VAT (min AED 5,000)", "5% of annual rent + 5% VAT", "No"],
      ],
    },
    faqs: [
      {
        q: "Can I sign a yearly Dubai lease before my Emirates ID arrives?",
        a: "Ejari requires an Emirates ID (or official application receipt during visa processing). If your visa is still pending, short-term DTCM-licensed stays bridge the gap until your ID is issued.",
      },
    ],
  },
  selling: {
    slug: "selling",
    badge: "SWK Seller & Landlord Handbook · Dubai",
    title: "Complete Guide to Selling Your Dubai Property",
    metaTitle: "How to Sell Property in Dubai: Form A & NOC",
    metaDescription:
      "Seller checklist for Dubai real estate: RERA Form A, DLD comparable pricing, tenanted vs vacant rules, mortgage clearance, NOC, and transfer day.",
    subtitle: "Required seller paperwork, RERA Form A permits, DLD comparable pricing, NOC steps, and transfer-day payout.",
    directAnswer:
      "To market a property legally in Dubai, the owner signs RERA Form A via Dubai REST (up to 3 agencies at once) so a Trakheesi marketing permit is issued. Sellers typically budget for the Developer NOC (AED 500–5,000), early-settlement fee if mortgaged (up to 1% capped at AED 10,000), and agreed agency commission.",
    heroImage: "/img/hero/banner-services.webp",
    lastUpdated: "2026-12-02",
    reviewedBy: "Fareed Choudhary · Senior Property Consultant (RERA ORN 51517)",
    reviewerName: "Fareed Choudhary",
    reviewerRole: "Senior Property Consultant",
    reviewerSlug: "fareed-choudhary",
    readTime: "6 min read",
    sections: [
      {
        id: "valuation-and-form-a",
        heading: "1. Price Against Closed DLD Transfers & Sign Form A",
        summary:
          "Overpriced units sit stale because buyers can inspect closed DLD transfers openly on portals and Dubai REST. We anchor pricing to actual 90-day closings in your stack.",
        bullets: [
          "Seller paperwork: Title Deed (or Oqood for off-plan resale), passport, Emirates ID if resident, and latest Mollak service-charge receipt.",
          "RERA Form A is approved digitally via UAE Pass or Dubai REST OTP to generate the Trakheesi permit and Madmoun QR code.",
          "DLD rules allow at most 3 active Form A listings per unit at any time.",
        ],
      },
      {
        id: "tenanted-vs-vacant",
        heading: "2. Selling Tenanted vs Vacant on Transfer",
        summary:
          "Vacant homes pull stronger offers from end-users; tenanted units work well for yield buyers who want rent from day one.",
        bullets: [
          "If an end-user buyer needs vacant possession, Dubai law requires a 12-month notarised eviction notice served via Notary Public or registered post.",
          "If selling with an active lease, the security deposit and unused rent period are settled pro-rata on transfer day.",
        ],
      },
      {
        id: "noc-and-settlement",
        heading: "3. Form F, Mortgage Clearance, NOC & Payout",
        summary:
          "Cash sales usually close in 2 to 3 weeks; mortgaged sales typically take 4 to 7 weeks depending on bank liability letters.",
        bullets: [
          "If mortgaged, request a Bank Liability Letter (~7–14 working days) so the buyer or their lender can block and release the loan before NOC.",
          "Developer NOC issues once service charges are paid to date; prepaid service charges are reimbursed pro-rata by the buyer at transfer.",
        ],
      },
    ],
    comparisonTable: {
      caption: "Seller Document & Cost Checklist in Dubai",
      headers: ["Stage", "Requirement / Fee", "Typical Timeline", "Notes"],
      rows: [
        ["Marketing Permit", "Title Deed, ID + RERA Form A", "Same day", "Generates Trakheesi Permit & Madmoun QR"],
        ["Sale Contract", "Signed RERA Form F + Buyer 10% Deposit Cheque", "Day 1 of agreed offer", "Held until transfer"],
        ["Mortgage Clearance (if any)", "Liability Letter + DLD Mortgage Release (AED 1,290–1,560)", "7–14 working days", "Early settlement capped at 1% (max AED 10,000)"],
        ["Developer NOC", "AED 500 to AED 5,000 (+ VAT)", "3–7 working days", "Confirms zero unpaid service charges"],
        ["DLD Trustee Transfer", "Manager's cheque payout & Title Deed transfer", "45–60 minutes", "Proceeds released to seller at trustee desk"],
      ],
    },
    faqs: [
      {
        q: "Can I resell an off-plan unit before handover?",
        a: "Yes, once you meet the developer's minimum paid threshold (commonly 30%–40% of the SPA price) and clear their assignment NOC process.",
      },
    ],
  },
  investing: {
    slug: "investing",
    badge: "SWK Investor Briefing · Yields & Golden Visa",
    title: "Dubai Real Estate Investment Guide",
    metaTitle: "Dubai Property Investment: Net Yields & Visa",
    metaDescription:
      "How to underwrite Dubai real estate: real net yields after Mollak charges, off-plan payment plans, USD-pegged AED, and 10-year UAE Golden Visa.",
    subtitle: "How to compare net rental yields, off-plan cash flow, developer escrow records, and Golden Visa thresholds without brochure hype.",
    directAnswer:
      "Dubai charges 0% annual property tax and 0% personal rental income or capital gains tax, with AED pegged to USD at 3.6725. Always underwrite Net Yield — deducting Mollak service charges, maintenance, management, and upfront DLD fees — and verify every off-plan project's RERA escrow account before wiring funds.",
    heroImage: "/img/hero/banner-communities.webp",
    lastUpdated: "2026-12-02",
    reviewedBy: "Mohammad Haseeb · Sales & Operations Manager (RERA ORN 51517)",
    reviewerName: "Mohammad Haseeb",
    reviewerRole: "Sales & Operations Manager",
    reviewerSlug: "mohammad-haseeb",
    readTime: "8 min read",
    sections: [
      {
        id: "gross-vs-net-yield",
        heading: "1. Always Run Net Yield, Never Brochure Gross Yield",
        summary:
          "Gross yield (Annual Rent ÷ Price) hides building service charges and upfront closing costs. True net yield tells you what actually lands in your bank account.",
        bullets: [
          "Formula: Net Yield (%) = (Annual Rent − Annual Mollak Service Charge − Management/Maintenance) ÷ (Purchase Price + DLD & Closing Costs) × 100.",
          "Mid-market apartment hubs (JVC, DLRC, Business Bay, Dubai South) often produce higher percentage net yields; prime villa and waterfront zones (Palm Jumeirah, Dubai Hills, Downtown) trade lower percentage yield for deeper resale liquidity.",
          "Scrutinise any 'guaranteed return' pitch — check who backs the guarantee and whether the purchase price was marked up to pay for it.",
        ],
      },
      {
        id: "off-plan-due-diligence",
        heading: "2. Off-Plan Due Diligence & Escrow Rules",
        summary:
          "Under Dubai Law No. 8 of 2007, off-plan instalments go into a project-specific DLD escrow account released only as certified construction progresses.",
        bullets: [
          "Verify the project number, escrow bank, and current build percentage on dubailand.gov.ae or Dubai REST before sending any wire.",
          "Compare how Nakheel, Sobha, Emaar, Binghatti, DAMAC, Danube, Imtiaz, and Azizi actually delivered past phases — not just their show apartments.",
          "Check the developer's assignment resale threshold (usually 30%–40% paid) before assuming you can flip mid-build.",
        ],
      },
      {
        id: "golden-visa-and-currency",
        heading: "3. 10-Year UAE Golden Visa & Currency Stability",
        summary:
          "Owning AED 2,000,000 or more in qualifying Dubai property (ready or eligible off-plan) lets investors apply for a renewable 10-year UAE residency visa.",
        bullets: [
          "Multiple properties under one owner's name can be combined to meet the AED 2,000,000 threshold.",
          "Mortgaged units can qualify based on total purchase value subject to current DLD and bank NOC requirements.",
          "Because AED has been pegged to USD at 3.6725 since 1997, USD-based investors face no currency drift against the dollar.",
        ],
      },
    ],
    comparisonTable: {
      caption: "Dubai Property Strategy Comparison",
      headers: ["Strategy", "Typical Entry", "Main Return Driver", "Key Risk to Watch"],
      rows: [
        ["High-Yield Apartment (JVC / DLRC / Dubai South / Business Bay)", "AED 550K – AED 2.2M", "Strong annual rent relative to purchase price", "Service charge/sq ft and competing handovers"],
        ["Family Villa / Townhouse (Dubai Hills / Palm / Tilal Al Ghaf)", "AED 3.5M – AED 35M+", "Long-stay family tenants & capital hold", "Larger ticket size and lower % yield"],
        ["Tier-1 Off-Plan (Nakheel / Sobha / Emaar / DAMAC / Danube / Imtiaz / Azizi / Binghatti)", "10%–20% booking + staged plan", "Staged cash deployment & handover upside", "Handover timing and local supply pipeline"],
      ],
    },
    faqs: [
      {
        q: "Are rental income or capital gains taxed in Dubai?",
        a: "Individual private owners pay 0% personal income tax on residential rent and 0% capital gains tax on resale in the UAE. Overseas investors should still confirm foreign-income reporting rules in their home tax jurisdiction.",
      },
    ],
  },
};

const GUIDE_LIST: RealEstateGuide[] = Object.values(RAW_GUIDES).map((g) => ({
  ...g,
  eyebrow: g.badge,
  updatedAt: g.lastUpdated,
  keyTakeaways: g.sections.map((s) => `${s.heading}: ${s.summary}`),
  sections: g.sections.map((s) => ({
    ...s,
    body: s.summary,
  })),
}));

const GUIDE_RECORD = Object.fromEntries(GUIDE_LIST.map((g) => [g.slug, g])) as Record<
  RealEstateGuide["slug"],
  RealEstateGuide
>;

export const GUIDES: RealEstateGuide[] & Record<RealEstateGuide["slug"], RealEstateGuide> =
  Object.assign([...GUIDE_LIST], GUIDE_RECORD);

export function getGuide(slug: string): RealEstateGuide | undefined {
  return GUIDE_LIST.find((g) => g.slug === slug);
}
