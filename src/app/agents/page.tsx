import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { SITE, team, teamLanguagesSentence } from "@/lib/swk";
import { buildMeta, breadcrumbLd, itemListLd, webPageLd } from "@/lib/seo";
import { JsonLd } from "@/components/seo/json-ld";
import { AvenloPageHeader } from "@/components/avenlo/page-header";
import { CtaBanner } from "@/components/avenlo/motion";

const PAGE_DESCRIPTION = `Meet the RERA-registered Dubai property advisors at ${SITE.legalName} (ORN ${SITE.reraOrn}) covering off-plan launches, ready homes, Ejari leasing, and mortgages.`;

export const metadata: Metadata = buildMeta({
  title: "Dubai Property Advisors & Team",
  description: PAGE_DESCRIPTION,
  path: "/agents",
  image: "/img/hero/banner-agents.webp",
});

export default function AgentsPage() {
  return (
    <div className="bg-transparent">
      <JsonLd
        data={[
          webPageLd({
            name: "Dubai Property Advisors & Team",
            description: PAGE_DESCRIPTION,
            path: "/agents",
            type: "CollectionPage",
          }),
          breadcrumbLd([
            { name: "Home", path: "/" },
            { name: "Advisors", path: "/agents" },
          ]),
          itemListLd(
            "SWK Properties Dubai Advisory Team",
            team.map((m) => ({ name: m.name, path: `/agents/${m.slug}` }))
          ),
        ]}
      />

      <AvenloPageHeader
        eyebrow={`ADVISORY DESK · RERA ORN ${SITE.reraOrn}`}
        title="Specialist advisors across"
        italic="every Dubai desk"
        lead={`Your enquiry goes directly to the broker covering your target community, developer, or transaction stage — with native support in ${teamLanguagesSentence(", ", ", and ")}.`}
        breadcrumb={[
          { label: "Home", href: "/" },
          { label: "Advisors" },
        ]}
      />

      {/* 3-Column Studio Portrait Grid */}
      <section className="mx-auto max-w-[1260px] px-4 py-16 sm:px-8">
        <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {team.map((member) => (
            <Link
              key={member.slug}
              href={`/agents/${member.slug}`}
              className="group flex flex-col overflow-hidden rounded-2xl border border-white/80 bg-white/88 backdrop-blur-xl shadow-[0_16px_44px_rgba(12,56,96,0.08)] transition-all duration-300 hover:border-black/20 hover:shadow-[0_20px_50px_rgba(14,25,37,0.08)]"
            >
              <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#eef4f9]">
                <img
                  src={member.photo}
                  alt={member.name}
                  loading="lazy"
                  className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-[1.03]"
                />
              </div>
              <div className="flex flex-1 flex-col justify-between p-6">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h2 className="text-xl font-medium tracking-[-0.025em] text-[#0e1925]">
                        {member.name}
                      </h2>
                      <p className="mt-1 text-xs font-medium text-[#526071]">{member.role}</p>
                    </div>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-[#526071] group-hover:text-[#0e1925]" aria-hidden="true" />
                  </div>
                  <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-[#475569]">
                    {member.bio}
                  </p>
                </div>

                <div className="mt-5 space-y-2 border-t border-black/[0.06] pt-4 text-[11px] text-[#475569]">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span>
                      {member.languages.join(" · ")}
                      {member.addonLanguages.length > 0
                        ? ` · + ${member.addonLanguages.join(", ")} (Add-on)`
                        : ""}
                    </span>
                    <span className="font-medium text-[#0e1925]">{member.experienceYears}</span>
                  </div>
                  {member.directPhone ? (
                    <p className="font-mono text-[11px] font-medium text-[#156ea1]">
                      Direct: {member.phoneDisplay}
                    </p>
                  ) : null}
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <CtaBanner />
    </div>
  );
}
