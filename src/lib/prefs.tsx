"use client";

import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from "react";

export type CurrencyCode = "AED" | "USD" | "EUR" | "GBP" | "INR" | "RUB" | "CNY" | "USDT";
type AreaUnit = "sqft" | "sqm";

/** Indicative FX rates relative to AED (AED pegged at 3.6725 to USD). Settlement is always in AED via DLD. */
export const CURRENCY_RATES_UPDATED = "December 2026";
export const CURRENCY_RATES: Record<
  CurrencyCode,
  { symbol: string; rateFromAed: number; label: string }
> = {
  AED: { symbol: "AED", rateFromAed: 1, label: "AED · UAE Dirham (Primary)" },
  USD: { symbol: "US$", rateFromAed: 1 / 3.6725, label: "USD · US Dollar (Approx.)" },
  EUR: { symbol: "€", rateFromAed: 0.251, label: "EUR · Euro (Approx.)" },
  GBP: { symbol: "£", rateFromAed: 0.214, label: "GBP · British Pound (Approx.)" },
  INR: { symbol: "₹", rateFromAed: 23.0, label: "INR · Indian Rupee (Approx.)" },
  RUB: { symbol: "₽", rateFromAed: 25.4, label: "RUB · Russian Ruble (Approx.)" },
  CNY: { symbol: "CN¥", rateFromAed: 1.94, label: "CNY · Chinese Yuan (Approx.)" },
  USDT: { symbol: "USDT", rateFromAed: 1 / 3.6725, label: "USDT · Tether stablecoin (≈ USD)" },
};

type AnalyticsEventName =
  | "property_view"
  | "property_search"
  | "search_no_results"
  | "form_start"
  | "enquiry_success"
  | "whatsapp_click"
  | "phone_click"
  | "lead_qualified";

interface AttributionSnapshot {
  firstTouchSource: string;
  firstTouchAt: string;
  latestTouchSource: string;
  latestTouchAt: string;
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
  utm_term: string;
  utm_content: string;
  gclid: string;
  fbclid: string;
  msclkid: string;
  referrer: string;
  landingPage: string;
}

interface CookieConsentState {
  decided: boolean;
  essential: true;
  analytics: boolean;
  preferences: boolean;
  updatedAt: string;
}

interface PrefsContextValue {
  hydrated: boolean;
  currency: CurrencyCode;
  setCurrency: (c: CurrencyCode) => void;
  areaUnit: AreaUnit;
  setAreaUnit: (u: AreaUnit) => void;
  formatPrice: (aed: number, opts?: { compact?: boolean; includeApprox?: boolean }) => string;
  formatArea: (sqFt: number, opts?: { short?: boolean }) => string;
  savedSlugs: string[];
  toggleSaved: (slug: string) => void;
  compareSlugs: string[];
  toggleCompare: (slug: string) => void;
  clearCompare: () => void;
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  assistantOpen: boolean;
  setAssistantOpen: (open: boolean) => void;
  cookieConsent: CookieConsentState;
  updateCookieConsent: (partial: { analytics: boolean; preferences: boolean }) => void;
  attribution: AttributionSnapshot;
  trackEvent: (event: AnalyticsEventName, payload?: Record<string, string | number | boolean>) => void;
  toastMessage: string | null;
  notify: (msg: string) => void;
}

const DEFAULT_ATTRIBUTION: AttributionSnapshot = {
  firstTouchSource: "direct",
  firstTouchAt: "",
  latestTouchSource: "direct",
  latestTouchAt: "",
  utm_source: "",
  utm_medium: "",
  utm_campaign: "",
  utm_term: "",
  utm_content: "",
  gclid: "",
  fbclid: "",
  msclkid: "",
  referrer: "",
  landingPage: "",
};

const DEFAULT_CONSENT: CookieConsentState = {
  decided: false,
  essential: true,
  analytics: false,
  preferences: false,
  updatedAt: "",
};

const SAFE_SLUG_PATTERN = /^[a-z0-9][a-z0-9-]{0,160}$/i;
const PII_KEY_PATTERN = /(?:email|mail|phone|mobile|tel|whatsapp|name|passport|emirates|card|password|token|secret|address)/i;
const PREFERENCE_STORAGE_KEYS = ["swk_currency", "swk_area_unit", "swk_saved_slugs", "swk_compare_slugs"] as const;

function clipParam(val: string | null, max = 100): string {
  return val ? val.replace(/[\r\n\t]+/g, " ").trim().slice(0, max) : "";
}

