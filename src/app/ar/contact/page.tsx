import type { Metadata } from "next";
import Link from "next/link";
import { Clock, Mail, MapPin, Phone, ShieldCheck } from "lucide-react";
import { buildMetadata, breadcrumbLd } from "@/lib/seo";
import { deskContact, SITE } from "@/lib/swk";
import { JsonLd } from "@/components/seo/json-ld";
import { MapEmbed } from "@/components/site/map-embed";
import { WhatsAppIcon } from "@/components/site/whatsapp-icon";
import { SocialIconRow } from "@/components/site/social-links";

export const metadata: Metadata = buildMetadata({
  title: "تواصل معنا | إس دبليو كي العقارية دبي",
  description:
    "تواصل مع إس دبليو كي العقارية في الطابق 25، مبنى الصقر، شارع الشيخ زايد، دبي. المبيعات: ‎+971 55 155 4680. الإيجار والاستفسارات: ‎+971 56 433 0448.",
  path: "/ar/contact",
  locale: "ar",
});

const ltr = (s: string) => (
  <span dir="ltr" className="inline-block">
    {s}
  </span>
);

export default function ArabicContactPage() {
  const desks = [
    { d: deskContact("sales"), title: "مكتب المبيعات", scope: "مشاريع على الخارطة، السوق الثانوي، التسليم، التمويل العقاري" },
    { d: deskContact("general"), title: "مكتب الإيجار والاستفسارات العامة", scope: "الإيجار، الملاك، إدارة العقارات، الاستفسارات العامة" },
  ];
  const msg = encodeURIComponent("مرحبًا إس دبليو كي العقارية، أرغب في التحدث مع مستشار.");

  return (
    <div className="bg-transparent">
      <JsonLd
        data={breadcrumbLd([
          { name: "الرئيسية", path: "/ar" },
          { name: "تواصل معنا", path: "/ar/contact" },
        ])}
      />

      <section className="mx-auto max-w-[1260px] px-4 pt-14 pb-8 sm:px-8 sm:pt-20">
        <p className="text-sm text-[#525252]">
          <Link href="/ar" className="hover:text-[#121212]">الرئيسية</Link> /{" "}
          <Link href="/contact" hrefLang="en" className="underline underline-offset-4 hover:text-[#121212]">English</Link>
        </p>
        <h1 className="mt-5 text-[40px] sm:text-[60px] font-bold leading-[1.15] text-[#0a1624]">تواصل معنا</h1>
        <p className="mt-4 max-w-2xl text-[17px] leading-[1.8] text-[#334155]">
          أخبرنا بما تبحث عنه وسيتواصل معك المستشار المختص. نرد على رسائل واتساب خلال ساعات العمل بأسرع وقت.
        </p>
      </section>

      <section className="mx-auto grid max-w-[1260px] grid-cols-1 gap-6 px-4 pb-20 sm:px-8 lg:grid-cols-2">
        <div className="space-y-5 rounded-2xl border border-black/[0.08] bg-white p-6 sm:p-8">
          <div className="flex items-start gap-3">
            <MapPin className="mt-1 h-5 w-5 shrink-0 text-[#121212]" aria-hidden="true" />
            <div>
              <p className="font-semibold text-[#121212]">الطابق 25، مبنى الصقر</p>
              <p className="text-[15px] text-[#525252]">شارع الشيخ زايد، دبي، الإمارات العربية المتحدة</p>
            </div>
          </div>

          {desks.map(({ d, title, scope }) => (
            <div key={title} className="flex items-start gap-3">
              <Phone className="mt-1 h-5 w-5 shrink-0 text-[#121212]" aria-hidden="true" />
              <div>
                <p className="font-semibold text-[#121212]">{title}</p>
                <p className="text-sm text-[#737373]">{scope}</p>
                <p className="mt-1 flex flex-wrap items-center gap-3 text-[15px]">
                  <a href={`tel:${d.phoneRaw}`} className="font-medium text-[#121212] hover:underline">{ltr(d.phone)}</a>
                  <a
                    href={`${d.whatsappUrl}?text=${msg}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-[#0e9f6e] hover:underline"
                  >
                    <WhatsAppIcon className="h-4 w-4" /> واتساب
                  </a>
                </p>
              </div>
            </div>
          ))}

          <div className="flex items-start gap-3">
            <Phone className="mt-1 h-5 w-5 shrink-0 text-[#121212]" aria-hidden="true" />
            <div>
              <p className="font-semibold text-[#121212]">الاستشارات من المملكة المتحدة · محمد إسلام (ركس)</p>
              <p className="mt-1 flex flex-wrap items-center gap-3 text-[15px]">
                <a href={`tel:${SITE.ukAdvisoryPhoneRaw}`} className="font-medium text-[#121212] hover:underline">{ltr(SITE.ukAdvisoryPhone)}</a>
                <a href={SITE.ukAdvisoryWhatsappUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-medium text-[#0e9f6e] hover:underline">
                  <WhatsAppIcon className="h-4 w-4" /> واتساب
                </a>
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Mail className="mt-1 h-5 w-5 shrink-0 text-[#121212]" aria-hidden="true" />
            <a href={`mailto:${SITE.email}`} className="font-medium text-[#121212] hover:underline">{ltr(SITE.email)}</a>
          </div>

          <div className="flex items-start gap-3">
            <Clock className="mt-1 h-5 w-5 shrink-0 text-[#121212]" aria-hidden="true" />
            <div className="text-[15px] text-[#525252]">
              <p>الاثنين إلى الجمعة: 10:00 – 19:00</p>
              <p>السبت: 10:00 – 16:00</p>
              <p>الأحد: مغلق (بتوقيت الإمارات)</p>
            </div>
          </div>

          <div className="border-t border-black/[0.08] pt-5">
            <p className="text-sm font-semibold text-[#121212]">تابعنا</p>
            <SocialIconRow
              className="mt-2.5"
              buttonClassName="border border-black/10 bg-white text-[#121212] hover:bg-[#121212] hover:text-[#51fec0]"
            />
          </div>

          <p className="flex items-center gap-2 border-t border-black/[0.08] pt-5 text-sm text-[#525252]">
            <ShieldCheck className="h-4 w-4 text-[#0e9f6e]" aria-hidden="true" />
            {SITE.legalName} · ريرا {ltr(SITE.orn)}
          </p>
        </div>

        <MapEmbed lat={SITE.geo.lat} lng={SITE.geo.lng} title="مكتب إس دبليو كي العقارية، شارع الشيخ زايد" />
      </section>
    </div>
  );
}
