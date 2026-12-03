import developersJson from "@/data/developers.json"
import projectImages from "@/data/project-images.json"

export type RawProject = {
  name: string
  community: string
  collection: string
  blurb: string
  tags: string[]
  url: string | null
  video: string | null
}

export type Developer = {
  slug: string
  name: string
  hue: string
  site: string
  tagline: string
  about: string
  description: string
  knownFor: string
  emirate: "Dubai" | "Abu Dhabi" | "Sharjah" | "Ras Al Khaimah" | "Umm Al Quwain" | "UAE"
  headquarters: string
  founded?: number
  flagshipAreas: string[]
  projectCount: number
  logo: string
  coverImage: string
  verify: boolean
  projects: Project[]
}

export type Project = {
  slug: string
  name: string
  devSlug: string
  developerSlug: string
  devName: string
  developer: string
  community: string
  emirate: Developer["emirate"]
  collection: string
  blurb: string
  summary: string
  tags: string[]
  url: string | null
  video: string | null
  image: string
  thumb: string
  images: string[]
  priorityTarget?: boolean
}

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")

/** Avoids duplicate "by <Developer>" when project.name already includes the developer name (e.g. KORE by Imtiaz). */
export function formatProjectHeading(name: string, developer: string): string {
  const n = name.toLowerCase()
  const devRoot = developer.toLowerCase().split(/\s+/)[0]
  if (n.includes(" by ") || (devRoot.length >= 4 && n.includes(devRoot))) {
    return name
  }
  return `${name} by ${developer}`
}

// Official developer brandmarks in authentic original colors.
const LOGOS: Record<string, string> = {
  nakheel: "nakheel.svg",
  sobha: "sobha.png",
  emaar: "emaar.svg",
  binghatti: "binghatti.png",
  damac: "damac.png",
  danube: "danube.png",
  imtiaz: "imtiaz.svg",
  azizi: "azizi.png",
  omniyat: "omniyat.svg",
  aldar: "aldar.png",
  arada: "arada.png",
  samana: "samana.png",
  "dubai-properties": "dubai-properties.png",
  "hh-development": "hh-development.svg",
  "empire-developments": "empire-developments.png",
}

// Flagship 8 developers first: Nakheel, Sobha, Emaar, Binghatti, DAMAC, Danube, Imtiaz, Azizi.
const DEVELOPER_PRIORITY_ORDER: string[] = [
  "nakheel",
  "sobha",
  "emaar",
  "binghatti",
  "damac",
  "danube",
  "imtiaz",
  "azizi",
  "omniyat",
  "ellington",
  "aldar",
  "arada",
  "meraas",
  "select-group",
  "tarrad",
  "samana",
  "dubai-properties",
  "hh-development",
  "beyond",
  "taraf",
  "deyaar",
  "mag",
  "marjan",
  "rak-properties",
  "al-hamra",
  "empire-developments",
  "dugasta",
  "lunaya",
]

const EMIRATE: Record<string, Developer["emirate"]> = {
  arada: "Sharjah",
  aldar: "Abu Dhabi",
  marjan: "Ras Al Khaimah",
  "rak-properties": "Ras Al Khaimah",
  "al-hamra": "Ras Al Khaimah",
}

