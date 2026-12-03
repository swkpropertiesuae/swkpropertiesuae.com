/**
 * Natural-language property search parsed locally in the browser (no external call).
 */
import communitiesJson from "@/data/communities.json";

interface SmartSearchResult {
  params: Record<string, string>;
  chips: string[];
}

const COMMUNITY_ALIASES: Record<string, string[]> = {
  "downtown-dubai": ["downtown dubai", "downtown", "burj khalifa", "dubai mall"],
  "dubai-marina": ["dubai marina", "jbr", "jumeirah beach residence"],
  "palm-jumeirah": ["palm jumeirah", "the palm"],
  "business-bay": ["business bay"],
  "dubai-hills-estate": ["dubai hills estate", "dubai hills", "hills estate"],
  jvc: ["jvc", "jumeirah village circle"],
  "dubai-creek-harbour": ["dubai creek harbour", "creek harbour", "creek harbor"],
  "sheikh-zayed-road": ["sheikh zayed road", "sheikh zayed", "szr"],
  "palm-jebel-ali": ["palm jebel ali", "jebel ali"],
  "damac-lagoons": ["damac lagoons", "lagoons"],
  "emaar-beachfront": ["emaar beachfront"],
  difc: ["difc"],
  "mbr-city": ["mbr city", "mbr", "meydan", "sobha hartland"],
  "tilal-al-ghaf": ["tilal al ghaf", "tilal"],
  "arabian-ranches": ["arabian ranches", "ranches"],
  "dubai-south": ["dubai south", "expo city", "dwc"],
  "al-furjan": ["al furjan", "furjan"],
  jlt: ["jlt", "jumeirah lake towers", "jumeirah lake"],
  "bluewaters-island": ["bluewaters island", "bluewaters"],
  "dubai-islands": ["dubai islands", "deira islands"],
  dubailand: ["dubailand", "dubai land", "dlrc", "the oasis", "damac islands"],
};

const TYPES: [RegExp, string][] = [
  [/\bpenthouses?\b/, "Penthouse"],
  [/\btown\s?houses?\b/, "Townhouse"],
  [/\bduplex(es)?\b/, "Duplex"],
  [/\bvillas?\b/, "Villa"],
  [/\b(offices?|commercial)\b/, "Office"],
  [/\b(apartments?|flats?|condos?)\b/, "Apartment"],
];

function escapeRe(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function parseAmount(num: string, unit: string | undefined): number {
  const n = Number(num.replace(/,/g, ""));
  if (!Number.isFinite(n)) return NaN;
  const u = (unit || "").toLowerCase();
  if (u.startsWith("m")) return n * 1_000_000;
  if (u === "k" || u.startsWith("th")) return n * 1_000;
  if (u.startsWith("b")) return n * 1_000_000_000;
  // "under 3.2" means AED 3.2M; "under 600" means AED 600K; "under 850000" is literal AED.
  if (n <= 50) return n * 1_000_000;
  if (n < 1000) return n * 1_000;
  return n;
}

export function parseSmartQuery(raw: string): SmartSearchResult {
  const text = ` ${raw.toLowerCase().replace(/\s+/g, " ").slice(0, 300)} `;
  const params: Record<string, string> = {};
  const chips: string[] = [];

  if (/\b(rent|rental|lease|leasing|to let)\b/.test(text) && !/\b(?:yield|airbnb|rental income)\b/.test(text)) {
    params.purpose = "rent";
    chips.push("For rent");
  } else if (/\b(off[-\s]?plan|new launch|under construction|payment plan|post[-\s]?handover|1% monthly)\b/.test(text)) {
    params.purpose = "off-plan";
    chips.push("Off-plan");
  } else if (/\b(ready|move[-\s]?in|vacant|secondary|resale)\b/.test(text)) {
    params.completion = "Ready";
    chips.push("Ready to move in");
  }

  if (/\bpost[-\s]?handover\b/.test(text)) {
    params.plan = "post-handover";
    chips.push("Post-handover plan");
  }

  for (const [re, type] of TYPES) {
    if (re.test(text)) {
      params.type = type;
      chips.push(type);
      break;
    }
  }

  if (/\bstudios?\b/.test(text)) {
    params.beds = "0";
    chips.push("Studio");
  } else {
    const words: Record<string, number> = { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6 };
    const m = text.match(/\b(\d{1,2}|zero|one|two|three|four|five|six)\s*[-\s]?(?:\+\s*)?(?:bed(?:room)?s?|br|bhk|b\/r)\b/);
    if (m) {
      const n = words[m[1]] ?? Number(m[1]);
      if (n === 0) {
        params.beds = "0";
        chips.push("Studio");
      } else {
        params.beds = String(Math.min(4, n));
        chips.push(n >= 4 ? "4+ bedrooms" : `${n} bedroom${n === 1 ? "" : "s"}`);
      }
    }
  }

  // Budget — supports both word prefixes ("under 2M") and symbols ("< 2M", "<= 1.5M").
  const budget = text.match(
    /(?:\b(?:under|below|less than|up to|upto|max(?:imum)?|budget(?: of)?|within)\b|<=?)\s*(?:aed|dhs?|dirhams?)?\s*([\d.,]+)\s*(m(?:illion|n)?|k|thousand|b(?:n|illion)?)?\b/
  );
  if (budget) {
    const amount = parseAmount(budget[1], budget[2]);
    if (Number.isFinite(amount) && amount > 0 && amount <= 1_000_000_000) {
      params.maxPrice = String(Math.round(amount));
      chips.push(
        `Under AED ${amount >= 1_000_000 ? `${+(amount / 1_000_000).toFixed(2)}M` : `${Math.round(amount / 1000)}K`}`
      );
    }
  }

  // Community (longest full word-bounded alias wins)
  let best: { slug: string; len: number } | null = null;
  for (const c of communitiesJson) {
    const names = [c.name.toLowerCase(), ...(COMMUNITY_ALIASES[c.id] || [])];
    for (const n of names) {
      const re = new RegExp(`(?<![a-z0-9])${escapeRe(n)}(?![a-z0-9])`);
      if (re.test(text) && (!best || n.length > best.len)) {
        best = { slug: c.id, len: n.length };
      }
    }
  }
  if (best) {
    params.community = best.slug;
    chips.push(communitiesJson.find((c) => c.id === best!.slug)?.name || best.slug);
  }

  if (!params.community) {
    if (/\b(waterfront|sea|beach|beachfront|marina view|canal|water view|seafront|lagoon)\b/.test(text)) {
      params.zone = "coastal";
      chips.push("Waterfront / coastal");
    } else if (/\b(family|garden|green|suburban|golf|park)\b/.test(text)) {
      params.zone = "green-suburban";
      chips.push("Green & family suburbs");
    } else if (/\b(city centre|city center|central|cbd|walkable)\b/.test(text)) {
      params.zone = "central";
      chips.push("Central Dubai");
    }
  }

  if (/\b(airbnb|short[-\s]?term|holiday home|high yield|yield|roi|income)\b/.test(text)) {
    params.sort = "yield";
    chips.push("Sorted for rental yield");
  }

  return { params, chips };
}
