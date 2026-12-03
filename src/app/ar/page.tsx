import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowUpLeft,
  BadgeCheck,
  Building2,
  ChevronDown,
  Home,
  KeyRound,
  Landmark,
  Phone,
  ShieldCheck,
} from "lucide-react";
import { buildMetadata, breadcrumbLd, faqLd, KEYWORDS, webPageLd } from "@/lib/seo";
import { deskContact, SITE } from "@/lib/swk";
import { JsonLd } from "@/components/seo/json-ld";
import { HomeSearch } from "@/components/site/home-search";
import { WhatsAppIcon } from "@/components/site/whatsapp-icon";

const PAGE_DESCRIPTION =
  "إس دبليو كي العقارية (ريرا 51517) في شارع الشيخ زايد، دبي: إطلاقات نخيل وشوبا وإعمار وبن غاطي وداماك ودانوب وامتياز وعزيزي، عقارات جاهزة وإيجار.";

export const metadata: Metadata = buildMetadata({
  title: "إس دبليو كي العقارية | وسيط عقاري مرخّص في دبي",
  description: PAGE_DESCRIPTION,
  path: "/ar",
  locale: "ar",
  keywords: KEYWORDS.arabic,
});

const SERVICES = [
  {
    Icon: Building2,
    title: "مشاريع على الخارطة",
    text: "إطلاقات مباشرة من نخيل، شوبا، إعمار، بن غاطي، داماك، دانوب، امتياز وعزيزي — مع مراجعة خطة السداد وحساب الضمان قبل أي دفعة وبعمولة 0% على المشتري.",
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

const FLAGSHIP_DEVELOPERS_AR = [
  {
    name: "نخيل العقارية",
    slug: "nakheel",
    project: "نخلة جبل علي وجزر دبي",
    offer: "فلل شاطئية حرة التملك بخطة سداد 80/20",
  },
  {
    name: "شوبا العقارية",
    slug: "sobha",
    project: "شوبا سانكتشواري وسيهيفن",
    offer: "تشطيبات فائقة الجودة بخطة 60/40",
  },
  {
    name: "إعمار العقارية",
    slug: "emaar",
    project: "خور دبي والواحة",
    offer: "أعلى سيولة إعادة بيع وخطط سداد 80/20",
  },
  {
    name: "بن غاطي للتطوير",
    slug: "binghatti",
    project: "مرسيدس بنز بليسز وبوغاتي",
    offer: "عروض مرنة 70/30 مع جولات ثلاثية الأبعاد",
  },
  {
    name: "داماك العقارية",
    slug: "damac",
    project: "جزر داماك وداماك لاجونز",
    offer: "مجمعات تاون هاوس وفلل 75/25",
  },
  {
    name: "دانوب العقارية",
    slug: "danube",
    project: "بايز 101 ودياموندز",
    offer: "خطة السداد الشهيرة 1% شهريًا بعد التسليم",
  },
  {
    name: "امتياز للتطوير",
    slug: "imtiaz",
    project: "سي كليف وكور في جزر دبي",
    offer: "شقق مفروشة بالكامل وأجهزة ذكية 60/40",
  },
  {
    name: "عزيزي للتطوير",
    slug: "azizi",
    project: "عزيزي فينيسيا وميلان",
    offer: "بحيرات كريستال في دبي الجنوب بخطة 50/50",
  },
];

const FAQS = [
  {
    q: "هل يمكن لغير المقيمين شراء عقار في دبي؟",
    a: "نعم. يمكن للأجانب، المقيمين وغير المقيمين، تملّك العقار تملكًا حرًا بنسبة 100% في المناطق المخصصة لذلك مثل دبي مارينا ووسط مدينة دبي ونخلة جميرا ونخلة جبل علي وجزر دبي وتلال دبي.",
  },
  {
    q: "ما الرسوم عند شراء عقار في دبي؟",
    a: "رسوم دائرة الأراضي والأملاك 4% من سعر الشراء، إضافة إلى رسوم أمين التسجيل في السوق الثانوي. وتكون عمولة الوسيط عادة 2% مع ضريبة القيمة المضافة 5% للعقار الجاهز، أما في الإطلاقات المباشرة على الخارطة فعادة لا يدفع المشتري عمولة وكالة.",
  },
  {
    q: "هل يؤهلني شراء عقار للإقامة الذهبية؟",
    a: "يمكن لمن يملك عقارًا أو أكثر بقيمة إجمالية 2 مليون درهم أو أكثر — سواء جاهزًا أو على الخارطة أو مموّلًا — التقدّم بطلب الإقامة الذهبية لمدة 10 سنوات، وفق الشروط المعتمدة لدى دائرة الأراضي والأملاك وقت التقديم.",
  },
  {
    q: "ما هو نظام إيجاري؟",
    a: "إيجاري هو نظام تسجيل عقود الإيجار الرسمي في دبي، والتسجيل فيه إلزامي لكل عقد إيجار سكني أو تجاري، ويُطلب لتوصيل الكهرباء والمياه (ديوا) وتجديد الإقامات.",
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
      <JsonLd
        data={[
          webPageLd({
            name: "إس دبليو كي العقارية | وسيط عقاري مرخّص في دبي",
            description: PAGE_DESCRIPTION,
            path: "/ar",
            type: "WebPage",
            inLanguage: "ar-AE",
          }),
          breadcrumbLd([{ name: "الرئيسية", path: "/ar" }]),
          faqLd(FAQS, "ar-AE"),
        ]}
      />

      {/* Hero */}
      <section className="relative overflow-hidden pt-14 pb-12 sm:pt-20">
        <div className="mx-auto max-w-[1260px] px-4 sm:px-8 text-center">
          <p className="text-sm text-[#44515f]">
            <Link href="/" hrefLang="en-AE" className="underline underline-offset-4 hover:text-[#0e1925]">
              English
            </Link>
          </p>
          <div className="mt-4 inline-flex items-center gap-2.5 rounded-full border border-white/80 bg-white/82 px-4 py-1.5 shadow-[0_8px_24px_rgba(12,56,96,0.08)] backdrop-blur-xl">
            <span className="h-2 w-2 rounded-full bg-[#156ea1]" aria-hidden="true" />
            <span className="text-xs font-semibold text-[#0c233a]">
              وسيط عقاري مرخّص من مؤسسة التنظيم العقاري (ريرا) · رقم المكتب {ltr(SITE.orn)}
            </span>
          </div>
          <h1 className="mt-7 text-[38px] sm:text-[58px] md:text-[74px] font-bold leading-[1.18] text-[#0a1624]">
            تملّك في أبرز مشاريع دبي{" "}
            <span className="text-[#0f3457]">على الخارطة والجاهزة</span>
          </h1>
          <p data-speakable className="mx-auto mt-5 max-w-2xl text-[17px] leading-[1.85] text-[#334155]">
            مكتب وساطة عقارية مرخّص في شارع الشيخ زايد، دبي. نساعدك في مقارنة إطلاقات المطورين الرئيسيين،
            وشراء العقارات الجاهزة، والإيجار، والتمويل العقاري، وإدارة الأملاك في جميع أنحاء الإمارات.
          </p>
          <div className="mt-9">
            <HomeSearch locale="ar" />
          </div>
          <p className="mt-3 text-xs text-[#475569]">تفاصيل الوحدات والأسعار التفصيلية معروضة باللغة الإنجليزية.</p>
        </div>
      </section>

      {/* Flagship 8 UAE Developers in Arabic */}
      <section className="mx-auto max-w-[1260px] px-4 py-12 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#156ea1]">الإطلاقات الأبرز في دبي والإمارات</p>
            <h2 className="mt-1 text-3xl sm:text-4xl font-bold text-[#0e1925]">
              أبرز 8 مطورين وعروض خطط السداد
            </h2>
          </div>
          <Link
            href="/off-plan"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#156ea1] underline underline-offset-4 hover:text-[#0e1925]"
          >
            <span>استعرض جميع المشاريع والنماذج ثلاثية الأبعاد</span>
            <ArrowUpLeft className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FLAGSHIP_DEVELOPERS_AR.map((dev) => (
            <Link
              key={dev.slug}
              href={`/developers/${dev.slug}`}
              className="group flex flex-col justify-between rounded-2xl border border-white/85 bg-white/88 p-5 shadow-[0_14px_36px_rgba(12,56,96,0.08)] backdrop-blur-xl transition-all hover:-translate-y-0.5 hover:border-[#156ea1]/40"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-bold text-[#0e1925] group-hover:text-[#156ea1]">
                    {dev.name}
                  </h3>
                  <ArrowUpLeft className="h-4 w-4 shrink-0 text-[#526071] group-hover:text-[#156ea1]" aria-hidden="true" />
                </div>
                <p className="mt-2 text-sm font-medium text-[#156ea1]">{dev.project}</p>
                <p className="mt-1.5 text-xs leading-[1.7] text-[#475569]">{dev.offer}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Services */}
      <section className="mx-auto max-w-[1260px] px-4 py-14 sm:px-8">
        <h2 className="text-3xl sm:text-4xl font-bold text-[#0e1925]">خدماتنا العقارية</h2>
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map(({ Icon, title, text, href }) => (
            <Link
              key={title}
              href={href}
              className="group rounded-2xl border border-white/85 bg-white/88 p-6 shadow-[0_14px_40px_rgba(12,56,96,0.08)] backdrop-blur-xl transition-transform hover:-translate-y-1"
            >
              <Icon className="h-6 w-6 text-[#156ea1]" aria-hidden="true" />
              <h3 className="mt-4 text-lg font-semibold text-[#0e1925] group-hover:text-[#156ea1]">{title}</h3>
              <p className="mt-2 text-[15px] leading-[1.8] text-[#44515f]">{text}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Why SWK */}
      <section className="mx-auto max-w-[1260px] px-4 py-10 sm:px-8">
        <h2 className="text-3xl sm:text-4xl font-bold text-[#0e1925]">لماذا إس دبليو كي العقارية؟</h2>
        <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[
            ["مرخّصة ومنظَّمة", `مكتب وساطة مسجّل لدى مؤسسة التنظيم العقاري في دبي، رقم ${SITE.orn}.`],
            ["في قلب شارع الشيخ زايد", "مكتبنا في الطابق 25، مبنى الصقر، على بُعد دقائق من مركز دبي المالي ووسط المدينة."],
            ["فريق متعدد اللغات", "مستشارون يتحدثون العربية والإنجليزية والفرنسية والهندية والأردية والبنغالية وغيرها."],
          ].map(([t, d]) => (
            <div key={t} className="rounded-2xl bg-[#0e1925] p-6 text-white">
              <h3 className="text-lg font-semibold">{t}</h3>
              <p className="mt-2 text-[15px] leading-[1.8] text-white/85">{d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Desks */}
      <section className="mx-auto max-w-[1260px] px-4 py-14 sm:px-8">
        <h2 className="text-3xl sm:text-4xl font-bold text-[#0e1925]">تواصل مع المكتب المناسب</h2>
        <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2">
          {[
            { d: sales, title: "مكتب المبيعات", scope: "مشاريع على الخارطة، السوق الثانوي، التسليم، التمويل العقاري", msg: salesMsg },
            { d: general, title: "مكتب الإيجار والاستفسارات العامة", scope: "الإيجار، الملاك، إدارة العقارات، الاستفسارات العامة", msg: generalMsg },
          ].map(({ d, title, scope, msg }) => (
            <div key={title} className="rounded-2xl border border-black/[0.08] bg-white p-6">
              <h3 className="text-lg font-semibold text-[#0e1925]">{title}</h3>
              <p className="mt-1 text-sm text-[#475569]">{scope}</p>
              <div className="mt-5 flex flex-wrap gap-3">
                <a
                  href={`${d.whatsappUrl}?text=${msg}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-5 py-2.5 text-sm font-semibold text-[#06130b] transition-colors hover:bg-[#1fb857]"
                >
                  <WhatsAppIcon className="h-4 w-4" /> واتساب
                </a>
                <a
                  href={`tel:${d.phoneRaw}`}
                  className="inline-flex items-center gap-2 rounded-full border border-black/15 px-5 py-2.5 text-sm font-semibold text-[#0e1925] hover:bg-[#f4f8fb]"
                >
                  <Phone className="h-4 w-4" aria-hidden="true" /> {ltr(d.phone)}
                </a>
              </div>
            </div>
          ))}
        </div>
        <p className="mt-5 text-sm text-[#44515f]">
          ساعات العمل: الاثنين إلى الجمعة 10:00 – 19:00 · السبت 10:00 – 16:00 · الأحد مغلق (بتوقيت الإمارات).{" "}
          <Link href="/ar/contact" className="font-semibold text-[#0e1925] underline underline-offset-4 hover:text-[#156ea1]">
            نموذج التواصل وكل الأرقام
          </Link>
        </p>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-[1260px] px-4 pb-20 pt-6 sm:px-8">
        <h2 className="text-3xl sm:text-4xl font-bold text-[#0e1925]">أسئلة شائعة</h2>
        <div className="mt-6 divide-y divide-black/[0.08] rounded-2xl border border-black/[0.08] bg-white">
          {FAQS.map((f) => (
            <details key={f.q} className="group p-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[17px] font-semibold text-[#0e1925]">
                <span>{f.q}</span>
                <ChevronDown
                  className="h-5 w-5 shrink-0 text-[#526071] transition-transform duration-200 group-open:rotate-180"
                  aria-hidden="true"
                />
              </summary>
              <p className="mt-3 text-[15px] leading-[1.9] text-[#44515f]">{f.a}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
