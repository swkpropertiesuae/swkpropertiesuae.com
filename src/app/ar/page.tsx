import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck, Building2, KeyRound, Landmark, Home, BadgeCheck, Phone } from "lucide-react";
import { buildMetadata, faqLd, breadcrumbLd } from "@/lib/seo";
import { deskContact, SITE } from "@/lib/swk";
import { JsonLd } from "@/components/seo/json-ld";
import { HomeSearch } from "@/components/site/home-search";
import { WhatsAppIcon } from "@/components/site/whatsapp-icon";

export const metadata: Metadata = buildMetadata({
  title: "إس دبليو كي العقارية | وسيط عقاري مرخّص في دبي",
  description:
    "إس دبليو كي العقارية (ريرا 51517) في شارع الشيخ زايد، دبي: مشاريع على الخارطة، عقارات جاهزة، إيجار، تمويل عقاري وإدارة عقارات في الإمارات.",
  path: "/ar",
  locale: "ar",
});

const SERVICES = [
  {
    Icon: Building2,
    title: "مشاريع على الخارطة",
    text: "إطلاقات مباشرة من كبار المطورين مثل إعمار ونخيل وداماك وسوبها وعزيزي، مع مراجعة خطة السداد وحساب الضمان قبل أي دفعة.",
    href: "/off-plan",
  },
  {
    Icon: Home,
    title: "شراء عقار جاهز",
    text: "شقق وفلل جاهزة مع التحقق من سند الملكية ورسوم الخدمة ومقارنة السعر بصفقات دائرة الأراضي والأملاك.",
    href: "/buy",
  },
  {
    Icon: KeyRound,
    title: "الإيجار وتسجيل إيجاري",
    text: "عقود إيجار سنوية للمستأجرين والملاك، مع تسجيل العقد في نظام إيجاري وتنظيم الشيكات.",
    href: "/rent",
  },
  {
    Icon: Landmark,
    title: "التمويل العقاري",
    text: "مساعدة في الحصول على موافقة مبدئية من البنوك الإماراتية للمقيمين وغير المقيمين، وحاسبة للأقساط والرسوم.",
    href: "/calculators",
  },
  {
    Icon: BadgeCheck,
    title: "إدارة العقارات",
    text: "إدارة كاملة لعقارك المؤجر: البحث عن المستأجر، تحصيل الإيجار، الصيانة والتجديد.",
    href: "/services/property-management",
  },
  {
    Icon: ShieldCheck,
    title: "الإقامة الذهبية",
    text: "إرشاد حول الإقامة الذهبية لمدة 10 سنوات عبر الاستثمار العقاري بقيمة 2 مليون درهم أو أكثر، وفق شروط الجهات الرسمية.",
    href: "/guides/investing",
  },
];

const FAQS = [
  {
    q: "هل يمكن لغير المقيمين شراء عقار في دبي؟",
    a: "نعم. يمكن للأجانب، المقيمين وغير المقيمين، تملّك العقار تملكًا حرًا في المناطق المخصصة لذلك مثل دبي مارينا ووسط مدينة دبي ونخلة جميرا وتلال دبي.",
  },
  {
    q: "ما الرسوم عند شراء عقار في دبي؟",
    a: "رسوم دائرة الأراضي والأملاك 4% من سعر الشراء، إضافة إلى رسوم أمين التسجيل. في السوق الثانوي تكون عمولة الوسيط عادة 2% مع ضريبة القيمة المضافة 5%. أما في الإطلاقات المباشرة من المطورين فعادة لا يدفع المشتري عمولة.",
  },
  {
    q: "هل يؤهلني شراء عقار للإقامة الذهبية؟",
    a: "يمكن لمن يملك عقارًا أو أكثر بقيمة إجمالية 2 مليون درهم أو أكثر التقدّم بطلب الإقامة الذهبية لمدة 10 سنوات، وفق الشروط المعتمدة لدى الجهات الرسمية وقت التقديم.",
  },
  {
    q: "ما هو نظام إيجاري؟",
    a: "إيجاري هو نظام تسجيل عقود الإيجار في دبي، والتسجيل فيه إلزامي لكل عقد إيجار سكني أو تجاري، ويُطلب لتوصيل الخدمات وتأشيرات الإقامة.",
  },
];

const ltr = (s: string) => (
  <span dir="ltr" className="inline-block">
    {s}
  </span>
);