/** Dedicated image mapping for extra & newly introduced projects. */
const EXTRA_PROJECT_IMAGES: Record<string, string> = {
  "nakheel/Palm Springs Beachfront Villas": "/img/projects/nakheel/palm-springs-beachfront-villas.webp",
  "binghatti/Binghatti Studio Residences": "/img/projects/binghatti/binghatti-jvc-boutique-residences.webp",
  "binghatti/Binghatti JVC Boutique Residences": "/img/projects/binghatti/binghatti-jvc-boutique-residences.webp",
  "tarrad/Tarrad Residences Dubailand": "/img/projects/tarrad/tarrad-dubailand.webp",
  "emaar/Emaar The Oasis": "/img/projects/emaar/emaar-the-oasis.webp",
  "emaar/Dubai Hills Estate Residences": "/img/projects/emaar/dubai-hills-estate-residences.webp",
  "emaar/Address Residences Al Marjan Island": "/img/projects/emaar/address-residences-al-marjan.webp",
  "sobha/Sobha Century": "/img/projects/sobha/sobha-century.webp",
  "sobha/Sobha River Core": "/img/projects/sobha/sobha-river-core.webp",
  "sobha/Sobha Siniya Island": "/img/projects/sobha/sobha-siniya-island.webp",
  "sobha/Downtown Umm Al Quwain": "/img/projects/sobha/downtown-umm-al-quwain.webp",
  "azizi/Azizi Leily": "/img/projects/azizi/azizi-leily.webp",
  "danube/Danube Greenz": "/img/projects/danube/danube-greenz.webp",
  "samana/Samana Downtown One": "/img/projects/samana/samana-downtown-one.webp",
  "arada/Alif Sharjah": "/img/projects/arada/alif-sharjah.webp",
  "aldar/Manchester City Yas Residences": "/img/projects/aldar/manchester-city-yas-residences.webp",
  "aldar/Yas Island Waterfront": "/img/projects/aldar/yas-island-waterfront.webp",
  "meraas/Bluewaters Bay": "/img/projects/meraas/bluewaters-bay.webp",
  "meraas/Port de la Mer": "/img/projects/meraas/port-de-la-mer.webp",
  "ellington/Ellington Berkeley Tower": "/img/projects/ellington/ellington-berkeley-tower.webp",
  "ellington/The Meriva Dubai Islands": "/img/projects/ellington/the-meriva-dubai-islands.webp",
  "ellington/Wilton Park Residences": "/img/projects/ellington/wilton-park-residences.webp",
  "ellington/Ellington Beach House": "/img/projects/ellington/ellington-beach-house.webp",
  "select-group/Marina Gate": "/img/projects/select-group/marina-gate.webp",
  "select-group/Peninsula": "/img/projects/select-group/peninsula.webp",
  "select-group/Six Senses Residences": "/img/projects/select-group/six-senses-residences.webp",
  "deyaar/Midtown": "/img/projects/deyaar/midtown.webp",
  "deyaar/Regalia": "/img/projects/deyaar/regalia.webp",
  "mag/Keturah Reserve": "/img/projects/mag/keturah-reserve.webp",
  "dugasta/Dugasta Platinum Residence": "/img/projects/dugasta/dugasta-platinum-residence.webp",
  "lunaya/Lunaya The Bloom Villa": "/img/projects/lunaya/lunaya-the-bloom-villa.webp",
  "marjan/Al Marjan Island Masterplan": "/img/projects/marjan/al-marjan-island-masterplan.webp",
  "rak-properties/Quattro Del Mar": "/img/projects/rak-properties/quattro-del-mar.webp",
  "al-hamra/Al Hamra Waterfront": "/img/projects/al-hamra/al-hamra-waterfront.webp",
  "taraf/Karl Lagerfeld Villas": "/img/projects/taraf/karl-lagerfeld-villas.webp",
  "beyond/Sensia Dubai Maritime City": "/img/projects/beyond/sensia-dubai-maritime-city.webp",
}

