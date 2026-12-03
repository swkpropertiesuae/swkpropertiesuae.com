/**
 * Analytics IDs and single-source loading policy.
 *
 * Kept in a plain (server + client) module so server-rendered <Script> URLs stay valid.
 * In development, analytics stays off unless NEXT_PUBLIC_GTM_ID or NEXT_PUBLIC_GA_ID is set explicitly.
 */
const DEFAULT_PROD_GTM = process.env.NODE_ENV === "production" ? "GTM-NMJ9MVNG" : "";
const RAW_GTM = process.env.NEXT_PUBLIC_GTM_ID ?? DEFAULT_PROD_GTM;
const RAW_GA = process.env.NEXT_PUBLIC_GA_ID ?? "";

export const GTM_ID = /^GTM-[A-Z0-9]{4,16}$/.test(RAW_GTM) ? RAW_GTM : "";
export const GA_ID = /^G-[A-Z0-9]{4,16}$/.test(RAW_GA) ? RAW_GA : "";
export const USE_DIRECT_GA = !GTM_ID && Boolean(GA_ID);
