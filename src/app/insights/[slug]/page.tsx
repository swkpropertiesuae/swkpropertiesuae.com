import type { Metadata } from "next";
import { INDEX_INSIGHTS_ARCHIVE } from "@/lib/blog-index";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Check, ExternalLink } from "lucide-react";
import { blogArticles, getBlogArticle } from "@/lib/blog";
import { listings } from "@/lib/listings";
import { team } from "@/lib/swk";
import { buildMetadata, articleLd, faqLd, breadcrumbLd } from "@/lib/seo";
import { JsonLd } from "@/components/seo/json-ld";
import { PropertyCard } from "@/components/site/property-card";
import { EnquiryForm } from "@/components/site/enquiry-form";
import { Faq } from "@/components/site/faq";
import { AvenloPageHeader } from "@/components/avenlo/page-header";
import { SectionEyebrow, SplitHeading } from "@/components/avenlo/motion";

const GENERIC_TOKENS = new Set([
  "dubai",
  "abu",
  "dhabi",
  "the",
  "al",
  "properties",
  "property",
  "developments",
  "real",
  "realty",
  "group",
  "holding",
]);

export function generateStaticParams() {
  return blogArticles.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = getBlogArticle(slug);
  if (!article) {
    return buildMetadata({
      title: "Article Not Found",
      description: "Requested SWK market briefing could not be found.",
      path: "/insights",
      noIndex: true,
    });
  }
  return buildMetadata({
    title: article.title,
    description: article.directAnswer,
    path: `/insights/${article.slug}`,
    ogImage: article.image,
    type: "article",
    publishedTime: article.date,
    modifiedTime: article.updatedAt,
    noIndex: !INDEX_INSIGHTS_ARCHIVE,
    keywords: [
      ...article.keywords,
      article.category,
      "SWK Properties Dubai",
      "Dubai real estate research",
    ],
  });
}

