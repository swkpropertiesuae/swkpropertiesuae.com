import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight, Play } from "lucide-react";
import { developers, formatProjectHeading, getDeveloper } from "@/lib/developers";
import { getListingsByDeveloper } from "@/lib/listings";
import { PropertyCard } from "@/components/site/property-card";
import { EnquiryForm } from "@/components/site/enquiry-form";
import { JsonLd } from "@/components/seo/json-ld";
import { breadcrumbLd, buildMeta, developerOrgLd, itemListLd } from "@/lib/seo";
import { SITE } from "@/lib/swk";
import { AvenloPageHeader } from "@/components/avenlo/page-header";
import { BracketLink } from "@/components/avenlo/bracket-button";
import { SectionEyebrow, SplitHeading } from "@/components/avenlo/motion";
import { ListingDisclaimer } from "@/components/site/listing-disclaimer";

export function generateStaticParams() {
  return developers.map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const dev = getDeveloper(slug);
  if (!dev) {
    return buildMeta({
      title: "Developer Not Found",
      description: "Browse UAE real estate developers with SWK Properties.",
      path: "/developers",
      noIndex: true,
    });
  }

  return buildMeta({
    title: `${dev.name} Projects & Payment Plans`,
    description: `Compare off-plan launches, payment plans, and escrow details for ${dev.name} across ${dev.emirate} with RERA-licensed SWK Properties (ORN ${SITE.reraOrn}).`,
    path: `/developers/${dev.slug}`,
    image: dev.projects[0]?.images?.[0] || "/img/hero/banner-developers.webp",
    keywords: [
      dev.name,
      `${dev.name} Dubai projects`,
      `${dev.name} off-plan`,
      `${dev.name} payment plan`,
      ...(dev.flagshipAreas || []),
    ],
  });
}