const EXTRA_PROJECTS_BY_DEV: Record<string, RawProject[]> = {
  nakheel: [
    {
      name: "Palm Springs Beachfront Villas",
      community: "Palm Jumeirah & Palm Jebel Ali",
      collection: "Beachfront Villas",
      blurb: "Limited-release Nakheel frond villas with direct sandy beach access, private pools, shaded stone facades, and open Arabian Gulf views.",
      tags: ["Palm Beachfront", "Private Sand", "80/20 Plan"],
      url: null,
      video: null,
    },
  ],
  binghatti: [
    {
      name: "Binghatti Studio Residences",
      community: "Jumeirah Village Circle",
      collection: "High-Yield Studios",
      blurb: "Entry-level Binghatti studios in JVC starting from AED 550,000* (subject to availability), with smart-home controls, 0% buyer agency fee, and steady annual rental demand.",
      tags: ["Studio From AED 550K*", "High Rental Yield", "70/30 Plan"],
      url: null,
      video: null,
    },
    {
      name: "Binghatti JVC Boutique Residences",
      community: "Jumeirah Village Circle",
      collection: "JVC Residential Towers",
      blurb: "Mid-rise residential buildings in Jumeirah Village Circle pairing wide shaded terraces, rooftop pools, and practical layouts aimed at young professionals.",
      tags: ["JVC", "High Rental Yield", "Fast Delivery"],
      url: null,
      video: null,
    },
  ],
  emaar: [
    {
      name: "Emaar The Oasis",
      community: "The Oasis, Dubailand",
      collection: "Waterfront & Lagoon Villas",
      blurb: "Emaar's 100-million-sq-ft villa and mansion masterplan built around swimmable crystal canals, parks, and private lagoons along the Dubailand corridor.",
      tags: ["Lagoon Mansions", "80/20 Plan", "Emaar"],
      url: null,
      video: null,
    },
    {
      name: "Dubai Hills Estate Residences",
      community: "Dubai Hills Estate",
      collection: "Golf & Park Masterplan",
      blurb: "Golf-front villas, park-facing townhouses, and boulevard apartments around an 18-hole course, Dubai Hills Mall, schools, and King's College Hospital.",
      tags: ["18-Hole Golf Course", "Dubai Hills Park", "Family Community"],
      url: null,
      video: null,
    },
    {
      name: "Address Residences Al Marjan Island",
      community: "Al Marjan Island, Ras Al Khaimah",
      collection: "Branded Beachfront",
      blurb: "Address-branded beachfront apartments, townhouses, and sea-facing penthouses on Al Marjan Island with direct Arabian Gulf frontage.",
      tags: ["Al Marjan Island", "Address Branded", "Private Beach"],
      url: null,
      video: null,
    },
  ],
  sobha: [
    {
      name: "Sobha Century",
      community: "Sheikh Zayed Road / Sobha Central",
      collection: "Skyline Towers",
      blurb: "High-rise Sheikh Zayed Road complex by Sobha Realty with elevated podium gardens, coastal skyline views, and Sobha's in-house engineering and joinery.",
      tags: ["Sheikh Zayed Road", "Sea & Skyline Views", "60/40 Plan"],
      url: null,
      video: null,
    },
    {
      name: "Sobha River Core",
      community: "Sobha Hartland II Waterfront",
      collection: "Waterfront Lagoon",
      blurb: "Lagoon-front residences along the boardwalk of Sobha Hartland II, ten minutes from Downtown Dubai and Ras Al Khor Wildlife Sanctuary.",
      tags: ["Lagoon Boardwalk", "Hartland II", "In-House Quality"],
      url: null,
      video: null,
    },
    {
      name: "Sobha Siniya Island",
      community: "Siniya Island, Umm Al Quwain",
      collection: "Natural Coastal Island",
      blurb: "Natural mangrove island in Umm Al Quwain with beachfront villas, yacht-club apartments, and an 18-hole coastal golf course.",
      tags: ["Natural Island", "Beachfront Villas", "Marina & Golf"],
      url: null,
      video: null,
    },
    {
      name: "Downtown Umm Al Quwain",
      community: "Umm Al Quwain Waterfront",
      collection: "Coastal Masterplan",
      blurb: "A 25-million-sq-ft coastal district by Sobha Realty spanning 11 km of natural shoreline, marinas, and waterfront residential clusters.",
      tags: ["11 km Coastline", "Master Community", "60/40 Plan"],
      url: null,
      video: null,
    },
  ],
  azizi: [
    {
      name: "Azizi Leily",
      community: "Al Jaddaf / Dubai Healthcare City",
      collection: "Central Urban Residences",
      blurb: "Modern apartments in Al Jaddaf near Dubai Creek and Green Line Metro stations, built for practical city commutes and solid annual yields.",
      tags: ["Al Jaddaf", "Near Metro", "50/50 Plan"],
      url: null,
      video: null,
    },
  ],
  danube: [
    {
      name: "Danube Greenz",
      community: "Dubailand / Academic Corridor",
      collection: "1% Monthly Plan Residences",
      blurb: "Furnished mid-rise residences around landscaped courtyards backed by Danube's 1% monthly post-handover payment structure.",
      tags: ["1% Monthly Plan", "Furnished", "High Yield"],
      url: null,
      video: null,
    },
  ],
  samana: [
    {
      name: "Samana Downtown One",
      community: "Downtown / Business Bay Corridor",
      collection: "Private Pool Residences",
      blurb: "City apartments near Downtown Dubai with private balcony plunge pools and multi-year post-handover payment schedules.",
      tags: ["Private Balcony Pool", "Central Dubai", "Post-Handover"],
      url: null,
      video: null,
    },
  ],
  arada: [
    {
      name: "Alif Sharjah",
      community: "Aljada, Sharjah",
      collection: "Boulevard & Cultural District",
      blurb: "Boulevard apartments in Arada's Aljada masterplan in Sharjah, walking distance from the Madar family plaza, cafes, and University City.",
      tags: ["Aljada Masterplan", "Sharjah", "Walkable Boulevard"],
      url: null,
      video: null,
    },
  ],
  aldar: [
    {
      name: "Manchester City Yas Residences",
      community: "Yas Island, Abu Dhabi",
      collection: "Branded Waterfront",
      blurb: "Canal-front residences on Yas Island developed in partnership with Manchester City Football Club, with sports facilities and marina promenades.",
      tags: ["Yas Canal Front", "Branded Living", "Abu Dhabi"],
      url: null,
      video: null,
    },
    {
      name: "Yas Island Waterfront",
      community: "Yas Island, Abu Dhabi",
      collection: "Island & Marina Living",
      blurb: "Waterfront apartments, townhouses, and golf villas on Yas Island beside Yas Marina Circuit, Yas Mall, and Yas Bay.",
      tags: ["Yas Marina", "Abu Dhabi", "Golden Visa Eligible"],
      url: null,
      video: null,
    },
  ],
}

