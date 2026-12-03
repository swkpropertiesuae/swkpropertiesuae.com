"use client";

import * as React from "react";
import { Check } from "lucide-react";
import { usePrefs } from "@/lib/prefs";
import { AvenloPageHeader } from "@/components/avenlo/page-header";

const TRACKER_INVENTORY = [
  {
    name: "swk_cookie_consent",
    category: "Essential",
    storage: "localStorage",
    purpose: "Stores your cookie and analytics consent choices so you are not re-prompted on every visit.",
    retention: "Until changed or cleared",
  },
  {
    name: "swk_currency, swk_area_unit",
    category: "Preferences",
    storage: "localStorage",
    purpose: "Remembers your display currency (AED/USD/EUR/GBP/INR/RUB) and area unit (sq ft / sq m).",
    retention: "Until cleared",
  },
  {
    name: "swk_saved_slugs, swk_compare_slugs, swk_saved_searches",
    category: "Preferences",
    storage: "localStorage",
    purpose: "Stores shortlisted residences, comparison tray items, and saved search filters locally in your browser.",
    retention: "Until cleared",
  },
  {
    name: "swk_attribution",
    category: "Analytics",
    storage: "localStorage",
    purpose: "Records first-touch and latest-touch UTM referral parameters for enquiry channel attribution.",
    retention: "Until cleared",
  },
  {
    name: "Google Tag Manager / Analytics (_ga, _gcl_*)",
    category: "Analytics",
    storage: "Third-party cookies",
    purpose: "Measures site performance under Google Consent Mode v2 and remains disabled unless you opt in.",
    retention: "Up to 13 months (per Google)",
  },
  {
    name: "Google Maps & YouTube (nocookie) embeds",
    category: "Third-party",
    storage: "Third-party cookies",
    purpose: "Loads interactive maps on location sections and privacy-enhanced 3D walkthrough videos only after you click play.",
    retention: "Per Google's policy",
  },
];

