import { NextRequest, NextResponse } from "next/server";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { deskContact, deskForContext, SITE, team } from "@/lib/swk";
import {
  API_SECURITY_HEADERS,
  checkRateLimit,
  getClientIp,
  getSubnetKey,
  isSafeOutboundWebhookUrl,
  isValidEmail,
  normalizeInternationalPhone,
  readJsonBodyBounded,
  sanitizeMultiline,
  sanitizePageUrl,
  sanitizeSingleLine,
  signHmacSha256Hex,
  verifySameOriginRequest,
} from "@/lib/security";

/**
 * Lead intake endpoint for SWK Properties.
 * Enforces JSON-only POST, Same-Origin CSRF validation, short-circuited multi-tier rate limiting,
 * bounded body parsing, honeypot/dwell validation, E.164 phone checks, and SSRF-safe webhook delivery.
 */

type RateLimiterBinding = {
  limit: (opts: { key: string }) => Promise<{ success: boolean }>;
};

type LeadEnv = {
  LEAD_WEBHOOK_URL?: string;
  LEAD_WEBHOOK_SECRET?: string;
  RESEND_API_KEY?: string;
  LEAD_EMAIL_TO?: string;
  LEAD_EMAIL_FROM?: string;
  /** Dedicated private R2 bucket (`swk-leads`) — never share the public/media bucket for customer PII. */
  LEADS?: { put: (key: string, value: string, options?: object) => Promise<unknown> };
  API_ENQUIRY_LIMITER?: RateLimiterBinding;
};

interface EnquiryPayload {
  name?: string;
  phone?: string;
  countryCode?: string;
  email?: string;
  message?: string;
  context?: string;
  preferredContact?: string;
  marketingConsent?: boolean;
  viewingDate?: string;
  viewingTimeGst?: string;
  viewingMode?: string;
  propertyRef?: string;
  propertyTitle?: string;
  community?: string;
  developer?: string;
  agentSlug?: string;
  pageUrl?: string;
  language?: string;
  attribution?: Record<string, unknown>;
  companyWebsite?: string;
  formLoadedAt?: number;
}

const DEDUPE_WINDOW_MS = 45_000;
const MAX_DEDUPE_ENTRIES = 2000;
const MIN_HUMAN_DWELL_MS = 600;
const MAX_CLOCK_SKEW_MS = 60_000;
const OUTBOUND_TIMEOUT_MS = 8_000;

const recentSubmissions = new Map<string, { at: number; enquiryId: string }>();

/** Maps both camelCase (PrefsProvider) and snake_case UTM/attribution keys to canonical snake_case. */
const ATTRIBUTION_KEY_MAP: Record<string, string> = {
  utm_source: "utm_source",
  utmSource: "utm_source",
  utm_medium: "utm_medium",
  utmMedium: "utm_medium",
  utm_campaign: "utm_campaign",
  utmCampaign: "utm_campaign",
  utm_term: "utm_term",
  utmTerm: "utm_term",
  utm_content: "utm_content",
  utmContent: "utm_content",
  gclid: "gclid",
  fbclid: "fbclid",
  msclkid: "msclkid",
  referrer: "referrer",
  landingPage: "landingPage",
  firstTouchSource: "firstTouchSource",
  latestTouchSource: "latestTouchSource",
};

const ALLOWED_CONTEXTS = new Set([
  "general",
  "newsletter",
  "exit-intent-brief",
  "buying",
  "off-plan",
  "investment",
  "viewing",
  "renting",
  "selling",
  "renting-out",
  "management",
  "mortgage",
  "commercial",
  "property",
  "advisory",
  "callback",
  "brochure",
  "hot-project",
  "saved-search",
]);

const ALLOWED_PREFERRED_CONTACTS = new Set(["WhatsApp", "Phone", "Phone Call", "Email", "Video Call"]);
const ALLOWED_VIEWING_MODES = new Set([
  "In-person viewing (Dubai)",
  "In-Person Viewing",
  "Live WhatsApp Video Tour",
  "Video Tour",
  "Private Office Consultation",
]);
const ALLOWED_LANGUAGES = new Set(["en", "ar"]);

function jsonReply(body: Record<string, unknown>, status = 200, extraHeaders?: Record<string, string>) {
  return NextResponse.json(body, {
    status,
    headers: {
      ...API_SECURITY_HEADERS,
      ...(extraHeaders ?? {}),
    },
  });
}

