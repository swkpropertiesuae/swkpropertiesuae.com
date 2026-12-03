import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight, Check } from "lucide-react";
import { getServicePage, servicePages } from "@/lib/services";
import { EnquiryForm } from "@/components/site/enquiry-form";
import { Faq } from "@/components/site/faq";
import { JsonLd } from "@/components/seo/json-ld";
import { breadcrumbLd, buildMeta, faqLd, howToLd, serviceLd } from "@/lib/seo";
import { AvenloPageHeader } from "@/components/avenlo/page-header";
import { BracketLink } from "@/components/avenlo/bracket-button";
import { SectionEyebrow, SplitHeading } from "@/components/avenlo/motion";

export function generateStaticParams() {
  return servicePages.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const svc = getServicePage(slug);
  if (!svc) {
    return buildMeta({
      title: "Service Not Found",
      description: "Explore SWK Properties real estate services in Dubai.",
      path: "/services",
      noIndex: true,
    });
  }

  return buildMeta({
    title: svc.metaTitle || `${svc.title} in Dubai`,
    description: svc.metaDescription || `${svc.tagline}. ${svc.description}`,
    path: `/services/${svc.slug}`,
    image: svc.heroImage,
    keywords: svc.keywords,
  });
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const svc = getServicePage(slug);
  if (!svc) notFound();

  return (
    <div className="bg-transparent">
      <JsonLd
        data={[
          breadcrumbLd([
            { name: "Home", path: "/" },
            { name: "Services", path: "/services" },
            { name: svc.title, path: `/services/${svc.slug}` },
          ]),
          serviceLd({
            name: svc.title,
            description: svc.description,
            slug: svc.slug,
          }),
          howToLd({
            name: `How ${svc.title} Works at SWK Properties`,
            description: svc.tagline,
            path: `/services/${svc.slug}`,
            steps: svc.process.map((p) => ({ name: p.step, text: p.text })),
          }),
          ...(svc.faqs.length > 0 ? [faqLd(svc.faqs)] : []),
        ]}
      />

      <AvenloPageHeader
        eyebrow={`SERVICE · ${svc.eyebrow.toUpperCase()}`}
        title={svc.title}
        lead={svc.tagline}
        breadcrumb={[
          { label: "Home", href: "/" },
          { label: "Services", href: "/services" },
          { label: svc.title },
        ]}
        actions={
          <BracketLink href="#enquire" variant="light" size="md">
            {svc.ctaLabel}
          </BracketLink>
        }
      />

      {/* 4-Row Specification Table + Editorial Intro */}
      <section className="mx-auto max-w-[1260px] px-4 py-16 sm:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 items-start">
          <div className="lg:col-span-6 space-y-6">
            <div className="overflow-hidden rounded-2xl bg-[#eef4f9]">
              <img
                src={svc.heroImage}
                alt={svc.title}
                className="aspect-[16/10] w-full object-cover"
              />
            </div>
            <p data-speakable className="text-[16px] leading-[1.7] text-[#3a4756]">
              {svc.intro}
            </p>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-2xl border border-white/80 bg-white/88 backdrop-blur-xl shadow-[0_14px_40px_rgba(12,56,96,0.08)] p-6 sm:p-8">
              <h2 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#526071]">
                MANDATE SPECIFICATION
              </h2>
              <dl className="mt-4 divide-y divide-black/[0.08] text-sm">
                <div className="py-4">
                  <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-[#526071]">
                    Best For
                  </dt>
                  <dd className="mt-1.5 text-[#0e1925]">{svc.whoFor.join(" · ")}</dd>
                </div>
                <div className="py-4">
                  <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-[#526071]">
                    Coverage
                  </dt>
                  <dd className="mt-1.5 text-[#0e1925]">
                    Dubai, Abu Dhabi, Sharjah, Ras Al Khaimah &amp; Umm Al Quwain
                  </dd>
                </div>
                <div className="py-4">
                  <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-[#526071]">
                    Stages
                  </dt>
                  <dd className="mt-1.5 text-[#0e1925]">
                    {svc.process.length} clear milestones from brief to completion
                  </dd>
                </div>
                <div className="py-4">
                  <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-[#526071]">
                    Fee Transparency
                  </dt>
                  <dd className="mt-1.5 leading-relaxed text-[#3a4756]">{svc.fees}</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>

        {/* Scope Deliverables & Step-by-Step Process */}
        <div className="mt-16 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-6 rounded-2xl border border-white/80 bg-white/88 backdrop-blur-xl shadow-[0_16px_44px_rgba(12,56,96,0.08)] p-7 sm:p-8">
            <SectionEyebrow>WHAT IS INCLUDED</SectionEyebrow>
            <h2 className="mt-3 text-2xl font-medium tracking-[-0.025em] text-[#0e1925]">
              What this desk handles
            </h2>
            <ul className="mt-6 space-y-3.5 text-sm text-[#0e1925]">
              {svc.scope.map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#156ea1]" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-6 rounded-2xl border border-white/80 bg-white/88 backdrop-blur-xl shadow-[0_14px_40px_rgba(12,56,96,0.08)] p-7 sm:p-8">
            <SectionEyebrow>HOW IT RUNS</SectionEyebrow>
            <h2 className="mt-3 text-2xl font-medium tracking-[-0.025em] text-[#0e1925]">
              Step-by-step execution
            </h2>
            <ol className="mt-6 space-y-4">
              {svc.process.map((step, i) => (
                <li key={step.step} className="flex items-start gap-4">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-dashed border-[#9fb2c5] bg-white font-mono text-xs text-[#0e1925]">
                    0{i + 1}
                  </span>
                  <div>
                    <h3 className="text-sm font-medium text-[#0e1925]">{step.step}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#475569]">{step.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {svc.faqs.length > 0 ? (
        <Faq
          items={svc.faqs}
          eyebrow={`${svc.eyebrow.toUpperCase()} QUESTIONS`}
          primary="Common questions"
          muted="about this desk"
          compact
        />
      ) : null}

      {/* Direct Service Enquiry */}
      <section id="enquire" className="mx-auto max-w-4xl px-4 py-16 sm:px-8">
        <EnquiryForm
          context="advisory"
          subject={svc.title}
          heading={svc.ctaLabel}
          subheading="Share your brief and the specialist covering this desk replies within 2 hours during Dubai business hours."
        />
      </section>

      {/* Bottom Numbered 01-08 Sibling Services Cross-Links */}
      <section className="border-t border-white/60 bg-white/24 backdrop-blur-[2px] py-16">
        <div className="mx-auto max-w-[1260px] px-4 sm:px-8">
          <SectionEyebrow>ALL ADVISORY DESKS</SectionEyebrow>
          <SplitHeading
            primary="All eight"
            muted="SWK advisory desks"
            size="md"
            inline
            className="mt-4"
          />
          <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {servicePages.map((s, idx) => (
              <Link
                key={s.slug}
                href={`/services/${s.slug}`}
                aria-current={s.slug === svc.slug ? "page" : undefined}
                className={`flex items-center justify-between rounded-xl border p-4 text-sm font-medium transition-colors ${
                  s.slug === svc.slug
                    ? "border-[#0e1925] bg-[#0e1925] text-white"
                    : "border-black/[0.07] bg-white text-[#0e1925] hover:border-[#0e1925]"
                }`}
              >
                <span>
                  <span className="mr-2 font-mono text-xs opacity-65">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  {s.title}
                </span>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0 opacity-65" aria-hidden="true" />
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
