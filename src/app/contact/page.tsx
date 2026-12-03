import type { Metadata } from "next";
import Link from "next/link";
import { Clock, Mail, MapPin, Phone, ShieldCheck } from "lucide-react";
import { deskContact, SITE } from "@/lib/swk";
import { LISTINGS } from "@/lib/listings";
import { buildMetadata, breadcrumbSchema, webPageLd } from "@/lib/seo";
import { JsonLd } from "@/components/seo/json-ld";
import { EnquiryForm } from "@/components/site/enquiry-form";
import { MapEmbed } from "@/components/site/map-embed";
import { WhatsAppIcon } from "@/components/site/whatsapp-icon";
import { SocialIconRow } from "@/components/site/social-links";
import { AvenloPageHeader } from "@/components/avenlo/page-header";

const PAGE_DESCRIPTION =
  "Visit SWK Properties at 25th Floor, Al Saqr Building, Sheikh Zayed Road, Dubai. Sales: +971 55 155 4680. Leasing & general: +971 56 433 0448.";

export const metadata: Metadata = buildMetadata({
  title: "Contact SWK Properties — Sheikh Zayed Road, Dubai",
  description: PAGE_DESCRIPTION,
  path: "/contact",
  keywords: [
    "Contact SWK Properties Dubai",
    "Al Saqr Building real estate office",
    "Sheikh Zayed Road property broker phone",
    "SWK Properties consultation",
  ],
});

