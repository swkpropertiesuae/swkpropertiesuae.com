/**
 * Analytics IDs and single-source loading policy.
 *
 * Kept in a plain (server + client) module on purpose: exporting these from a
 * "use client" file turns them into client references on the server, which
 * breaks server-rendered <Script> URLs.
 *
 * Single-source analytics policy:
 * - When GTM_ID is configured, Google Tag Manager is the sole tag loader (manage GA4 inside GTM)
 *   so pageviews and conversion events are never double-counted.
 * - Direct GA4 (gtag.js) is only loaded as a fallback when GTM_ID is intentionally unset.
 */
const RAW_GTM = process.env.NEXT_PUBLIC_GTM_ID ?? "GTM-NMJ9MVNG";
const RAW_GA = process.env.NEXT_PUBLIC_GA_ID ?? "";

export const GTM_ID = /^GTM-[A-Z0-9]{4,16}$/.test(RAW_GTM) ? RAW_GTM : "";
export const GA_ID = /^G-[A-Z0-9]{4,16}$/.test(RAW_GA) ? RAW_GA : "";
export const USE_DIRECT_GA = !GTM_ID && Boolean(GA_ID);