export default function ArabicHomePage() {
  const sales = deskContact("sales");
  const general = deskContact("general");
  const salesMsg = encodeURIComponent("مرحبًا إس دبليو كي العقارية، أرغب في الاستفسار عن عقار في دبي.");
  const generalMsg = encodeURIComponent("مرحبًا إس دبليو كي العقارية، لدي استفسار عن الإيجار.");

  return (
    <div className="bg-transparent">
      <JsonLd data={breadcrumbLd([{ name: "الرئيسية", path: "/ar" }])} />
      <JsonLd data={faqLd(FAQS)} />

      {/* Hero */}
      <section className="relative overflow-hidden pt-14 pb-12 sm:pt-20">
        <div className="mx-auto max-w-[1260px] px-4 sm:px-8 text-center">
          <p className="text-sm text-[#525252]">
            <Link href="/" hrefLang="en" className="underline underline-offset-4 hover:text-[#121212]">
              English
            </Link>
          </p>
          <div className="mt-4 inline-flex items-center gap-2.5 rounded-full border border-white/80 bg-white/72 px-4 py-1.5 shadow-[0_8px_24px_rgba(12,56,96,0.08)] backdrop-blur-xl">
            <span className="h-2 w-2 rounded-full bg-[#0e9f6e]" aria-hidden="true" />
            <span className="text-xs font-semibold text-[#0c233a]">
              وسيط عقاري مرخّص من مؤسسة التنظيم العقاري (ريرا) · رقم المكتب {ltr(SITE.orn)}
            </span>
          </div>
          <h1 className="mt-7 text-[42px] sm:text-[64px] md:text-[84px] font-bold leading-[1.15] text-[#0a1624]">
            امتلك الأفق <span className="text-[#0f3457]">قبل أن يرتفع</span>
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-[17px] leading-[1.8] text-[#334155]">
            وساطة عقارية في شارع الشيخ زايد، دبي. نساعدك في شراء العقارات الجاهزة وعلى الخارطة، والإيجار، والتمويل العقاري،
            وإدارة العقارات في جميع أنحاء الإمارات.
          </p>
          <div className="mt-9">
            <HomeSearch locale="ar" />
          </div>
          <p className="mt-3 text-xs text-[#737373]">تفاصيل العقارات معروضة باللغة الإنجليزية.</p>
        </div>
      </section>

      {/* Services */}
      <section className="mx-auto max-w-[1260px] px-4 py-14 sm:px-8">
        <h2 className="text-3xl sm:text-4xl font-bold text-[#121212]">خدماتنا</h2>
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map(({ Icon, title, text, href }) => (
            <Link
              key={title}
              href={href}
              className="group rounded-2xl border border-white/85 bg-white/86 p-6 shadow-[0_14px_40px_rgba(12,56,96,0.08)] backdrop-blur-xl transition-transform hover:-translate-y-1"
            >
              <Icon className="h-6 w-6 text-[#0e9f6e]" aria-hidden="true" />
              <h3 className="mt-4 text-lg font-semibold text-[#121212]">{title}</h3>
              <p className="mt-2 text-[15px] leading-[1.8] text-[#525252]">{text}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Why SWK */}
      <section className="mx-auto max-w-[1260px] px-4 py-10 sm:px-8">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[
            ["مرخّصة ومنظَّمة", `مكتب وساطة مسجّل لدى مؤسسة التنظيم العقاري في دبي، رقم ${SITE.orn}.`],
            ["في قلب دبي", "مكتبنا في الطابق 25، مبنى الصقر، شارع الشيخ زايد."],
            ["فريق متعدد اللغات", "مستشارون يتحدثون العربية والإنجليزية والفرنسية والهندية والأردية والبنغالية وغيرها."],
          ].map(([t, d]) => (
            <div key={t} className="rounded-2xl bg-[#121212] p-6 text-white">
              <h3 className="text-lg font-semibold">{t}</h3>
              <p className="mt-2 text-[15px] leading-[1.8] text-white/80">{d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Desks */}
      <section className="mx-auto max-w-[1260px] px-4 py-14 sm:px-8">
        <h2 className="text-3xl sm:text-4xl font-bold text-[#121212]">تواصل مع المكتب المناسب</h2>
        <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2">
          {[
            { d: sales, title: "مكتب المبيعات", scope: "مشاريع على الخارطة، السوق الثانوي، التسليم، التمويل العقاري", msg: salesMsg },
            { d: general, title: "مكتب الإيجار والاستفسارات العامة", scope: "الإيجار، الملاك، إدارة العقارات، الاستفسارات العامة", msg: generalMsg },
          ].map(({ d, title, scope, msg }) => (
            <div key={title} className="rounded-2xl border border-black/[0.08] bg-white p-6">
              <h3 className="text-lg font-semibold text-[#121212]">{title}</h3>
              <p className="mt-1 text-sm text-[#525252]">{scope}</p>
              <div className="mt-5 flex flex-wrap gap-3">
                <a
                  href={`${d.whatsappUrl}?text=${msg}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-5 py-2.5 text-sm font-semibold text-white"
                >
                  <WhatsAppIcon className="h-4 w-4" /> واتساب
                </a>
                <a
                  href={`tel:${d.phoneRaw}`}
                  className="inline-flex items-center gap-2 rounded-full border border-black/15 px-5 py-2.5 text-sm font-semibold text-[#121212]"
                >
                  <Phone className="h-4 w-4" aria-hidden="true" /> {ltr(d.phone)}
                </a>
              </div>
            </div>
          ))}
        </div>
        <p className="mt-5 text-sm text-[#525252]">
          ساعات العمل: الاثنين إلى الجمعة 10:00 – 19:00 · السبت 10:00 – 16:00 · الأحد مغلق (بتوقيت الإمارات).{" "}
          <Link href="/ar/contact" className="font-semibold text-[#121212] underline underline-offset-4">
            كل طرق التواصل
          </Link>
        </p>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-[1260px] px-4 pb-20 pt-6 sm:px-8">
        <h2 className="text-3xl sm:text-4xl font-bold text-[#121212]">أسئلة شائعة</h2>
        <div className="mt-6 divide-y divide-black/[0.08] rounded-2xl border border-black/[0.08] bg-white">
          {FAQS.map((f) => (
            <details key={f.q} className="group p-5">
              <summary className="cursor-pointer list-none text-[17px] font-semibold text-[#121212]">{f.q}</summary>
              <p className="mt-3 text-[15px] leading-[1.9] text-[#525252]">{f.a}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
