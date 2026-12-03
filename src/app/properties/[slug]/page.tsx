import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LISTINGS, getListingBySlug, isPermitVerified, permitLabel } from "@/lib/listings";
import { communityHref } from "@/lib/communities";
import { PropertyDetailClient } from "@/components/site/property-detail-client";
import { JsonLd } from "@/components/seo/json-ld";
import { breadcrumbLd, buildMeta, realEstateListingLd } from "@/lib/seo";
import { SITE } from "@/lib/swk";

export function generateStaticParams() {
  return LISTINGS.map((item) => ({ slug: item.slug }));
}

function inferListingEmirate(community: string): string {
  if (/abu dhabi|saadiyat|yas island|reem/i.test(community)) return "Abu Dhabi";
  if (/sharjah|aljada/i.test(community)) return "Sharjah";
  if (/marjan|ras al khaimah/i.test(community)) return "Ras Al Khaimah";
  if (/siniya|umm al quwain/i.test(community)) return "Umm Al Quwain";
  return "Dubai";
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const listing = getListingBySlug(slug);
  if (!listing) {
    return buildMeta({
      title: "Property Not Found",
      description: "Browse Dubai real estate listings with SWK Properties.",
      path: "/properties",
      noIndex: true,
    });
  }

  const priceCompact =
    listing.priceAed >= 1_000_000
      ? `AED ${(listing.priceAed / 1_000_000).toFixed(2).replace(/\.?0+$/, "")}M`
      : `AED ${Math.round(listing.priceAed / 1000)}K`;
  const permitNote = permitLabel(listing) ? ` · ${permitLabel(listing)}` : "";

  return buildMeta({
    title: `${listing.title} — ${listing.community}`,
    description: `${listing.subtitle}. Guide ${priceCompact}${listing.purpose === "rent" ? "/yr" : ""} · Ref ${listing.reference}${permitNote} · RERA ORN ${SITE.reraOrn}.`,
    // Listings remain noindex until official Trakheesi permits are verified & published.
    noindex: !isPermitVerified(listing),
    path: `/properties/${listing.slug}`,
    image: listing.images?.[0] || "/og-default.jpg",
    keywords: [
      listing.title,
      listing.community,
      listing.building,
      listing.developer,
      `Dubai ${listing.propertyType} for ${listing.purpose}`,
    ],
  });
}

export default async function PropertyDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const listing = getListingBySlug(slug);
  if (!listing) notFound();

  const similarListings = LISTINGS.filter(
    (item) =>
      item.slug !== listing.slug &&
      (item.communitySlug === listing.communitySlug || item.purpose === listing.purpose),
  ).slice(0, 3);

  const emirateRegion = inferListingEmirate(listing.community);

  const listingLd = realEstateListingLd({
    name: listing.title,
    description: listing.subtitle,
    path: `/properties/${listing.slug}`,
    images: listing.images || [],
    priceAed: listing.priceAed,
    purpose: listing.purpose,
    propertyType: listing.propertyType,
    community: listing.community,
    emirate: emirateRegion,
    bedrooms: listing.propertyType === "Office" ? undefined : listing.bedrooms,
    bathrooms: listing.bathrooms,
    areaSqFt: listing.areaSqFt,
    lat: listing.lat,
    lng: listing.lng,
    amenities: listing.amenities,
    petFriendly: listing.petPolicy === "Pet-friendly",
    datePosted: listing.listedAt,
  });

  return (
    <>
      <JsonLd
        data={[
          breadcrumbLd([
            { name: "Home", path: "/" },
            { name: "Properties", path: "/properties" },
            { name: listing.community, path: communityHref(listing.communitySlug) },
            { name: listing.title, path: `/properties/${listing.slug}` },
          ]),
          listingLd,
        ]}
      />
      <PropertyDetailClient listing={listing} similarListings={similarListings} />
    </>
  );
}
