import type { Metadata } from "next";
import { Clock, Mail, MapPin, Phone, ShieldCheck } from "lucide-react";
import { deskContact, SITE } from "@/lib/swk";
import { buildMetadata, breadcrumbSchema } from "@/lib/seo";
import { JsonLd } from "@/components/seo/json-ld";
import { EnquiryForm } from "@/components/site/enquiry-form";
import { MapEmbed } from "@/components/site/map-embed";
import { WhatsAppIcon } from "@/components/site/whatsapp-icon";
import { SocialIconRow } from "@/components/site/social-links";
import { AvenloPageHeader } from "@/components/avenlo/page-header";

export const metadata: Metadata = buildMetadata({
  title: "Contact SWK Properties — Sheikh Zayed Road, Dubai",
  description:
    "Visit or contact SWK Properties at 25th Floor, Al Saqr Building, Sheikh Zayed Road, Dubai. Sales: +971 55 155 4680. Leasing & general: +971 56 433 0448.",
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

export default function ContactPage() {
  return (
    <div className="bg-transparent">
      <JsonLd
        id="ld-contact-breadcrumb"
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Contact SWK", path: "/contact" },
        ])}
      />

      <AvenloPageHeader
        eyebrow="GET IN TOUCH · SHEIKH ZAYED ROAD"
        title="Tell us what you"
        italic="are looking for"
        lead="Whether comparing premier off-plan launches, buying a ready home, arranging a lease, or securing commercial space, speak directly with our 25th-floor Dubai desk."
        breadcrumb={[
          { label: "Home", href: "/" },
          { label: "Contact" },
        ]}
      />

      {/* Avenlo 2-Column Contact Split: Left #f2efe8 THE OFFICE + Right Crisp Form */}
      <section className="mx-auto max-w-[1260px] px-4 py-16 sm:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 items-start">
          {/* Left Column: THE OFFICE Card + Office Photo + Map */}
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-2xl border border-black/[0.06] bg-[#f2efe8] p-7 sm:p-8 space-y-6">
              <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#7b7d82]">
                THE OFFICE
              </p>

              <div className="space-y-4 text-sm text-[#45484e]">
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#0e1925]" />
                  <div>
                    <p className="font-medium text-[#0e1925]">25th Floor, Al Saqr Building</p>
                    <p className="mt-0.5 leading-relaxed">{SITE.address.full}</p>
                  </div>
                </div>

                {(["sales", "general"] as const).map((k) => {
                  const d = deskContact(k);
                  return (
                    <div key={k} className="flex items-start gap-3">
                      <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#0e1925]" />
                      <div>
                        <p className="text-[11px] uppercase tracking-[0.16em] text-[#7b7d82]">
                          {d.label} · <span className="normal-case tracking-normal">{d.scope}</span>
                        </p>
                        <div className="mt-0.5 flex flex-wrap items-center gap-2">
                          <a href={`tel:${d.phoneRaw}`} className="font-medium text-[#0e1925] hover:underline">
                            {d.phone}
                          </a>
                          <span className="text-[#d8d2c7]">·</span>
                          <a
                            href={d.whatsappUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-medium text-[#8a6a3c] hover:underline"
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
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#0e1925]" />
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.16em] text-[#7b7d82]">
                      UK &amp; International Advisory · <span className="normal-case tracking-normal">Mohammed Islam (Rex)</span>
                    </p>
                    <div className="mt-0.5 flex flex-wrap items-center gap-2">
                      <a href={`tel:${SITE.ukAdvisoryPhoneRaw}`} className="font-medium text-[#0e1925] hover:underline">
                        {SITE.ukAdvisoryPhone}
                      </a>
                      <span className="text-[#d8d2c7]">·</span>
                      <a
                        href={SITE.ukAdvisoryWhatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-medium text-[#8a6a3c] hover:underline"
                      >
                        <WhatsAppIcon className="h-3.5 w-3.5" />
                        WhatsApp
                      </a>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Mail className="h-4 w-4 shrink-0 text-[#0e1925]" />
                  <a
                    href={`mailto:${SITE.email}`}
                    className="font-medium text-[#0e1925] hover:underline"
                  >
                    {SITE.email}
                  </a>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#0e1925]" />
                  <div>
                    <p>{SITE.hours.weekdays}</p>
                    <p>{SITE.hours.saturday}</p>
                  </div>
                </div>
              </div>

              <div className="border-t border-black/[0.08] pt-5">
                <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#7b7d82]">Follow SWK</p>
                <SocialIconRow
                  className="mt-2.5"
                  buttonClassName="border border-black/10 bg-white text-[#0e1925] hover:border-[#0e1925] hover:bg-[#0e1925] hover:text-[#e8dcc3]"
                />
              </div>

              <div className="border-t border-black/[0.08] pt-5 flex items-center gap-2 text-xs text-[#4a4d53]">
                <ShieldCheck className="h-4 w-4 text-[#8a6a3c]" />
                <span>
                  <strong className="font-medium text-[#0e1925]">{SITE.legalName}</strong> · RERA ORN {SITE.reraOrn}
                </span>
              </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-white/80 bg-white/80 backdrop-blur-xl shadow-[0_14px_40px_rgba(24,22,18,0.08)]">
              <img
                src="/img/about/contact-reception.webp"
                alt="SWK Properties Private Advisory Suite, 25th Floor, Al Saqr Building"
                loading="lazy"
                className="h-56 w-full object-cover"
              />
              <div className="divide-y divide-black/[0.06] px-5 py-3 text-xs">
                {CORRIDOR_TIMES.map((c) => (
                  <div key={c.destination} className="flex items-center justify-between py-2.5">
                    <span className="text-[#4a4d53]">{c.destination}</span>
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

          {/* Right Column: Crisp Avenlo Form */}
          <div className="lg:col-span-7">
            <EnquiryForm
              context="general"
              heading="Send us an enquiry"
              subheading="Share your brief below. A senior advisor from our Sheikh Zayed Road office will reply within one Dubai business day."
              defaultViewingPicker
            />
          </div>
        </div>
      </section>
    </div>
  );
}
