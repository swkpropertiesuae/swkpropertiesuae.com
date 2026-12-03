import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight, Check, ShieldCheck } from "lucide-react";
import { formatProjectHeading, getDeveloper, getProject, projects } from "@/lib/developers";
import { EnquiryForm } from "@/components/site/enquiry-form";
import { JsonLd } from "@/components/seo/json-ld";
import { breadcrumbLd, buildMeta, realEstateListingLd } from "@/lib/seo";
import { SITE } from "@/lib/swk";
import { MapEmbed } from "@/components/site/map-embed";
import { YouTubeWalkthrough } from "@/components/site/youtube-walkthrough";
import { WhatsAppIcon } from "@/components/site/whatsapp-icon";
import { AvenloPageHeader } from "@/components/avenlo/page-header";
import { BracketLink } from "@/components/avenlo/bracket-button";
import { SectionEyebrow, SplitHeading } from "@/components/avenlo/motion";
import { ListingDisclaimer } from "@/components/site/listing-disclaimer";

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) {
    return buildMeta({
      title: "Off-Plan Project Not Found",
      description: "Browse UAE off-plan developments with SWK Properties.",
      path: "/off-plan",
      noIndex: true,
    });
  }

  const heading = formatProjectHeading(project.name, project.developer);

  return buildMeta({
    title: `${heading} — ${project.community}`,
    description: `${project.summary} Floor plans, payment schedule & escrow checks via SWK Properties (ORN ${SITE.reraOrn}).`,
    path: `/off-plan/${project.slug}`,
    image: project.images?.[0] || project.image || "/og-default.jpg",
    keywords: [
      project.name,
      `${project.name} ${project.developer}`,
      `${project.name} payment plan`,
      `${project.community} off-plan`,
      project.developer,
    ],
  });
}

