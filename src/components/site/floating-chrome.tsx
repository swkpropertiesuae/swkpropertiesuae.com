"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  CheckCircle2,
  Cookie,
  Heart,
  Menu,
  MessageSquare,
  Phone,
  Scale,
  Send,
  Trash2,
  X,
} from "lucide-react";
import { LISTINGS, permitLabel } from "@/lib/listings";
import { projects } from "@/lib/developers";
import { faqs, SITE } from "@/lib/swk";
import { usePrefs } from "@/lib/prefs";
import { acquireBodyScrollLock } from "@/lib/scroll-lock";
import { BrandIcon } from "@/components/site/brand-lockup";
import { WhatsAppIcon } from "@/components/site/whatsapp-icon";
import { useDeskContact } from "@/lib/use-desk";
import { GoldenVisaMeter } from "@/components/investor/golden-visa-meter";
import promotionsJson from "@/data/promotions.json";

interface ChatMessage {
  id: string;
  role: "assistant" | "user";
  text: string;
  links?: { label: string; href: string }[];
}

interface PromoItem {
  id: string;
  title: string;
  developer: string;
  priceGuide: string;
  href: string;
}

const LIVE_PROMOS = promotionsJson as PromoItem[];

const INITIAL_CHAT: ChatMessage[] = [
  {
    id: "welcome",
    role: "assistant",
    text: `Ask about any of our 8 flagship developers (Nakheel, Sobha, Emaar, Binghatti, DAMAC, Danube, Imtiaz, Azizi), ready Dubai homes, rental yields, or DLD fees and I will take you straight to the right page.`,
    links: [
      { label: "Off-Plan Launches", href: "/off-plan" },
      { label: "Flagship Developers", href: "/developers" },
      { label: "Mortgage & DLD Calculator", href: "/calculators" },
    ],
  },
];

const STOP_WORDS = new Set([
  "the",
  "and",
  "for",
  "with",
  "in",
  "on",
  "of",
  "to",
  "a",
  "an",
  "launches",
  "launch",
  "projects",
  "project",
  "dubai",
  "uae",
]);

function scoreText(haystack: string, fullQuery: string, tokens: string[]): number {
  const lower = haystack.toLowerCase();
  if (lower.includes(fullQuery)) return 10;
  let score = 0;
  for (const t of tokens) {
    if (lower.includes(t)) score += 2;
  }
  return score;
}

