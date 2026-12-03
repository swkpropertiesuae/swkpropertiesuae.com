import { communities } from "@/lib/swk"

export type CommunityGuide = {
  slug: string
  name: string
  image: string
  thumb: string
  blurb: string
  tagline: string
  lat: number
  lng: number
  coordinates: { lat: number; lng: number }
  metaDescription: string
  overview: string
  propertyTypes: string[]
  transport: string[]
  connectivity: string[]
  schoolsHealth: string[]
  nearbySchoolsHealthcare: string[]
  amenities: string[]
  lifestyle: string
  pros: string[]
  drawbacks: string[]
  considerations: string[]
  bestFor: string[]
  related: string[]
}

type Base = Omit<CommunityGuide, "image" | "thumb" | "blurb" | "tagline" | "slug" | "name" | "coordinates" | "considerations" | "connectivity" | "nearbySchoolsHealthcare">

const G: Record<string, Base> = {
  "downtown-dubai": {
    lat: 25.1972,
    lng: 55.2744,
    metaDescription:
      "Downtown Dubai property guide: apartments by Burj Khalifa and Dubai Mall, transport, schools, lifestyle, pros and drawbacks, plus current listings and off-plan launches.",
    overview:
      "Downtown Dubai is the city's showpiece district, built around Burj Khalifa, Dubai Mall and the Dubai Fountain. It is dense, walkable by Dubai standards and permanently busy, with a strong short-stay and long-term rental market.",
    propertyTypes: ["Studios and one-bedroom apartments", "Two to four bedroom apartments", "Penthouses and branded residences"],
    transport: [
      "Burj Khalifa/Dubai Mall Metro Station on the Red Line",
      "Direct access to Sheikh Zayed Road and Al Khail Road",
      "Roughly 15 to 25 minutes to DXB airport by car outside peak hours (estimate)",
    ],
    schoolsHealth: [
      "Nurseries and primary schools within the district and in nearby Business Bay and Al Wasl",
      "Clinics in the district and major hospitals within a short drive (confirm exact distances per building)",
    ],
    amenities: ["Dubai Mall and Souk Al Bahar", "Boulevard dining", "Parks and fountain promenade", "Gyms and pools in most buildings"],
    lifestyle: "Urban and cosmopolitan. Evenings revolve around the Boulevard and the Fountain; weekends fill with visitors.",
    pros: ["Iconic address with deep tenant demand", "Metro and mall access on foot", "Wide choice of towers and finishes"],
    drawbacks: ["Higher entry prices than most of Dubai", "Event-day traffic and crowds", "Service charges are on the higher side"],
    bestFor: ["Investors seeking a prime address", "Professionals who want to be central", "Buyers who value brand and location"],
    related: ["business-bay", "sheikh-zayed-road", "dubai-creek-harbour"],
  },
  "dubai-marina": {
    lat: 25.0805,
    lng: 55.1403,
    metaDescription:
      "Dubai Marina guide: waterfront apartments, JBR and Marina Walk, metro and tram, schools, yields, pros and drawbacks, with live listings and new launches.",
    overview:
      "Dubai Marina is a high-rise waterfront district around a man-made canal, with a long promenade, restaurants and direct access to the beach at JBR. It is a mature rental market popular with young professionals and families who want an active neighbourhood.",
    propertyTypes: ["Studios to three-bedroom apartments", "Penthouses", "Waterfront and marina-view units"],
    transport: [
      "Sobha Realty (formerly Dubai Marina) and DMCC (formerly JLT) metro stations on the Red Line",
      "Dubai Tram along the Marina and JBR",
      "Sheikh Zayed Road within a few minutes (estimate, traffic dependent)",
    ],
    schoolsHealth: ["Nurseries and schools across Marina, JLT and Dubai Media City", "Medical centres in the district; larger hospitals a short drive away"],
    amenities: ["Marina Walk and Marina Mall", "JBR beach and The Walk", "Yacht clubs", "Parks and running routes"],
    lifestyle: "Waterfront and social. Cafés and restaurants line the promenade; the beach is a short walk or tram ride.",
    pros: ["Established rental demand", "Beach and promenade lifestyle", "Good metro and tram links"],
    drawbacks: ["Evening and weekend traffic around the Marina", "Some older towers need upgrades", "Construction noise near new developments"],
    bestFor: ["Renters and investors targeting professionals", "Buyers who like waterfront living"],
    related: ["palm-jumeirah", "jvc", "sheikh-zayed-road"],
  },
  "palm-jumeirah": {
    lat: 25.1124,
    lng: 55.139,
    metaDescription:
      "Palm Jumeirah property guide: beachfront villas, apartments and branded residences, access, schools, lifestyle, pros and drawbacks, and current opportunities.",
    overview:
      "Palm Jumeirah is the world-famous man-made island, with beachfront villas on the fronds, apartment buildings on the trunk and a growing set of branded residences. It is Dubai's most recognisable luxury address.",
    propertyTypes: ["Frond villas", "Apartments on the trunk and crescent", "Branded residences and penthouses"],
    transport: [
      "Palm Monorail connecting the trunk to the Gateway and Atlantis stations",
      "Single main access road to the mainland, which can queue at peak times (estimate)",
      "Close to Al Sufouh and Sheikh Zayed Road",
    ],
    schoolsHealth: ["Schools and nurseries on the island and in nearby Al Sufouh and Dubai Marina", "Medical centres on the island"],
    amenities: ["Private beaches and clubs", "Nakheel Mall and Atlantis", "Hotels and beach dining", "Boardwalk along the trunk"],
    lifestyle: "Resort-like. Many residents live on the beach and rarely need to leave.",
    pros: ["Beachfront and sea-view homes", "Strong global brand", "Limited supply on the island itself"],
    drawbacks: ["Premium pricing", "Single main access road at peak times", "Higher maintenance costs for villas"],
    bestFor: ["Luxury buyers", "Long-horizon investors", "Families who want beach access"],
    related: ["dubai-marina", "downtown-dubai", "business-bay"],
  },
  "business-bay": {
    lat: 25.185,
    lng: 55.265,
    metaDescription:
      "Business Bay guide: canal-side apartments minutes from Downtown, metro, offices, restaurants, pros and drawbacks, plus current listings and new launches.",
    overview:
      "Business Bay is a central mixed-use district beside the Dubai Canal and a few minutes from Downtown. It mixes offices, apartments and hotels, and appeals to professionals who want to live close to work.",
    propertyTypes: ["Studios and one-bedroom apartments", "Two and three bedroom apartments", "Serviced residences"],
    transport: ["Business Bay Metro Station on the Red Line", "Close to Sheikh Zayed Road and Al Khail Road", "Short drive to Downtown (estimate)"],
    schoolsHealth: ["Nurseries nearby; primary and secondary schools in neighbouring Al Wasl, Al Quoz and Downtown", "Clinics within the district"],
    amenities: ["Canal promenade", "Cafés and restaurants", "Office towers", "Gyms and pools in most buildings"],
    lifestyle: "Urban, active and professional. The canal walk is the social centre.",
    pros: ["Central location for the price", "Canal and skyline views", "Good rental demand from professionals"],
    drawbacks: ["Ongoing construction in places", "Traffic at peak hours", "Fewer family amenities than master communities"],
    bestFor: ["Young professionals", "Investors seeking central rental demand"],
    related: ["downtown-dubai", "sheikh-zayed-road", "dubai-creek-harbour"],
  },
  "dubai-hills-estate": {
    lat: 25.103,
    lng: 55.242,
    metaDescription:
      "Dubai Hills Estate guide: villas, townhouses and apartments around a championship golf course, Dubai Hills Mall, schools, pros and drawbacks, and launches.",
    overview:
      "Dubai Hills Estate is a master-planned community around an 18-hole golf course, with parks, a mall, schools and a mix of apartments, townhouses and villas. It suits families who want green space close to the city.",
    propertyTypes: ["Apartments", "Townhouses", "Villas and mansions"],
    transport: ["Road access via Al Khail Road and Umm Suqeim Road", "Metro is not on-site; most residents drive (estimate: 20 to 25 minutes to Downtown outside peak)"],
    schoolsHealth: ["Schools and nurseries within the community", "A hospital and clinics on site or close by (confirm for the specific phase)"],
    amenities: ["Dubai Hills Mall", "Golf course and clubhouse", "Parks and cycling tracks", "Family-friendly cafés"],
    lifestyle: "Suburban and green. Residents walk, cycle and use the parks daily.",
    pros: ["Green and family-friendly", "Schools and retail inside the community", "Strong end-user demand"],
    drawbacks: ["Car-dependent", "Premium over older villa communities", "Peak-hour traffic on main roads"],
    bestFor: ["Families", "Owner-occupiers", "Buyers who want a master-planned address"],
    related: ["jvc", "dubai-creek-harbour", "downtown-dubai"],
  },
  jvc: {
    lat: 25.06,
    lng: 55.209,
    metaDescription:
      "Jumeirah Village Circle (JVC) guide: affordable apartments and townhouses, rental yields, parks, schools, pros and drawbacks, and new off-plan launches.",
    overview:
      "Jumeirah Village Circle is a large, circular community in the middle of New Dubai with a broad mix of apartments and townhouses at more accessible prices. It is popular with first-time buyers and rental investors.",
    propertyTypes: ["Studios and one to three bedroom apartments", "Townhouses and villas", "Serviced apartments"],
    transport: ["Road access to Al Khail Road and Sheikh Mohammed Bin Zayed Road", "No metro on site (estimate: 20 to 30 minutes to Marina or Downtown, traffic dependent)"],
    schoolsHealth: ["Nurseries and schools in and around the community", "Clinics in the district; hospitals a short drive away"],
    amenities: ["Community parks", "Supermarkets and cafés", "Sports facilities"],
    lifestyle: "Quiet, residential and growing. Many residents are young families and first-time owners.",
    pros: ["Lower entry prices", "Steady rental demand", "Large amount of new supply to choose from"],
    drawbacks: ["Construction in many pockets", "Car-dependent", "Quality varies between buildings"],
    bestFor: ["First-time buyers", "Rental investors on a budget"],
    related: ["dubai-hills-estate", "dubai-marina", "business-bay"],
  },
  "dubai-creek-harbour": {
    lat: 25.2,
    lng: 55.345,
    metaDescription:
      "Dubai Creek Harbour guide: waterfront masterplan facing the Ras Al Khor wildlife sanctuary, towers, parks, access, pros and drawbacks, plus new launches.",
    overview:
      "Dubai Creek Harbour is a waterfront masterplan beside Ras Al Khor Wildlife Sanctuary, planned around parks, a marina and a landmark observation tower. It is still maturing, with new phases launching regularly.",
    propertyTypes: ["Apartments", "Townhouses", "Waterfront residences"],
    transport: ["Road links to Ras Al Khor Road and Al Khail Road", "Planned metro connection (check current status)", "Close to Downtown (estimate: 10 to 15 minutes outside peak)"],
    schoolsHealth: ["Schools and nurseries planned within the masterplan and available nearby", "Check phase-by-phase availability"],
    amenities: ["Creek-side promenade", "Parks and cycling routes", "Marina and retail", "Wildlife sanctuary views"],
    lifestyle: "Calm, green and waterfront, with an unfinished edge as phases complete.",
    pros: ["Waterfront with skyline views", "Close to Downtown", "Strong developer masterplan"],
    drawbacks: ["Still under development in places", "Amenities are phased", "Limited public transport today"],
    bestFor: ["Buyers who want waterfront and space", "Long-term investors comfortable with a growing area"],
    related: ["downtown-dubai", "business-bay", "dubai-hills-estate"],
  },
  "sheikh-zayed-road": {
    lat: 25.22,
    lng: 55.28,
    metaDescription:
      "Sheikh Zayed Road property guide: landmark towers, offices and metro-connected living along Dubai's business spine, with pros, drawbacks and current listings.",
    overview:
      "Sheikh Zayed Road is Dubai's business spine, lined with landmark towers, offices and hotels, with metro stops along its length. SWK's own office is here, on the 25th Floor, Al Saqr Building.",
    propertyTypes: ["Apartments in towers", "Serviced residences", "Commercial offices"],
    transport: ["Multiple Red Line metro stations along the road", "Direct highway links to Downtown, Marina and Abu Dhabi"],
    schoolsHealth: ["Schools in surrounding Al Wasl, Al Quoz and Satwa", "Hospitals and clinics within a short drive"],
    amenities: ["Restaurants and hotels", "Malls close by", "Business services"],
    lifestyle: "Fast and commercial. Better for working life than for quiet, family evenings.",
    pros: ["Central, metro-connected and visible", "Commercial and residential in one corridor"],
    drawbacks: ["Traffic noise and congestion", "Fewer green spaces"],
    bestFor: ["Business owners", "Investors in offices and small units"],
    related: ["business-bay", "downtown-dubai", "dubai-marina"],
  },
  "palm-jebel-ali": {
    lat: 25.0024,
    lng: 54.9912,
    metaDescription:
      "Palm Jebel Ali guide: Nakheel's 16-frond beachfront villa masterplan, payment plans, connectivity, trade-offs, and handover horizon.",
    overview:
      "Palm Jebel Ali spans 16 beachfront fronds off Dubai's southern coast, roughly twice Palm Jumeirah's footprint, with private-beach villa fronds, coastal plots, and planned resort hotels.",
    propertyTypes: ["5 to 7 bedroom beachfront frond villas", "Custom coastal villa plots", "Planned crescent resort apartments"],
    transport: ["Direct access onto Sheikh Zayed Road (E11) toward Abu Dhabi and Dubai South", "Roughly 25 to 35 minutes to Dubai Marina and Al Maktoum International Airport"],
    schoolsHealth: ["Community schools and clinics planned across the trunk and crescent", "Existing international schools within 20 minutes in Jebel Ali, Al Furjan, and Dubai South"],
    amenities: ["110 km of planned coastline", "Private sandy beach per frond", "Beach clubs, marinas, and hotels", "Coastal cycling tracks"],
    lifestyle: "Low-density beachfront villa living suited to buyers planning on a five- to ten-year hold.",
    pros: ["True private-beach supply", "Lower early-phase AED/sq ft than Palm Jumeirah", "Directly linked to Dubai's southern airport and port expansion"],
    drawbacks: ["Multi-year construction timeline across phases", "Farther south than Downtown Dubai and DIFC"],
    bestFor: ["Beachfront villa buyers", "Long-term coastal land investors"],
    related: ["palm-jumeirah", "dubai-south", "emaar-beachfront"],
  },
  "damac-lagoons": {
    lat: 25.0086,
    lng: 55.2389,
    metaDescription:
      "DAMAC Lagoons guide: lagoon townhouses and villas off Hessa Street, clusters, schools, handovers, and honest trade-offs.",
    overview:
      "DAMAC Lagoons groups townhouse and villa clusters — Santorini, Costa Brava, Nice, Venice, Portofino, and Morocco — around swimmable artificial lagoons directly opposite DAMAC Hills.",
    propertyTypes: ["3 to 5 bedroom townhouses", "5 to 7 bedroom lagoon-facing villas"],
    transport: ["Access via Hessa Street and Emirates Road (E611)", "Roughly 25 minutes to Dubai Marina and Mall of the Emirates outside peak traffic"],
    schoolsHealth: ["Jebel Ali School and South View School in adjacent DAMAC Hills and Remraam", "Saudi German and Aster clinics within 10–15 minutes"],
    amenities: ["Swimmable lagoons and sandy beaches", "Waterfront clubhouses and cinema", "Community parks and family retail"],
    lifestyle: "Suburban family villa district built around weekend water amenities and townhouse value.",
    pros: ["Generous bedroom counts per dirham", "Distinct lagoon setting for families", "Steady tenant demand from surrounding school catchments"],
    drawbacks: ["Car-dependent location", "Rolling handovers across multiple clusters can create short-term rental competition"],
    bestFor: ["Growing families", "Medium-term townhouse buyers"],
    related: ["tilal-al-ghaf", "dubailand", "dubai-hills-estate"],
  },
  "emaar-beachfront": {
    lat: 25.0912,
    lng: 55.1381,
    metaDescription:
      "Emaar Beachfront guide: gated private-beach towers inside Dubai Harbour, sea views, rental yields, service charges, and trade-offs.",
    overview:
      "Emaar Beachfront is a gated residential island inside Dubai Harbour sitting between Palm Jumeirah and Dubai Marina, with 1.5 km of resident-only beach and direct yacht-marina access.",
    propertyTypes: ["1 to 4 bedroom sea-view apartments", "Podium townhouses", "Full-floor penthouses"],
    transport: ["Dedicated bridge onto Sheikh Zayed Road", "Minutes to Dubai Marina, Palm Jumeirah, and Dubai Harbour Cruise Terminal"],
    schoolsHealth: ["Nurseries on the island and in neighbouring Dubai Marina and Al Sufouh", "Clinics and hospitals within 10–15 minutes"],
    amenities: ["1.5 km private gated beach", "Dubai Harbour Yacht Club", "Infinity pools facing Palm Jumeirah", "Waterfront promenade and dining"],
    lifestyle: "Private beach access paired with quick highway links into Marina and Sheikh Zayed Road.",
    pros: ["Resident-only sandy beach", "Strong seasonal and executive rental demand", "High Emaar resale liquidity"],
    drawbacks: ["High price per square foot", "Ongoing construction on southern plots"],
    bestFor: ["Second-home coastal buyers", "Waterfront rental investors"],
    related: ["dubai-marina", "palm-jumeirah", "bluewaters-island"],
  },
  difc: {
    lat: 25.2115,
    lng: 55.2804,
    metaDescription:
      "DIFC property guide: Gate Village offices, Index Tower, Sky Gardens, corporate leasing, and residential trade-offs.",
    overview:
      "Dubai International Financial Centre (DIFC) is Dubai's common-law financial free zone, packing global banks, law firms, restaurants, and residential high-rises into one walkable district.",
    propertyTypes: ["Executive apartments and loft duplexes", "Grade-A offices and family-office suites", "Branded residences"],
    transport: ["Emirates Towers and Financial Centre Red Line Metro stations", "Immediate Sheikh Zayed Road and Al Mustaqbal Street access", "12–15 minutes to DXB Airport"],
    schoolsHealth: ["Nurseries inside Gate Avenue", "Clinics across DIFC and Downtown within walking distance"],
    amenities: ["Gate Avenue air-conditioned retail walkway", "Fine dining and galleries", "Hotels and private clubs"],
    lifestyle: "Walk-to-work financial district with steady weekday corporate energy and high tenant retention.",
    pros: ["Tightest Grade-A office and executive apartment occupancy in Dubai", "Common-law DIFC jurisdiction", "Two Red Line Metro stations"],
    drawbacks: ["Higher building service charges than neighbouring districts", "No villa inventory"],
    bestFor: ["Finance and legal professionals", "Commercial office investors", "Buyers prioritising walk-to-work liquidity"],
    related: ["downtown-dubai", "sheikh-zayed-road", "business-bay"],
  },
  "mbr-city": {
    lat: 25.1764,
    lng: 55.3082,
    metaDescription:
      "MBR City guide: Sobha Hartland, Azizi Riviera, District One lagoons, schools, net yields, and active off-plan launches.",
    overview:
      "Mohammed Bin Rashid City sits 10 minutes southeast of Downtown Dubai and brings together District One's 7 km crystal lagoon, Sobha Hartland's international schools and towers, and Azizi Riviera.",
    propertyTypes: ["Studios to 3-bedroom waterfront apartments", "Lagoon-front villas", "Modern family townhouses"],
    transport: ["Direct links to Al Khail Road, Ras Al Khor Road, and Meydan Road", "10 to 12 minutes to Downtown Dubai and DIFC outside rush hour"],
    schoolsHealth: ["North London Collegiate School and Hartland International School inside Sobha Hartland", "Clinics in Meydan and nearby Dubai Healthcare City"],
    amenities: ["Crystal swimmable lagoons and cycling loops", "Meydan Racecourse and golf", "Community parks and canal walkways"],
    lifestyle: "Central family and apartment living close to Downtown with more park space and school choice.",
    pros: ["10 minutes from Burj Khalifa", "Two respected international schools on site", "Wide entry range from studios to lagoon villas"],
    drawbacks: ["No Metro station yet", "Active construction in newer eastern sub-districts"],
    bestFor: ["Families wanting central schools", "Apartment buyers comparing Sobha and Azizi"],
    related: ["downtown-dubai", "business-bay", "dubai-creek-harbour"],
  },
  "tilal-al-ghaf": {
    lat: 25.0254,
    lng: 55.2202,
    metaDescription:
      "Tilal Al Ghaf guide: Majid Al Futtaim's lagoon community, Elan, Harmony, Aura villas, Royal Grammar School, and resale values.",
    overview:
      "Built by Majid Al Futtaim around Lagoon Al Ghaf and Royal Grammar School Guildford Dubai, Tilal Al Ghaf is a low-density family villa and townhouse district off Hessa Street.",
    propertyTypes: ["3 and 4 bedroom duplex townhouses", "4 to 6 bedroom villas", "Waterfront lagoon homes"],
    transport: ["Junction of Hessa Street and Sheikh Zayed Bin Hamdan Al Nahyan Street", "20 to 25 minutes to Dubai Marina and Mall of the Emirates"],
    schoolsHealth: ["Royal Grammar School Guildford Dubai inside the gates", "Clinics and pharmacies at Distrikt community retail"],
    amenities: ["Lagoon Al Ghaf sandy beach", "18 km of shaded walking and cycling paths", "Distrikt retail and community parks"],
    lifestyle: "Quiet, owner-occupied family community built around walking paths, parks, and on-site schooling.",
    pros: ["Consistently high build finish and landscaping", "Walkable British school inside the gates", "Strong secondary resale demand"],
    drawbacks: ["High entry price on larger detached villas", "Peak-hour traffic along Hessa Street while road upgrades finish"],
    bestFor: ["End-user families", "Long-term villa buyers"],
    related: ["dubai-hills-estate", "damac-lagoons", "arabian-ranches"],
  },
  "arabian-ranches": {
    lat: 25.0563,
    lng: 55.2634,
    metaDescription:
      "Arabian Ranches Dubai guide: Emaar family villas, golf course, JESS school, plot sizes, and resale liquidity.",
    overview:
      "Arabian Ranches (I, II & III) is Emaar's longest-running suburban villa neighbourhood, known for mature trees, larger garden plots, an on-site golf club, and long-term family residents.",
    propertyTypes: ["3 and 4 bedroom townhouses", "4 to 6 bedroom detached golf and community villas"],
    transport: ["Direct access to Sheikh Mohammed Bin Zayed Road (E311) and Emirates Road (E611)", "20 to 25 minutes to Downtown Dubai and Dubai Marina"],
    schoolsHealth: ["Jumeirah English Speaking School (JESS) and Ranches Primary School on site", "Mediclinic Arabian Ranches inside the gates"],
    amenities: ["Arabian Ranches Golf Club", "Dubai Polo & Equestrian Club", "Community retail souks, tennis courts, and pools"],
    lifestyle: "Settled, quiet suburban neighbourhood where families stay for school years rather than short flips.",
    pros: ["Larger private garden plots than most new launches", "Nearly two decades of resale liquidity", "Schools and clinic inside the community"],
    drawbacks: ["Older Phase I villas often need kitchen and MEP upgrades", "Car required for commuting"],
    bestFor: ["Long-term families", "Buyers prioritising land plot size and maturity"],
    related: ["dubai-hills-estate", "tilal-al-ghaf", "dubailand"],
  },
  "dubai-south": {
    lat: 24.8965,
    lng: 55.1695,
    metaDescription:
      "Dubai South property guide: Al Maktoum International Airport corridor, Azizi Venice, Expo City, Emaar South, and transaction volume.",
    overview:
      "Dubai South is the 145 sq km residential, aviation, and logistics district around Al Maktoum International Airport (DWC) and Expo City — currently Dubai's busiest district by off-plan apartment volume.",
    propertyTypes: ["Crystal lagoon apartments (Azizi Venice)", "Golf townhouses and villas (Emaar South)", "Aviation and logistics offices"],
    transport: ["Direct access to Emirates Road (E611), E311, and Expo 2020 Metro Station", "Adjacent to Al Maktoum International Airport"],
    schoolsHealth: ["GEMS Founders School Dubai South and local nurseries", "Clinics in Expo City and nearby Dubai Investment Park"],
    amenities: ["18-hole Emaar South golf course", "Planned 18 km crystal lagoon and opera district at Azizi Venice", "Expo City parks and offices"],
    lifestyle: "Early-stage urban district anchored by Dubai's AED 128B airport terminal expansion and accessible entry prices.",
    pros: ["Directly next to Al Maktoum Airport expansion", "Lower AED/sq ft entry than central Dubai", "Steady aviation and logistics tenant pool"],
    drawbacks: ["Longer drive to Downtown and older northern areas", "Community retail and leisure still rolling out"],
    bestFor: ["Medium- to long-term capital growth buyers", "Aviation, logistics, and Expo City professionals"],
    related: ["palm-jebel-ali", "dubailand", "al-furjan"],
  },
  "al-furjan": {
    lat: 25.0267,
    lng: 55.1456,
    metaDescription:
      "Al Furjan Dubai guide: Nakheel villas, Murooj Al Furjan, Route 2020 Metro apartments, schools, yields, and trade-offs.",
    overview:
      "Al Furjan is a mature Nakheel master community between Sheikh Zayed Road and E311, combining independent Quortaj and Murooj villas with Metro-walkable mid-rise apartments.",
    propertyTypes: ["Independent 4 and 5 bedroom villas", "3 and 4 bedroom townhouses", "Metro-adjacent studios to 3-bedroom apartments"],
    transport: ["Al Furjan Metro Station on the Route 2020 Red Line", "Minutes to Ibn Battuta Mall, Dubai Marina, and Jebel Ali Free Zone"],
    schoolsHealth: ["The Arbor School and Arcadia Global School on site", "Mediclinic Ibn Battuta and neighbourhood clinics nearby"],
    amenities: ["Al Furjan Pavilion and Al Furjan West retail centres", "Sports club, pools, and cycling tracks"],
    lifestyle: "Practical, well-connected family neighbourhood with direct Dubai Metro and highway links.",
    pros: ["Unusual mix of family villas and Metro access", "Reliable rental demand from Marina and JAFZA commuters", "Solid net apartment yields"],
    drawbacks: ["Build quality varies across independent third-party apartment plots", "Busy junctions at peak commute times"],
    bestFor: ["Families wanting Metro-linked villas", "Yield-focused apartment buyers"],
    related: ["jlt", "dubai-marina", "dubai-south"],
  },
  jlt: {
    lat: 25.0704,
    lng: 55.1422,
    metaDescription:
      "JLT (Jumeirah Lake Towers) guide: DMCC lakefront apartments, Danube Diamondz, freehold offices, two Metro stops, and yields.",
    overview:
      "Jumeirah Lake Towers (JLT) sits directly across Sheikh Zayed Road from Dubai Marina, laid out in 26 mixed-use clusters around lakes, parks, and the DMCC business free zone.",
    propertyTypes: ["Studios to 4-bedroom lakefront apartments", "DMCC freehold offices and ground-floor retail"],
    transport: ["DMCC and Sobha Realty Red Line Metro stations", "Immediate Sheikh Zayed Road ramps and footbridge to Dubai Marina"],
    schoolsHealth: ["Nurseries across clusters; schools in nearby Meadows, Springs, and Emirates Hills", "Armada Medical Centre and cluster clinics"],
    amenities: ["JLT Park and lakeside jogging tracks", "Hundreds of independent cafés and restaurants", "Pet-friendly walkways"],
    lifestyle: "Walkable live-work neighbourhood popular for everyday dining value and direct Red Line Metro access.",
    pros: ["Larger floor plates and lower AED/sq ft than Dubai Marina", "Two Red Line Metro stations", "Active DMCC corporate tenant pool"],
    drawbacks: ["Internal cluster loops slow down at rush hour", "Maintenance quality varies sharply between older and newer towers"],
    bestFor: ["Young professionals and SMEs", "Investors targeting steady residential or office yields"],
    related: ["dubai-marina", "al-furjan", "sheikh-zayed-road"],
  },
  "bluewaters-island": {
    lat: 25.0796,
    lng: 55.1225,
    metaDescription:
      "Bluewaters Island guide: Meraas low-rise sea-view apartments, Ain Dubai, JBR footbridge, yields, and trade-offs.",
    overview:
      "Linked directly to Sheikh Zayed Road and connected by pedestrian bridge to JBR Beach, Bluewaters Island pairs fixed low-rise seafront supply with coastal dining and hospitality.",
    propertyTypes: ["1 to 4 bedroom low-rise apartments", "Coastal townhouses and penthouses"],
    transport: ["Dedicated highway bridge onto Sheikh Zayed Road", "Footbridge directly onto JBR Beach and Dubai Tram"],
    schoolsHealth: ["Nurseries and schools within 10 minutes in Dubai Marina and JLT", "Clinics across JBR and Marina"],
    amenities: ["Waterfront boardwalk and Ain Dubai plaza", "Banyan Tree resort and beach clubs", "Seafront cafés and boutiques"],
    lifestyle: "Calm, pedestrian low-rise coastal neighbourhood steps away from JBR's buzz.",
    pros: ["Fixed island plot count with no room for overbuilding", "Walkable seafront setting", "Strong resale values and seasonal rental rates"],
    drawbacks: ["High price per square foot", "Weekend visitor traffic around parking ramps"],
    bestFor: ["Coastal lifestyle buyers", "Long-term scarcity-focused investors"],
    related: ["emaar-beachfront", "dubai-marina", "palm-jumeirah"],
  },
  "dubai-islands": {
    lat: 25.3012,
    lng: 55.3095,
    metaDescription:
      "Dubai Islands guide: Nakheel's five-island coastline, Imtiaz Sea Cliff, Ellington The Meriva, beaches, and early-cycle pricing.",
    overview:
      "Dubai Islands is Nakheel's five-island coastal masterplan off northern Dubai, combining 20+ km of beaches, marinas, and mid-rise freehold launches from Nakheel, Imtiaz, Ellington, and Azizi.",
    propertyTypes: ["1 to 4 bedroom beachfront and marina apartments", "Waterfront duplexes and resort villas"],
    transport: ["Infinity Bridge direct link toward Sheikh Zayed Road, DIFC, and Downtown Dubai", "15 to 20 minutes to DXB International Airport"],
    schoolsHealth: ["Schools and hospitals in nearby Deira, Al Garhoud, and Dubai Healthcare City", "Planned island clinics"],
    amenities: ["Blue Flag public and resort beaches", "Souk Al Marfa and planned coastal malls", "Golf courses, marinas, and Rixos resorts"],
    lifestyle: "Emerging low-rise beach district offering seafront entry pricing below Palm Jumeirah and Emaar Beachfront.",
    pros: ["Competitive coastal AED/sq ft vs southern beaches", "Fast Infinity Bridge run to DXB and Downtown", "Strong developer mix (Nakheel, Imtiaz, Ellington, Azizi)"],
    drawbacks: ["Early-to-mid masterplan construction phase", "Retail and beach clubs opening in stages"],
    bestFor: ["Early-cycle coastal buyers", "Investors looking for beach-walkable apartments"],
    related: ["dubai-creek-harbour", "palm-jumeirah", "emaar-beachfront"],
  },
  dubailand: {
    lat: 25.0852,
    lng: 55.3446,
    metaDescription:
      "Dubailand & DLRC property guide: Emaar The Oasis, DAMAC Islands, Sobha Sanctuary, Imtiaz KORE, Azizi Milan, schools, and yields.",
    overview:
      "Dubailand stretches along Sheikh Mohammed Bin Zayed Road (E311) and Emirates Road (E611), combining high-yield apartment hubs in DLRC with Dubai's largest new villa and lagoon masterplans — including Emaar The Oasis, Sobha Sanctuary, DAMAC Islands, and Azizi Milan.",
    propertyTypes: ["Studios to 2-bedroom apartments in DLRC and City of Arabia", "3 to 5 bedroom lagoon townhouses", "5 to 7 bedroom waterfront villas"],
    transport: ["Direct highway access onto E311, E611, and Al Ain Road (E66)", "18 to 25 minutes to Downtown Dubai and DXB Airport outside rush hour"],
    schoolsHealth: ["GEMS FirstPoint, The Aquila School, and Academic City universities nearby", "Fakeeh University Hospital and clinics in Silicon Oasis within 10–15 minutes"],
    amenities: ["Crystal lagoon masterplans (The Oasis, DAMAC Islands, Sobha Sanctuary)", "Global Village and IMG Worlds", "Community parks, mosques, and supermarkets in DLRC"],
    lifestyle: "Value-driven suburban growth belt serving both yield-focused apartment investors and space-seeking families.",
    pros: ["Accessible studio/1BR pricing in DLRC with strong yields", "Major Tier-1 villa masterplans from Emaar, Sobha, DAMAC, Aldar, and Imtiaz", "Strong family school and university catchment"],
    drawbacks: ["No direct Dubai Metro link yet (car-dependent)", "Large active launch pipeline means choosing developer quality matters"],
    bestFor: ["High-yield studio & 1BR investors", "Families upgrading to new villas and townhouses"],
    related: ["damac-lagoons", "arabian-ranches", "dubai-south"],
  },
}

export const communityGuides: CommunityGuide[] = communities.flatMap((c) => {
  const base = G[c.id]
  if (!base) return []
  return [
    {
      slug: c.id,
      name: c.name,
      image: c.image,
      thumb: c.thumb,
      blurb: c.blurb,
      tagline: c.blurb,
      ...base,
      connectivity: base.transport,
      nearbySchoolsHealthcare: base.schoolsHealth,
      coordinates: { lat: base.lat, lng: base.lng },
      considerations: base.drawbacks,
    },
  ]
})

export const getCommunity = (slug: string) => communityGuides.find((c) => c.slug === slug)
export const getCommunityGuide = getCommunity

/** Link to a community guide, falling back to the communities index when no guide exists yet. */
export const communityHref = (slug: string) =>
  communityGuides.some((c) => c.slug === slug) ? `/communities/${slug}` : "/communities"
