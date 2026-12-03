import type { Metadata } from "next";
import { Check } from "lucide-react";
import { deskContact, SITE, team } from "@/lib/swk";
import { buildMetadata } from "@/lib/seo";
import { BracketLink } from "@/components/avenlo/bracket-button";
import { SectionEyebrow } from "@/components/avenlo/motion";

export const metadata: Metadata = buildMetadata({
  title: "Enquiry Confirmed — Thank You",
  description:
    "Your enquiry has been logged by SWK Properties (RERA ORN 51517). Review your reference number and next steps.",
  path: "/thank-you",
  noIndex: true,
});

const SAFE_REF_RE = /^SWK-(?:ENQ|NEWS)-\d{4}-[A-Z0-9]{6,12}$/;

const ALLOWED_AGENT_LABELS = new Set<string>([
  "SWK Advisory Desk",
  "SWK Sheikh Zayed Road Desk",
  ...team.map((m) => m.name),
  ...team.map((m) => `${m.name} (${m.role})`),
]);

function sanitizeAgentLabel(raw: string | undefined, fallback: string): string {
  if (!raw) return fallback;
  const trimmed = raw.trim();
  return ALLOWED_AGENT_LABELS.has(trimmed) ? trimmed : fallback;
}

export default async function ThankYouPage({
  searchParams,
}: {
  searchParams: Promise<{ ref?: string; agent?: string; backup?: string; desk?: string }>;
}) {
  const sp = await searchParams;
  const rawRef = (sp.ref || "").trim();
  const referenceId = SAFE_REF_RE.test(rawRef) ? rawRef : "SWK-ENQ-VERIFIED";
  const assignedAgent = sanitizeAgentLabel(
    sp.agent,
    "Mohammad Haseeb (Sales & Operations Manager)"
  );
  const backupAgent = sanitizeAgentLabel(sp.backup, "SWK Sheikh Zayed Road Desk");
  const targetDesk = deskContact(sp.desk === "general" ? "general" : "sales");

  return (
    <section className="flex min-h-[75vh] items-center justify-center bg-white/20 backdrop-blur-[2px] px-4 py-20 sm:px-8">
      <div className="w-full max-w-2xl rounded-2xl border border-white/85 bg-white/92 backdrop-blur-xl shadow-[0_24px_60px_rgba(12,56,96,0.1)] p-8 sm:p-12 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#0e1925] text-[#7ad1f7]">
          <Check className="h-6 w-6" aria-hidden="true" />
        </div>

        <div className="mt-6">
          <SectionEyebrow align="center">REFERENCE · {referenceId}</SectionEyebrow>
        </div>

        <h1 className="mt-5 text-[36px] sm:text-[48px] font-medium leading-[1.05] tracking-[-0.04em] text-[#0e1925]">
          Your request is with our{" "}
          <span className="italic font-light">Dubai desk</span>
        </h1>

        <p className="mx-auto mt-4 max-w-lg text-sm sm:text-base leading-relaxed text-[#3a4756]">
          Routed to <strong className="font-medium text-[#0e1925]">{assignedAgent}</strong> (backup coverage: {backupAgent}) at 25th Floor, Al Saqr Building, Sheikh Zayed Road.
        </p>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 rounded-2xl bg-[#f4f8fb] p-5 text-left text-xs text-[#3a4756]">
          <div>
            <p className="font-medium text-[#0e1925]">Response Window</p>
            <p className="mt-1 leading-relaxed">
              Within 2 hours during Dubai business hours ({SITE.hours.full}), or first thing the next business morning.
            </p>
          </div>
          <div>
            <p className="font-medium text-[#0e1925]">Direct Desk</p>
            <p className="mt-1 leading-relaxed">
              Sales (off-plan, secondary, handover, mortgages):{" "}
              <a href={`tel:${SITE.salesPhoneRaw}`} className="font-medium text-[#0e1925] underline hover:text-[#156ea1]">
                {SITE.salesPhone}
              </a>
              <br />
              Leasing &amp; general:{" "}
              <a href={`tel:${SITE.phoneTel}`} className="font-medium text-[#0e1925] underline hover:text-[#156ea1]">
                {SITE.phone}
              </a>
              <br />
              Please quote <span className="font-mono">{referenceId}</span>.
            </p>
          </div>
        </div>

        <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
          <BracketLink
            href={`${targetDesk.whatsappUrl}?text=${encodeURIComponent(
              `Hello SWK Properties, I just submitted enquiry ${referenceId} and would like to connect.`
            )}`}
            external
            variant="light"
            size="md"
          >
            Continue on WhatsApp
          </BracketLink>
          <BracketLink href="/off-plan" variant="light" size="md">
            Explore Off-Plan Launches
          </BracketLink>
        </div>
      </div>
    </section>
  );
}