function generateAssistantReply(query: string): {
  text: string;
  links: { label: string; href: string }[];
} {
  const q = query.toLowerCase().trim();
  const tokens = q
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 2 && !STOP_WORDS.has(w));
  const searchTokens = tokens.length > 0 ? tokens : q.split(/\s+/).filter(Boolean);

  if (/\b(?:fee|fees|dld|oqood|mortgage|trustee|commission|admin|visa|ejari)\b/i.test(q)) {
    const scoredFaqs = faqs
      .map((f) => ({ f, s: scoreText(`${f.q} ${f.a}`, q, searchTokens) }))
      .filter((x) => x.s > 0)
      .sort((a, b) => b.s - a.s);
    if (scoredFaqs[0]) {
      return {
        text: scoredFaqs[0].f.a,
        links: [
          { label: "Mortgage & DLD Calculator", href: "/calculators" },
          { label: "Full FAQ", href: "/faq" },
          { label: "Talk to an Advisor", href: "/contact" },
        ],
      };
    }
  }

  // Live developer promotions check when asking about offers/deals/payment plans
  if (/\b(?:offer|offers|deal|deals|hot|1%|post.?handover|danube|imtiaz|sobha)\b/i.test(q)) {
    const matchedPromos = LIVE_PROMOS.map((p) => ({
      p,
      s: scoreText(`${p.title} ${p.developer} ${p.priceGuide}`, q, searchTokens),
    }))
      .filter((x) => x.s > 0)
      .sort((a, b) => b.s - a.s)
      .map((x) => x.p);
    if (matchedPromos.length > 0) {
      const top = matchedPromos.slice(0, 3);
      return {
        text: `Current developer releases matching "${query}":\n${top
          .map((p) => `• ${p.developer}: ${p.title} (${p.priceGuide})`)
          .join("\n")}\n\nFigures depend on developer stock and live release phase.`,
        links: top.map((p) => ({ label: `${p.developer} — ${p.title}`, href: p.href })),
      };
    }
  }

  const allMatchedProjects = projects
    .map((p) => ({
      p,
      s: scoreText(`${p.name} ${p.developer} ${p.community} ${p.tags.join(" ")}`, q, searchTokens),
    }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s)
    .map((x) => x.p);

  if (allMatchedProjects.length > 0) {
    const shown = allMatchedProjects.slice(0, 3);
    const countLabel = `${allMatchedProjects.length} developer release${allMatchedProjects.length === 1 ? "" : "s"}`;
    return {
      text: `Found ${countLabel} matching "${query}". Open a project page below for current payment split, floor-plan guidance, and live availability.`,
      links: shown.map((p) => ({
        label: `${p.name} — ${p.developer}`,
        href: `/off-plan/${p.slug}`,
      })),
    };
  }

  const allMatchedListings = LISTINGS.map((l) => {
    let s = scoreText(`${l.title} ${l.community} ${l.developer} ${l.propertyType}`, q, searchTokens);
    if (q.includes("rent") && l.purpose === "rent") s += 3;
    if (q.includes("buy") && l.purpose === "buy") s += 3;
    if (q.includes("studio") && l.bedrooms === 0 && l.propertyType !== "Office") s += 4;
    return { l, s };
  })
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s)
    .map((x) => x.l);

  if (allMatchedListings.length > 0) {
    const shown = allMatchedListings.slice(0, 3);
    const summary = shown
      .map(
        (l) =>
          `• ${l.title} (${l.community}) — AED ${l.priceAed.toLocaleString("en-US")}${
            l.purpose === "rent" ? "/yr" : ""
          }${permitLabel(l) ? ` · ${permitLabel(l)}` : ""}`,
      )
      .join("\n");
    return {
      text: `${allMatchedListings.length} matching listings on our books:\n${summary}`,
      links: shown.map((l) => ({
        label: l.title,
        href: `/properties/${l.slug}`,
      })),
    };
  }

  const matchedFaq = faqs
    .map((f) => ({ f, s: scoreText(`${f.q} ${f.a}`, q, searchTokens) }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s)[0]?.f;

  if (matchedFaq) {
    return {
      text: matchedFaq.a,
      links: [
        { label: "Full FAQ", href: "/faq" },
        { label: "Book a Call", href: "/contact" },
      ],
    };
  }

  return {
    text: "Try searching by developer (Nakheel, Sobha, Emaar, Binghatti, DAMAC, Danube, Imtiaz, Azizi), community (Marina, Downtown, Creek Harbour, Dubailand), or question (DLD fees, Golden Visa, Ejari).",
    links: [
      { label: "Browse All Properties", href: "/properties" },
      { label: "Explore Off-Plan Launches", href: "/off-plan" },
      { label: "Book a Call", href: "/contact" },
    ],
  };
}

const QUICK_PILL_LINKS = [
  { href: "/properties", label: "Properties" },
  { href: "/off-plan", label: "Off-Plan Launches" },
  { href: "/developers", label: "Developers" },
  { href: "/communities", label: "Communities" },
  { href: "/services", label: "Services" },
  { href: "/calculators", label: "Calculator" },
  { href: "/agents", label: "Advisors" },
  { href: "/contact", label: "Book a Call" },
];

