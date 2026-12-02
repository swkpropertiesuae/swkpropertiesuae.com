"use client";

import { useEffect } from "react";
import { usePrefs } from "@/lib/prefs";
import { GTM_ID, USE_DIRECT_GA } from "@/lib/analytics-config";

type Gtag = (...args: unknown[]) => void;

/**
 * Google Tag Manager (or fallback direct GA4) with UAE PDPL / Consent Mode v2.
 * All non-essential storage defaults to "denied" until the visitor grants consent.
 */
export function Analytics() {
  const { cookieConsent } = usePrefs();

  useEffect(() => {
    if ((!GTM_ID && !USE_DIRECT_GA) || !cookieConsent.decided) return;
    const gtag = (window as unknown as { gtag?: Gtag }).gtag;
    const state = (on: boolean) => (on ? "granted" : "denied");
    gtag?.("consent", "update", {
      analytics_storage: state(cookieConsent.analytics),
      ad_storage: state(cookieConsent.analytics),
      ad_user_data: state(cookieConsent.analytics),
      ad_personalization: state(cookieConsent.analytics),
      functionality_storage: state(cookieConsent.preferences),
      personalization_storage: state(cookieConsent.preferences),
    });
  }, [cookieConsent]);

  if (!GTM_ID) return null;

  return (
    <noscript>
      <iframe
        src={`https://www.googletagmanager.com/ns.html?id=${encodeURIComponent(GTM_ID)}`}
        height="0"
        width="0"
        style={{ display: "none", visibility: "hidden" }}
        title="Google Tag Manager"
      />
    </noscript>
  );
}
