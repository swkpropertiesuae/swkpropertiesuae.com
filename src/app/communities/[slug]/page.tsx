import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight, Check, Minus } from "lucide-react";
import { communityGuides, getCommunityGuide } from "@/lib/communities";
import { getListingsByCommunity } from "@/lib/listings";
import { projects } from "@/lib/developers";
import { PropertyCard } from "@/components/site/property-card";
import { EnquiryForm } from "@/components/site/enquiry-form";
import { JsonLd } from "@/components/seo/json-ld";
import { breadcrumbLd, buildMeta, placeLd } from "@/lib/seo";
import { SITE } from "@/lib/swk";
import { MapEmbed } from "@/components/site/map-embed";
import { AvenloPageHeader } from "@/components/avenlo/page-header";
import { BracketLink } from "@/components/avenlo/bracket-button";
import { SectionEyebrow, SplitHeading } from "@/components/avenlo/motion";

export function generateStaticParams() {
  return communityGuides.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const comm = getCommunityGuide(slug);
  if (!comm) {
    return buildMeta({
      title: "Community Not Found",
      description: "Explore Dubai community guides with SWK Properties.",
      path: "/communities",
      noIndex: true,
    });
  }

  return buildMeta({
    title: `${comm.name} Guide | Homes & Pros/Cons`,
    description:
      comm.metaDescription ||
      `${comm.blurb} Transport, schools, yields & trade-offs in ${comm.name} — SWK Properties (ORN ${SITE.reraOrn}).`,
    path: `/communities/${comm.slug}`,
    image: comm.image,
    keywords: [
      comm.name,
      `${comm.name} properties for sale`,
      `${comm.name} apartments for rent`,
      `living in ${comm.name}`,
    ],
  });
}

function matchesCommunityProject(projectCommunity: string, commName: string, commSlug: string): boolean {
  const pc = projectCommunity.toLowerCase().trim();
  const cn = commName.toLowerCase().trim();
  // Never match generic city-only placeholders ("Dubai" / "UAE") against specific districts
  if (!pc || pc === "dubai" || pc === "uae" || pc === "united arab emirates") return false;
  if (pc.includes(cn)) return true;
  const slugWords = commSlug.replace(/-/g, " ");
  if (slugWords.length >= 4 && pc.includes(slugWords)) return true;
  if (commSlug === "jvc" && /\bjvc\b|jumeirah village circle/i.test(pc)) return true;
  if (commSlug === "jlt" && /\bjlt\b|jumeirah lakes? towers/i.test(pc)) return true;
  if (commSlug === "mbr-city" && /\bmbr\b|meydan|mohammed bin rashid|hartland/i.test(pc)) return true;
  if (commSlug === "sheikh-zayed-road" && /sheikh zayed|\bszr\b/i.test(pc)) return true;
  if (commSlug === "dubailand" && /dubailand|\bdlrc\b|city of arabia|athlon|the oasis/i.test(pc)) return true;
  if (commSlug === "dubai-south" && /dubai south|emaar south|expo/i.test(pc)) return true;
  return false;
}

