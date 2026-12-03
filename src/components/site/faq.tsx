"use client";

import React, { useId, useMemo, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Minus, Plus, Search, ShieldCheck } from "lucide-react";
import { faqs, SITE } from "@/lib/swk";
import { usePrefs } from "@/lib/prefs";
import { SectionEyebrow, SplitHeading } from "@/components/avenlo/motion";

export interface FaqItem {
  q: string;
  a: string;
}

type FaqTopic = "All" | "Buying & DLD" | "Off-Plan & Escrow" | "Golden Visa & Finance" | "Leasing & Selling";

function classifyFaq(item: FaqItem): Exclude<FaqTopic, "All"> {
  const txt = `${item.q} ${item.a}`.toLowerCase();
  if (/off-plan|oqood|escrow|payment plan|handover|developer/.test(txt)) return "Off-Plan & Escrow";
  if (/golden visa|mortgage|ltv|loan|tax|vat|non-resident|bank/.test(txt)) return "Golden Visa & Finance";
  if (/rent|ejari|tenant|landlord|lease|sell|form a|listing/.test(txt)) return "Leasing & Selling";
  return "Buying & DLD";
}

export function Faq({
  items,
  eyebrow = "QUESTIONS & DIRECT ANSWERS",
  primary = "The things buyers",
  muted = "ask us first",
  compact = false,
}: {
  items?: FaqItem[];
  eyebrow?: string;
  primary?: string;
  muted?: string;
  compact?: boolean;
}) {
  const uid = useId();
  const prefersReducedMotion = useReducedMotion();
  const { trackEvent } = usePrefs();
  const list = useMemo(() => (items && items.length > 0 ? items : faqs), [items]);
  const [openKey, setOpenKey] = useState<string | null>(list[0]?.q ?? null);
  const [topic, setTopic] = useState<FaqTopic>("All");
  const [query, setQuery] = useState("");

  const showToolbar = !compact && list.length >= 6;

  const availableTopics = useMemo<FaqTopic[]>(() => {
    const found = new Set(list.map(classifyFaq));
    const ordered: FaqTopic[] = ["All"];
    for (const t of ["Buying & DLD", "Off-Plan & Escrow", "Golden Visa & Finance", "Leasing & Selling"] as const) {
      if (found.has(t)) ordered.push(t);
    }
    return ordered;
  }, [list]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return list.filter((item) => {
      if (topic !== "All" && classifyFaq(item) !== topic) return false;
      if (q && !`${item.q} ${item.a}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [list, topic, query]);

  return (
    <section
      className={
        compact
          ? "bg-white/24 backdrop-blur-[2px] py-16"
          : "bg-white/24 backdrop-blur-[2px] py-20 sm:py-24"
      }
    >
      <div className="mx-auto max-w-[1260px] px-4 sm:px-8">
        <div className="border-t border-white/70 pt-14 sm:pt-16">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-10">
            {/* Left Guidance Column */}
            <div className="lg:col-span-5 lg:sticky lg:top-28 lg:self-start">
              <SectionEyebrow>{eyebrow}</SectionEyebrow>
              <SplitHeading primary={primary} muted={muted} className="mt-5" />
              <p className="mt-6 max-w-md text-[15px] leading-[1.62] text-[#334155]">
                Every answer reflects current Dubai Land Department (DLD) &amp; RERA procedures. Need building-specific figures? Call our Sales Desk on{" "}
                <a
                  href={`tel:${SITE.salesPhoneRaw}`}
                  onClick={() => trackEvent("phone_click", { location: "faq", desk: "sales" })}
                  className="font-semibold text-[#0e1925] underline underline-offset-4 transition-colors hover:text-[#1c75ab]"
                >
                  {SITE.salesPhone}
                </a>{" "}
                or our Leasing &amp; General Desk on{" "}
                <a
                  href={`tel:${SITE.phoneRaw}`}
                  onClick={() => trackEvent("phone_click", { location: "faq", desk: "general" })}
                  className="font-semibold text-[#0e1925] underline underline-offset-4 transition-colors hover:text-[#1c75ab]"
                >
                  {SITE.phone}
                </a>
                .
              </p>

              {/* Direct Process Card */}
              <div className="mt-7 rounded-2xl border border-white/85 bg-white/90 p-5 shadow-[0_14px_38px_rgba(12,56,96,0.08)] backdrop-blur-xl">
                <div className="flex items-center gap-2 font-mono text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#0f4f78]">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <span>RERA ORN {SITE.reraOrn} · BEFORE YOU COMMIT</span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[#475569]">
                  Before any booking deposit or Form F signature, we send a written AED closing cost sheet, DLD escrow or Title Deed check, and Mollak service-charge comparison.
                </p>
              </div>
            </div>

            {/* Right Interactive Accordion Stack */}
            <div className="lg:col-span-7">
              {showToolbar ? (
                <div className="mb-6 space-y-3.5">
                  <div className="relative">
                    <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[#546272]" />
                    <input
                      type="search"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Search DLD 4%, Oqood, Golden Visa, Ejari, mortgage..."
                      aria-label="Search frequently asked questions"
                      className="w-full rounded-full border border-black/12 bg-white/92 py-3 pr-5 pl-11 text-base sm:text-sm text-[#0e1925] shadow-xs backdrop-blur-xl placeholder:text-[#5c6b7c] focus:border-[#0e1925] focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {availableTopics.map((t) => {
                      const active = topic === t;
                      return (
                        <button
                          key={t}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setTopic(t)}
                          className={`relative cursor-pointer rounded-full px-4 py-2 text-xs font-medium transition-all duration-200 ${
                            active
                              ? "text-white"
                              : "border border-black/10 bg-white/88 text-[#334155] hover:border-[#0e1925] hover:bg-white hover:text-[#0e1925]"
                          }`}
                        >
                          {active && (
                            <motion.span
                              layoutId={prefersReducedMotion ? undefined : `${uid}-faq-topic-pill`}
                              transition={
                                prefersReducedMotion
                                  ? { duration: 0 }
                                  : { type: "spring", stiffness: 380, damping: 32 }
                              }
                              className="absolute inset-0 rounded-full bg-[#0e1925] shadow-md"
                            />
                          )}
                          <span className="relative z-10">{t}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : null}

              <div className="space-y-3.5">
                {filtered.length === 0 ? (
                  <div className="rounded-2xl border border-white/85 bg-white/90 p-8 text-center text-sm text-[#475569] backdrop-blur-xl">
                    No matching questions found.{" "}
                    <button
                      type="button"
                      onClick={() => {
                        setTopic("All");
                        setQuery("");
                      }}
                      className="cursor-pointer font-semibold text-[#0e1925] underline underline-offset-4"
                    >
                      Reset filter
                    </button>
                  </div>
                ) : (
                  filtered.map((f, idx) => {
                    const open = openKey === f.q;
                    const panelId = `${uid}-faq-panel-${idx}`;
                    return (
                      <div
                        key={f.q}
                        className={`group/faq relative overflow-hidden rounded-2xl border backdrop-blur-xl transition-all duration-200 ${
                          open
                            ? "border-[#1c75ab]/40 bg-white/96 shadow-[0_20px_48px_rgba(12,56,96,0.12)]"
                            : "border-white/85 bg-white/88 shadow-[0_12px_32px_rgba(12,56,96,0.07)] hover:border-[#1c75ab]/35 hover:bg-white/96"
                        }`}
                      >
                        {/* Active Vertical Cerulean Indicator Rail */}
                        <span
                          aria-hidden="true"
                          className={`absolute inset-y-0 left-0 w-1 transition-all duration-200 ${
                            open ? "bg-gradient-to-b from-[#0f4f78] to-[#2a92ce] opacity-100" : "opacity-0"
                          }`}
                        />

                        <button
                          type="button"
                          onClick={() => setOpenKey(open ? null : f.q)}
                          aria-expanded={open}
                          aria-controls={panelId}
                          className="flex w-full cursor-pointer items-center justify-between gap-5 px-6 py-5 sm:px-7 sm:py-6 text-left"
                        >
                          <div className="flex items-baseline gap-3.5">
                            <span className="font-mono text-[11px] font-semibold text-[#0f4f78] tabular-nums">
                              {String(idx + 1).padStart(2, "0")}
                            </span>
                            <span className="text-[15.5px] sm:text-[17px] font-medium tracking-[-0.02em] text-[#0e1925] transition-colors group-hover/faq:text-[#1c75ab]">
                              {f.q}
                            </span>
                          </div>
                          <span
                            aria-hidden="true"
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-all duration-200 ${
                              open
                                ? "border-[#0e1925] bg-[#0e1925] text-[#60c6f4]"
                                : "border-black/10 bg-white text-[#0e1925] group-hover/faq:border-[#0e1925] group-hover/faq:bg-[#0e1925] group-hover/faq:text-[#60c6f4]"
                            }`}
                          >
                            {open ? <Minus className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                          </span>
                        </button>

                        <div
                          id={panelId}
                          className={`grid transition-[grid-template-rows,opacity] duration-250 ease-out ${
                            open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                          }`}
                          aria-hidden={!open}
                        >
                          <div className="overflow-hidden">
                            <div
                              data-speakable
                              className="px-6 pb-6 pl-14 sm:px-7 sm:pb-7 sm:pl-16 text-[15px] leading-[1.68] text-[#475569]"
                            >
                              {f.a}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