export default function CookieSettingsPage() {
  const { cookieConsent, updateCookieConsent } = usePrefs();
  const [analytics, setAnalytics] = React.useState(cookieConsent?.analytics ?? false);
  const [preferences, setPreferences] = React.useState(cookieConsent?.preferences ?? true);
  const [savedToast, setSavedToast] = React.useState(false);
  const toastTimerRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const [syncedConsent, setSyncedConsent] = React.useState(cookieConsent);
  if (cookieConsent !== syncedConsent) {
    setSyncedConsent(cookieConsent);
    if (cookieConsent) {
      setAnalytics(cookieConsent.analytics);
      setPreferences(cookieConsent.preferences);
    }
  }

  const persist = (nextA: boolean, nextP: boolean) => {
    setAnalytics(nextA);
    setPreferences(nextP);
    updateCookieConsent({ analytics: nextA, preferences: nextP });
    setSavedToast(true);
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setSavedToast(false);
      toastTimerRef.current = null;
    }, 3000);
  };

  return (
    <div className="bg-transparent">
      <AvenloPageHeader
        eyebrow="UAE PDPL · GRANULAR CONSENT & STORAGE"
        title="Cookie Settings"
        italic="& Storage Inventory"
        lead="Control how SWK Properties uses browser storage and analytics. Essential storage stays active for security and consent memory; adjust Preferences and Analytics below anytime."
        compact
        breadcrumb={[
          { label: "Home", href: "/" },
          { label: "Cookies" },
        ]}
      />

      <div className="mx-auto max-w-4xl px-4 py-14 sm:px-8 space-y-12">
        {/* Interactive Consent Panel */}
        <section className="rounded-2xl border border-white/85 bg-white/92 backdrop-blur-xl shadow-[0_18px_48px_rgba(12,56,96,0.09)] p-6 sm:p-8 space-y-6">
          <h2 className="text-xl font-medium tracking-[-0.025em] text-[#0e1925]">
            Consent Categories
          </h2>

          <div className="flex items-start justify-between gap-4 border-b border-black/[0.08] pb-5">
            <div>
              <h3 className="text-base font-medium text-[#0e1925]">
                1. Strictly Necessary &amp; Security Storage
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#475569]">
                Required for form spam protection, duplicate-submission prevention, and saving your privacy consent choice.
              </p>
            </div>
            <span className="shrink-0 rounded-full bg-[#0e1925] px-3 py-1 text-[10px] font-medium uppercase tracking-[0.16em] text-[#7ad1f7]">
              Always Active
            </span>
          </div>

          <div className="flex items-start justify-between gap-4 border-b border-black/[0.08] pb-5">
            <div>
              <h3 className="text-base font-medium text-[#0e1925]">
                2. Functional Preferences (Currency, sq ft/sq m &amp; Shortlist)
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#475569]">
                Remembers your preferred reference currency, area unit, saved searches, and shortlisted residences.
              </p>
            </div>
            <input
              type="checkbox"
              checked={preferences}
              onChange={(e) => setPreferences(e.target.checked)}
              aria-label="Enable Functional Preferences"
              className="mt-1 h-5 w-5 shrink-0 cursor-pointer accent-[#0e1925]"
            />
          </div>

          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className="text-base font-medium text-[#0e1925]">
                3. Analytics &amp; Enquiry Attribution (Google Consent Mode v2)
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#475569]">
                Measures anonymous search, calculator, and UTM performance without sharing personal contact details.
              </p>
            </div>
            <input
              type="checkbox"
              checked={analytics}
              onChange={(e) => setAnalytics(e.target.checked)}
              aria-label="Enable Analytics"
              className="mt-1 h-5 w-5 shrink-0 cursor-pointer accent-[#0e1925]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3 border-t border-black/[0.08] pt-5">
            <button
              type="button"
              onClick={() => persist(analytics, preferences)}
              className="cursor-pointer rounded-full bg-[#0e1925] px-6 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-white hover:bg-[#22344a]"
            >
              Save Preferences
            </button>
            <button
              type="button"
              onClick={() => persist(true, true)}
              className="cursor-pointer rounded-full border border-black/15 bg-white px-5 py-2.5 text-xs font-medium text-[#0e1925] hover:bg-[#e4ecf3]"
            >
              Accept All
            </button>
            <button
              type="button"
              onClick={() => persist(false, false)}
              className="cursor-pointer rounded-full border border-black/15 bg-white px-5 py-2.5 text-xs font-medium text-[#3a4756] hover:text-[#0e1925]"
            >
              Essential Only
            </button>
            <span role="status" aria-live="polite" className="min-h-[1.25rem] inline-flex items-center">
              {savedToast ? (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#156ea1]">
                  <Check className="h-4 w-4" aria-hidden="true" /> Preferences saved
                </span>
              ) : null}
            </span>
          </div>
        </section>

        {/* Storage Inventory Table */}
        <section className="space-y-4">
          <h2 className="text-2xl font-medium tracking-[-0.03em] text-[#0e1925]">
            Complete Cookie &amp; Browser Storage Inventory
          </h2>
          <div className="overflow-x-auto rounded-2xl border border-black/[0.08] bg-white shadow-[0_14px_40px_rgba(12,56,96,0.06)]">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#f4f8fb] text-[#0e1925]">
                <tr>
                  <th scope="col" className="p-4 font-medium">Key / Identifier</th>
                  <th scope="col" className="p-4 font-medium">Category</th>
                  <th scope="col" className="p-4 font-medium">Mechanism</th>
                  <th scope="col" className="p-4 font-medium">Purpose</th>
                  <th scope="col" className="p-4 font-medium">Retention</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/[0.06] bg-white text-[#3a4756]">
                {TRACKER_INVENTORY.map((row) => (
                  <tr key={row.name}>
                    <td className="p-4 font-mono text-[#0e1925]">{row.name}</td>
                    <td className="p-4">{row.category}</td>
                    <td className="p-4">{row.storage}</td>
                    <td className="p-4 leading-relaxed">{row.purpose}</td>
                    <td className="p-4">{row.retention}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