export default async function InsightArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = getBlogArticle(slug);
  if (!article) notFound();

  const needle = `${article.title} ${article.category} ${article.keywords.join(" ")}`.toLowerCase();
  const matchedListings = listings.filter((l) => {
    const commLower = l.community.toLowerCase();
    const commSlugText = l.communitySlug.replace(/-/g, " ").toLowerCase();
    const commHit =
      commLower !== "dubai" &&
      commLower.length > 3 &&
      (needle.includes(commLower) || (commSlugText.length > 3 && needle.includes(commSlugText)));

    const devLower = l.developer.toLowerCase();
    const devLeadToken = devLower.split(/\s+/)[0] ?? "";
    const devHit =
      needle.includes(devLower) ||
      (devLeadToken.length >= 4 &&
        devLeadToken !== "dubai" &&
        !GENERIC_TOKENS.has(devLeadToken) &&
        needle.includes(devLeadToken));

    const purposeHit =
      (needle.includes("rent") || needle.includes("ejari") || needle.includes("landlord")) &&
      l.purpose === "rent"
        ? true
        : (needle.includes("off-plan") || needle.includes("off plan") || needle.includes("launch")) &&
            l.purpose === "off-plan";

    return commHit || devHit || purposeHit;
  });

  const relatedListings = (matchedListings.length >= 3 ? matchedListings : [...matchedListings, ...listings])
    .filter((item, idx, arr) => arr.findIndex((x) => x.slug === item.slug) === idx)
    .slice(0, 3);
  const authorInTeam = team.some((m) => m.slug === article.author.slug);
  const safeSources = article.sources.filter((src) => /^https?:\/\//i.test(src.url));
  const showDistinctBody = article.content.trim() !== article.directAnswer.trim();

  const wordCount = [
    article.directAnswer,
    article.content,
    ...article.sections.map((s) => `${s.title} ${s.text}`),
  ]
    .join(" ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;

  return (
    <div className="bg-transparent">
      <JsonLd
        id="ld-article"
        data={[
          articleLd({
            schemaType: "BlogPosting",
            title: article.title,
            description: article.directAnswer,
            slug: article.slug,
            datePublished: article.date,
            dateModified: article.updatedAt,
            image: article.image,
            category: article.category,
            authorName: article.author.name,
            authorRole: article.author.role,
            authorSlug: authorInTeam ? article.author.slug : undefined,
            reviewerName: article.reviewer.name,
            keywords: article.keywords,
            wordCount,
          }),
          ...(article.faqs.length > 0 ? [faqLd(article.faqs)] : []),
          breadcrumbLd([
            { name: "Home", path: "/" },
            { name: "Insights", path: "/insights" },
            { name: article.title, path: `/insights/${article.slug}` },
          ]),
        ]}
      />

      <AvenloPageHeader
        eyebrow={article.category}
        title={article.title}
        compact
        breadcrumb={[
          { label: "Home", href: "/" },
          { label: "Insights", href: "/insights" },
          { label: article.title },
        ]}
        meta={
          <>
            <span>Published {article.date}</span>
            <span className="text-[#c8d3de]">·</span>
            <span>Market year {article.covers}</span>
            <span className="text-[#c8d3de]">·</span>
            <span>{article.readTime}</span>
            <span className="text-[#c8d3de]">·</span>
            {authorInTeam ? (
              <Link
                href={`/agents/${article.author.slug}`}
                className="font-medium text-[#0e1925] underline underline-offset-4 hover:text-[#156ea1]"
              >
                {article.author.name}
              </Link>
            ) : (
              <span>{article.author.name}</span>
            )}
          </>
        }
      />

      {/* Single-Column Frosted Glass Editorial Reading Flow */}
      <article className="mx-auto my-12 max-w-3xl rounded-3xl border border-white/80 bg-white/90 px-6 py-10 sm:px-10 shadow-[0_20px_54px_rgba(12,56,96,0.09)] backdrop-blur-2xl space-y-10">
        <div className="overflow-hidden rounded-2xl bg-[#eef4f9]">
          <img
            src={article.image}
            alt={article.title}
            className="aspect-[16/9] w-full object-cover"
          />
        </div>

        {/* Direct Summary Callout (AEO/GEO Speakable Direct Answer) */}
        <div className="rounded-2xl border border-[#0e1925]/10 bg-[#f4f8fb] p-6 sm:p-8">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#156ea1]">
            KEY SUMMARY · DIRECT ANSWER
          </p>
          <p data-speakable className="mt-3 text-[16px] leading-[1.7] text-[#0e1925]">
            {article.directAnswer}
          </p>
        </div>

        {showDistinctBody ? (
          <p className="text-[17px] leading-[1.75] text-[#3a4756]">{article.content}</p>
        ) : null}

        {/* Long-Form Sections */}
        {article.sections.map((sec) => (
          <section key={sec.title} className="space-y-3">
            <h2 className="text-2xl sm:text-[30px] font-medium tracking-[-0.03em] text-[#0e1925]">
              {sec.title}
            </h2>
            <p className="text-[16px] leading-[1.75] text-[#3a4756]">{sec.text}</p>
          </section>
        ))}

        {/* Key Takeaways */}
        {article.keyTakeaways.length > 0 ? (
          <div className="rounded-2xl border border-[#0e1925]/10 bg-[#f4f8fb] p-6 sm:p-8">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#526071]">
              TAKEAWAYS
            </h2>
            <ul className="mt-4 space-y-3 text-sm text-[#0e1925]">
              {article.keyTakeaways.map((kt) => (
                <li key={kt} className="flex items-start gap-3">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#156ea1]" aria-hidden="true" />
                  <span>{kt}</span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        {/* Sources */}
        {safeSources.length > 0 ? (
          <div className="border-t border-black/[0.08] pt-6 text-xs text-[#475569]">
            <p className="font-semibold uppercase tracking-[0.18em] text-[#526071]">
              Official References
            </p>
            <ul className="mt-3 space-y-1.5">
              {safeSources.map((src) => (
                <li key={src.url}>
                  <a
                    href={src.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-[#0e1925] hover:text-[#156ea1] hover:underline"
                  >
                    <span>{src.title}</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </article>

      {article.faqs.length > 0 ? (
        <Faq
          items={article.faqs}
          eyebrow="BRIEFING QUESTIONS"
          primary="Questions raised by"
          muted="this note"
          compact
        />
      ) : null}

      {/* Related Residences */}
      <section className="mx-auto max-w-[1260px] px-4 py-16 sm:px-8">
        <SectionEyebrow>ON OUR BOOKS</SectionEyebrow>
        <SplitHeading
          primary="Related Dubai"
          muted="residences"
          size="md"
          inline
          className="mt-4"
        />
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
          {relatedListings.map((item) => (
            <PropertyCard key={item.slug} listing={item} />
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 pb-16 sm:px-8">
        <EnquiryForm
          context="advisory"
          subject={article.title}
          heading="Discuss this briefing with our desk"
          subheading="Request recent DLD comparables or an itemized AED cost breakdown for a specific building."
        />
      </section>
    </div>
  );
}