function parseSlugList(raw: string | null, max = 50): string[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is string => typeof item === "string" && SAFE_SLUG_PATTERN.test(item))
      .slice(0, max);
  } catch {
    return [];
  }
}

function parseConsent(raw: string | null): CookieConsentState | null {
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return null;
    const obj = parsed as Record<string, unknown>;
    return {
      decided: Boolean(obj.decided),
      essential: true,
      analytics: Boolean(obj.analytics),
      preferences: Boolean(obj.preferences),
      updatedAt: typeof obj.updatedAt === "string" ? obj.updatedAt.slice(0, 40) : "",
    };
  } catch {
    return null;
  }
}

function parseAttribution(raw: string | null): AttributionSnapshot | null {
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return null;
    const obj = parsed as Record<string, unknown>;
    const str = (k: string, fallbackKey?: string) => {
      const val = obj[k] ?? (fallbackKey ? obj[fallbackKey] : undefined);
      return typeof val === "string" ? val.slice(0, 140) : "";
    };
    return {
      firstTouchSource: str("firstTouchSource") || "direct",
      firstTouchAt: str("firstTouchAt"),
      latestTouchSource: str("latestTouchSource") || "direct",
      latestTouchAt: str("latestTouchAt"),
      utm_source: str("utm_source", "utmSource"),
      utm_medium: str("utm_medium", "utmMedium"),
      utm_campaign: str("utm_campaign", "utmCampaign"),
      utm_term: str("utm_term", "utmTerm"),
      utm_content: str("utm_content", "utmContent"),
      gclid: str("gclid"),
      fbclid: str("fbclid"),
      msclkid: str("msclkid"),
      referrer: str("referrer"),
      landingPage: str("landingPage"),
    };
  } catch {
    return null;
  }
}

function extractReferrerHost(referrer: string, currentHost: string): string {
  if (!referrer) return "direct";
  try {
    const u = new URL(referrer);
    if (u.hostname.toLowerCase() === currentHost.toLowerCase()) return "direct";
    return u.hostname.slice(0, 120);
  } catch {
    return "direct";
  }
}

const PrefsContext = createContext<PrefsContextValue | null>(null);

