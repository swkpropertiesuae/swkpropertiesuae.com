/**
 * API Security, Rate-Limiting, CSRF, SSRF & Input Sanitization Utilities
 * for SWK Properties (RERA ORN 51517).
 *
 * Pure Web Standards (no Node-only APIs) — runs cleanly on Cloudflare Workers and Node.js.
 * Edge WAF inspection for public routes lives in worker/index.js.
 */

const ALLOWED_ORIGINS = new Set<string>([
  "https://www.swkpropertiesuae.com",
  "https://swkpropertiesuae.com",
]);

export const API_SECURITY_HEADERS: Record<string, string> = {
  "Strict-Transport-Security": "max-age=63072000; includeSubDomains; preload",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "no-referrer",
  "Cross-Origin-Resource-Policy": "same-origin",
  "Cross-Origin-Opener-Policy": "same-origin",
  "X-Permitted-Cross-Domain-Policies": "none",
  "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
  Pragma: "no-cache",
  "Content-Security-Policy": "default-src 'none'; frame-ancestors 'none'",
};

/* -------------------------------------------------------------------------- */
/* CLIENT IP & SUBNET EXTRACTION                                              */
/* -------------------------------------------------------------------------- */
export function getClientIp(headers: Headers): string {
  const pick = (name: string) => {
    const v = headers.get(name)?.split(",")[0]?.trim();
    return v && v.length <= 64 ? v : "";
  };

  if (process.env.VERCEL) {
    return pick("x-vercel-forwarded-for") || pick("x-real-ip") || pick("x-forwarded-for") || "unknown";
  }

  // Cloudflare production Workers always set cf-connecting-ip and strip client copies.
  const cfIp = pick("cf-connecting-ip");
  if (cfIp) return cfIp;

  return pick("x-real-ip") || pick("x-forwarded-for") || "unknown";
}

function expandIpv6(ip: string): string[] | null {
  const clean = ip.toLowerCase().replace(/^\[|\]$/g, "").split("%")[0];
  if (!clean.includes(":")) return null;
  const halves = clean.split("::");
  if (halves.length > 2) return null;
  const left = halves[0] ? halves[0].split(":").filter(Boolean) : [];
  const right = halves[1] ? halves[1].split(":").filter(Boolean) : [];
  const missing = 8 - (left.length + right.length);
  if (missing < 0) return null;
  const full = [...left, ...Array<string>(missing).fill("0"), ...right];
  if (full.length !== 8) return null;
  return full.map((part) => part.padStart(4, "0"));
}

export function getSubnetKey(ip: string): string {
  if (!ip || ip === "unknown") return "unknown";
  const v4 = ip.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.\d{1,3}$/);
  if (v4) return `${v4[1]}.${v4[2]}.${v4[3]}.0/24`;
  if (ip.includes(":")) {
    const expanded = expandIpv6(ip);
    if (expanded) return `${expanded.slice(0, 3).join(":")}::/48`;
  }
  return ip;
}

/* -------------------------------------------------------------------------- */
/* BOUNDED LRU MULTI-TIER RATE LIMITER WITH EXPONENTIAL PENALTY               */
/* -------------------------------------------------------------------------- */
interface RateBucket {
  count: number;
  resetAt: number;
  violations: number;
  blockedUntil: number;
}

const MAX_RATE_BUCKETS = 4096;
const rateStore = new Map<string, RateBucket>();

function lruGet(key: string): RateBucket | undefined {
  const val = rateStore.get(key);
  if (val) {
    rateStore.delete(key);
    rateStore.set(key, val);
  }
  return val;
}

function lruSet(key: string, bucket: RateBucket): void {
  if (rateStore.has(key)) rateStore.delete(key);
  rateStore.set(key, bucket);
  while (rateStore.size > MAX_RATE_BUCKETS) {
    const oldestKey = rateStore.keys().next().value;
    if (oldestKey === undefined) break;
    rateStore.delete(oldestKey);
  }
}

interface RateLimitPolicy {
  namespace: string;
  limit: number;
  windowMs: number;
  penaltyBaseMs?: number;
}

interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetAt: number;
  retryAfterSec: number;
}