export default async function CommunityDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const comm = getCommunityGuide(slug);
  if (!comm) notFound();

  const commListings = getListingsByCommunity(comm.slug);
  const commProjects = projects
    .filter((p) => matchesCommunityProject(p.community, comm.name, comm.slug))
    .slice(0, 6);

  return (
    <div className="bg-transparent">
      <JsonLd
        data={[
          breadcrumbLd([
            { name: "Home", path: "/" },
            { name: "Communities", path: "/communities" },
            { name: comm.name, path: `/communities/${comm.slug}` },
          ]),
          placeLd({
            name: comm.name,
            description: comm.overview,
            slug: comm.slug,
            lat: comm.lat,
            lng: comm.lng,
            image: comm.image,
          }),
        ]}
      />

      <AvenloPageHeader
        eyebrow="DUBAI COMMUNITY GUIDE"
        title={comm.name}
        lead={comm.blurb}
        breadcrumb={[
          { label: "Home", href: "/" },
          { label: "Communities", href: "/communities" },
          { label: comm.name },
        ]}
        actions={
          <>
            <BracketLink href={`/properties?community=${comm.slug}`} variant="light" size="md">
              Browse {comm.name} Listings
            </BracketLink>
            <BracketLink href="#enquire" variant="light" size="md">
              Speak to Area Specialist
            </BracketLink>
          </>
        }
      />

      <section className="mx-auto max-w-[1260px] px-4 py-12 sm:px-8">
        <div className="overflow-hidden rounded-2xl bg-[#eef4f9]">
          <img
            src={comm.image}
            alt={comm.name}
            className="h-[320px] sm:h-[480px] md:h-[560px] w-full object-cover"
          />
        </div>

        {/* Overview + Lifestyle */}
        <div className="mt-12 grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-5">
            <SectionEyebrow>NEIGHBOURHOOD OVERVIEW</SectionEyebrow>
            <h2 className="text-3xl font-medium tracking-[-0.035em] text-[#0e1925]">
              Living &amp; investing in {comm.name}
            </h2>
            <p className="text-[16px] leading-[1.7] text-[#334155]">{comm.overview}</p>
            <p className="text-sm leading-relaxed text-[#4a5768]">
              <strong className="font-medium text-[#0e1925]">Lifestyle:</strong> {comm.lifestyle}
            </p>
          </div>

          <div className="lg:col-span-5 rounded-2xl border border-white/80 bg-white/88 backdrop-blur-xl shadow-[0_14px_40px_rgba(12,56,96,0.08)] p-6 sm:p-8 space-y-5">
            <div>
              <h3 className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#546272]">
                PROPERTY TYPES
              </h3>
              <ul className="mt-3 space-y-2 text-sm text-[#0e1925]">
                {comm.propertyTypes.map((pt) => (
                  <li key={pt} className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#0e1925]" aria-hidden="true" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="border-t border-black/[0.08] pt-5">
              <h3 className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#546272]">
                BEST SUITED FOR
              </h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {comm.bestFor.map((bf) => (
                  <span
                    key={bf}
                    className="rounded-full border border-black/10 bg-white px-3 py-1.5 text-xs font-medium text-[#0e1925]"
                  >
                    {bf}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Balanced Pros & Practical Trade-offs */}
        <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-white/80 bg-white/88 backdrop-blur-xl shadow-[0_14px_40px_rgba(12,56,96,0.08)] p-7">
            <h2 className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#0f4f78]">
              KEY ADVANTAGES
            </h2>
            <ul className="mt-5 space-y-3 text-sm text-[#0e1925]">
              {comm.pros.map((p) => (
                <li key={p} className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#1c75ab]" aria-hidden="true" />
                  <span>{p}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-white/80 bg-white/88 backdrop-blur-xl shadow-[0_14px_40px_rgba(12,56,96,0.08)] p-7">
            <h2 className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#546272]">
              PRACTICAL CONSIDERATIONS
            </h2>
            <ul className="mt-5 space-y-3 text-sm text-[#4a5768]">
              {comm.drawbacks.map((d) => (
                <li key={d} className="flex items-start gap-2.5">
                  <Minus className="mt-0.5 h-4 w-4 shrink-0 text-[#546272]" aria-hidden="true" />
                  <span>{d}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Transport, Schools & Amenities */}
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
          {[
            { title: "Connectivity & Transport", list: comm.transport },
            { title: "Schools & Healthcare", list: comm.schoolsHealth },
            { title: "District Amenities", list: comm.amenities },
          ].map((box) => (
            <div
              key={box.title}
              className="rounded-2xl border border-white/80 bg-white/88 backdrop-blur-xl shadow-[0_16px_44px_rgba(12,56,96,0.08)] p-6"
            >
              <h3 className="text-base font-medium text-[#0e1925]">{box.title}</h3>
              <ul className="mt-4 space-y-2.5 text-xs leading-relaxed text-[#4a5768]">
                {box.list.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#1c75ab]" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-10">
          <MapEmbed lat={comm.lat} lng={comm.lng} zoom={13} title={`${comm.name}, Dubai`} />
        </div>
      </section>

      {commListings.length > 0 ? (
        <section className="border-t border-white/60 bg-white/24 backdrop-blur-[2px] py-16">
          <div className="mx-auto max-w-[1260px] px-4 sm:px-8">
            <SectionEyebrow>ON OUR BOOKS</SectionEyebrow>
            <SplitHeading
              primary={`Properties in ${comm.name}`}
              muted="available now"
              size="md"
              inline
              className="mt-4"
            />
            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {commListings.map((l) => (
                <PropertyCard key={l.slug} listing={l} />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {commProjects.length > 0 ? (
        <section className="mx-auto max-w-[1260px] px-4 py-16 sm:px-8">
          <SectionEyebrow>OFF-PLAN LAUNCHES</SectionEyebrow>
          <SplitHeading
            primary="New launches in & around"
            muted={comm.name}
            size="md"
            inline
            className="mt-4"
          />
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {commProjects.map((p) => (
              <Link
                key={p.slug}
                href={`/off-plan/${p.slug}`}
                className="group overflow-hidden rounded-2xl border border-white/80 bg-white/88 backdrop-blur-xl shadow-[0_16px_44px_rgba(12,56,96,0.08)] hover:border-black/20"
              >
                <div className="aspect-[16/10] w-full overflow-hidden bg-[#e4ecf3]">
                  <img
                    src={p.image}
                    alt={p.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <div className="p-5 flex items-center justify-between gap-2">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.16em] text-[#546272]">
                      {p.developer}
                    </p>
                    <h3 className="mt-1 text-lg font-medium text-[#0e1925]">{p.name}</h3>
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-[#546272] group-hover:text-[#0e1925]" />
                </div>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      <section id="enquire" className="scroll-mt-28 mx-auto max-w-4xl px-4 py-16 sm:px-8">
        <EnquiryForm
          context="advisory"
          community={comm.name}
          heading={`Speak to our ${comm.name} specialist`}
          subheading="Get building-by-building comparable prices, Mollak service charges, and upcoming launch allocations."
        />
      </section>
    </div>
  );
}