function setDedupe(key: string, value: { at: number; enquiryId: string }) {
  if (recentSubmissions.has(key)) recentSubmissions.delete(key);
  recentSubmissions.set(key, value);
  while (recentSubmissions.size > MAX_DEDUPE_ENTRIES) {
    const oldest = recentSubmissions.keys().next().value;
    if (oldest === undefined) break;
    recentSubmissions.delete(oldest);
  }
}

function purgeExpiredDedupe(now: number) {
  for (const [k, v] of recentSubmissions) {
    if (now - v.at > DEDUPE_WINDOW_MS) recentSubmissions.delete(k);
  }
}

function sanitizeAttribution(raw: unknown): Record<string, string> {
  const out: Record<string, string> = {};
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return out;
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    const mapped = ATTRIBUTION_KEY_MAP[k];
    if (!mapped) continue;
    const clean = sanitizeSingleLine(v, 140);
    if (clean) out[mapped] = clean;
  }
  return out;
}

function parseValidFutureDate(raw: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(raw)) return "";
  const [y, m, d] = raw.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) return "";
  const todayUtc = new Date();
  todayUtc.setUTCHours(0, 0, 0, 0);
  const maxDate = new Date(todayUtc.getTime() + 365 * 86_400_000);
  if (dt.getTime() < todayUtc.getTime() - 86_400_000 || dt.getTime() > maxDate.getTime()) return "";
  return raw;
}

const member = (slug: string) => team.find((m) => m.slug === slug);
const label = (slug: string) => {
  const m = member(slug);
  return m ? `${m.name} (${m.role})` : "SWK Advisory Desk";
};

function assignLeadOwner(payload: EnquiryPayload) {
  const community = sanitizeSingleLine(payload.community, 120).toLowerCase();
  const pick = (primary: string, backup: string, reason: string) => {
    const m = member(primary);
    const resolvedBackup = backup === primary ? "mohammed-islam" : backup;
    return {
      primaryAgent: m?.name ?? "SWK Advisory Desk",
      primaryRole: m?.role ?? "Advisory",
      backupAgent: label(resolvedBackup),
      routingReason: reason,
    };
  };
  const requestedSlug = sanitizeSingleLine(payload.agentSlug, 60);
  if (requestedSlug && member(requestedSlug)) {
    return pick(requestedSlug, "mohammad-haseeb", "Requested consultant");
  }
  if (payload.context === "renting-out" || payload.context === "renting" || community.includes("marina")) {
    return pick("fareed-choudhary", "talha-shabbir", "Leasing & secondary desk");
  }
  if (community.includes("hills") || community.includes("jvc")) {
    return pick("talha-shabbir", "issaadi-chahrazed", "Villa & townhouse desk");
  }
  return pick("mohammad-haseeb", "mohammed-islam", "Principal advisory desk");
}

function readEnv(): LeadEnv {
  try {
    return getCloudflareContext().env as unknown as LeadEnv;
  } catch {
    return process.env as unknown as LeadEnv;
  }
}

function leadEmailHtml(lead: Record<string, unknown>) {
  const esc = (v: unknown) =>
    String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
  return `<h2>New enquiry ${esc(lead.enquiryId)}</h2><pre style="font:13px/1.5 monospace;white-space:pre-wrap">${esc(
    JSON.stringify(lead, null, 2)
  )}</pre>`;
}

function formatDubaiGstNow(): string {
  return `${new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Dubai",
  }).format(new Date())} GST`;
}