export function PrefsProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [currency, setCurrencyState] = useState<CurrencyCode>("AED");
  const [areaUnit, setAreaUnitState] = useState<AreaUnit>("sqft");
  const [savedSlugs, setSavedSlugs] = useState<string[]>([]);
  const [compareSlugs, setCompareSlugs] = useState<string[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [cookieConsent, setCookieConsent] = useState<CookieConsentState>(DEFAULT_CONSENT);
  const [attribution, setAttribution] = useState<AttributionSnapshot>(DEFAULT_ATTRIBUTION);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const canPersistPrefsRef = useRef(false);

  useEffect(() => {
    canPersistPrefsRef.current = cookieConsent.decided && cookieConsent.preferences;
  }, [cookieConsent.decided, cookieConsent.preferences]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const notify = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
      toastTimerRef.current = null;
    }, 3500);
  }, []);

  const captureAttributionSnapshot = useCallback((persist: boolean) => {
    try {
      const params = new URLSearchParams(window.location.search);
      const utm_source = clipParam(params.get("utm_source"), 80);
      const utm_medium = clipParam(params.get("utm_medium"), 80);
      const utm_campaign = clipParam(params.get("utm_campaign"), 100);
      const utm_term = clipParam(params.get("utm_term"), 100);
      const utm_content = clipParam(params.get("utm_content"), 100);
      const gclid = clipParam(params.get("gclid"), 100);
      const fbclid = clipParam(params.get("fbclid"), 100);
      const msclkid = clipParam(params.get("msclkid"), 100);
      const refHost = extractReferrerHost(document.referrer || "", window.location.hostname);
      const nowIso = new Date().toISOString();
      const sourceLabel = utm_source ? `${utm_source}/${utm_medium || "referral"}` : refHost;

      const existingAttr = persist ? parseAttribution(localStorage.getItem("swk_attribution")) : null;
      const nextAttr: AttributionSnapshot = {
        firstTouchSource: existingAttr?.firstTouchSource || sourceLabel,
        firstTouchAt: existingAttr?.firstTouchAt || nowIso,
        latestTouchSource: sourceLabel,
        latestTouchAt: nowIso,
        utm_source: utm_source || existingAttr?.utm_source || "",
        utm_medium: utm_medium || existingAttr?.utm_medium || "",
        utm_campaign: utm_campaign || existingAttr?.utm_campaign || "",
        utm_term: utm_term || existingAttr?.utm_term || "",
        utm_content: utm_content || existingAttr?.utm_content || "",
        gclid: gclid || existingAttr?.gclid || "",
        fbclid: fbclid || existingAttr?.fbclid || "",
        msclkid: msclkid || existingAttr?.msclkid || "",
        referrer: refHost,
        landingPage: existingAttr?.landingPage || window.location.pathname.slice(0, 140),
      };
      setAttribution(nextAttr);
      if (persist) {
        localStorage.setItem("swk_attribution", JSON.stringify(nextAttr));
      }
    } catch {
      // ignore storage errors in private mode
    }
  }, []);

  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    try {
      const parsedConsent = parseConsent(localStorage.getItem("swk_cookie_consent"));
      const prefsAllowed = Boolean(parsedConsent?.decided && parsedConsent.preferences);
      canPersistPrefsRef.current = prefsAllowed;

      if (prefsAllowed) {
        const savedCurr = localStorage.getItem("swk_currency");
        if (savedCurr && Object.hasOwn(CURRENCY_RATES, savedCurr)) {
          setCurrencyState(savedCurr as CurrencyCode);
        }
        const savedUnit = localStorage.getItem("swk_area_unit");
        if (savedUnit === "sqft" || savedUnit === "sqm") {
          setAreaUnitState(savedUnit);
        }
        setSavedSlugs(parseSlugList(localStorage.getItem("swk_saved_slugs"), 50));
        setCompareSlugs(parseSlugList(localStorage.getItem("swk_compare_slugs"), 4));
      }

      if (parsedConsent) {
        setCookieConsent(parsedConsent);
        captureAttributionSnapshot(parsedConsent.analytics);
      } else {
        captureAttributionSnapshot(false);
      }
    } catch {
      // ignore storage errors in private mode
    } finally {
      setHydrated(true);
    }
  }, [captureAttributionSnapshot]);
  /* eslint-enable react-hooks/set-state-in-effect */

  const setCurrency = useCallback((c: CurrencyCode) => {
    if (!Object.hasOwn(CURRENCY_RATES, c)) return;
    setCurrencyState(c);
    if (!canPersistPrefsRef.current) return;
    try {
      localStorage.setItem("swk_currency", c);
    } catch {}
  }, []);

  const setAreaUnit = useCallback((u: AreaUnit) => {
    if (u !== "sqft" && u !== "sqm") return;
    setAreaUnitState(u);
    if (!canPersistPrefsRef.current) return;
    try {
      localStorage.setItem("swk_area_unit", u);
    } catch {}
  }, []);

  const toggleSaved = useCallback(
    (slug: string) => {
      if (!SAFE_SLUG_PATTERN.test(slug)) return;
      setSavedSlugs((prev) => {
        const exists = prev.includes(slug);
        const next = exists ? prev.filter((item) => item !== slug) : [...prev, slug].slice(0, 50);
        if (canPersistPrefsRef.current) {
          try {
            localStorage.setItem("swk_saved_slugs", JSON.stringify(next));
          } catch {}
        }
        notify(exists ? "Removed from your shortlist" : "Saved to your shortlist");
        return next;
      });
    },
    [notify]
  );

  const toggleCompare = useCallback(
    (slug: string) => {
      if (!SAFE_SLUG_PATTERN.test(slug)) return;
      setCompareSlugs((prev) => {
        const exists = prev.includes(slug);
        if (!exists && prev.length >= 4) {
          notify("Compare up to 4 properties at once");
          return prev;
        }
        const next = exists ? prev.filter((item) => item !== slug) : [...prev, slug];
        if (canPersistPrefsRef.current) {
          try {
            localStorage.setItem("swk_compare_slugs", JSON.stringify(next));
          } catch {}
        }
        notify(exists ? "Removed from comparison" : "Added to comparison");
        return next;
      });
    },
    [notify]
  );

  const clearCompare = useCallback(() => {
    setCompareSlugs([]);
    try {
      localStorage.removeItem("swk_compare_slugs");
    } catch {}
  }, []);

  const updateCookieConsent = useCallback(
    (partial: { analytics: boolean; preferences: boolean }) => {
      const next: CookieConsentState = {
        decided: true,
        essential: true,
        analytics: Boolean(partial.analytics),
        preferences: Boolean(partial.preferences),
        updatedAt: new Date().toISOString(),
      };
      setCookieConsent(next);
      canPersistPrefsRef.current = next.preferences;
      try {
        localStorage.setItem("swk_cookie_consent", JSON.stringify(next));
        if (next.analytics) {
          captureAttributionSnapshot(true);
        } else {
          localStorage.removeItem("swk_attribution");
        }
        if (next.preferences) {
          localStorage.setItem("swk_currency", currency);
          localStorage.setItem("swk_area_unit", areaUnit);
          localStorage.setItem("swk_saved_slugs", JSON.stringify(savedSlugs));
          localStorage.setItem("swk_compare_slugs", JSON.stringify(compareSlugs));
        } else {
          for (const k of PREFERENCE_STORAGE_KEYS) localStorage.removeItem(k);
        }
      } catch {}
      notify("Cookie preferences saved");
    },
    [areaUnit, captureAttributionSnapshot, compareSlugs, currency, notify, savedSlugs]
  );

  const formatPrice = useCallback(
    (aed: number, opts?: { compact?: boolean; includeApprox?: boolean }) => {
      const isNeg = Number.isFinite(aed) && aed < 0;
      const safeAed = Number.isFinite(aed) ? Math.abs(aed) : 0;
      const sign = isNeg ? "-" : "";

      const formatCompact = (symbol: string, val: number) => {
        if (val >= 1_000_000) return `${sign}${symbol} ${(val / 1_000_000).toFixed(2).replace(/\.?0+$/, "")}M`;
        if (val >= 1_000) return `${sign}${symbol} ${Math.round(val / 1000)}K`;
        return `${sign}${symbol} ${Math.round(val).toLocaleString("en-US")}`;
      };

      const aedFormatted = opts?.compact
        ? formatCompact("AED", safeAed)
        : `${sign}AED ${Math.round(safeAed).toLocaleString("en-US")}`;

      if (currency === "AED" || !Object.hasOwn(CURRENCY_RATES, currency)) return aedFormatted;

      const info = CURRENCY_RATES[currency];
      const converted = Math.round(safeAed * info.rateFromAed);
      const convFormatted = opts?.compact
        ? formatCompact(info.symbol, converted)
        : `${sign}${info.symbol} ${converted.toLocaleString("en-US")}`;

      if (opts?.includeApprox === false) {
        return `${aedFormatted} (${convFormatted})`;
      }
      return `${aedFormatted} · Approx. ${convFormatted}`;
    },
    [currency]
  );

  const formatArea = useCallback(
    (sqFt: number, opts?: { short?: boolean }) => {
      const safeSqFt = Number.isFinite(sqFt) && sqFt >= 0 ? Math.round(sqFt) : 0;
      if (areaUnit === "sqft") {
        return `${safeSqFt.toLocaleString("en-US")} sq ft`;
      }
      const sqM = Math.round(safeSqFt * 0.092903);
      if (opts?.short) {
        return `${sqM.toLocaleString("en-US")} sq m`;
      }
      return `${sqM.toLocaleString("en-US")} sq m (${safeSqFt.toLocaleString("en-US")} sq ft)`;
    },
    [areaUnit]
  );

  const trackEvent = useCallback(
    (event: AnalyticsEventName, payload?: Record<string, string | number | boolean>) => {
      if (!cookieConsent.decided || !cookieConsent.analytics) return;
      try {
        const safePayload: Record<string, string | number | boolean> = {};
        if (payload) {
          for (const [k, v] of Object.entries(payload)) {
            if (PII_KEY_PATTERN.test(k)) continue;
            if (typeof v === "string") safePayload[k] = v.slice(0, 120);
            else if (typeof v === "number" && Number.isFinite(v)) safePayload[k] = v;
            else if (typeof v === "boolean") safePayload[k] = v;
          }
        }

        if (typeof window !== "undefined") {
          const w = window as unknown as { dataLayer?: unknown[] };
          w.dataLayer = w.dataLayer || [];
          w.dataLayer.push({
            event,
            timestamp: new Date().toISOString(),
            path: window.location.pathname,
            payload: safePayload,
          });
        }
      } catch {
        // non-blocking
      }
    },
    [cookieConsent.analytics, cookieConsent.decided]
  );

  return (
    <PrefsContext.Provider
      value={{
        hydrated,
        currency,
        setCurrency,
        areaUnit,
        setAreaUnit,
        formatPrice,
        formatArea,
        savedSlugs,
        toggleSaved,
        compareSlugs,
        toggleCompare,
        clearCompare,
        drawerOpen,
        setDrawerOpen,
        assistantOpen,
        setAssistantOpen,
        cookieConsent,
        updateCookieConsent,
        attribution,
        trackEvent,
        toastMessage,
        notify,
      }}
    >
      {children}
    </PrefsContext.Provider>
  );
}

export function usePrefs() {
  const ctx = useContext(PrefsContext);
  if (!ctx) {
    throw new Error("usePrefs must be used within PrefsProvider");
  }
  return ctx;
}