export function FloatingChrome() {
  const {
    hydrated,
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
    formatPrice,
    formatArea,
    trackEvent,
    toastMessage,
  } = usePrefs();
  const desk = useDeskContact();
  const prefersReducedMotion = useReducedMotion();

  const [pillOpen, setPillOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(INITIAL_CHAT);
  const [chatInput, setChatInput] = useState("");
  const msgCounterRef = useRef(0);
  const pillRef = useRef<HTMLDivElement>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const chatInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!drawerOpen && !assistantOpen && !pillOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setDrawerOpen(false);
        setAssistantOpen(false);
        setPillOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen, assistantOpen, pillOpen, setDrawerOpen, setAssistantOpen]);

  useEffect(() => {
    if (!pillOpen) return;
    const onClickOutside = (e: MouseEvent) => {
      if (pillRef.current && !pillRef.current.contains(e.target as Node)) {
        setPillOpen(false);
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, [pillOpen]);

  useEffect(() => {
    if (!drawerOpen) return;
    return acquireBodyScrollLock();
  }, [drawerOpen]);

  useEffect(() => {
    if (assistantOpen) {
      chatInputRef.current?.focus();
    }
  }, [assistantOpen]);

  useEffect(() => {
    if (!assistantOpen) return;
    chatEndRef.current?.scrollIntoView({
      behavior: prefersReducedMotion ? "auto" : "smooth",
      block: "end",
    });
  }, [chatMessages, assistantOpen, prefersReducedMotion]);

  const sendQuery = (raw: string) => {
    const trimmed = raw.trim().slice(0, 200);
    if (!trimmed) return;
    const reply = generateAssistantReply(trimmed);
    msgCounterRef.current += 1;
    const uid = msgCounterRef.current;
    setChatMessages((prev) => [
      ...prev.slice(-38),
      { id: `u-${uid}`, role: "user", text: trimmed },
      { id: `a-${uid}`, role: "assistant", text: reply.text, links: reply.links },
    ]);
    setChatInput("");
  };

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    sendQuery(chatInput);
  };

  const savedListings = LISTINGS.filter((l) => savedSlugs.includes(l.slug));
  const savedSaleTotal = savedListings
    .filter((l) => l.purpose !== "rent")
    .reduce((sum, l) => sum + l.priceAed, 0);
  const comparedListings = LISTINGS.filter((l) => compareSlugs.includes(l.slug));
  const uniqueShortlistSlugs = Array.from(new Set([...savedSlugs, ...compareSlugs]));
  const shortlistCount = uniqueShortlistSlugs.length;
  const shortlistContactHref =
    uniqueShortlistSlugs.length > 0
      ? `/contact?shortlist=${encodeURIComponent(uniqueShortlistSlugs.join(","))}`
      : "/contact";

  return (
    <>
      {/* 1. Toast Feedback Pill */}
      {toastMessage ? (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-24 right-4 z-[85] flex items-center gap-1.5 rounded-full border border-black/10 bg-white px-3.5 py-2 text-xs font-medium text-[#0e1925] shadow-md"
        >
          <CheckCircle2 className="h-3.5 w-3.5 text-[#1c75ab]" />
          <span>{toastMessage}</span>
        </div>
      ) : null}

      {/* 2. UAE PDPL Cookie Consent Card */}
      {hydrated && !cookieConsent.decided ? (
        <div
          role="region"
          aria-label="Cookie preferences"
          className="fixed bottom-[82px] sm:bottom-24 left-3 right-3 sm:left-6 sm:right-auto sm:max-w-[310px] z-50 rounded-xl border border-black/10 bg-white/96 p-3.5 text-[#0e1925] shadow-[0_12px_32px_rgba(14,25,37,0.16)] backdrop-blur-xl max-w-[320px] mx-auto sm:mx-0"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#4a5768]">
              <Cookie className="h-3.5 w-3.5 text-[#0e1925] shrink-0" />
              <span>Cookies (UAE PDPL)</span>
            </div>
            <button
              type="button"
              aria-label="Dismiss and use essential cookies only"
              onClick={() => updateCookieConsent({ analytics: false, preferences: false })}
              className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full bg-black/[0.08] text-[#0e1925] transition-colors hover:bg-[#0e1925] hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <p className="mt-1.5 text-[11.5px] leading-snug text-[#4a5768]">
            Choose whether to allow analytics and saved display preferences (currency &amp; shortlist). Read{" "}
            <Link href="/cookies" className="font-medium text-[#0e1925] underline underline-offset-2">
              Cookies
            </Link>{" "}
            &amp;{" "}
            <Link href="/privacy" className="font-medium text-[#0e1925] underline underline-offset-2">
              Privacy
            </Link>
            .
          </p>
          <div className="mt-2.5 flex items-center gap-2">
            <button
              type="button"
              onClick={() => updateCookieConsent({ analytics: true, preferences: true })}
              className="flex-1 min-h-[40px] cursor-pointer rounded-full bg-[#0e1925] px-3 py-2 text-[10.5px] font-medium uppercase tracking-[0.12em] text-white transition-colors hover:bg-[#22344a]"
            >
              Accept All
            </button>
            <button
              type="button"
              onClick={() => updateCookieConsent({ analytics: false, preferences: false })}
              className="flex-1 min-h-[40px] cursor-pointer rounded-full border border-black/15 bg-[#f4f8fb] px-3 py-2 text-[10.5px] font-medium uppercase tracking-[0.12em] text-[#0e1925] transition-colors hover:bg-[#e4ecf3]"
            >
              Essential Only
            </button>
          </div>
        </div>
      ) : null}

      {/* 3. Centered Floating Quick-Nav Pill */}
      <div
        ref={pillRef}
        className="fixed left-1/2 -translate-x-1/2 z-[60] flex flex-col items-center"
        style={{ bottom: "max(1rem, env(safe-area-inset-bottom))" }}
      >
        <AnimatePresence>
          {pillOpen ? (
            <motion.div
              key="bottom-pill-menu"
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.98 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="mb-2.5 w-[290px] sm:w-[340px] rounded-2xl border border-white/15 bg-[#0e1925]/96 p-4 text-white backdrop-blur-2xl shadow-[0_24px_60px_rgba(0,0,0,0.45)]"
            >
              <div className="grid grid-cols-2 gap-1.5">
                {QUICK_PILL_LINKS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setPillOpen(false)}
                    className="rounded-xl px-3 py-2.5 text-xs font-medium text-white/88 transition-colors hover:bg-white/10 hover:text-white"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-3 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setPillOpen(false);
                    setDrawerOpen(true);
                  }}
                  className="inline-flex cursor-pointer items-center gap-1.5 text-white/85 hover:text-[#60c6f4]"
                >
                  <Heart className="h-3.5 w-3.5" />
                  <span>Shortlist ({shortlistCount})</span>
                </button>
                <a
                  href={`${desk.whatsappUrl}?text=${encodeURIComponent(
                    "Hello SWK Properties, I would like to speak with a Dubai property advisor.",
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackEvent("whatsapp_click", { location: "bottom_pill", desk: desk.desk })}
                  className="inline-flex items-center gap-1.5 font-medium text-[#60c6f4] hover:underline"
                >
                  <WhatsAppIcon className="h-3.5 w-3.5" />
                  <span>WhatsApp</span>
                </a>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>

        <button
          type="button"
          onClick={() => setPillOpen((v) => !v)}
          aria-expanded={pillOpen}
          aria-label="Open quick navigation menu"
          className="inline-flex h-11 sm:h-12 min-w-[168px] sm:min-w-[216px] cursor-pointer items-center justify-between gap-3 sm:gap-5 rounded-xl border border-white/18 bg-[#0b1522]/90 px-3.5 sm:px-4 text-xs font-medium text-white backdrop-blur-xl shadow-[0_14px_34px_rgba(8,22,38,0.32)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#60c6f4]/50 hover:bg-[#0b1522]/98 hover:shadow-[0_18px_42px_rgba(8,22,38,0.48)]"
        >
          <span className="inline-flex items-center gap-2 whitespace-nowrap">
            <BrandIcon tone="dark" className="h-7 sm:h-8 w-auto shrink-0" />
            <span className="font-semibold tracking-[-0.01em] whitespace-nowrap">SWK Properties</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            {shortlistCount > 0 ? (
              <span className="h-1.5 w-1.5 rounded-full bg-[#60c6f4]" aria-hidden="true" />
            ) : null}
            {pillOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </span>
        </button>
      </div>

      {/* 4. Corner Property Finder & WhatsApp Triggers (Mobile + Desktop) */}
      <div
        className="fixed right-3 sm:right-6 z-[55] flex items-center gap-2"
        style={{ bottom: "max(1rem, env(safe-area-inset-bottom))" }}
      >
        <button
          type="button"
          onClick={() => setAssistantOpen(!assistantOpen)}
          aria-label="Open Quick Property Finder"
          aria-expanded={assistantOpen}
          title="Quick Property Finder"
          className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-black/10 bg-white/95 text-[#0e1925] shadow-md backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0e1925] hover:bg-[#0e1925] hover:text-[#60c6f4] hover:shadow-xl"
        >
          <MessageSquare className="h-4 w-4" />
        </button>
        <a
          href={`${desk.whatsappUrl}?text=${encodeURIComponent(
            "Hello SWK Properties, I am browsing swkpropertiesuae.com and would like property assistance.",
          )}`}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackEvent("whatsapp_click", { location: "floating_corner", desk: desk.desk })}
          aria-label="Chat on WhatsApp"
          className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#15803d] text-white shadow-[0_8px_22px_rgba(21,128,61,0.35)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#166534] hover:shadow-[0_14px_32px_rgba(21,128,61,0.48)]"
        >
          <WhatsAppIcon className="h-5 w-5" />
        </a>
      </div>

      {/* 5. Quick Property Finder Panel */}
      {assistantOpen ? (
        <div
          role="dialog"
          aria-modal="false"
          aria-label="Quick Property Finder"
          className="fixed bottom-[76px] right-3 sm:right-6 z-[80] flex h-[68dvh] max-h-[500px] w-[calc(100vw-1.5rem)] max-w-md flex-col overflow-hidden rounded-2xl border border-black/12 bg-white text-[#0e1925] shadow-[0_24px_70px_rgba(14,25,37,0.22)]"
        >
          <div className="flex items-center justify-between bg-[#0e1925] px-5 py-4 text-white">
            <div className="flex items-center gap-2.5">
              <BrandIcon tone="dark" className="h-7 w-auto shrink-0" />
              <div>
                <p className="text-sm font-medium">Quick Property Finder</p>
                <p className="text-[11px] text-[#9bb2c9]">
                  Dubai &amp; UAE Desk · RERA ORN {SITE.reraOrn}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setAssistantOpen(false)}
              aria-label="Close property finder"
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-white/80 hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto bg-[#f4f8fb] p-4 text-xs">
            {chatMessages.map((m) => (
              <div
                key={m.id}
                className={`flex flex-col ${m.role === "user" ? "items-end" : "items-start"}`}
              >
                <div
                  className={`max-w-[88%] whitespace-pre-line rounded-2xl px-4 py-3 leading-relaxed ${
                    m.role === "user"
                      ? "bg-[#0e1925] text-white"
                      : "border border-black/[0.07] bg-white text-[#0e1925]"
                  }`}
                >
                  {m.text}
                </div>
                {m.links && m.links.length > 0 ? (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {m.links.map((lnk) => (
                      <Link
                        key={lnk.href + lnk.label}
                        href={lnk.href}
                        onClick={() => setAssistantOpen(false)}
                        className="rounded-full border border-black/12 bg-white px-3 py-1.5 text-[11px] font-medium text-[#0e1925] hover:bg-[#0e1925] hover:text-white transition-colors"
                      >
                        {lnk.label} →
                      </Link>
                    ))}
                  </div>
                ) : null}
              </div>
            ))}

            <div className="pt-1 flex flex-wrap gap-1.5">
              {["Danube 1% plan", "Sobha Sanctuary", "Imtiaz offers", "DLD buyer fees"].map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => sendQuery(chip)}
                  className="cursor-pointer rounded-full border border-black/10 bg-white px-3 py-1.5 text-[11px] text-[#4a5768] hover:border-[#0e1925] hover:text-[#0e1925]"
                >
                  {chip}
                </button>
              ))}
            </div>
            <div ref={chatEndRef} />
          </div>

          <div className="flex items-center justify-between border-t border-black/[0.07] bg-[#f4f8fb] px-4 py-2.5 text-[11px] text-[#4a5768]">
            <span>Need live unit sheets?</span>
            <div className="flex items-center gap-3">
              <a
                href={`${desk.whatsappUrl}?text=${encodeURIComponent(
                  "Hello SWK Properties, could you share current Dubai availability and floor plans?",
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent("whatsapp_click", { location: "property_finder", desk: desk.desk })}
                className="font-medium text-[#1c75ab] hover:underline"
              >
                WhatsApp
              </a>
              <a
                href={`tel:${desk.phoneRaw}`}
                onClick={() => trackEvent("phone_click", { location: "property_finder", desk: desk.desk })}
                className="inline-flex items-center gap-1 font-medium text-[#0e1925] hover:underline"
              >
                <Phone className="h-3 w-3" />
                Call
              </a>
            </div>
          </div>

          <form onSubmit={handleSendChat} className="flex items-center gap-2 border-t border-black/[0.08] bg-white p-3">
            <input
              ref={chatInputRef}
              type="text"
              aria-label="Ask about a project, community, or DLD fees"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Ask about a developer, area, or DLD fees..."
              className="flex-1 rounded-lg border border-black/12 bg-[#f4f8fb] px-3.5 py-2.5 text-base sm:text-xs text-[#0e1925] placeholder:text-[#5c6b7c] focus:border-[#0e1925] focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Send message"
              className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-lg bg-[#0e1925] text-white hover:bg-[#22344a]"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      ) : null}

      {/* 6. Saved Shortlist & Side-by-Side Comparison Drawer */}
      {drawerOpen ? (
        <div
          className="fixed inset-0 z-[90] flex justify-end bg-[#0e1925]/45 backdrop-blur-xs"
          onClick={() => setDrawerOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Shortlist and Property Comparison"
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-3xl flex-col bg-white text-[#0e1925] border-l border-black/10 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-black/[0.08] bg-[#f4f8fb] px-6 py-5">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#546272]">
                  YOUR SHORTLIST
                </p>
                <h3 className="mt-1 text-xl font-medium tracking-[-0.02em] text-[#0e1925]">
                  Saved ({savedListings.length}) &amp; Compare ({comparedListings.length}/4)
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close shortlist drawer"
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-black/12 bg-white text-[#4a5768] hover:text-[#0e1925]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-8">
              <div>
                <div className="mb-3 flex items-center justify-between">
                  <h4 className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.2em] text-[#546272]">
                    <Scale className="h-4 w-4 text-[#0e1925]" />
                    <span>Side-by-Side Comparison</span>
                  </h4>
                  {comparedListings.length > 0 ? (
                    <button
                      type="button"
                      onClick={clearCompare}
                      className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-rose-700 hover:underline"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Clear
                    </button>
                  ) : null}
                </div>

                {comparedListings.length === 0 ? (
                  <div className="rounded-2xl border border-black/[0.07] bg-[#f4f8fb] p-6 text-center text-xs text-[#4a5768]">
                    Tap the compare icon on any property card to compare prices, areas, Mollak service charges, and payment schedules side by side.
                  </div>
                ) : (
                  <div className="overflow-x-auto rounded-2xl border border-black/[0.08]">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#f4f8fb] text-[#0e1925]">
                        <tr>
                          <th className="p-3 font-medium">Metric</th>
                          {comparedListings.map((item) => (
                            <th key={item.slug} className="min-w-[165px] p-3 font-medium">
                              <div className="flex items-start justify-between gap-2">
                                <Link
                                  href={`/properties/${item.slug}`}
                                  onClick={() => setDrawerOpen(false)}
                                  className="hover:underline"
                                >
                                  {item.title}
                                </Link>
                                <button
                                  type="button"
                                  aria-label={`Remove ${item.title} from comparison`}
                                  onClick={() => toggleCompare(item.slug)}
                                  className="cursor-pointer p-1 text-[#546272] hover:text-[#0e1925]"
                                >
                                  <X className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-black/[0.06]">
                        <tr>
                          <td className="p-3 text-[#546272]">Price</td>
                          {comparedListings.map((item) => (
                            <td key={item.slug} className="p-3 font-medium text-[#0e1925]">
                              {formatPrice(item.priceAed)}
                              {item.purpose === "rent" ? " / yr" : ""}
                            </td>
                          ))}
                        </tr>
                        <tr>
                          <td className="p-3 text-[#546272]">Location</td>
                          {comparedListings.map((item) => (
                            <td key={item.slug} className="p-3">
                              {item.community} · {item.developer}
                            </td>
                          ))}
                        </tr>
                        <tr>
                          <td className="p-3 text-[#546272]">Specs</td>
                          {comparedListings.map((item) => (
                            <td key={item.slug} className="p-3">
                              {item.propertyType === "Office"
                                ? "Office"
                                : item.bedrooms === 0
                                  ? "Studio"
                                  : `${item.bedrooms} BR`}{" "}
                              · {item.bathrooms} Bath · {formatArea(item.areaSqFt)}
                            </td>
                          ))}
                        </tr>
                        <tr>
                          <td className="p-3 text-[#546272]">Service Charge</td>
                          {comparedListings.map((item) => (
                            <td key={item.slug} className="p-3">
                              {item.serviceChargePerSqFt
                                ? `~AED ${item.serviceChargePerSqFt}/sq ft/yr`
                                : "Confirmed on SPA"}
                            </td>
                          ))}
                        </tr>
                        <tr>
                          <td className="p-3 text-[#546272]">Handover / Plan</td>
                          {comparedListings.map((item) => (
                            <td key={item.slug} className="p-3">
                              {item.paymentPlan || item.handover}
                            </td>
                          ))}
                        </tr>
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              <div>
                <h4 className="mb-3 flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.2em] text-[#546272]">
                  <Heart className="h-4 w-4 text-[#0e1925]" />
                  <span>Saved Shortlist</span>
                </h4>
                {savedListings.length === 0 ? (
                  <div className="rounded-2xl border border-black/[0.07] bg-[#f4f8fb] p-6 text-center text-xs text-[#4a5768]">
                    No properties saved yet. Tap the heart icon on any listing to build your shortlist.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {savedListings.map((item) => (
                      <div
                        key={item.slug}
                        className="flex items-center justify-between gap-3 rounded-2xl border border-black/[0.07] bg-[#f4f8fb] p-4"
                      >
                        <div className="min-w-0">
                          <Link
                            href={`/properties/${item.slug}`}
                            onClick={() => setDrawerOpen(false)}
                            className="block truncate text-sm font-medium text-[#0e1925] hover:underline"
                          >
                            {item.title}
                          </Link>
                          <p className="mt-0.5 text-xs font-medium text-[#4a5768]">
                            {formatPrice(item.priceAed)}
                            {item.purpose === "rent" ? " / yr" : ""}
                          </p>
                          <p className="text-[11px] text-[#546272]">
                            {item.community} · {item.reference}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleSaved(item.slug)}
                          aria-label={`Remove ${item.title} from shortlist`}
                          className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#546272] hover:text-rose-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                {savedSaleTotal > 0 ? (
                  <div className="mt-4">
                    <GoldenVisaMeter
                      totalAed={savedSaleTotal}
                      excludeSlugs={savedSlugs}
                      label="Your shortlist"
                      onNavigate={() => setDrawerOpen(false)}
                    />
                  </div>
                ) : null}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-black/[0.08] bg-[#f4f8fb] px-6 py-4">
              <span className="text-xs text-[#4a5768]">
                Request DLD cost sheets &amp; floor plans for your shortlist
              </span>
              <Link
                href={shortlistContactHref}
                onClick={() => setDrawerOpen(false)}
                className="rounded-full bg-[#0e1925] px-5 py-2.5 text-[11px] font-medium uppercase tracking-[0.14em] text-white hover:bg-[#22344a]"
              >
                Send Shortlist to Desk
              </Link>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
