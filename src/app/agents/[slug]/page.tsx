import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Check, Mail, Phone, ShieldCheck } from "lucide-react";
import { SITE, team } from "@/lib/swk";
import { getListingsByAgent } from "@/lib/listings";
import { buildMetadata, breadcrumbSchema, personLd } from "@/lib/seo";
import { JsonLd } from "@/components/seo/json-ld";
import { PropertyCard } from "@/components/site/property-card";
import { EnquiryForm } from "@/components/site/enquiry-form";
import { WhatsAppIcon } from "@/components/site/whatsapp-icon";
import { AvenloPageHeader } from "@/components/avenlo/page-header";
import { BracketLink } from "@/components/avenlo/bracket-button";
import { SectionEyebrow, SplitHeading } from "@/components/avenlo/motion";

const AGENT_COMMUNITIES: Record<string, string[]> = {
  "mohammad-haseeb": ["Downtown Dubai", "Dubai Hills Estate", "Dubai South", "Palm Jumeirah"],
  "mohammed-islam": ["Dubai Islands", "Downtown Dubai", "Yas Island", "Al Marjan Island"],
  "issaadi-chahrazed": ["Palm Jumeirah", "Dubai Marina", "Downtown Dubai", "Business Bay"],
  "talha-shabbir": ["Dubai Creek Harbour", "Dubai Hills Estate", "MBR City", "Dubai South"],
  "fareed-choudhary": ["Dubai Hills Estate", "Masaar Sharjah", "JVC", "Business Bay"],
  saifullah: ["Dubai South", "Al Jaddaf", "Dubailand", "Business Bay"],
  "mohammad-umar": ["Dubailand", "Dubai Islands", "Al Furjan", "Umm Al Quwain"],
  "sanket-katariya": ["JVC", "DLRC", "Dubai Silicon Oasis", "Dubai South"],
  "mohd-shahid-khan": ["Sheikh Zayed Road", "Downtown Dubai", "Business Bay"],
};

const OPERATIONS_DESK_SCOPE = [
  "RERA Form A, Form B, and Form F paperwork review prior to trustee appointment",
  "Developer NOC, Oqood registration, and DLD escrow transfer coordination",
  "Handover snagging checklists, DEWA activation, and Ejari tenancy filing",
  "Direct client routing across Nakheel, Sobha, Emaar, Binghatti, DAMAC, Danube, Imtiaz & Azizi",
];