type Extra = {
  slug: string
  name: string
  emirate?: Developer["emirate"]
  site: string
  tagline: string
  about: string
  knownFor: string
  projects: { name: string; community: string; collection: string; blurb: string; tags: string[] }[]
}

const EXTRAS: Extra[] = [
  {
    slug: "tarrad",
    name: "Tarrad Development",
    emirate: "Dubai",
    site: "",
    tagline: "Mid-market Dubailand & DLRC apartments priced for rental yield.",
    about:
      "Tarrad Development builds mid-rise residential apartments in Dubailand and Dubai Land Residence Complex (DLRC), combining accessible studio pricing with practical layouts and structured developer schedules.",
    knownFor: "Dubailand studios & mid-rise buildings",
    projects: [
      {
        name: "Tarrad Residences Dubailand",
        community: "Dubailand (DLRC)",
        collection: "Mid-Rise Studios",
        blurb: "Studios and one-bedroom apartments by Tarrad Development in DLRC starting from AED 620,000* (subject to availability), with rooftop amenities and 0% primary buyer commission.",
        tags: ["From AED 620K*", "Dubailand / DLRC", "0% Buyer Fee"],
      },
    ],
  },
  {
    slug: "ellington",
    name: "Ellington Properties",
    site: "https://www.ellingtonproperties.ae",
    tagline: "Design-focused mid-rise buildings and coastal residences.",
    about:
      "Ellington focuses on lower-density residential buildings with thoughtful interior detailing across Dubai Islands, Dubai Hills Estate, MBR City, Business Bay, and JVC.",
    knownFor: "Design-focused residential buildings",
    projects: [
      {
        name: "Ellington Berkeley Tower",
        community: "Mohammed Bin Rashid City / Dubai Hills",
        collection: "Design-Led Urban Towers",
        blurb: "Apartments by Ellington featuring warm wood millwork, quiet club lounges, and lap pools ten minutes from Downtown Dubai.",
        tags: ["Design-Led", "Club Lounge", "End-User Appeal"],
      },
      {
        name: "The Meriva Dubai Islands",
        community: "Dubai Islands",
        collection: "Beachfront & Island Living",
        blurb: "Coastal release by Ellington on Dubai Islands with open Arabian Gulf views, resort decks, and direct beach access.",
        tags: ["Dubai Islands", "Beachfront", "Low-Rise"],
      },
      {
        name: "Wilton Park Residences",
        community: "Mohammed Bin Rashid City",
        collection: "Master communities",
        blurb: "Low-rise residential buildings in Mohammed Bin Rashid City framed by parkland and green walkways.",
        tags: ["Park setting", "Design-led", "MBR City"],
      },
      {
        name: "Ellington Beach House",
        community: "Palm Jumeirah",
        collection: "Branded residences",
        blurb: "Beachfront apartments on Palm Jumeirah's East Crescent with private beach access and sea views.",
        tags: ["Beachfront", "Palm Jumeirah", "Sea views"],
      },
    ],
  },
  {
    slug: "dugasta",
    name: "Dugasta Properties",
    site: "https://www.dugasta.com",
    tagline: "Value residential buildings with structured return schedules.",
    about:
      "Dugasta Properties builds entry-level apartments in Warsan, Dubailand, and Dubai Industrial corridors, offering structured investor return plans and post-handover terms.",
    knownFor: "Value apartments & return schedules",
    projects: [
      {
        name: "Dugasta Platinum Residence",
        community: "Warsan / International City Phase 2",
        collection: "Investor Yield Collection",
        blurb: "Entry-level apartments by Dugasta in Warsan geared toward budget-conscious yield buyers seeking accessible ticket sizes.",
        tags: ["Accessible Entry", "Yield Focused", "Ready & Off-Plan"],
      },
    ],
  },
  {
    slug: "lunaya",
    name: "Lunaya Developments",
    site: "",
    tagline: "Low-density family garden villas in Dubailand.",
    about:
      "Lunaya builds low-density residential clusters and private courtyard villas centred on daylight, green plots, and family privacy.",
    knownFor: "Garden courtyard villas",
    projects: [
      {
        name: "Lunaya The Bloom Villa",
        community: "Dubailand Green Corridor",
        collection: "Private Garden Villas",
        blurb: "Courtyard villas with double-height living rooms, private plunge pools, and shaded gardens for families.",
        tags: ["Private Pool Villas", "Family Enclave", "Dubailand"],
      },
    ],
  },
  {
    slug: "marjan",
    name: "Marjan",
    emirate: "Ras Al Khaimah",
    site: "https://www.marjan.com",
    tagline: "Master developer of Al Marjan Island in Ras Al Khaimah.",
    about:
      "Marjan is the master developer of freehold waterfront destinations in Ras Al Khaimah, anchored by the four-island archipelago of Al Marjan Island.",
    knownFor: "Al Marjan Island masterplan",
    projects: [
      {
        name: "Al Marjan Island Masterplan",
        community: "Al Marjan Island, Ras Al Khaimah",
        collection: "Freehold Coral Islands",
        blurb: "Ras Al Khaimah's flagship freehold island destination with 7.8 km of sandy beaches, integrated resorts, and branded beachfront residences.",
        tags: ["7.8 km Beaches", "Integrated Resort Hub", "Freehold Island"],
      },
    ],
  },
  {
    slug: "rak-properties",
    name: "RAK Properties",
    emirate: "Ras Al Khaimah",
    site: "https://www.rakproperties.ae",
    tagline: "Waterfront communities at Mina Al Arab & Hayat Island.",
    about:
      "Listed on the Abu Dhabi Securities Exchange, RAK Properties develops the coastal master community of Mina Al Arab and Hayat Island in Ras Al Khaimah.",
    knownFor: "Mina Al Arab & Hayat Island",
    projects: [
      {
        name: "Quattro Del Mar",
        community: "Hayat Island, Mina Al Arab (RAK)",
        collection: "Lagoon & Oceanfront",
        blurb: "Four linked residential towers on Hayat Island with sky bridges, lagoon pools, and direct access to Nikki Beach Resort.",
        tags: ["Hayat Island", "Ocean & Lagoon Views", "RAK"],
      },
    ],
  },
  {
    slug: "al-hamra",
    name: "Al Hamra",
    emirate: "Ras Al Khaimah",
    site: "https://www.alhamra.ae",
    tagline: "Marina, golf, and beachfront living in Ras Al Khaimah.",
    about:
      "Al Hamra manages Al Hamra Village, an 18-hole championship golf course, and the 220-berth Al Hamra Marina & Yacht Club in Ras Al Khaimah.",
    knownFor: "Golf & marina master community",
    projects: [
      {
        name: "Al Hamra Waterfront",
        community: "Al Hamra Village, Ras Al Khaimah",
        collection: "Marina & Seafront",
        blurb: "Promenade apartments and townhouses overlooking Al Hamra Marina, championship fairways, and views toward Al Marjan Island.",
        tags: ["Yacht Marina", "Championship Golf", "RAK"],
      },
    ],
  },
  {
    slug: "meraas",
    name: "Meraas",
    site: "https://www.meraas.com",
    tagline: "Waterfront and walkable lifestyle districts across Dubai.",
    about:
      "Part of Dubai Holding, Meraas develops walkable residential and dining neighbourhoods including Bluewaters Island, City Walk, and Port de la Mer.",
    knownFor: "Walkable coastal & urban districts",
    projects: [
      {
        name: "Bluewaters Bay",
        community: "Bluewaters Island",
        collection: "Waterfront",
        blurb: "Seafront apartments on Bluewaters Island, steps from the coastal boardwalk, dining, and JBR footbridge.",
        tags: ["Island living", "Waterfront", "Walkable"],
      },
      {
        name: "Port de la Mer",
        community: "La Mer",
        collection: "Waterfront",
        blurb: "Low-rise marina-side district in Jumeirah with Mediterranean-style apartments, townhouses, and private beach access.",
        tags: ["Marina views", "Beach access", "Low-rise"],
      },
    ],
  },
  {
    slug: "select-group",
    name: "Select Group",
    site: "https://www.select-group.ae",
    tagline: "Waterfront towers in Marina, Palm Jumeirah, and Business Bay.",
    about:
      "Select Group is a private Dubai developer with a strong completion track record across Dubai Marina (Marina Gate), Business Bay (Peninsula), and Palm Jumeirah (Six Senses).",
    knownFor: "Waterfront towers & Peninsula",
    projects: [
      {
        name: "Marina Gate",
        community: "Dubai Marina",
        collection: "Waterfront",
        blurb: "Three completed waterfront towers at the gateway of Dubai Marina with a large retail podium and direct Marina Walk access.",
        tags: ["Marina views", "Promenade", "High-rise"],
      },
      {
        name: "Peninsula",
        community: "Business Bay",
        collection: "Urban towers",
        blurb: "Canal-ringed master community inside Business Bay offering waterfront parks, retail, and studios to 4BR apartments.",
        tags: ["Canal-side", "City centre", "Masterplan"],
      },
      {
        name: "Six Senses Residences",
        community: "Palm Jumeirah",
        collection: "Branded residences",
        blurb: "Wellness-branded beachfront apartments and villas on Palm Jumeirah's West Crescent with private beach access.",
        tags: ["Branded residence", "Wellness", "Palm Jumeirah"],
      },
    ],
  },
  {
    slug: "deyaar",
    name: "Deyaar",
    site: "https://www.deyaar.ae",
    tagline: "DFM-listed developer across Business Bay & Al Furjan.",
    about:
      "Deyaar is one of Dubai's long-standing publicly listed developers with delivered towers and communities in Business Bay, Dubai Production City, and Al Furjan.",
    knownFor: "Listed developer & steady delivery",
    projects: [
      {
        name: "Midtown",
        community: "Dubai Production City",
        collection: "Master communities",
        blurb: "Established mid-rise residential community in Dubai Production City with landscaped courtyards, pools, and ground-floor retail.",
        tags: ["Community living", "Mid-rise", "Value-focused"],
      },
      {
        name: "Regalia",
        community: "Business Bay",
        collection: "Urban towers",
        blurb: "A 70-storey residential tower in Business Bay near Downtown Dubai with smart-home fittings and a large leisure deck.",
        tags: ["Business Bay", "City living", "Tower"],
      },
    ],
  },
  {
    slug: "mag",
    name: "MAG Property Development",
    site: "https://www.mag.ae",
    tagline: "Wellness-oriented townhouses and MBR City communities.",
    about:
      "MAG develops Keturah Reserve and MAG Eye in Mohammed Bin Rashid City, combining wellness design features with quick road links to Downtown Dubai.",
    knownFor: "MBR City residential communities",
    projects: [
      {
        name: "Keturah Reserve",
        community: "Mohammed Bin Rashid City",
        collection: "Master communities",
        blurb: "Low-rise wellness townhouses and apartments in Mohammed Bin Rashid City centred on shaded parks and natural-material interiors.",
        tags: ["Bio-living", "MBR City", "Low-rise"],
      },
    ],
  },
  {
    slug: "taraf",
    name: "Taraf",
    site: "https://www.tarafholding.com",
    tagline: "Design-focused villas and residences by Yas Holding.",
    about:
      "Taraf, the property arm of Abu Dhabi's Yas Holding, develops low-volume branded villas and residential projects across MBR City and Palm Jumeirah.",
    knownFor: "Branded villas & low-volume launches",
    projects: [
      {
        name: "Karl Lagerfeld Villas",
        community: "Mohammed Bin Rashid City",
        collection: "Branded Lagoon Villas",
        blurb: "Limited-edition crystal lagoon villas in MBR City designed in collaboration with Maison Karl Lagerfeld.",
        tags: ["Branded Villas", "Crystal Lagoon", "MBR City"],
      },
    ],
  },
  {
    slug: "beyond",
    name: "Beyond by Omniyat",
    site: "https://www.beyonddevelopments.ae",
    tagline: "Seafront towers in Dubai Maritime City.",
    about:
      "Beyond, part of the Omniyat Group, develops waterfront residential towers along the peninsulas and coves of Dubai Maritime City.",
    knownFor: "Dubai Maritime City seafront towers",
    projects: [
      {
        name: "Sensia Dubai Maritime City",
        community: "Dubai Maritime City",
        collection: "Seafront Cove",
        blurb: "Waterfront high-rise in Dubai Maritime City with wide wrap-around terraces facing both the Arabian Gulf and Downtown skyline.",
        tags: ["Seafront Peninsula", "Omniyat Group", "Gulf Views"],
      },
    ],
  },
]