export default async function DeveloperDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const dev = getDeveloper(slug);
  if (!dev) notFound();

  const devListings = getListingsByDeveloper(dev.slug);

  return (
    <div className="bg-transparent">
      <JsonLd
        data={[
          breadcrumbLd([
            { name: "Home", path: "/" },
            { name: "Developers", path: "/developers" },
            { name: dev.name, path: `/developers/${dev.slug}` },
          ]),
          developerOrgLd({
            name: dev.name,
            description: dev.about,
            path: `/developers/${dev.slug}`,
            logo: dev.logo || undefined,
            sameAs: dev.site || undefined,
            emirate: dev.emirate,
          }),
          ...(dev.projects.length > 0
            ? [
                itemListLd(
                  `${dev.name} Projects`,
                  dev.projects.map((p) => ({
                    name: formatProjectHeading(p.name, dev.name),
                    path: `/off-plan/${p.slug}`,
                  }))
                ),
              ]
            : []),
        ]}
      />

      <AvenloPageHeader
        eyebrow={`${dev.emirate.toUpperCase()} MASTER DEVELOPER`}
        title={dev.name}
        lead={dev.tagline}
        breadcrumb={[
          { label: "Home", href: "/" },
          { label: "Developers", href: "/developers" },
          { label: dev.name },
        ]}
        meta={
          <>
            <span>Direct Allocation Desk · 0% Primary Fee</span>
            <span className="text-[#c8d3de]">·</span>
            <span>HQ: {dev.headquarters}</span>
            {dev.founded ? (
              <>
                <span className="text-[#c8d3de]">·</span>
                <span>Est. {dev.founded}</span>
              </>
            ) : null}
          </>
        }
        actions={
          <>
            <BracketLink href="#enquire" variant="light" size="md">
              Request {dev.name} Inventory
            </BracketLink>
            <BracketLink href="/off-plan" variant="light" size="md">
              All UAE Releases
            </BracketLink>
          </>
        }
      />

      {/* Developer Overview & Metadata Table */}
      <section className="mx-auto max-w-[1260px] px-4 py-16 sm:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 items-start">
          <div className="lg:col-span-7 space-y-5">
            {dev.logo ? (
              <div className="inline-flex h-16 items-center rounded-2xl border border-white/80 bg-white/86 shadow-[0_14px_40px_rgba(12,56,96,0.08)] px-6">
                <img
                  src={dev.logo}
                  alt={dev.name}
                  className="max-h-10 max-w-[180px] object-contain"
                />
              </div>
            ) : null}
            <h2 className="text-3xl font-medium tracking-[-0.03em] text-[#0e1925]">
              About {dev.name}
            </h2>
            <p data-speakable className="text-[16px] leading-[1.7] text-[#3a4756]">
              {dev.about}
            </p>
            <p className="text-sm leading-relaxed text-[#475569]">
              <strong className="font-medium text-[#0e1925]">Known for:</strong> {dev.knownFor}
            </p>
          </div>

          <div className="lg:col-span-5 rounded-2xl border border-white/80 bg-white/86 backdrop-blur-xl shadow-[0_14px_40px_rgba(12,56,96,0.08)] p-6 sm:p-8">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#526071]">
              PROFILE SNAPSHOT
            </h2>
            <dl className="mt-4 divide-y divide-black/[0.08] text-sm">
              {[
                ["Primary Emirate", dev.emirate],
                ["Headquarters", dev.headquarters],
                ["Tracked Releases", `${dev.projects.length} Project${dev.projects.length === 1 ? "" : "s"}`],
                ["Flagship Corridors", dev.flagshipAreas.join(", ") || "Dubai & UAE"],
              ].map(([k, v]) => (
                <div key={k} className="flex items-start justify-between gap-4 py-3.5">
                  <dt className="shrink-0 text-[#526071]">{k}</dt>
                  <dd className="text-right font-medium text-[#0e1925]">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* Active Projects Grid */}
      <section className="border-y border-white/60 bg-white/24 backdrop-blur-[2px] py-16">
        <div className="mx-auto max-w-[1260px] px-4 sm:px-8">
          <SectionEyebrow>{dev.name.toUpperCase()} PORTFOLIO</SectionEyebrow>
          <SplitHeading
            primary="Featured"
            muted="developments"
            size="md"
            inline
            className="mt-4"
          />

          {dev.projects.length > 0 ? (
            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {dev.projects.map((proj) => {
                const heading = formatProjectHeading(proj.name, dev.name);
                return (
                  <Link
                    key={proj.slug}
                    href={`/off-plan/${proj.slug}`}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-white/80 bg-white/88 backdrop-blur-xl shadow-[0_16px_44px_rgba(12,56,96,0.08)] transition-all hover:border-black/20 hover:shadow-[0_20px_50px_rgba(14,25,37,0.08)]"
                  >
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#e4ecf3]">
                      <img
                        src={proj.image}
                        alt={heading}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                      <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-full bg-white/92 px-2.5 py-0.5 text-[10px] font-medium text-[#0e1925]">
                        {proj.video ? (
                          <>
                            <Play className="h-2.5 w-2.5 fill-current text-[#156ea1]" aria-hidden="true" />
                            <span>3D Film + Visual</span>
                          </>
                        ) : (
                          <span>3D Project Visual</span>
                        )}
                      </span>
                    </div>
                    <div className="flex flex-1 flex-col justify-between p-6">
                      <div>
                        <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#526071]">
                          {proj.community} · {proj.collection}
                        </p>
                        <h3 className="mt-2 text-xl font-medium tracking-[-0.025em] text-[#0e1925]">
                          {proj.name}
                        </h3>
                        <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#475569]">
                          {proj.summary}
                        </p>
                      </div>
                      <div className="mt-5 flex items-center justify-end border-t border-black/[0.06] pt-4 text-xs font-medium text-[#0e1925] group-hover:text-[#156ea1]">
                        <span>Inspect Project</span>
                        <ArrowUpRight className="ml-1 h-3.5 w-3.5" aria-hidden="true" />
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="mt-10 rounded-2xl border border-white/80 bg-white/88 p-8 text-center">
              <p className="text-base font-medium text-[#0e1925]">
                Current {dev.name} releases are issued on direct broker allocation.
              </p>
              <p className="mt-2 text-sm text-[#475569]">
                Request the latest unit availability sheet, floor plans, and payment schedule below.
              </p>
              <div className="mt-5">
                <BracketLink href="#enquire" variant="light" size="sm">
                  Request Live Availability
                </BracketLink>
              </div>
            </div>
          )}
          <div className="mt-10">
            <ListingDisclaimer variant="off-plan" />
          </div>
        </div>
      </section>

      {/* Ready / Secondary Listings by This Developer (if any) */}
      {devListings.length > 0 ? (
        <section className="mx-auto max-w-[1260px] px-4 py-16 sm:px-8">
          <SectionEyebrow>ON OUR BOOKS</SectionEyebrow>
          <SplitHeading
            primary={`Residences by ${dev.name}`}
            muted="available now"
            size="md"
            inline
            className="mt-4"
          />
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {devListings.map((l) => (
              <PropertyCard key={l.slug} listing={l} />
            ))}
          </div>
        </section>
      ) : null}

      {/* Developer Allocation Enquiry */}
      <section id="enquire" className="mx-auto max-w-4xl px-4 py-16 sm:px-8">
        <EnquiryForm
          context="investment"
          developer={dev.name}
          heading={`Request ${dev.name} price list & availability`}
          subheading="Receive direct developer floor plans, milestone payment schedules, and DLD escrow details."
        />
      </section>
    </div>
  );
}