export function generateStaticParams() {
  return team.map((m) => ({ slug: m.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const member = team.find((m) => m.slug === slug);
  if (!member) {
    return buildMetadata({
      title: "Advisor Not Found",
      description: "Meet SWK Properties Dubai real estate advisors.",
      path: "/agents",
      noIndex: true,
    });
  }
  return buildMetadata({
    title: `${member.name} | Dubai Property Advisor`,
    description: `Speak directly with ${member.name}, ${member.role} at SWK Properties Dubai (RERA ORN ${SITE.reraOrn}). Languages: ${member.allLanguages.join(", ")}.`,
    path: `/agents/${member.slug}`,
    ogImage: member.photo,
  });
}

export default async function AgentProfilePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const member = team.find((m) => m.slug === slug);
  if (!member) notFound();

  const assigned = getListingsByAgent(member.slug);
  const areas = AGENT_COMMUNITIES[member.slug] ?? ["Dubai", "Sheikh Zayed Road"];

  return (
    <div className="bg-transparent">
      <JsonLd
        data={[
          personLd({
            slug: member.slug,
            name: member.name,
            role: member.role,
            description: member.bio,
            image: member.photo,
            languages: member.allLanguages,
            telephone: member.phoneDisplay,
            brn: member.brn,
            sameAs: member.bayutUrl ? [member.bayutUrl] : undefined,
            specialties: [...member.specialties, ...areas],
          }),
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Advisors", path: "/agents" },
            { name: member.name, path: `/agents/${member.slug}` },
          ]),
        ]}
      />

      <AvenloPageHeader
        eyebrow={member.role}
        title={member.name}
        compact
        breadcrumb={[
          { label: "Home", href: "/" },
          { label: "Advisors", href: "/agents" },
          { label: member.name },
        ]}
        meta={
          <>
            <span>{member.experienceYears}</span>
            <span className="text-[#c8d3de]">·</span>
            <span>
              {member.languages.join(", ")}
              {member.addonLanguages.length > 0
                ? ` · Add-on: ${member.addonLanguages.join(", ")}`
                : ""}
            </span>
            {member.brn ? (
              <>
                <span className="text-[#c8d3de]">·</span>
                <span>RERA BRN {member.brn}</span>
              </>
            ) : null}
            {member.bayutUrl ? (
              <>
                <span className="text-[#c8d3de]">·</span>
                <a href={member.bayutUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-[#0e1925]">
                  Bayut TruBroker profile
                </a>
              </>
            ) : null}
          </>
        }
      />

      {/* 2-Column Studio Portrait + Editorial Dossier */}
      <section className="mx-auto max-w-[1260px] px-4 py-14 sm:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 items-start">
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-2xl border border-black/[0.06] bg-[#eef4f9]">
              <img
                src={member.photo}
                alt={member.name}
                className="aspect-[4/5] w-full object-cover object-top"
              />
            </div>
          </div>

          <div className="lg:col-span-7 space-y-8">
            <div>
              <SectionEyebrow>ABOUT</SectionEyebrow>
              <h2 className="mt-3 text-2xl font-medium tracking-[-0.025em] text-[#0e1925]">
                Advisory Background &amp; Desk Focus
              </h2>
              <p data-speakable className="mt-3 text-[17px] leading-[1.7] text-[#253649]">
                {member.bio}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 border-y border-black/[0.08] py-7">
              <div>
                <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#526071]">
                  CORE SPECIALTIES
                </h3>
                <ul className="mt-3.5 space-y-2.5 text-sm text-[#0e1925]">
                  {member.specialties.map((s) => (
                    <li key={s} className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#156ea1]" aria-hidden="true" />
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#526071]">
                  FOCUS DEVELOPERS &amp; AREAS
                </h3>
                <div className="mt-3.5 flex flex-wrap gap-1.5">
                  {member.topDevelopers.map((dev) => (
                    <span
                      key={dev}
                      className="rounded-full border border-black/10 bg-[#f4f8fb] px-3 py-1 text-xs font-medium text-[#0e1925]"
                    >
                      {dev}
                    </span>
                  ))}
                </div>
                <p className="mt-4 text-xs text-[#475569]">
                  Corridors: <strong className="font-medium text-[#0e1925]">{areas.join(" · ")}</strong>
                </p>
              </div>
            </div>

            {/* Language Skills */}
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#526071] mr-1">
                Languages:
              </span>
              {member.languages.map((lang) => (
                <span
                  key={lang}
                  className="rounded-full border border-black/10 bg-white px-3 py-1 font-medium text-[#0e1925]"
                >
                  {lang}
                </span>
              ))}
              {member.addonLanguages.map((lang) => (
                <span
                  key={lang}
                  className="rounded-full border border-[#156ea1]/30 bg-[#2a92ce]/10 px-3 py-1 font-medium text-[#156ea1]"
                >
                  + {lang} (Add-on)
                </span>
              ))}
            </div>

            {/* Direct Contact Strip */}
            <div className="flex flex-wrap items-center gap-5">
              <BracketLink href="#enquire" variant="light" size="md">
                Book a Call
              </BracketLink>
              <a
                href={`tel:${member.phoneRaw}`}
                className="inline-flex items-center gap-2 text-sm font-medium text-[#0e1925] hover:text-[#156ea1]"
              >
                <Phone className="h-4 w-4" aria-hidden="true" />
                <span>{member.phoneDisplay}</span>
              </a>
              <a
                href={`${member.whatsappUrl}?text=${encodeURIComponent(
                  `Hello ${member.name}, I would like to discuss Dubai property advisory with SWK Properties.`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-[#156ea1]/30 bg-[#2a92ce]/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#156ea1] transition-colors hover:bg-[#156ea1] hover:text-white"
              >
                <WhatsAppIcon className="h-3.5 w-3.5" />
                <span>WhatsApp</span>
              </a>
              <a
                href={`mailto:${SITE.email}`}
                className="inline-flex items-center gap-2 text-sm text-[#44515f] hover:text-[#0e1925]"
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
                <span>{SITE.email}</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Assigned Listings OR Operations & Conveyancing Desk Summary */}
      <section className="border-y border-white/60 bg-white/24 backdrop-blur-[2px] py-16">
        <div className="mx-auto max-w-[1260px] px-4 sm:px-8">
          {assigned.length > 0 ? (
            <>
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <SectionEyebrow>CURRENTLY ON OUR BOOKS</SectionEyebrow>
                  <SplitHeading
                    primary="Active listings"
                    muted={`advised by ${member.name.split(" ")[0]}`}
                    size="md"
                    inline
                    className="mt-4"
                  />
                </div>
                <Link
                  href="/properties"
                  className="text-xs font-medium uppercase tracking-[0.14em] text-[#0e1925] underline underline-offset-4 hover:text-[#156ea1]"
                >
                  All Properties →
                </Link>
              </div>
              <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
                {assigned.slice(0, 3).map((item) => (
                  <PropertyCard key={item.slug} listing={item} />
                ))}
              </div>
            </>
          ) : (
            <div className="rounded-3xl border border-white/80 bg-white/88 p-8 sm:p-10 shadow-[0_16px_44px_rgba(12,56,96,0.08)]">
              <div className="flex flex-wrap items-start justify-between gap-6">
                <div className="max-w-2xl">
                  <SectionEyebrow>OPERATIONS &amp; CONVEYANCING DESK</SectionEyebrow>
                  <h2 className="mt-3 text-2xl sm:text-3xl font-medium tracking-[-0.03em] text-[#0e1925]">
                    Transaction coordination across every SWK mandate
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-[#44515f]">
                    Rather than holding individual residential listings, {member.name} oversees brokerage compliance, transfer documentation, and developer coordination across our Sheikh Zayed Road office.
                  </p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <BracketLink href="/properties" variant="light" size="sm">
                    Browse Ready Homes
                  </BracketLink>
                  <BracketLink href="/off-plan" variant="light" size="sm">
                    Explore Off-Plan
                  </BracketLink>
                </div>
              </div>
              <ul className="mt-7 grid grid-cols-1 gap-3.5 border-t border-black/[0.08] pt-6 sm:grid-cols-2 text-sm text-[#0e1925]">
                {OPERATIONS_DESK_SCOPE.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#156ea1]" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>

      <section id="enquire" className="mx-auto max-w-4xl px-4 py-16 sm:px-8">
        <EnquiryForm
          context="advisory"
          agentSlug={member.slug}
          agentName={member.name}
          heading={`Message ${member.name} directly`}
          subheading="Your brief is routed directly to this advisor at our Sheikh Zayed Road desk."
        />
      </section>
    </div>
  );
}