const img = (dev: string, file: string) => `/img/projects/${dev}/${file}.webp`

function projectImage(devSlug: string, name: string) {
  const key = `${devSlug}/${name}` as keyof typeof projectImages
  const file = projectImages[key]
  if (file) {
    const full = img(devSlug, file)
    return { image: full, thumb: full }
  }
  const extra = EXTRA_PROJECT_IMAGES[`${devSlug}/${name}`]
  if (extra) {
    return { image: extra, thumb: extra }
  }
  return {
    image: "/img/hero/banner-developers.webp",
    thumb: "/img/hero/banner-developers.webp",
  }
}

const PRIORITY_NAMES = new Set([
  "Palm Jebel Ali",
  "Dubai Islands",
  "Como Residences",
  "Palm Springs Beachfront Villas",
  "Sobha Sanctuary",
  "Sobha SeaHaven",
  "Sobha Siniya Island",
  "Sobha Century",
  "Creek Haven",
  "Emaar The Oasis",
  "Rashid Yachts & Marina",
  "Dubai Hills Estate Residences",
  "Mercedes-Benz Places",
  "Bugatti Residences by Binghatti",
  "Binghatti Studio Residences",
  "Binghatti JVC Boutique Residences",
  "Burj Binghatti Jacob & Co Residences",
  "DAMAC Islands",
  "DAMAC Lagoons",
  "Chelsea Residences",
  "Bayz101",
  "Diamondz",
  "Oceanz",
  "Danube Greenz",
  "Sea Cliff by Imtiaz",
  "KORE by Imtiaz",
  "The Archive by Imtiaz",
  "Wynwood Horizon",
  "Azizi Venice",
  "Azizi Milan",
  "Riviera",
  "Azizi Florence",
  "Tarrad Residences Dubailand",
  "ORLA, Dorchester Collection, Dubai",
  "The Meriva Dubai Islands",
  "Masaar",
  "Manchester City Yas Residences",
  "Saadiyat Lagoons",
])

