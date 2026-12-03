import type { Metadata } from "next";
import Link from "next/link";
import { SITE } from "@/lib/swk";
import { buildMetadata, breadcrumbSchema, webPageLd } from "@/lib/seo";
import { JsonLd } from "@/components/seo/json-ld";
import { AvenloPageHeader } from "@/components/avenlo/page-header";

const PAGE_DESCRIPTION =
  "SWK Properties LLC (RERA ORN 51517) Privacy Policy under UAE PDPL (Federal Decree-Law No. 45 of 2021): data collected, retention, AML duties, and your rights.";

export const metadata: Metadata = buildMetadata({
  title: "Privacy Policy — UAE PDPL Data Notice",
  description: PAGE_DESCRIPTION,
  path: "/privacy",
});

export default function PrivacyPolicyPage() {
  return (
    <div className="bg-transparent">
      <JsonLd
        id="ld-privacy"
        data={[
          webPageLd({
            name: "Privacy Policy — UAE PDPL Data Notice",
            description: PAGE_DESCRIPTION,
            path: "/privacy",
            type: "WebPage",
          }),
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Privacy Policy", path: "/privacy" },
          ]),
        ]}
      />

      <AvenloPageHeader
        eyebrow="ALIGNED WITH UAE PDPL · FEDERAL DECREE-LAW NO. 45 OF 2021"
        title="Privacy Policy"
        italic="& Data Notice"
        compact
        breadcrumb={[
          { label: "Home", href: "/" },
          { label: "Privacy Policy" },
        ]}
        meta={
          <span>
            Last Updated: December 2026 · Controller: {SITE.legalName} (RERA ORN {SITE.orn})
          </span>
        }
      />

      <article className="mx-auto my-12 max-w-3xl rounded-3xl border border-white/80 bg-white/90 px-6 py-12 sm:px-10 shadow-[0_20px_54px_rgba(12,56,96,0.09)] backdrop-blur-2xl space-y-10 text-[15px] leading-[1.75] text-[#334155]">
        <section>
          <h2 className="text-2xl font-medium tracking-[-0.03em] text-[#0e1925]">
            1. Who We Are &amp; Regulatory Scope
          </h2>
          <p className="mt-3">
            {SITE.legalName} (&ldquo;SWK Properties&rdquo;, &ldquo;we&rdquo;, &ldquo;us&rdquo;) is a real estate brokerage licensed in Dubai under RERA Office Registration Number (ORN) {SITE.orn}, located at {SITE.address.full}. This Privacy Policy explains how we handle personal data in accordance with UAE Federal Decree-Law No. 45 of 2021 regarding the Protection of Personal Data (UAE PDPL) and applicable international privacy principles.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-medium tracking-[-0.03em] text-[#0e1925]">
            2. Personal Data We Collect
          </h2>
          <ul className="mt-3 list-disc pl-5 space-y-2">
            <li>
              <strong className="font-medium text-[#0e1925]">Enquiry &amp; Viewing Data:</strong> Full name, phone/WhatsApp number, email address, property interest, preferred viewing dates/times (GST), and optional budget notes when you submit a form or subscribe to monthly launch notes.
            </li>
            <li>
              <strong className="font-medium text-[#0e1925]">Regulatory Transaction Documents (Offline / Secure Channels Only):</strong> When you formally instruct SWK to buy, sell, or lease a property, Dubai Land Department (DLD) and UAE Anti-Money Laundering (AML) regulations require identity, passport, Emirates ID, or Title Deed verification through official channels. Never send passport scans or banking details through website forms or chat.
            </li>
            <li>
              <strong className="font-medium text-[#0e1925]">Technical &amp; Attribution Data:</strong> First-touch and latest-touch referral parameters (UTM tags), display preferences stored in your browser, and—only where you grant consent via{" "}
              <Link href="/cookies" className="text-[#0e1925] underline underline-offset-4">
                Cookie Settings
              </Link>
              —anonymous page interaction events.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-medium tracking-[-0.03em] text-[#0e1925]">
            3. Lawful Basis &amp; Purpose of Processing
          </h2>
          <p className="mt-3">
            We process your contact details based on your explicit consent when submitting an enquiry or newsletter opt-in, or to take pre-contractual steps at your request (preparing a shortlist, scheduling a viewing, or onboarding a mandate via RERA Form A). We do not sell, rent, or trade your personal data to third-party lead brokers.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-medium tracking-[-0.03em] text-[#0e1925]">
            4. Data Sharing &amp; Cross-Border Safeguards
          </h2>
          <p className="mt-3">
            Where you request an off-plan project registration, viewing, or mortgage referral, relevant details are shared strictly with the assigned SWK advisor, the developer&apos;s official sales registration desk, or the Dubai Land Department (DLD / Ejari / Trakheesi) as required by UAE law.
          </p>
          <p className="mt-3">
            Our internal systems and their database are hosted by Amazon Web Services and Supabase in Stockholm, Sweden (European Union), a jurisdiction whose data protection law (GDPR) provides at least the protection required by UAE Federal Decree-Law No. 45 of 2021.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-medium tracking-[-0.03em] text-[#0e1925]">
            5. Data Retention &amp; Your Rights Under UAE PDPL
          </h2>
          <p className="mt-3">
            Website enquiry records that do not progress to a regulated real estate transaction are retained for up to 24 months unless you request earlier deletion. Tax invoices and accounting records are kept as required by UAE tax law. You may request access to, correction of, or erasure of your personal data, or withdraw marketing consent at any time by emailing{" "}
            <a href={`mailto:${SITE.email}`} className="text-[#0e1925] underline underline-offset-4">
              {SITE.email}
            </a>{" "}
            or calling{" "}
            <a href={`tel:${SITE.phoneTel}`} className="text-[#0e1925] underline underline-offset-4">
              {SITE.phone}
            </a>
            .
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-medium tracking-[-0.03em] text-[#0e1925]">
            6. Service Providers (Processors)
          </h2>
          <ul className="mt-3 list-disc pl-5 space-y-2">
            <li><strong className="font-medium text-[#0e1925]">Hosting &amp; security:</strong> Cloudflare (website delivery, DDoS protection, encrypted storage of enquiry records).</li>
            <li><strong className="font-medium text-[#0e1925]">Enquiry handling:</strong> Email and CRM providers used solely to respond to and manage your enquiry.</li>
            <li><strong className="font-medium text-[#0e1925]">Maps:</strong> Google Maps embeds on contact, community, and property pages. Google may set cookies when a map loads.</li>
            <li><strong className="font-medium text-[#0e1925]">Analytics (with consent only):</strong> Google Tag Manager and Google Analytics configured in Google Consent Mode v2, remaining disabled until you accept analytics cookies.</li>
            <li><strong className="font-medium text-[#0e1925]">Messaging:</strong> WhatsApp (Meta) when you choose to message us there; Meta&apos;s own privacy policy applies.</li>
            <li><strong className="font-medium text-[#0e1925]">AI service providers:</strong> our software may use AI to draft replies or summarise notes. Phone numbers, identity numbers, bank details and email addresses are removed before any request is sent, and we do not use AI providers that store data without adequate safeguards.</li>
            <li><strong className="font-medium text-[#0e1925]">Phone calls:</strong> if our AI receptionist answers your call, you are told at the start and what you say is transcribed to pass your request to an advisor; transcripts are deleted after 90 days.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-medium tracking-[-0.03em] text-[#0e1925]">
            7. Anti-Money-Laundering (AML) Records
          </h2>
          <p className="mt-3">
            As a real estate brokerage we are a Designated Non-Financial Business and Profession under UAE Federal Decree-Law No. 20 of 2018 on anti-money laundering and counter-terrorist financing. When a transaction proceeds we must verify identity (KYC), may be required to report to the UAE Financial Intelligence Unit via goAML, and must retain transaction and identification records for at least five years. These statutory obligations override deletion requests for regulated records.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-medium tracking-[-0.03em] text-[#0e1925]">
            8. Security, Children &amp; Complaints
          </h2>
          <p className="mt-3">
            Data is transmitted over HTTPS and restricted to authorised SWK personnel. This website is intended for adults aged 18 and over. If you have concerns regarding data handling, contact{" "}
            <a href={`mailto:${SITE.email}`} className="text-[#0e1925] underline underline-offset-4">
              {SITE.email}
            </a>{" "}
            or the UAE Data Office.
          </p>
        </section>
      </article>
    </div>
  );
}