export default async function OffPlanProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  const dev = getDeveloper(project.developerSlug);
  const heading = formatProjectHeading(project.name, project.developer);
  const isDubai = project.emirate === "Dubai";
  const heroImage = project.images?.[0] || project.image || "/og-default.jpg";
  const regBadge = isDubai
    ? "Escrow Registered (Dubai Law 8/2007)"
    : project.emirate === "Abu Dhabi"
      ? "Abu Dhabi DMT / ADM Regulated Escrow"
      : `${project.emirate} Off-Plan Escrow Verified`;

  const dueDiligencePoints = isDubai
    ? [
        "Confirm the RERA project registration number and official project-specific escrow bank IBAN before paying a booking deposit.",
        "Compare net usable floor area, exposure/orientation, and projected Mollak service charges per sq ft.",
        "Review payment milestones, 4% DLD Oqood fee, and approx. AED 4,000–5,500 developer admin charges (0% buyer commission, no trustee fee, and no mortgage registration fee at booking).",
        "Benchmark build quality against delivered handovers from the same developer rather than showroom finishes alone.",
      ]
    : [
        `Confirm official ${project.emirate} land-authority registration and project-specific escrow bank account before transfer.`,
        "Compare net usable floor area, orientation, and projected community service charges per sq ft.",
        `Review full developer payment milestones, ${project.emirate} off-plan registration fees, approx. AED 4,000–5,500 developer admin fees (no mortgage registration or trustee fees at booking), and SPA resale thresholds.`,
        "Benchmark build quality against delivered communities by the same developer.",
      ];

  const relatedProjects = projects
    .filter(
      (p) =>
        p.slug !== project.slug &&
        (p.developerSlug === project.developerSlug || p.community === project.community),
    )
    .slice(0, 3);

  const waMessage = encodeURIComponent(
    `Hello SWK Properties, please share the brochure, floor plans, payment schedule, and live unit availability for ${heading} in ${project.community}.`,
  );

  return (
    <div className="bg-transparent">
      <JsonLd
        data={[
          breadcrumbLd([
            { name: "Home", path: "/" },
            { name: "Off-Plan Projects", path: "/off-plan" },
            { name: project.developer, path: `/developers/${project.developerSlug}` },
            { name: project.name, path: `/off-plan/${project.slug}` },
          ]),
          realEstateListingLd({
            name: heading,
            description: project.summary,
            path: `/off-plan/${project.slug}`,
            images: project.images?.length ? project.images : [heroImage],
            purpose: "off-plan",
            community: project.community,
            emirate: project.emirate,
            amenities: project.tags,
          }),
        ]}
      />

      <AvenloPageHeader
        eyebrow={`${project.developer} · ${project.community}`}
        title={project.name}
        lead={project.summary}
        breadcrumb={[
          { label: "Home", href: "/" },
          { label: "Off-Plan", href: "/off-plan" },
          { label: project.developer, href: `/developers/${project.developerSlug}` },
          { label: project.name },
        ]}
        meta={
          <>
            <span>{project.collection}</span>
            <span className="text-[#c8d3de]">·</span>
            <span>0% Buyer Commission (Primary Release)</span>
            <span className="text-[#c8d3de]">·</span>
            <span>{regBadge}</span>
          </>
        }
        actions={
          <>
            <BracketLink href="#enquire" variant="light" size="md">
              Request Floor Plans
            </BracketLink>
            <BracketLink href="/calculators" variant="light" size="md">
              Calculate Payment
            </BracketLink>
          </>
        }
      />

      {/* Full-Width Architectural Render */}
      <section className="mx-auto max-w-[1260px] px-4 py-12 sm:px-8">
        <div className="relative overflow-hidden rounded-2xl bg-[#eef4f9]">
          <img
            src={heroImage}
            alt={`${heading} architectural render`}
            className="h-[340px] sm:h-[520px] md:h-[600px] w-full object-cover"
          />
          <span className="absolute bottom-4 left-4 rounded-full bg-[#0e1925]/82 px-3.5 py-1.5 text-[11px] font-medium text-white backdrop-blur-md">
            Developer Render · Exact specifications governed by official SPA
          </span>
        </div>

        {/* 4-Column Quick Facts */}
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[
            { label: "Master Developer", value: project.developer },
            { label: "District / Corridor", value: project.community },
            { label: "Collection", value: project.collection },
            { label: "Buyer Commission", value: "0% (Developer-Paid)" },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-white/80 bg-white/86 backdrop-blur-xl shadow-[0_14px_40px_rgba(12,56,96,0.08)] p-5"
            >
              <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#546272]">
                {stat.label}
              </p>
              <p className="mt-2 text-base sm:text-lg font-medium tracking-[-0.02em] text-[#0e1925]">
                {stat.value}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Project Brief, 3D Walkthrough Film (if available), Checklist & Sticky Form */}
      <section className="mx-auto max-w-[1260px] px-4 py-10 sm:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 items-start">
          <div className="lg:col-span-7 space-y-8">
            <div>
              <SectionEyebrow>DEVELOPMENT BRIEF</SectionEyebrow>
              <h2 className="mt-4 text-3xl sm:text-4xl font-medium tracking-[-0.035em] text-[#0e1925]">
                What to verify before reserving at {project.name}
              </h2>
              <p className="mt-4 text-[16px] leading-[1.7] text-[#334155]">{project.blurb}</p>

              <div className="mt-6 flex flex-wrap gap-2">
                {project.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-black/10 bg-[#f4f8fb] px-3.5 py-1.5 text-xs font-medium text-[#0e1925]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {project.video ? (
              <YouTubeWalkthrough
                videoId={project.video}
                title={`${heading} — Official 3D Walkthrough`}
                poster={heroImage}
              />
            ) : null}

            <div className="rounded-2xl border border-white/80 bg-white/86 backdrop-blur-xl shadow-[0_14px_40px_rgba(12,56,96,0.08)] p-6 sm:p-8">
              <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#546272]">
                PRE-BOOKING DUE DILIGENCE CHECKLIST
              </p>
              <ul className="mt-5 space-y-3.5 text-sm text-[#334155]">
                {dueDiligencePoints.map((pt) => (
                  <li key={pt} className="flex items-start gap-3">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#1c75ab]" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>

            <ListingDisclaimer variant="off-plan" />

            {dev ? (
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/80 bg-white/90 backdrop-blur-xl shadow-[0_18px_48px_rgba(12,56,96,0.09)] p-6">
                <div className="flex items-center gap-4">
                  {dev.logo ? (
                    <div className="flex h-14 w-24 items-center justify-center rounded-xl bg-[#f4f8fb] p-2.5">
                      <img
                        src={dev.logo}
                        alt={dev.name}
                        className="max-h-9 max-w-full object-contain"
                      />
                    </div>
                  ) : null}
                  <div>
                    <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#546272]">
                      MASTER DEVELOPER
                    </p>
                    <p className="mt-0.5 text-lg font-medium text-[#0e1925]">{dev.name}</p>
                    <p className="text-xs text-[#4a5768]">
                      {dev.emirate} · {dev.knownFor}
                    </p>
                  </div>
                </div>
                <Link
                  href={`/developers/${dev.slug}`}
                  className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.14em] text-[#0e1925] underline underline-offset-4 hover:text-[#1c75ab]"
                >
                  <span>Developer Profile</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            ) : null}

            <MapEmbed
              query={`${project.community}, UAE`}
              zoom={13}
              title={`${project.name} — ${project.community}`}
            />
          </div>

          <div id="enquire" className="scroll-mt-28 lg:col-span-5 lg:sticky lg:top-28 space-y-5">
            <EnquiryForm
              context="brochure"
              heading={`Request ${project.name} price sheet`}
              subheading="Get current developer stock, floor plans, payment schedule, and escrow account confirmation."
              propertyTitle={heading}
              community={project.community}
              developer={project.developer}
              compact
            />

            <div className="rounded-2xl border border-white/80 bg-white/88 backdrop-blur-xl shadow-[0_14px_40px_rgba(12,56,96,0.08)] p-5 text-xs text-[#4a5768] space-y-3">
              <div className="flex items-center gap-2 font-medium text-[#0e1925]">
                <ShieldCheck className="h-4 w-4 text-[#1c75ab]" />
                <span>Direct Developer Desk · RERA ORN {SITE.reraOrn}</span>
              </div>
              <a
                href={`${SITE.salesWhatsappUrl}?text=${waMessage}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0e1925] px-5 py-3 text-xs font-medium uppercase tracking-[0.14em] text-white hover:bg-[#1c75ab]"
              >
                <WhatsAppIcon className="h-4 w-4 text-[#60c6f4]" />
                <span>WhatsApp for Live Availability</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Related Releases */}
      {relatedProjects.length > 0 ? (
        <section className="border-t border-white/60 bg-white/24 backdrop-blur-[2px] py-16">
          <div className="mx-auto max-w-[1260px] px-4 sm:px-8">
            <SectionEyebrow>RELATED RELEASES</SectionEyebrow>
            <SplitHeading
              primary="Compare neighbouring"
              muted="developer launches"
              size="md"
              inline
              className="mt-4"
            />
            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
              {relatedProjects.map((rel) => (
                <Link
                  key={rel.slug}
                  href={`/off-plan/${rel.slug}`}
                  className="group overflow-hidden rounded-2xl border border-white/80 bg-white/88 backdrop-blur-xl shadow-[0_16px_44px_rgba(12,56,96,0.08)] transition-all hover:border-black/20"
                >
                  <div className="aspect-[16/10] w-full overflow-hidden bg-[#e4ecf3]">
                    <img
                      src={rel.image}
                      alt={rel.name}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-5">
                    <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#546272]">
                      {rel.developer} · {rel.community}
                    </p>
                    <h3 className="mt-2 text-xl font-medium tracking-[-0.025em] text-[#0e1925]">
                      {rel.name}
                    </h3>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </div>
  );
}