const DUBAI_COMMUNITY_HINTS = [
  "dubai",
  "palm jumeirah",
  "palm jebel ali",
  "dubailand",
  "dubai land",
  "downtown",
  "business bay",
  "marina",
  "jumeirah",
  "jvc",
  "jlt",
  "difc",
  "meydan",
  "mbr",
  "mohammed bin rashid",
  "creek",
  "al furjan",
  "al jaddaf",
  "bluewaters",
  "tilal al ghaf",
  "arabian ranches",
  "sheikh zayed",
  "al sufouh",
  "maritime city",
  "sobha hartland",
  "damac",
  "la mer",
  "warsan",
  "mudon",
  "villanova",
  "remraam",
  "za'abeel",
  "zabeel",
  "city of arabia",
  "dlrc",
]

function inferProjectEmirate(community: string, fallback: Developer["emirate"]): Developer["emirate"] {
  const c = community.toLowerCase()
  if (c.includes("umm al quwain") || c.includes("siniya")) return "Umm Al Quwain"
  if (c.includes("ras al khaimah") || c.includes("marjan") || c.includes("mina al arab") || c.includes("al hamra") || c.includes("(rak)")) return "Ras Al Khaimah"
  if (c.includes("sharjah") || c.includes("aljada") || c.includes("masaar")) return "Sharjah"
  if (c.includes("abu dhabi") || c.includes("yas island") || c.includes("saadiyat") || c.includes("reem") || c.includes("fahid") || c.includes("ramhan") || c.includes("al jubail")) return "Abu Dhabi"
  if (DUBAI_COMMUNITY_HINTS.some((hint) => c.includes(hint))) return "Dubai"
  return fallback
}

