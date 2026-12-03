"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUp, Check, ChevronDown, ChevronUp, ShieldCheck } from "lucide-react";
import { SITE, deskContact } from "@/lib/swk";
import { usePrefs } from "@/lib/prefs";
import { WhatsAppIcon } from "@/components/site/whatsapp-icon";
import { BrandLockup } from "@/components/site/brand-lockup";
import { PORTAL_PROFILES, SocialIconRow } from "@/components/site/social-links";

const DESKS = [deskContact("sales"), deskContact("general")];

const FOOTER_TC_CLAUSES = [
  {
    title: "1. Developer-Dependent Pricing & Availability",
    text: "All residences, launch guides (across Nakheel, Sobha, Emaar, Binghatti, DAMAC, Danube, Imtiaz, Azizi, and secondary listings), payment schedules, unit areas, incentives, and handover quarters depend on the respective developer, owner, and live market conditions and may change or be withdrawn without notice. Nothing on this site is a binding offer.",
  },
  {
    title: "2. Off-Plan Fees, RERA Escrow & Admin Charges",
    text: "Primary off-plan purchases in Dubai carry 0% buyer agency commission, no DLD Trustee transfer fee, and no mortgage registration fee at booking. Buyers pay the 4% DLD Oqood fee plus developer admin charges (typically AED 4,000–5,500) as stated in the official SPA and paid into the project's Dubai Law No. 8 of 2007 RERA escrow account.",
  },
  {
    title: "3. Calculator, Currency & Advisory Disclaimer",
    text: "Mortgage instalments, DLD closing estimates, rental yields, and currency conversions are mathematical guides in UAE Dirhams (AED) for general reference — not financial, lending, immigration, or tax advice. Mortgages remain subject to UAE Central Bank LTV/DBR rules and bank underwriting.",
  },
  {
    title: "4. Trademarks, AML/PDPL Compliance & Governing Law",
    text: "Developer names, trademarks, and architectural renders belong to their respective owners. SWK Properties LLC (RERA ORN 51517) operates under UAE AML/CTF Law (Federal Decree-Law No. 20 of 2018), UAE PDPL (Federal Decree-Law No. 45 of 2021), and UAE Cybercrime Law (Federal Decree-Law No. 34 of 2021), governed by UAE federal law and the courts of Dubai.",
  },
];

