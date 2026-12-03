/**
 * Lightweight set of rental listing slugs so useDeskContact() in the root layout
 * resolves /properties/[slug] desk routing without pulling 230+ KB of listings JSON
 * into the global client bundle.
 */
export const RENT_LISTING_SLUGS = new Set<string>([
  "al-furjan-murooj-4br-townhouse-rent",
  "al-saqr-corridor-fitted-office-sheikh-zayed-road",
  "arabian-ranches-palmera-3br-villa-rent",
  "bluewaters-island-2br-coastal-rent",
  "business-bay-bay-square-retail-showroom-rent",
  "business-bay-peninsula-1br-canal-rent",
  "difc-index-tower-2br-executive-duplex-rent",
  "downtown-boulevard-point-2br-fountain-rent",
  "downtown-emaar-square-grade-a-office-rent",
  "dubai-creek-harbour-creek-horizon-2br-rent",
  "dubai-hills-business-park-headquarters-rent",
  "dubai-hills-park-heights-1br-boulevard-rent",
  "dubai-hills-sidra-4br-villa-park-rent",
  "dubai-marina-pier-commercial-suite-rent",
  "dubai-marina-promenade-2br-waterfront-rent",
  "emaar-beachfront-sunrise-bay-2br-rent",
  "jlt-cluster-r-mag-214-2br-lake-rent",
  "jvc-bloom-towers-studio-modern-rent",
  "jvc-family-townhouse-4br-park-corner-rent",
  "mbr-city-sobha-waves-1br-waterfront-rent",
  "palm-jumeirah-tiara-3br-private-beach-rent",
  "sheikh-zayed-road-emirates-towers-office-rent",
  "sheikh-zayed-road-executive-1br-difc-corridor-rent",
]);