const seen = new Set<string>()
function uniqueSlug(name: string, dev: string) {
  let s = slugify(name)
  if (seen.has(s)) s = `${s}-${dev}`
  let counter = 2
  while (seen.has(s)) {
    s = `${slugify(name)}-${dev}-${counter++}`
  }
  seen.add(s)
  return s
}

const fromJson: Developer[] = (
  developersJson as unknown as (Omit<
    Developer,
    | "projects"
    | "logo"
    | "coverImage"
    | "emirate"
    | "verify"
    | "description"
    | "headquarters"
    | "flagshipAreas"
    | "projectCount"
  > & { projects: RawProject[] })[]
).map((d) => {
  const emirate = EMIRATE[d.slug] ?? "Dubai"
  const extraProjs = EXTRA_PROJECTS_BY_DEV[d.slug] ?? []
  const combinedRaw = [...extraProjs, ...d.projects]
  const mappedProjects: Project[] = combinedRaw.map((p) => {
    const imgs = projectImage(d.slug, p.name)
    return {
      slug: uniqueSlug(p.name, d.slug),
      name: p.name,
      devSlug: d.slug,
      developerSlug: d.slug,
      devName: d.name,
      developer: d.name,
      community: p.community,
      emirate: inferProjectEmirate(p.community, emirate),
      collection: p.collection,
      blurb: p.blurb,
      summary: p.blurb,
      tags: p.tags,
      url: p.url,
      video: p.video ?? null,
      image: imgs.image,
      thumb: imgs.thumb,
      images: [imgs.image],
      priorityTarget: PRIORITY_NAMES.has(p.name),
    }
  })
  return {
    ...d,
    description: d.about,
    emirate,
    headquarters: `${emirate}, UAE`,
    flagshipAreas: Array.from(new Set(combinedRaw.map((p) => p.community))).slice(0, 5),
    projectCount: mappedProjects.length,
    logo: LOGOS[d.slug] ? `/img/developers/${LOGOS[d.slug]}` : "",
    coverImage: mappedProjects[0]?.image || "/img/hero/banner-developers.webp",
    verify: true,
    projects: mappedProjects,
  }
})