function generateEnquiryId(prefix: "SWK-ENQ" | "SWK-NEWS"): string {
  return `${prefix}-${new Date().getFullYear()}-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
}

async function deliver(lead: Record<string, unknown> & { enquiryId: string }, env: LeadEnv) {
  const jobs: Promise<string>[] = [];

  if (env.LEAD_WEBHOOK_URL) {
    if (!isSafeOutboundWebhookUrl(env.LEAD_WEBHOOK_URL)) {
      console.error("Blocked unsafe outbound LEAD_WEBHOOK_URL (SSRF protection)", lead.enquiryId);
    } else {
      const serialized = JSON.stringify(lead);
      const headers: Record<string, string> = { "content-type": "application/json" };
      if (env.LEAD_WEBHOOK_SECRET) {
        headers.authorization = `Bearer ${env.LEAD_WEBHOOK_SECRET}`;
        headers["x-swk-signature-256"] = `sha256=${await signHmacSha256Hex(env.LEAD_WEBHOOK_SECRET, serialized)}`;
      }
      jobs.push(
        fetch(env.LEAD_WEBHOOK_URL, {
          method: "POST",
          headers,
          body: serialized,
          redirect: "manual",
          signal: AbortSignal.timeout(OUTBOUND_TIMEOUT_MS),
        }).then((r) => {
          if (r.status < 200 || r.status >= 300) throw new Error(`webhook ${r.status}`);
          return "webhook";
        })
      );
    }
  }

  if (env.RESEND_API_KEY) {
    const contact = lead.contact as { name: string; email: string };
    const safeRecipients = (env.LEAD_EMAIL_TO || SITE.email)
      .split(",")
      .map((s) => s.trim())
      .filter(isValidEmail);
    const safeSubject = sanitizeSingleLine(`New enquiry ${lead.enquiryId} — ${contact.name}`, 180);
    const rawFrom = sanitizeSingleLine(env.LEAD_EMAIL_FROM || "", 160);
    const safeFrom =
      rawFrom && !/[\r\n]/.test(rawFrom)
        ? rawFrom
        : `SWK Website <leads@${SITE.domain}>`;

    if (safeRecipients.length > 0) {
      const resendBody: Record<string, unknown> = {
        from: safeFrom,
        to: safeRecipients,
        subject: safeSubject,
        html: leadEmailHtml(lead),
      };
      if (isValidEmail(contact.email)) {
        resendBody.reply_to = contact.email;
      }
      jobs.push(
        fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            "content-type": "application/json",
            authorization: `Bearer ${env.RESEND_API_KEY}`,
          },
          body: JSON.stringify(resendBody),
          redirect: "manual",
          signal: AbortSignal.timeout(OUTBOUND_TIMEOUT_MS),
        }).then((r) => {
          if (!r.ok) throw new Error(`resend ${r.status}`);
          return "email";
        })
      );
    }
  }

  if (env.LEADS?.put) {
    const d = new Date();
    const key = `leads/${d.getUTCFullYear()}/${String(d.getUTCMonth() + 1).padStart(2, "0")}/${lead.enquiryId}.json`;
    jobs.push(
      env.LEADS.put(key, JSON.stringify(lead, null, 2), {
        httpMetadata: { contentType: "application/json" },
      }).then(() => "r2-private")
    );
  }

  const results = await Promise.allSettled(jobs);
  const delivered = results.flatMap((r) => (r.status === "fulfilled" ? [r.value] : []));
  results.forEach((r) => {
    if (r.status === "rejected") {
      console.error("lead delivery failed", lead.enquiryId, r.reason instanceof Error ? r.reason.message : "error");
    }
  });
  return delivered;
}

export async function POST(req: NextRequest) {
  const contentType = (req.headers.get("content-type") || "").toLowerCase();
  if (!contentType.startsWith("application/json")) {
    return jsonReply(
      { ok: false, error: "Unsupported Content-Type. Expected application/json." },
      415
    );
  }

  if (!verifySameOriginRequest(req, req.nextUrl)) {
    return jsonReply({ ok: false, error: "Cross-origin submission rejected." }, 403);
  }

  // Short-circuited multi-tier rate limiting so a single abusive IP cannot trip the global circuit breaker.
  const env = readEnv();
  const ip = getClientIp(req.headers);
  const subnet = getSubnetKey(ip);

  if (env.API_ENQUIRY_LIMITER?.limit) {
    try {
      const { success } = await env.API_ENQUIRY_LIMITER.limit({ key: `route-api:${ip}` });
      if (!success) {
        return jsonReply(
          { ok: false, error: "Too many enquiries submitted. Please wait 60 seconds or message us on WhatsApp." },
          429,
          { "Retry-After": "60" }
        );
      }
    } catch {
      // Fall through to in-memory bounded LRU limiter
    }
  }

  const limitChecks: Array<() => ReturnType<typeof checkRateLimit>> = [
    () => checkRateLimit(ip, { namespace: "api-enq-ip", limit: 5, windowMs: 60_000, penaltyBaseMs: 60_000 }),
    () => checkRateLimit(ip, { namespace: "api-enq-10m", limit: 15, windowMs: 600_000, penaltyBaseMs: 300_000 }),
    () => checkRateLimit(subnet, { namespace: "api-enq-sub", limit: 18, windowMs: 60_000, penaltyBaseMs: 60_000 }),
    () => checkRateLimit("global", { namespace: "api-enq-global", limit: 100, windowMs: 60_000, penaltyBaseMs: 30_000 }),
  ];

  for (const runCheck of limitChecks) {
    const verdict = runCheck();
    if (!verdict.allowed) {
      return jsonReply(
        { ok: false, error: "Too many requests. Please wait a moment or contact us directly on WhatsApp." },
        429,
        {
          "Retry-After": String(verdict.retryAfterSec),
          "X-RateLimit-Limit": String(verdict.limit),
          "X-RateLimit-Remaining": "0",
          "X-RateLimit-Reset": String(Math.ceil(verdict.resetAt / 1000)),
        }
      );
    }
  }

  const parsed = await readJsonBodyBounded<EnquiryPayload>(req, 16_384);
  if (!parsed.ok) {
    return jsonReply({ ok: false, error: parsed.error }, parsed.status);
  }
  const body = parsed.data;

  const rawContext = sanitizeSingleLine(body.context, 60).toLowerCase() || "general";
  const context = ALLOWED_CONTEXTS.has(rawContext) ? rawContext : "general";

  // Indistinguishable honeypot + bot dwell check (rejects missing or implausibly future timestamps).
  const nowMs = Date.now();
  const honeypotTripped = sanitizeSingleLine(body.companyWebsite, 100).length > 0;
  const loadedAt = typeof body.formLoadedAt === "number" && Number.isFinite(body.formLoadedAt) ? body.formLoadedAt : 0;
  const futureTimestamp = loadedAt > nowMs + MAX_CLOCK_SKEW_MS;
  const dwellTooFast = loadedAt <= 0 || futureTimestamp || (nowMs - loadedAt < MIN_HUMAN_DWELL_MS && nowMs >= loadedAt);

  if (honeypotTripped || dwellTooFast) {
    const prefix = context === "newsletter" ? "SWK-NEWS" : "SWK-ENQ";
    const reply: Record<string, unknown> = {
      ok: true,
      enquiryId: generateEnquiryId(prefix),
      submittedAtGst: formatDubaiGstNow(),
    };
    if (context !== "newsletter") {
      reply.routing = { primaryAgent: "Mohammad Haseeb" };
    }
    return jsonReply(reply, 200);
  }

  const email = sanitizeSingleLine(body.email, 254);
  const cleanAttribution = sanitizeAttribution(body.attribution);
  const cleanPageUrl = sanitizePageUrl(body.pageUrl);
  const userAgent = sanitizeSingleLine(req.headers.get("user-agent"), 240);

  // UAE PDPL-compliant newsletter subscription path
  if (context === "newsletter") {
    if (!isValidEmail(email)) {
      return jsonReply({ ok: false, error: "Please enter a valid email address." }, 400);
    }
    if (body.marketingConsent !== true) {
      return jsonReply(
        { ok: false, error: "Please confirm you wish to receive monthly Dubai property notes." },
        400
      );
    }

    const now = Date.now();
    purgeExpiredDedupe(now);
    const dedupeKey = `${email.toLowerCase()}|newsletter`;
    const previous = recentSubmissions.get(dedupeKey);
    if (previous) {
      return jsonReply(
        { ok: true, duplicate: true, enquiryId: previous.enquiryId, message: "You are already subscribed." },
        200
      );
    }

    const enquiryId = generateEnquiryId("SWK-NEWS");
    const submittedAtGst = formatDubaiGstNow();

    const lead = {
      enquiryId,
      type: "newsletter",
      submittedAtIso: new Date().toISOString(),
      submittedAtGst,
      status: "Subscribed",
      context: "newsletter",
      contact: {
        name: "Newsletter Subscriber",
        phone: "N/A",
        email,
        preferredContact: "Email",
      },
      message: "Subscribed to SWK Properties monthly Dubai market & developer launch notes.",
      consent: {
        enquiryProcessing: true,
        marketingOptIn: true,
        privacyPolicyVersion: "UAE-PDPL-2026.12",
      },
      attribution: cleanAttribution,
      pageUrl: cleanPageUrl,
      userAgent,
    };

    const delivered = await deliver(lead, env);
    if (delivered.length === 0) {
      console.error("newsletter not delivered: no channel configured or all failed", enquiryId);
      return jsonReply(
        {
          ok: false,
          error: `Unable to save your subscription right now. Please email ${SITE.email} or message us on WhatsApp at ${SITE.phoneDisplay}.`,
        },
        502
      );
    }
    setDedupe(dedupeKey, { at: now, enquiryId });
    return jsonReply({ ok: true, enquiryId, submittedAtGst }, 200);
  }

  // Standard property / advisory enquiry validation
  const name = sanitizeSingleLine(body.name, 120);
  if (name.length < 2) {
    return jsonReply({ ok: false, error: "Please enter your full name." }, 400);
  }

  const normalizedPhone = normalizeInternationalPhone(body.countryCode, body.phone);
  const isEmailOnlyAlert = context === "saved-search" && sanitizeSingleLine(body.preferredContact, 30) === "Email";
  if (!isEmailOnlyAlert && !normalizedPhone.valid) {
    return jsonReply(
      { ok: false, error: "Please enter a valid international phone or WhatsApp number (at least 7 digits)." },
      400
    );
  }

  const isQuickCallback = context === "exit-intent-brief" || (context === "saved-search" && !isEmailOnlyAlert);
  if ((!isQuickCallback || email.length > 0) && !isValidEmail(email)) {
    return jsonReply({ ok: false, error: "Please enter a valid email address." }, 400);
  }

  const now = Date.now();
  purgeExpiredDedupe(now);
  const dedupeKey = `${email.toLowerCase()}|${normalizedPhone.digits}|${context}`;
  const previous = recentSubmissions.get(dedupeKey);
  if (previous) {
    return jsonReply(
      {
        ok: true,
        duplicate: true,
        enquiryId: previous.enquiryId,
        message: "Your enquiry has already been logged. Our advisor is reviewing it now.",
      },
      200
    );
  }

  const routing = assignLeadOwner(body);
  const enquiryId = generateEnquiryId("SWK-ENQ");
  const submittedAtGst = formatDubaiGstNow();

  const validViewingDate = parseValidFutureDate(sanitizeSingleLine(body.viewingDate, 20));
  const rawPreferred = sanitizeSingleLine(body.preferredContact, 30);
  const preferredContact = ALLOWED_PREFERRED_CONTACTS.has(rawPreferred) ? rawPreferred : "WhatsApp";
  const rawMode = sanitizeSingleLine(body.viewingMode, 60);
  const viewingMode = ALLOWED_VIEWING_MODES.has(rawMode) ? rawMode : "In-person viewing (Dubai)";
  const rawLang = sanitizeSingleLine(body.language, 5).toLowerCase();
  const language = ALLOWED_LANGUAGES.has(rawLang) ? rawLang : "en";

  const lead = {
    enquiryId,
    submittedAtIso: new Date().toISOString(),
    submittedAtGst,
    status: "New",
    context,
    contact: {
      name,
      phone: normalizedPhone.valid ? normalizedPhone.formatted : "Not provided",
      email,
      preferredContact,
    },
    message: sanitizeMultiline(body.message, 4000),
    propertyContext: {
      propertyRef: sanitizeSingleLine(body.propertyRef, 60) || "N/A",
      propertyTitle: sanitizeSingleLine(body.propertyTitle, 200) || "General Advisory",
      community: sanitizeSingleLine(body.community, 120) || "Dubai",
      developer: sanitizeSingleLine(body.developer, 120) || "All",
    },
    viewingSlot: validViewingDate
      ? {
          date: validViewingDate,
          timeGst: sanitizeSingleLine(body.viewingTimeGst, 20) || "11:00 GST",
          mode: viewingMode,
        }
      : null,
    consent: {
      enquiryProcessing: true,
      marketingOptIn: body.marketingConsent === true,
      privacyPolicyVersion: "UAE-PDPL-2026.12",
    },
    attribution: cleanAttribution,
    pageUrl: cleanPageUrl,
    language,
    userAgent,
    routing,
  };

  const delivered = await deliver(lead, env);
  if (delivered.length === 0) {
    console.error("lead not delivered: no channel configured or all failed", enquiryId);
    return jsonReply(
      {
        ok: false,
        error: `We could not log your enquiry right now. Please message us on WhatsApp at ${deskContact(deskForContext(lead.context)).phone} or email ${SITE.email}.`,
      },
      502
    );
  }
  setDedupe(dedupeKey, { at: now, enquiryId });

  return jsonReply({ ok: true, enquiryId, submittedAtGst, routing: { primaryAgent: routing.primaryAgent } }, 200);
}

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: {
      ...API_SECURITY_HEADERS,
      Allow: "POST, OPTIONS",
    },
  });
}

function methodNotAllowed() {
  return jsonReply(
    { ok: false, error: "Method not allowed. Only POST JSON enquiries are accepted." },
    405,
    { Allow: "POST, OPTIONS" }
  );
}

export const GET = methodNotAllowed;
export const PUT = methodNotAllowed;
export const PATCH = methodNotAllowed;
export const DELETE = methodNotAllowed;