export function checkRateLimit(key: string, policy: RateLimitPolicy): RateLimitResult {
  const now = Date.now();
  const fullKey = `${policy.namespace}:${key}`;
  const existing = lruGet(fullKey);

  if (existing && existing.blockedUntil > now) {
    const retryAfterSec = Math.max(1, Math.ceil((existing.blockedUntil - now) / 1000));
    return {
      allowed: false,
      limit: policy.limit,
      remaining: 0,
      resetAt: existing.blockedUntil,
      retryAfterSec,
    };
  }

  if (!existing || now >= existing.resetAt) {
    const next: RateBucket = {
      count: 1,
      resetAt: now + policy.windowMs,
      violations: existing ? Math.max(0, existing.violations - 1) : 0,
      blockedUntil: 0,
    };
    lruSet(fullKey, next);
    return {
      allowed: true,
      limit: policy.limit,
      remaining: Math.max(0, policy.limit - 1),
      resetAt: next.resetAt,
      retryAfterSec: 0,
    };
  }

  if (existing.count >= policy.limit) {
    const nextViolations = Math.min(existing.violations + 1, 5);
    const penaltyBase = policy.penaltyBaseMs ?? Math.min(policy.windowMs, 60_000);
    const penaltyMs = Math.min(penaltyBase * Math.pow(2, nextViolations - 1), 15 * 60_000);
    const blockedUntil = Math.max(existing.resetAt, now + penaltyMs);
    lruSet(fullKey, {
      ...existing,
      violations: nextViolations,
      blockedUntil,
    });
    return {
      allowed: false,
      limit: policy.limit,
      remaining: 0,
      resetAt: blockedUntil,
      retryAfterSec: Math.max(1, Math.ceil((blockedUntil - now) / 1000)),
    };
  }

  const updated: RateBucket = {
    ...existing,
    count: existing.count + 1,
  };
  lruSet(fullKey, updated);

  return {
    allowed: true,
    limit: policy.limit,
    remaining: Math.max(0, policy.limit - updated.count),
    resetAt: updated.resetAt,
    retryAfterSec: 0,
  };
}

/* -------------------------------------------------------------------------- */
/* CSRF / SAME-ORIGIN VALIDATION                                              */
/* -------------------------------------------------------------------------- */
function isLocalhostHost(host: string): boolean {
  return /^(?:localhost|127\.0\.0\.1)(?::\d{1,5})?$/i.test(host);
}

function getRuntimeVercelOrigins(): Set<string> {
  const origins = new Set<string>();
  for (const raw of [
    process.env.VERCEL_URL,
    process.env.VERCEL_PROJECT_PRODUCTION_URL,
    process.env.VERCEL_BRANCH_URL,
  ]) {
    const clean = raw?.trim().replace(/^https?:\/\//i, "").replace(/\/.*$/, "").toLowerCase();
    if (clean) origins.add(`https://${clean}`);
  }
  return origins;
}

export function verifySameOriginRequest(request: Request, url: URL): boolean {
  const secFetchSite = request.headers.get("sec-fetch-site")?.toLowerCase().trim();
  if (secFetchSite && secFetchSite !== "same-origin" && secFetchSite !== "same-site" && secFetchSite !== "none") {
    return false;
  }

  const host = (request.headers.get("host") || url.host || "").toLowerCase();
  const allowLocal = process.env.NODE_ENV !== "production" && isLocalhostHost(host);
  const vercelOrigins = getRuntimeVercelOrigins();

  const isTrusted = (normalized: string, parsedHost: string): boolean => {
    if (ALLOWED_ORIGINS.has(normalized)) return true;
    if (vercelOrigins.has(normalized)) return true;
    if (allowLocal && isLocalhostHost(parsedHost)) return true;
    return false;
  };

  const origin = request.headers.get("origin")?.trim();
  if (origin) {
    if (origin === "null") return false;
    try {
      const parsed = new URL(origin);
      const parsedHost = parsed.host.toLowerCase();
      const normalized = `${parsed.protocol}//${parsedHost}`;
      return isTrusted(normalized, parsedHost);
    } catch {
      return false;
    }
  }

  const referer = request.headers.get("referer")?.trim();
  if (referer) {
    try {
      const parsed = new URL(referer);
      const parsedHost = parsed.host.toLowerCase();
      const normalized = `${parsed.protocol}//${parsedHost}`;
      return isTrusted(normalized, parsedHost);
    } catch {
      return false;
    }
  }

  const fetchMode = request.headers.get("sec-fetch-mode")?.toLowerCase().trim();
  if (fetchMode && fetchMode !== "same-origin") {
    return false;
  }

  return allowLocal;
}

/* -------------------------------------------------------------------------- */
/* STREAMING BOUNDED JSON BODY READER & PROTOTYPE POLLUTION SHIELD            */
/* -------------------------------------------------------------------------- */
const FORBIDDEN_KEYS = new Set(["__proto__", "constructor", "prototype"]);

function sanitizeJsonValue(value: unknown, depth: number, keyBudget: { remaining: number }): unknown {
  if (depth > 5) throw new Error("JSON_TOO_DEEP");
  if (value === null || typeof value === "boolean" || typeof value === "number") {
    if (typeof value === "number" && !Number.isFinite(value)) return 0;
    return value;
  }
  if (typeof value === "string") {
    return value
      .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
      .replace(/[\u202A-\u202E\u2066-\u2069]/g, "");
  }
  if (Array.isArray(value)) {
    if (value.length > 30) throw new Error("JSON_ARRAY_TOO_LARGE");
    return value.map((item) => sanitizeJsonValue(item, depth + 1, keyBudget));
  }
  if (typeof value === "object") {
    const out: Record<string, unknown> = Object.create(null);
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (FORBIDDEN_KEYS.has(k)) continue;
      keyBudget.remaining--;
      if (keyBudget.remaining < 0) throw new Error("JSON_TOO_MANY_KEYS");
      out[k] = sanitizeJsonValue(v, depth + 1, keyBudget);
    }
    return out;
  }
  return undefined;
}