const fromExtras: Developer[] = EXTRAS.map((e) => {
  const emirate = e.emirate ?? EMIRATE[e.slug] ?? "Dubai"
  const mappedProjects: Project[] = e.projects.map((p) => {
    const imgs = projectImage(e.slug, p.name)
    return {
      slug: uniqueSlug(p.name, e.slug),
      name: p.name,
      devSlug: e.slug,
      developerSlug: e.slug,
      devName: e.name,
      developer: e.name,
      community: p.community,
      emirate: inferProjectEmirate(p.community, emirate),
      collection: p.collection,
      blurb: p.blurb,
      summary: p.blurb,
      tags: p.tags,
      url: null,
      video: null,
      image: imgs.image,
      thumb: imgs.thumb,
      images: [imgs.image],
      priorityTarget: PRIORITY_NAMES.has(p.name),
    }
  })
  return {
    slug: e.slug,
    name: e.name,
    hue: "40 50% 55%",
    site: e.site,
    tagline: e.tagline,
    about: e.about,
    description: e.about,
    knownFor: e.knownFor,
    emirate,
    headquarters: `${emirate}, UAE`,
    flagshipAreas: Array.from(new Set(e.projects.map((p) => p.community))).slice(0, 5),
    projectCount: mappedProjects.length,
    logo: LOGOS[e.slug] ? `/img/developers/${LOGOS[e.slug]}` : "",
    coverImage: mappedProjects[0]?.image || "/img/hero/banner-developers.webp",
    verify: true,
    projects: mappedProjects,
  }
})

const orderIndex = (slug: string) => {
  const i = DEVELOPER_PRIORITY_ORDER.indexOf(slug)
  return i === -1 ? 999 : i
}

export const developers: Developer[] = [...fromJson, ...fromExtras].sort(
  (a, b) => orderIndex(a.slug) - orderIndex(b.slug)
)

const rawAllProjects = developers.flatMap((d) => d.projects)
export const priorityProjects: Project[] = rawAllProjects.filter((p) => p.priorityTarget)
export const projects: Project[] = [
  ...priorityProjects,
  ...rawAllProjects.filter((p) => !p.priorityTarget),
]

export const getDeveloper = (slug: string) => developers.find((d) => d.slug === slug)
export const getProject = (slug: string) => projects.find((p) => p.slug === slug)
