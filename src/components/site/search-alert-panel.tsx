"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { BellRing, CheckCircle2, X } from "lucide-react";
import { usePrefs } from "@/lib/prefs";
import { deskContact, deskForPurpose, SITE } from "@/lib/swk";

type Props = {
  /** Human summary of the current filters, e.g. "Rent · Dubai Marina · 2 beds". */
  summary: string;
  /** Listing purpose of the search, used to route the alert to the right desk. */
  purpose: string;
  onClose: () => void;
};

/**
 * Sign-up for new-listing alerts on the current search. The request goes to SWK OS as a lead
 * (context "saved-search"), where the owning desk sends matching listings by WhatsApp or email.
 */
export function SearchAlertPanel({ summary, purpose, onClose }: Props) {
  const { attribution, trackEvent } = usePrefs();
  const id = useId();
  const formLoadedAtRef = useRef<number>(0);
  const [name, setName] = useState("");
  const [countryCode, setCountryCode] = useState("+971");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [channel, setChannel] = useState<"WhatsApp" | "Email">("WhatsApp");
  const [consent, setConsent] = useState(false);
  const [companyWebsite, setCompanyWebsite] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState<string | null>(null);
  const desk = deskContact(purpose ? deskForPurpose(purpose) : "sales");

  useEffect(() => {
    formLoadedAtRef.current = Date.now();
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (name.trim().length < 2) {
      setError("Please enter your full name.");
      return;
    }
    const phoneDigits = phone.replace(/\D/g, "");
    if (channel === "WhatsApp" && (phoneDigits.length < 7 || phoneDigits.length > 15)) {
      setError("Please enter a valid WhatsApp number (at least 7 digits).");
      return;
    }
    const trimmedEmail = email.trim();
    if (channel === "Email" && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmedEmail)) {
      setError("Please enter a valid email address for email alerts.");
      return;
    }
    if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmedEmail)) {
      setError("Please enter a valid email address or leave it blank.");
      return;
    }
    if (!consent) {
      setError("Please confirm you want to receive alerts for this search.");
      return;
    }

    setState("sending");
    try {
      const url = window.location.href;
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          countryCode: phoneDigits.length >= 7 ? countryCode : undefined,
          phone: phoneDigits.length >= 7 ? phone.trim() : "",
          email: trimmedEmail,
          context: "saved-search",
          preferredContact: channel,
          marketingConsent: true,
          message: `Please send me new listings that match this search by ${channel}: ${summary}. Search link: ${url}`,
          pageUrl: window.location.pathname + window.location.search,
          attribution,
          companyWebsite,
          formLoadedAt: formLoadedAtRef.current,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setError(data.error || `We could not save your alert. Message us on WhatsApp at ${desk.phone}.`);
        setState("idle");
        return;
      }
      trackEvent("lead_qualified", { location: "search_alert", channel });
      setState("done");
    } catch {
      setError(`Connection error. Message us on WhatsApp at ${desk.phone}.`);
      setState("idle");
    }
  };

  const input =
    "h-11 w-full rounded-lg border border-black/14 bg-white px-3 text-base sm:text-sm text-[#0e1925] placeholder:text-[#64748b] outline-none focus:border-[#0e1925]";

  return (
    <div className="mt-5 rounded-2xl border border-black/[0.08] bg-white p-5 shadow-[0_14px_40px_rgba(12,56,96,0.08)] sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="inline-flex items-center gap-2 text-sm font-semibold text-[#0e1925]">
            <BellRing className="h-4 w-4 text-[#1c75ab]" aria-hidden="true" />
            Get new listings for this search
          </p>
          <p className="mt-1 text-xs text-[#4a5768]">{summary}</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close alerts"
          className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full hover:bg-[#f1f5f9]"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {state === "done" ? (
        <p className="mt-4 inline-flex items-start gap-2 text-sm text-[#0e1925]">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1c75ab]" aria-hidden="true" />
          Alert saved. Our {desk.label.toLowerCase()} will send matching listings by{" "}
          {channel === "WhatsApp" ? "WhatsApp" : "email"} as they come in.
        </p>
      ) : (
        <form onSubmit={submit} noValidate className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="sr-only" htmlFor={`${id}-name`}>
            Full name
          </label>
          <input
            id={`${id}-name`}
            className={input}
            placeholder="Full name"
            autoComplete="name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          <div className="flex min-w-0 gap-2">
            <label className="sr-only" htmlFor={`${id}-cc`}>
              Country code
            </label>
            <input
              id={`${id}-cc`}
              className="h-11 w-20 shrink-0 rounded-lg border border-black/14 bg-white px-3 text-base sm:text-sm text-[#0e1925] outline-none focus:border-[#0e1925]"
              value={countryCode}
              onChange={(e) => setCountryCode(e.target.value)}
              inputMode="tel"
            />
            <label className="sr-only" htmlFor={`${id}-phone`}>
              {channel === "WhatsApp" ? "WhatsApp number" : "WhatsApp number (optional)"}
            </label>
            <input
              id={`${id}-phone`}
              className={`${input} min-w-0 flex-1`}
              placeholder={channel === "WhatsApp" ? "WhatsApp number" : "Phone (optional)"}
              autoComplete="tel-national"
              inputMode="tel"
              required={channel === "WhatsApp"}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>

          <label className="sr-only" htmlFor={`${id}-email`}>
            {channel === "Email" ? "Email address" : "Email (optional for WhatsApp alerts)"}
          </label>
          <input
            id={`${id}-email`}
            type="email"
            required={channel === "Email"}
            className={input}
            placeholder={channel === "Email" ? "Email address" : "Email (optional)"}
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <fieldset className="flex items-center gap-2">
            <legend className="sr-only">Send alerts by</legend>
            {(["WhatsApp", "Email"] as const).map((c) => (
              <button
                key={c}
                type="button"
                aria-pressed={channel === c}
                onClick={() => setChannel(c)}
                className={`h-11 flex-1 cursor-pointer rounded-lg border text-xs font-semibold uppercase tracking-[0.12em] ${
                  channel === c
                    ? "border-[#0e1925] bg-[#0e1925] text-white"
                    : "border-black/14 bg-white text-[#4a5768]"
                }`}
              >
                {c}
              </button>
            ))}
          </fieldset>

          {/* Honeypot */}
          <input
            type="text"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            className="absolute -left-[9999px] h-0 w-0 opacity-0"
            value={companyWebsite}
            onChange={(e) => setCompanyWebsite(e.target.value)}
          />

          <label className="sm:col-span-2 flex items-start gap-2.5 text-xs text-[#4a5768]">
            <input
              type="checkbox"
              className="mt-0.5 h-4 w-4 shrink-0 accent-[#0e1925]"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
            />
            <span>
              Send me new listings matching this search. Reply STOP anytime to opt out. See our{" "}
              <Link href="/privacy" className="text-[#0e1925] underline underline-offset-2">
                privacy policy
              </Link>{" "}
              ({SITE.legalName}).
            </span>
          </label>

          {error ? (
            <p role="alert" className="sm:col-span-2 text-xs text-rose-700">
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={state === "sending"}
            className="sm:col-span-2 h-11 cursor-pointer rounded-lg bg-[#0e1925] text-xs font-semibold uppercase tracking-[0.16em] text-white hover:bg-[#1c75ab] disabled:opacity-60"
          >
            {state === "sending" ? "Saving…" : "Create alert"}
          </button>
        </form>
      )}
    </div>
  );
}