export async function readJsonBodyBounded<T = Record<string, unknown>>(
  request: Request,
  maxBytes = 16_384
): Promise<{ ok: true; data: T } | { ok: false; status: number; error: string }> {
  const cl = Number(request.headers.get("content-length"));
  if (Number.isFinite(cl) && cl > maxBytes) {
    return { ok: false, status: 413, error: "Request body is too large." };
  }

  const reader = request.body?.getReader();
  if (!reader) {
    return { ok: false, status: 400, error: "Empty request body." };
  }

  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value) {
        totalBytes += value.byteLength;
        if (totalBytes > maxBytes) {
          await reader.cancel().catch(() => {});
          return { ok: false, status: 413, error: "Request body exceeds maximum permitted size." };
        }
        chunks.push(value);
      }
    }
  } catch {
    return { ok: false, status: 400, error: "Unable to read request body." };
  }

  if (totalBytes === 0) {
    return { ok: false, status: 400, error: "Empty request body." };
  }

  const merged = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }

  let parsed: unknown;
  try {
    const text = new TextDecoder("utf-8", { fatal: true }).decode(merged);
    parsed = JSON.parse(text);
  } catch {
    return { ok: false, status: 400, error: "Malformed JSON payload." };
  }

  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return { ok: false, status: 400, error: "JSON payload must be an object." };
  }

  try {
    const clean = sanitizeJsonValue(parsed, 0, { remaining: 80 }) as T;
    return { ok: true, data: clean };
  } catch {
    return { ok: false, status: 400, error: "JSON payload structure rejected." };
  }
}

/* -------------------------------------------------------------------------- */
/* OUTBOUND SSRF GUARD & HMAC SIGNING                                         */
/* -------------------------------------------------------------------------- */
const PRIVATE_OR_RESERVED_IPV4_RE =
  /^(?:0\.|10\.|100\.(?:6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.|127\.|169\.254\.|172\.(?:1[6-9]|2\d|3[01])\.|192\.0\.0\.|192\.0\.2\.|192\.168\.|198\.1[89]\.|198\.51\.100\.|203\.0\.113\.|22[4-9]\.|23\d\.|24\d\.|25[0-5]\.)/;

export function isSafeOutboundWebhookUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== "https:") return false;
    if (parsed.username || parsed.password) return false;

    const host = parsed.hostname.toLowerCase().replace(/^\[|\]$/g, "");
    if (!host) return false;
    if (
      host === "localhost" ||
      host.endsWith(".localhost") ||
      host.endsWith(".local") ||
      host.endsWith(".internal") ||
      host === "localtest.me" ||
      host.endsWith(".localtest.me") ||
      host === "metadata.google.internal" ||
      host === "metadata"
    ) {
      return false;
    }

    if (PRIVATE_OR_RESERVED_IPV4_RE.test(host)) return false;

    // Only apply IPv6 checks to literal IPv6 addresses so DNS hostnames like fc-crm.example.com are not blocked.
    if (host.includes(":")) {
      const expanded = expandIpv6(host);
      if (!expanded) return false;
      const firstHex = expanded[0];
      const joined = expanded.join(":");
      if (
        joined === "0000:0000:0000:0000:0000:0000:0000:0001" || // ::1 loopback
        joined === "0000:0000:0000:0000:0000:0000:0000:0000" || // :: unspecified
        /^f[cd]/i.test(firstHex) || // fc00::/7 ULA
        /^fe[89ab]/i.test(firstHex) || // fe80::/10 link-local
        /^ff/i.test(firstHex) || // ff00::/8 multicast
        joined.startsWith("0000:0000:0000:0000:0000:ffff:") || // ::ffff:0:0/96 IPv4-mapped
        joined.startsWith("0064:ff9b:") // 64:ff9b::/96 NAT64
      ) {
        return false;
      }
    }

    return true;
  } catch {
    return false;
  }
}

