import { NextResponse } from "next/server";
import siteUpdatesJson from "@/data/site-updates.json";
import promotionsJson from "@/data/promotions.json";
import { API_SECURITY_HEADERS, isSafeOutboundWebhookUrl } from "@/lib/security";

// Public-identity privacy filter (normalized for zero-width chars, separators, and case).
const RESTRICTED_TOKENS = ["c2hhYmli", "c2lyYWo="].map((b) => Buffer.from(b, "base64").toString("utf8"));
const PUBLIC_PRIVACY_GUARD = new RegExp(`(${RESTRICTED_TOKENS.join("|")})`, "i");

const ALLOWED_CMS_HOSTS = new Set(["os.swk.properties", "www.swkpropertiesuae.com"]);
const MAX_CMS_BYTES = 128 * 1024;

function isCleanPublicPayload(payload: unknown): boolean {
  try {
    const normalized = JSON.stringify(payload)
      .replace(/[\u200B-\u200D\uFEFF]/g, "")
      .normalize("NFKC");
    return !PUBLIC_PRIVACY_GUARD.test(normalized);
  } catch {
    return false;
  }
}

function isPlainRecord(val: unknown): val is Record<string, unknown> {
  return Boolean(val) && typeof val === "object" && !Array.isArray(val);
}

/**
 * Public CMS feed with SSRF/size protection and bundled JSON fallback.
 */
export async function GET() {
  const cmsUrl = process.env.SWK_OS_CMS_URL?.trim();
  if (cmsUrl && isSafeOutboundWebhookUrl(cmsUrl)) {
    try {
      const parsedUrl = new URL(cmsUrl);
      if (ALLOWED_CMS_HOSTS.has(parsedUrl.hostname.toLowerCase())) {
        const res = await fetch(cmsUrl, {
          headers: { Accept: "application/json" },
          redirect: "manual",
          signal: AbortSignal.timeout(4500),
        });
        if (res.ok) {
          const text = await res.text();
          if (text.length <= MAX_CMS_BYTES) {
            const remote: unknown = JSON.parse(text);
            if (isPlainRecord(remote) && isCleanPublicPayload(remote)) {
              const safePayload = {
                source: "live" as const,
                siteUpdates: isPlainRecord(remote.siteUpdates) ? remote.siteUpdates : siteUpdatesJson,
                promotions: Array.isArray(remote.promotions) ? remote.promotions : promotionsJson,
              };
              return NextResponse.json(safePayload, {
                headers: {
                  ...API_SECURITY_HEADERS,
                  "Cache-Control": "public, max-age=60, s-maxage=120",
                },
              });
            }
          }
        }
      }
    } catch {
      // Fall back cleanly to bundled JSON
    }
  }

  const fallback = {
    source: "bundled" as const,
    siteUpdates: siteUpdatesJson,
    promotions: promotionsJson,
  };

  if (!isCleanPublicPayload(fallback)) {
    return NextResponse.json(
      { source: "bundled", siteUpdates: {}, promotions: [] },
      { headers: { ...API_SECURITY_HEADERS, "Cache-Control": "no-store" } }
    );
  }

  return NextResponse.json(fallback, {
    headers: {
      ...API_SECURITY_HEADERS,
      "Cache-Control": "public, max-age=60, s-maxage=120",
    },
  });
}