const CORRIDOR_TIMES = [
  { destination: "DIFC Gate Village & Financial Centre Metro", time: "4 mins" },
  { destination: "Downtown Dubai & Burj Khalifa", time: "8 mins" },
  { destination: "Dubai International Airport (DXB)", time: "14 mins" },
  { destination: "Dubai Hills Estate & MBR City", time: "16 mins" },
  { destination: "Palm Jumeirah & Dubai Marina", time: "18 mins" },
];

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ shortlist?: string; subject?: string }>;
}) {
  const sp = await searchParams;
  const shortlistSlugs = (sp.shortlist || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 6);

  const matchedShortlist = shortlistSlugs
    .map((slug) => LISTINGS.find((l) => l.slug === slug))
    .filter((l): l is (typeof LISTINGS)[number] => Boolean(l));

  const initialMessage =
    matchedShortlist.length > 0
      ? `I would like availability, DLD comparables, and viewing options for my shortlisted properties:\n${matchedShortlist
          .map(
            (l) =>
              `• ${l.title} (${l.community} · AED ${l.priceAed.toLocaleString("en-AE")}${l.purpose === "rent" ? "/yr" : ""})`
          )
          .join("\n")}`
      : undefined;

  return (
    <div className="bg-transparent">
      <JsonLd
        id="ld-contact"
        data={[
          webPageLd({
            name: "Contact SWK Properties — Sheikh Zayed Road, Dubai",
            description: PAGE_DESCRIPTION,
            path: "/contact",
            type: "ContactPage",
          }),
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Contact SWK", path: "/contact" },
          ]),
        ]}
      />

      <AvenloPageHeader
        eyebrow="GET IN TOUCH · SHEIKH ZAYED ROAD"
        title="Tell us what you"
        italic="are looking for"
        lead="Whether comparing off-plan launches across Nakheel, Sobha, Emaar, Binghatti, DAMAC, Danube, Imtiaz & Azizi, buying a ready home, arranging a lease, or securing office space, speak directly with our 25th-floor Dubai desk."
        breadcrumb={[
          { label: "Home", href: "/" },
          { label: "Contact" },
        ]}
        meta={
          <Link
            href="/ar/contact"
            hrefLang="ar-AE"
            className="font-medium text-[#156ea1] underline underline-offset-4 hover:text-[#0e1925]"
          >
            تواصل معنا بالعربية (العربية)
          </Link>
        }
      />

      {/* 2-Column Contact Split: Left Office & Map + Right Form */}
      <section className="mx-auto max-w-[1260px] px-4 py-16 sm:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 items-start">
          {/* Left Column: THE OFFICE Card + Office Photo + Map */}
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-2xl border border-white/85 bg-white/90 backdrop-blur-xl shadow-[0_14px_40px_rgba(12,56,96,0.08)] p-7 sm:p-8 space-y-6">
              <h2 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#526071]">
                DUBAI OFFICE &amp; DIRECT DESKS
              </h2>

              <div className="space-y-4 text-sm text-[#3a4756]">
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#0e1925]" aria-hidden="true" />
                  <div>
                    <p className="font-medium text-[#0e1925]">25th Floor, Al Saqr Building</p>
                    <p className="mt-0.5 leading-relaxed">{SITE.address.full}</p>
                  </div>
                </div>

                {(["sales", "general"] as const).map((k) => {
                  const d = deskContact(k);
                  return (
                    <div key={k} className="flex items-start gap-3">
                      <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#0e1925]" aria-hidden="true" />
                      <div>
                        <p className="text-[11px] uppercase tracking-[0.14em] text-[#526071]">
                          {d.label} · <span className="normal-case tracking-normal">{d.scope}</span>
                        </p>
                        <div className="mt-0.5 flex flex-wrap items-center gap-2">
                          <a href={`tel:${d.phoneRaw}`} className="font-medium text-[#0e1925] hover:underline">
                            {d.phone}
                          </a>
                          <span className="text-[#c8d3de]">·</span>
                          <a
                            href={d.whatsappUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-medium text-[#156ea1] hover:underline"
                          >
                            <WhatsAppIcon className="h-3.5 w-3.5" />
                            WhatsApp
                          </a>
                        </div>
                      </div>
                    </div>
                  );
                })}

                <div className="flex items-start gap-3">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#0e1925]" aria-hidden="true" />
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.14em] text-[#526071]">
                      UK &amp; International Advisory · <span className="normal-case tracking-normal">Mohammed Islam (Rex)</span>
                    </p>
                    <div className="mt-0.5 flex flex-wrap items-center gap-2">
                      <a href={`tel:${SITE.ukAdvisoryPhoneRaw}`} className="font-medium text-[#0e1925] hover:underline">
                        {SITE.ukAdvisoryPhone}
                      </a>
                      <span className="text-[#c8d3de]">·</span>
                      <a
                        href={SITE.ukAdvisoryWhatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-medium text-[#156ea1] hover:underline"
                      >
                        <WhatsAppIcon className="h-3.5 w-3.5" />
                        WhatsApp
                      </a>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Mail className="h-4 w-4 shrink-0 text-[#0e1925]" aria-hidden="true" />
                  <a
                    href={`mailto:${SITE.email}`}
                    className="font-medium text-[#0e1925] hover:underline"
                  >
                    {SITE.email}
                  </a>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#0e1925]" aria-hidden="true" />
                  <div>
                    <p>{SITE.hours.weekdays}</p>
                    <p>{SITE.hours.saturday}</p>
                    <p className="text-[#526071]">{SITE.hours.sunday}</p>
                  </div>
                </div>
              </div>

              <div className="border-t border-black/[0.08] pt-5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#526071]">Follow SWK</p>
                <SocialIconRow
                  className="mt-2.5"
                  buttonClassName="border border-black/10 bg-white text-[#0e1925] hover:border-[#0e1925] hover:bg-[#0e1925] hover:text-[#60c6f4]"
                />
              </div>

              <div className="border-t border-black/[0.08] pt-5 flex items-center gap-2 text-xs text-[#44515f]">
                <ShieldCheck className="h-4 w-4 text-[#156ea1]" aria-hidden="true" />
                <span>
                  <strong className="font-medium text-[#0e1925]">{SITE.legalName}</strong> · RERA ORN {SITE.reraOrn}
                </span>
              </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-white/85 bg-white/90 backdrop-blur-xl shadow-[0_14px_40px_rgba(12,56,96,0.08)]">
              <img
                src="/img/about/contact-reception.webp"
                alt="SWK Properties Private Advisory Suite, 25th Floor, Al Saqr Building"
                loading="lazy"
                className="h-56 w-full object-cover"
              />
              <div className="divide-y divide-black/[0.06] px-5 py-3 text-xs">
                {CORRIDOR_TIMES.map((c) => (
                  <div key={c.destination} className="flex items-center justify-between py-2.5">
                    <span className="text-[#44515f]">{c.destination}</span>
                    <span className="font-mono font-medium text-[#0e1925]">{c.time}</span>
                  </div>
                ))}
              </div>
            </div>

            <MapEmbed
              lat={SITE.geo.lat}
              lng={SITE.geo.lng}
              zoom={15}
              title="SWK Properties — 25th Floor, Al Saqr Building, Sheikh Zayed Road"
            />
          </div>

          {/* Right Column: Enquiry Form */}
          <div className="lg:col-span-7">
            <EnquiryForm
              context={matchedShortlist.length > 0 ? "property" : "general"}
              subject={sp.subject}
              initialMessage={initialMessage}
              heading={
                matchedShortlist.length > 0
                  ? `Enquire on ${matchedShortlist.length} shortlisted propert${matchedShortlist.length === 1 ? "y" : "ies"}`
                  : "Send us an enquiry"
              }
              subheading="Share your brief below. A senior advisor from our Sheikh Zayed Road office replies within 2 hours during Dubai business hours."
              defaultViewingPicker
            />
          </div>
        </div>
      </section>
    </div>
  );
}
