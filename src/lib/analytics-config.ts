/**
 * Analytics IDs and the Consent Mode v2 bootstrap script.
 *
 * Kept in a plain (server + client) module on purpose: exporting these from a
 * "use client" file turns them into client references on the server, which
 * rendered the GTM/GA script URLs as "id=function(){throw Error(...)}" and
 * silently disabled analytics.
 */
const RAW_GTM = process.env.NEXT_PUBLIC_GTM_ID || "GTM-NMJ9MVNG";
const RAW_GA = process.env.NEXT_PUBLIC_GA_ID || "G-1FXMV3FTYL";

export const GTM_ID = /^GTM-[A-Z0-9]{4,16}$/.test(RAW_GTM) ? RAW_GTM : "";
export const GA_ID = /^G-[A-Z0-9]{4,16}$/.test(RAW_GA) ? RAW_GA : "";

/**
 * Inline Consent Mode v2 + GA4 config; runs in <head> before GTM/gtag loads.
 * Strictly defaults analytics_storage, ad_storage & functionality_storage to 'denied' (UAE PDPL).
 */
export const CONSENT_DEFAULT_SCRIPT = [
  "window.dataLayer = window.dataLayer || [];",
  "function gtag(){dataLayer.push(arguments);}",
  "window.gtag = gtag;",
  "gtag('js', new Date());",
  "gtag('consent', 'default', {",
  "  ad_storage: 'denied',",
  "  ad_user_data: 'denied',",
  "  ad_personalization: 'denied',",
  "  analytics_storage: 'denied',",
  "  functionality_storage: 'denied',",
  "  personalization_storage: 'denied',",
  "  security_storage: 'granted',",
  "  wait_for_update: 500",
  "});",
  "gtag('set', 'ads_data_redaction', true);",
  ...(GA_ID ? [`gtag('config', '${GA_ID}', { anonymize_ip: true });`] : []),
].join(" ");