export async function signHmacSha256Hex(secret: string, payload: string): Promise<string> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, encoder.encode(payload));
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

/* -------------------------------------------------------------------------- */
/* INPUT & HEADER SANITIZATION HELPERS                                        */
/* -------------------------------------------------------------------------- */
export function sanitizeSingleLine(value: unknown, maxLen = 200): string {
  if (typeof value !== "string") return "";
  return value
    .replace(/[\r\n\t]+/g, " ")
    .replace(/\s{2,}/g, " ")
    .trim()
    .slice(0, maxLen);
}

export function sanitizeMultiline(value: unknown, maxLen = 4000): string {
  if (typeof value !== "string") return "";
  return value
    .replace(/\r\n?/g, "\n")
    .trim()
    .slice(0, maxLen);
}

export function sanitizePageUrl(value: unknown): string {
  const raw = sanitizeSingleLine(value, 500);
  if (!raw) return "";
  if (raw.startsWith("/") && !raw.startsWith("//")) return raw;
  try {
    const u = new URL(raw);
    if (ALLOWED_ORIGINS.has(`${u.protocol}//${u.host.toLowerCase()}`)) {
      return `${u.pathname}${u.search}`.slice(0, 500);
    }
    if (process.env.NODE_ENV !== "production" && isLocalhostHost(u.host.toLowerCase())) {
      return `${u.pathname}${u.search}`.slice(0, 500);
    }
  } catch {
    // ignore invalid URL
  }
  return "";
}

export function normalizeInternationalPhone(
  countryCodeRaw: unknown,
  phoneRaw: unknown
): { valid: boolean; formatted: string; digits: string } {
  const cc = sanitizeSingleLine(countryCodeRaw, 8).replace(/[^\d+]/g, "");
  const phone = sanitizeSingleLine(phoneRaw, 40);
  const rawDigits = phone.replace(/\D/g, "");

  if (!rawDigits || /^0+$/.test(rawDigits)) {
    return { valid: false, formatted: "", digits: "" };
  }

  // Handle explicit international prefixes ('+' or '00') without corrupting the E.164 value.
  if (phone.startsWith("+")) {
    const valid = rawDigits.length >= 8 && rawDigits.length <= 15 && !/^0+$/.test(rawDigits);
    return { valid, formatted: valid ? `+${rawDigits}` : "", digits: rawDigits };
  }
  if (phone.startsWith("00")) {
    const stripped = rawDigits.slice(2);
    const valid = stripped.length >= 8 && stripped.length <= 15 && !/^0+$/.test(stripped);
    return { valid, formatted: valid ? `+${stripped}` : "", digits: stripped };
  }

  if (rawDigits.length < 7 || rawDigits.length > 15) {
    return { valid: false, formatted: "", digits: rawDigits };
  }

  const ccDigits = cc.replace(/\D/g, "") || "971";
  if (rawDigits.startsWith(ccDigits) && rawDigits.length >= ccDigits.length + 7) {
    return { valid: rawDigits.length <= 15, formatted: `+${rawDigits}`, digits: rawDigits };
  }

  const trimmedLocal = rawDigits.replace(/^0+/, "");
  if (trimmedLocal.length < 6) {
    return { valid: false, formatted: "", digits: trimmedLocal };
  }
  const combinedDigits = `${ccDigits}${trimmedLocal}`;
  return {
    valid: combinedDigits.length >= 8 && combinedDigits.length <= 15,
    formatted: `+${ccDigits} ${trimmedLocal}`,
    digits: combinedDigits,
  };
}

export function isValidEmail(email: string): boolean {
  if (!email || email.length > 254) return false;
  if (/[\r\n,;]/.test(email)) return false;
  return /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/.test(
    email
  );
}
