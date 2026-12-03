import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Check } from "lucide-react";
import { GUIDES, getGuide } from "@/lib/guides";
import { buildMetadata, articleLd, faqLd, breadcrumbLd, howToLd } from "@/lib/seo";
import { JsonLd } from "@/components/seo/json-ld";
import { EnquiryForm } from "@/components/site/enquiry-form";
import { Faq } from "@/components/site/faq";
import { AvenloPageHeader } from "@/components/avenlo/page-header";
import { BracketLink } from "@/components/avenlo/bracket-button";

export function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const guide = getGuide(slug);
  if (!guide) {
    return buildMetadata({
      title: "Guide Not Found",
      description: "The requested SWK guide could not be found.",
      path: "/guides",
      noIndex: true,
    });
  }
  return buildMetadata({
    title: guide.metaTitle || guide.title,
    description: guide.metaDescription || guide.directAnswer,
    path: `/guides/${guide.slug}`,
    image: guide.heroImage,
    type: "article",
    publishedTime: guide.lastUpdated,
    modifiedTime: guide.updatedAt,
    keywords: [guide.title, guide.eyebrow, "Dubai real estate guide", "RERA ORN 51517"],
  });
}

export default async function GuideDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const guide = getGuide(slug);
  if (!guide) notFound();

  const wordCount = [
    guide.directAnswer,
    ...guide.sections.map((s) => `${s.heading} ${s.summary} ${s.bullets.join(" ")}`),
  ]
    .join(" ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;

  return (
    <div className="bg-transparent">
      <JsonLd
        id="ld-guide"
        data={[
          articleLd({
            schemaType: "Article",
            title: guide.title,
            description: guide.metaDescription || guide.directAnswer,
            path: `/guides/${guide.slug}`,
            datePublished: guide.lastUpdated,
            dateModified: guide.updatedAt,
            image: guide.heroImage,
            category: guide.eyebrow,
            authorName: guide.reviewerName,
            authorRole: guide.reviewerRole,
            authorSlug: guide.reviewerSlug,
            wordCount,
          }),
          howToLd({
            name: guide.title,
            description: guide.subtitle,
            path: `/guides/${guide.slug}`,
            steps: guide.sections.map((sec) => ({
              name: sec.heading,
              text: `${sec.summary} ${sec.bullets.join(" ")}`,
            })),
          }),
          ...(guide.faqs.length > 0 ? [faqLd(guide.faqs)] : []),
          breadcrumbLd([
            { name: "Home", path: "/" },
            { name: "Guides", path: "/guides" },
            { name: guide.title, path: `/guides/${guide.slug}` },
          ]),
        ]}
      />

      <AvenloPageHeader
        eyebrow={guide.badge}
        title={guide.title}
        lead={guide.subtitle}
        compact
        breadcrumb={[
          { label: "Home", href: "/" },
          { label: "Guides", href: "/guides" },
          { label: guide.title },
        ]}
        meta={
          <>
            <span>{guide.readTime}</span>
            <span className="text-[#c8d3de]">·</span>
            <span>Updated {guide.lastUpdated}</span>
            <span className="text-[#c8d3de]">·</span>
            <Link
              href={`/agents/${guide.reviewerSlug}`}
              className="underline underline-offset-4 hover:text-[#156ea1]"
            >
              Reviewed by {guide.reviewedBy}
            </Link>
          </>
        }
        actions={
          <BracketLink href="/calculators" variant="light" size="sm">
            Open DLD &amp; Mortgage Calculator
          </BracketLink>
        }
      />

      {/* Single-Column Frosted Glass Reading Layout */}
      <article className="mx-auto my-12 max-w-3xl rounded-3xl border border-white/80 bg-white/90 px-6 py-12 sm:px-10 shadow-[0_20px_54px_rgba(12,56,96,0.09)] backdrop-blur-2xl space-y-12">
        {/* Direct Executive Summary */}
        <div className="rounded-2xl border border-[#0e1925]/10 bg-[#f4f8fb] p-6 sm:p-8">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#156ea1]">
            DIRECT ANSWER
          </p>
          <p data-speakable className="mt-3 text-[16px] leading-[1.7] text-[#0e1925]">
            {guide.directAnswer}
          </p>
        </div>

        {/* Guide Sections */}
        {guide.sections.map((sec) => (
          <section key={sec.id} id={sec.id} className="space-y-4">
            <h2 className="text-2xl sm:text-3xl font-medium tracking-[-0.03em] text-[#0e1925]">
              {sec.heading}
            </h2>
            <p className="text-[16px] leading-[1.7] text-[#3a4756]">{sec.summary}</p>
            <ul className="space-y-3 pt-2 text-sm leading-relaxed text-[#3a4756]">
              {sec.bullets.map((b) => (
                <li key={b} className="flex items-start gap-3">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#156ea1]" aria-hidden="true" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
            {sec.callout ? (
              <div className="rounded-xl border-l-2 border-[#0e1925] bg-[#f4f8fb] px-5 py-4 text-sm font-medium text-[#0e1925]">
                {sec.callout}
              </div>
            ) : null}
          </section>
        ))}

        {/* Comparison Table */}
        <section className="space-y-4">
          <h2 className="text-2xl font-medium tracking-[-0.03em] text-[#0e1925]">
            {guide.comparisonTable.caption}
          </h2>
          <div className="overflow-x-auto rounded-2xl border border-black/[0.08]">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-[#f4f8fb] text-[#0e1925]">
                <tr>
                  {guide.comparisonTable.headers.map((h) => (
                    <th key={h} scope="col" className="px-4 py-3.5 font-medium">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-black/[0.06] bg-white text-[#3a4756]">
                {guide.comparisonTable.rows.map((row, idx) => (
                  <tr key={idx}>
                    {row.map((cell, ci) => (
                      <td
                        key={ci}
                        className={`px-4 py-3.5 ${ci === 0 ? "font-medium text-[#0e1925]" : ""}`}
                      >
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Sibling Guides */}
        <div className="flex flex-wrap gap-2 border-t border-black/[0.08] pt-8">
          {GUIDES.filter((g) => g.slug !== guide.slug).map((g) => (
            <Link
              key={g.slug}
              href={`/guides/${g.slug}`}
              className="rounded-full border border-black/10 bg-[#f4f8fb] px-4 py-2 text-xs font-medium text-[#0e1925] hover:bg-[#0e1925] hover:text-white transition-colors"
            >
              {g.eyebrow} Guide →
            </Link>
          ))}
        </div>
      </article>

      {guide.faqs.length > 0 ? (
        <Faq
          items={guide.faqs}
          eyebrow="GUIDE QUESTIONS"
          primary="Frequently asked"
          muted="on this topic"
          compact
        />
      ) : null}

      <section className="mx-auto max-w-3xl px-4 py-16 sm:px-8">
        <EnquiryForm
          context="advisory"
          subject={guide.title}
          heading="Ask an advisor about your situation"
          subheading="Request an itemized Dubai AED cost sheet and realistic closing timeline from our Sheikh Zayed Road desk."
        />
      </section>
    </div>
  );
}