export function SiteFooter() {
  const { trackEvent, attribution } = usePrefs();
  const honeypotId = useId();
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [companyWebsite, setCompanyWebsite] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [subscribed, setSubscribed] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [tcExpanded, setTcExpanded] = useState(false);
  const formLoadedAtRef = useRef<number>(0);

  useEffect(() => {
    formLoadedAtRef.current = Date.now();
  }, []);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const trimmedEmail = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmedEmail)) {
      setErrorMsg("Enter a valid email address.");
      return;
    }
    if (!consent) {
      setErrorMsg("Tick the consent box to subscribe.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          context: "newsletter",
          email: trimmedEmail,
          marketingConsent: true,
          companyWebsite,
          formLoadedAt: formLoadedAtRef.current,
          pageUrl: typeof window !== "undefined" ? window.location.pathname : "/",
          attribution,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setErrorMsg(data.error || `Could not subscribe. Email ${SITE.email} directly.`);
      } else {
        setSubscribed(true);
        setEmail("");
        setConsent(false);
        trackEvent("enquiry_success", { context: "newsletter" });
      }
    } catch {
      setErrorMsg(`Network error. Email ${SITE.email} or message us on WhatsApp.`);
    } finally {
      setSubmitting(false);
    }
  };

  const scrollToTop = () => {
    if (typeof window === "undefined") return;
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  };

  return (
    <footer className="relative w-full overflow-hidden bg-[#0e1925] text-white">
      <div className="mx-auto max-w-[1260px] px-4 pt-20 pb-32 sm:px-8">
        {/* Top Brand Row */}
        <div className="mb-14 flex flex-wrap items-center justify-between gap-6 border-b border-white/[0.08] pb-10">
          <Link
            href="/"
            className="group inline-flex items-center rounded-xl transition-opacity duration-200 hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            aria-label="SWK Properties — Home"
          >
            <BrandLockup tone="dark" className="text-[15px] sm:text-[20px]" />
          </Link>

          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#162436] px-4 py-2 text-xs text-white/90">
            <span className="h-1.5 w-1.5 rounded-full bg-[#60c6f4]" aria-hidden="true" />
            <span>
              RERA ORN <strong>{SITE.reraOrn}</strong>
              {SITE.tradeLicense ? ` · Licence ${SITE.tradeLicense}` : ""} · Sheikh Zayed Road, Dubai
            </span>
          </div>
        </div>

        {/* Main 4-Column Architecture */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-8">
          {/* Col 1: Newsletter Card */}
          <div className="lg:col-span-4">
            <div className="rounded-2xl border border-white/[0.08] bg-[#162436] p-6 sm:p-7">
              <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#9bb2c9]">
                MONTHLY BRIEFING
              </p>
              <h3 className="mt-2.5 text-[20px] font-medium tracking-[-0.025em] text-white">
                Dubai launch notes, once a month.
              </h3>

              {subscribed ? (
                <div className="mt-5 flex items-center gap-2.5 rounded-xl border border-[#60c6f4]/30 bg-[#0e1925] px-4 py-3.5 text-sm text-[#60c6f4]">
                  <Check className="h-4 w-4 shrink-0" />
                  <span>Subscribed. Look out for our next Dubai briefing.</span>
                </div>
              ) : (
                <form onSubmit={handleSubscribe} className="mt-5 space-y-3" noValidate>
                  {/* Off-screen honeypot */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -left-[9999px] h-0 w-0 overflow-hidden opacity-0"
                  >
                    <label htmlFor={honeypotId}>Company Website</label>
                    <input
                      id={honeypotId}
                      type="text"
                      name="companyWebsite"
                      tabIndex={-1}
                      autoComplete="off"
                      value={companyWebsite}
                      onChange={(e) => setCompanyWebsite(e.target.value)}
                    />
                  </div>
                  <div>
                    <label htmlFor="footer-newsletter-email" className="sr-only">
                      Email address
                    </label>
                    <input
                      id="footer-newsletter-email"
                      type="email"
                      maxLength={200}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Enter your email"
                      autoComplete="email"
                      className="w-full rounded-lg border border-[#253649] bg-[#0e1925] px-4 py-3 text-base sm:text-sm text-white placeholder:text-[#8ea3b8] focus:border-white focus:outline-none"
                    />
                  </div>
                  <label className="flex cursor-pointer items-start gap-2.5 text-[11px] leading-snug text-[#b5c4d4]">
                    <input
                      type="checkbox"
                      checked={consent}
                      onChange={(e) => setConsent(e.target.checked)}
                      className="mt-0.5 h-4 w-4 shrink-0 accent-[#60c6f4]"
                    />
                    <span>
                      Send me monthly Dubai market &amp; developer launch notes (UAE PDPL opt-in; unsubscribe anytime).
                    </span>
                  </label>
                  {errorMsg ? (
                    <p className="text-xs text-rose-300" role="alert">
                      {errorMsg}
                    </p>
                  ) : null}
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full cursor-pointer rounded-lg bg-white px-5 py-3 text-[12px] font-semibold uppercase tracking-[0.16em] text-[#0e1925] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#60c6f4] hover:shadow-[0_12px_28px_rgba(96,198,244,0.32)] active:scale-[0.98] disabled:opacity-50"
                  >
                    {submitting ? "Subscribing..." : "Subscribe"}
                  </button>
                </form>
              )}
            </div>
          </div>

          {/* Col 2: MAIN PAGES */}
          <div className="lg:col-span-3">
            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#9bb2c9]">
              MAIN PAGES
            </p>
            <div className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2.5 text-[14px] text-white/85">
              <Link href="/" className="hover:text-[#60c6f4] transition-colors">Home</Link>
              <Link href="/agents" className="hover:text-[#60c6f4] transition-colors">Our Team</Link>
              <Link href="/about" className="hover:text-[#60c6f4] transition-colors">About</Link>
              <Link href="/insights" className="hover:text-[#60c6f4] transition-colors">Briefings</Link>
              <Link href="/properties" className="hover:text-[#60c6f4] transition-colors">Properties</Link>
              <Link href="/guides" className="hover:text-[#60c6f4] transition-colors">Guides</Link>
              <Link href="/off-plan" className="hover:text-[#60c6f4] transition-colors">Off-Plan</Link>
              <Link href="/faq" className="hover:text-[#60c6f4] transition-colors">FAQ</Link>
              <Link href="/developers" className="hover:text-[#60c6f4] transition-colors">Developers</Link>
              <Link href="/contact" className="hover:text-[#60c6f4] transition-colors">Contact</Link>
              <Link href="/communities" className="hover:text-[#60c6f4] transition-colors">Communities</Link>
              <Link href="/privacy" className="hover:text-[#60c6f4] transition-colors">Privacy</Link>
              <Link href="/terms" className="font-medium text-[#60c6f4] hover:underline transition-colors">Terms &amp; Conditions</Link>
              <Link href="/cookies" className="hover:text-[#60c6f4] transition-colors">Cookies</Link>
            </div>
          </div>

          {/* Col 3: SERVICES */}
          <div className="lg:col-span-2">
            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#9bb2c9]">
              SERVICES
            </p>
            <ul className="mt-4 space-y-2.5 text-[14px] text-white/85">
              <li><Link href="/services/off-plan-advisory" className="hover:text-[#60c6f4] transition-colors">Off-Plan Advisory</Link></li>
              <li><Link href="/services/secondary-market" className="hover:text-[#60c6f4] transition-colors">Buying &amp; Selling</Link></li>
              <li><Link href="/services/leasing-rental" className="hover:text-[#60c6f4] transition-colors">Leasing &amp; Ejari</Link></li>
              <li><Link href="/properties?type=Office" className="hover:text-[#60c6f4] transition-colors">Commercial Spaces</Link></li>
              <li><Link href="/services/investment-advisory" className="hover:text-[#60c6f4] transition-colors">Investment Advisory</Link></li>
              <li><Link href="/calculators" className="hover:text-[#60c6f4] transition-colors">Mortgage Calculator</Link></li>
              <li><Link href="/list-your-property" className="hover:text-[#60c6f4] transition-colors">List Your Property</Link></li>
            </ul>
          </div>

          {/* Col 4: OFFICE & CONTACTS */}
          <div className="lg:col-span-3">
            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#9bb2c9]">
              OFFICE &amp; DESKS
            </p>
            <div className="mt-4 space-y-2.5 text-[14px] text-white/85 leading-relaxed">
              <p>{SITE.address.full}</p>
              <p>
                <a href={`mailto:${SITE.email}`} className="hover:text-[#60c6f4] transition-colors">
                  {SITE.email}
                </a>
              </p>
              {DESKS.map((d) => (
                <div key={d.desk}>
                  <p className="text-[11px] uppercase tracking-[0.16em] text-[#9bb2c9]">
                    {d.label} <span className="normal-case tracking-normal">· {d.scope}</span>
                  </p>
                  <p className="flex flex-wrap items-center gap-2">
                    <a
                      href={`tel:${d.phoneRaw}`}
                      onClick={() => trackEvent("phone_click", { location: "footer", desk: d.desk })}
                      className="hover:text-[#60c6f4] transition-colors"
                    >
                      {d.phone}
                    </a>
                    <span className="text-white/30">·</span>
                    <a
                      href={d.whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => trackEvent("whatsapp_click", { location: "footer", desk: d.desk })}
                      className="inline-flex items-center gap-1 text-[#60c6f4] hover:underline"
                    >
                      <WhatsAppIcon className="h-3.5 w-3.5" />
                      <span>WhatsApp</span>
                    </a>
                  </p>
                </div>
              ))}
              <p className="text-xs text-white/75">
                UK Advisory (Rex):{" "}
                <a
                  href={`tel:${SITE.ukAdvisoryPhoneRaw}`}
                  onClick={() => trackEvent("phone_click", { location: "footer", desk: "uk_advisory" })}
                  className="text-white/95 hover:text-[#60c6f4] transition-colors"
                >
                  {SITE.ukAdvisoryPhone}
                </a>
              </p>
              <p className="text-xs text-[#9bb2c9]">{SITE.hours.full}</p>
            </div>

            <div className="mt-5">
              <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#9bb2c9]">Follow SWK</p>
              <SocialIconRow
                className="mt-2.5"
                buttonClassName="border border-white/15 bg-[#162436] text-white/85 hover:border-[#60c6f4] hover:text-[#60c6f4]"
              />
              {PORTAL_PROFILES.length ? (
                <p className="mt-3 text-xs text-white/75">
                  Our listings on{" "}
                  {PORTAL_PROFILES.map((p, i) => (
                    <span key={p.label}>
                      {i > 0 ? (i === PORTAL_PROFILES.length - 1 ? " & " : ", ") : null}
                      <a
                        href={p.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-white/95 underline-offset-4 hover:text-[#60c6f4] hover:underline"
                      >
                        {p.label}
                      </a>
                    </span>
                  ))}
                </p>
              ) : null}
            </div>
          </div>
        </div>

        {/* Mandatory Regulatory Disclosures Box */}
        <section
          aria-label="Terms and Conditions and Mandatory Regulatory Disclosures"
          className="mt-14 rounded-2xl border border-white/[0.12] bg-[#162436] p-5 sm:p-7"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="h-4 w-4 shrink-0 text-[#60c6f4]" aria-hidden="true" />
              <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-white">
                TERMS &amp; CONDITIONS · DEVELOPER PRICING &amp; MARKET DISCLOSURES
              </h3>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setTcExpanded((v) => !v)}
                aria-expanded={tcExpanded}
                aria-controls="footer-legal-clauses"
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-3.5 py-1.5 text-[11px] font-medium text-white/90 hover:border-[#60c6f4] hover:text-[#60c6f4]"
              >
                <span>{tcExpanded ? "Hide Clauses" : "Read 4 Key Clauses"}</span>
                {tcExpanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
              </button>
              <Link
                href="/terms"
                className="inline-flex items-center rounded-full bg-[#60c6f4] px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#0a1624] hover:bg-white transition-colors"
              >
                Full Terms →
              </Link>
            </div>
          </div>

          <p className="mt-4 text-[12px] leading-relaxed text-white/82">
            <strong className="text-white">Pricing &amp; Availability Notice:</strong> All properties, starting prices, unit availability, floor plans, incentives, and payment schedules on{" "}
            <strong className="text-white">{SITE.domain}</strong> depend on the respective developer, owner, and live market conditions, and may change or be withdrawn without notice. Nothing on this site is a binding legal offer or financial, tax, or lending advice. Primary Dubai off-plan bookings carry{" "}
            <strong className="text-[#60c6f4]">0% buyer commission</strong>,{" "}
            <strong className="text-[#60c6f4]">no mortgage registration fee at booking</strong>, and{" "}
            <strong className="text-[#60c6f4]">no DLD Trustee fee</strong>; buyers pay 4% DLD Oqood plus developer admin fees (approx. AED 4,000–5,500) as stated in the official SPA.
          </p>

          <div
            id="footer-legal-clauses"
            className={`mt-4 grid-cols-1 gap-4 md:grid-cols-2 border-t border-white/[0.08] pt-4 text-[11.5px] leading-relaxed text-[#b5c4d4] ${
              tcExpanded ? "grid" : "hidden"
            }`}
          >
            {FOOTER_TC_CLAUSES.map((clause) => (
              <div key={clause.title} className="space-y-1">
                <p className="font-semibold text-white/95">{clause.title}</p>
                <p>{clause.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Bottom Utility Row */}
        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/[0.08] pt-8 sm:flex-row">
          {/* Pill 1: Language & DLD Registry */}
          <div className="inline-flex items-center gap-3 rounded-full border border-white/10 bg-[#162436] px-4 py-2 text-xs text-white/85">
            <Link href="/ar" hrefLang="ar" lang="ar" className="hover:text-[#60c6f4] transition-colors">
              العربية
            </Link>
            <span className="text-white/30">·</span>
            <a
              href="https://dubailand.gov.ae"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#60c6f4] transition-colors"
            >
              Verify on dubailand.gov.ae ↗
            </a>
          </div>

          {/* Pill 2: Copyright + Legal */}
          <div className="inline-flex flex-wrap items-center justify-center gap-2 rounded-full border border-white/10 bg-[#162436] px-4 py-2 text-xs text-white/80">
            <span>
              © <span suppressHydrationWarning>{new Date().getFullYear()}</span> {SITE.legalName}. RERA ORN {SITE.reraOrn}.
            </span>
            <span className="text-white/30">·</span>
            <Link href="/terms" className="text-[#60c6f4] hover:underline">
              Terms
            </Link>
            <span className="text-white/30">·</span>
            <Link href="/privacy" className="hover:text-white">
              Privacy
            </Link>
          </div>

          {/* Pill 3: Back to Top */}
          <button
            type="button"
            onClick={scrollToTop}
            className="group inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/15 bg-[#162436] px-4 py-2 text-[11px] font-medium uppercase tracking-[0.16em] text-white/90 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#60c6f4] hover:bg-[#60c6f4] hover:text-[#0a1624] hover:shadow-[0_10px_24px_rgba(96,198,244,0.3)]"
          >
            <span>Back to top</span>
            <ArrowUp className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-y-0.5" />
          </button>
        </div>
      </div>
    </footer>
  );
}
