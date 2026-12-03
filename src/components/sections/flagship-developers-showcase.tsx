"use client";

import React, { useEffect, useId, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowUpRight,
  Building2,
  Calendar,
  Flame,
  Maximize2,
  Moon,
  Play,
  ShieldCheck,
  Sun,
  X,
} from "lucide-react";
import {
  FLAGSHIP_DEVELOPERS_SHOWCASE,
  type FlagshipDeveloperOffer,
} from "@/lib/flagship-offers";
import { SITE } from "@/lib/swk";
import { usePrefs } from "@/lib/prefs";
import { acquireBodyScrollLock } from "@/lib/scroll-lock";
import { SectionEyebrow, SplitHeading } from "@/components/avenlo/motion";
import { BracketLink } from "@/components/avenlo/bracket-button";
import { BorderBeam } from "@/components/ui/border-beam";
import { WhatsAppIcon } from "@/components/site/whatsapp-icon";

export function FlagshipDevelopersShowcase() {
  const uid = useId();
  const prefersReducedMotion = useReducedMotion();
  const { trackEvent } = usePrefs();

  const [activeSlug, setActiveSlug] = useState<string>(
    FLAGSHIP_DEVELOPERS_SHOWCASE[0].slug,
  );
  const [lighting, setLighting] = useState<"day" | "dusk">("day");
  const [tilt, setTilt] = useState<{ rx: number; ry: number }>({ rx: 0, ry: 0 });
  const [playingVideoId, setPlayingVideoId] = useState<string | null>(null);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const active: FlagshipDeveloperOffer =
    FLAGSHIP_DEVELOPERS_SHOWCASE.find((d) => d.slug === activeSlug) ??
    FLAGSHIP_DEVELOPERS_SHOWCASE[0];

  useEffect(() => {
    if (!lightboxOpen) return;
    const release = acquireBodyScrollLock();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      release();
      window.removeEventListener("keydown", onKey);
    };
  }, [lightboxOpen]);

  const handleSelectDeveloper = (slug: string) => {
    setActiveSlug(slug);
    setPlayingVideoId(null);
    setTilt({ rx: 0, ry: 0 });
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || playingVideoId) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -y * 7, ry: x * 9 });
  };

  const handlePointerLeave = () => {
    setTilt({ rx: 0, ry: 0 });
  };

  const devWaHref = `${SITE.salesWhatsappUrl}?text=${encodeURIComponent(
    `Hello SWK Properties, please share the latest price sheet, floor plans, and payment schedule for ${active.name} launches.`,
  )}`;

  return (
    <section
      id="flagship-developers"
      aria-label="Flagship 8 UAE Developers — 3D Views and Current Offers"
      className="relative border-y border-white/65 bg-white/30 py-20 sm:py-24 backdrop-blur-[2px]"
    >
      <div className="mx-auto max-w-[1260px] px-4 sm:px-8">
        {/* Header */}
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-3xl">
            <SectionEyebrow>8 FLAGSHIP DEVELOPERS · 3D VIEWS &amp; LIVE OFFERS</SectionEyebrow>
            <SplitHeading
              primary="Compare the UAE’s top eight"
              muted="builders side by side"
              className="mt-4"
            />
            <p className="mt-4 max-w-2xl text-sm sm:text-[15px] leading-relaxed text-[#334155]">
              Inspect 3D architectural perspectives, verified walkthrough films, payment-plan splits, and current off-plan launches across Nakheel, Sobha, Emaar, Binghatti, DAMAC, Danube, Imtiaz, and Azizi — all with 0% buyer agency commission on primary bookings.
            </p>
          </div>
          <BracketLink href="/off-plan" variant="light" size="md">
            Full Off-Plan Catalogue
          </BracketLink>
        </div>

        {/* 8-Developer Interactive Tab Rail with 21st.dev Shared-Element Spring Pill */}
        <div
          role="tablist"
          aria-label="Select flagship developer"
          className="mt-9 grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-8"
        >
          {FLAGSHIP_DEVELOPERS_SHOWCASE.map((dev) => {
            const isSelected = dev.slug === active.slug;
            return (
              <button
                key={dev.slug}
                id={`${uid}-tab-${dev.slug}`}
                type="button"
                role="tab"
                aria-selected={isSelected}
                aria-controls={`${uid}-panel`}
                onClick={() => handleSelectDeveloper(dev.slug)}
                className={`group relative flex min-h-[72px] cursor-pointer flex-col items-center justify-center gap-1.5 overflow-hidden rounded-2xl border px-3 py-2.5 text-center transition-colors duration-200 ${
                  isSelected
                    ? "border-[#0e1925] text-white"
                    : "border-black/[0.08] bg-white/92 text-[#0e1925] hover:border-[#1c75ab]/50 hover:bg-white hover:shadow-sm"
                }`}
              >
                {isSelected ? (
                  <motion.span
                    layoutId="flagship-dev-active-bg"
                    transition={
                      prefersReducedMotion
                        ? { duration: 0.1 }
                        : { type: "spring", stiffness: 360, damping: 30 }
                    }
                    className="absolute inset-0 rounded-2xl bg-[#0e1925] shadow-[0_14px_32px_rgba(12,35,58,0.24)]"
                  />
                ) : null}
                <span
                  className={`relative z-10 flex h-7 w-full items-center justify-center rounded-lg px-2 ${
                    isSelected ? "bg-white/95" : "bg-transparent"
                  }`}
                >
                  <img
                    src={dev.logo}
                    alt=""
                    aria-hidden="true"
                    loading="lazy"
                    className="max-h-5 max-w-[84px] object-contain"
                  />
                </span>
                <span
                  className={`relative z-10 text-[11px] font-semibold tracking-[-0.01em] ${
                    isSelected ? "text-[#7ad1f7]" : "text-[#0e1925]"
                  }`}
                >
                  {dev.shortName}
                </span>
              </button>
            );
          })}
        </div>

        {/* Active Developer Interactive 3D Stage + Live Offer Sheet */}
        <div
          id={`${uid}-panel`}
          role="tabpanel"
          aria-labelledby={`${uid}-tab-${active.slug}`}
          className="relative mt-7 overflow-hidden rounded-[28px] border border-white/85 bg-white/94 p-5 sm:p-8 shadow-[0_24px_64px_rgba(12,56,96,0.12)] backdrop-blur-2xl"
        >
          <BorderBeam
            duration={9}
            borderWidth={1.6}
            colorFrom="#2a92ce"
            colorMid="#60c6f4"
            colorTo="#0e1925"
            className="z-20 opacity-75"
          />
          <AnimatePresence mode="wait">
            <motion.div
              key={active.slug}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.22 }}
            >
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                {/* Left 7 cols: Interactive 3D Architectural Perspective Stage / Video */}
                <div className="lg:col-span-7 flex flex-col">
                  <div
                    onPointerMove={handlePointerMove}
                    onPointerLeave={handlePointerLeave}
                    className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-[#08131f] shadow-[0_20px_54px_rgba(8,22,38,0.28)]"
                    style={{ perspective: "1400px" }}
                  >
                    {playingVideoId ? (
                      <div className="relative h-full w-full bg-black">
                        <iframe
                          src={`https://www.youtube-nocookie.com/embed/${playingVideoId}?autoplay=1&rel=0&modestbranding=1`}
                          title={active.videoTitle || `${active.name} 3D Walkthrough`}
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                          allowFullScreen
                          className="h-full w-full border-0"
                        />
                        <button
                          type="button"
                          onClick={() => setPlayingVideoId(null)}
                          aria-label="Return to 3D perspective view"
                          className="absolute top-3 right-3 z-20 inline-flex items-center gap-1.5 rounded-full bg-[#0e1925]/90 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-white backdrop-blur-md hover:bg-[#1c75ab] cursor-pointer"
                        >
                          <X className="h-3.5 w-3.5" />
                          <span>Close Film</span>
                        </button>
                      </div>
                    ) : (
                      <div
                        className="relative h-full w-full transition-transform duration-200 ease-out"
                        style={{
                          transform:
                            prefersReducedMotion
                              ? undefined
                              : `rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg) scale(${
                                  tilt.rx !== 0 || tilt.ry !== 0 ? 1.035 : 1
                                })`,
                          transformStyle: "preserve-3d",
                        }}
                      >
                        <img
                          src={active.hero3dImage}
                          alt={active.hero3dAlt}
                          className={`h-full w-full object-cover transition-[filter] duration-500 ${
                            lighting === "dusk"
                              ? "brightness-[0.82] contrast-[1.12] saturate-[1.18]"
                              : "brightness-100 contrast-100"
                          }`}
                        />
                        {lighting === "dusk" ? (
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-[#071629]/55 via-[#1c75ab]/12 to-[#f59e0b]/18 mix-blend-multiply"
                          />
                        ) : null}
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#060f1a]/90 via-[#060f1a]/20 to-[#060f1a]/30"
                        />

                        {/* Top Stage Controls */}
                        <div className="absolute top-3.5 left-3.5 right-3.5 z-10 flex flex-wrap items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-[#08131f]/80 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#60c6f4] backdrop-blur-md">
                            3D Architectural View
                          </span>

                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setLighting((m) => (m === "day" ? "dusk" : "day"))}
                              aria-pressed={lighting === "dusk"}
                              className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-full border border-white/25 bg-[#08131f]/80 px-3 py-1 text-[10.5px] font-medium text-white backdrop-blur-md transition-colors hover:bg-white hover:text-[#0e1925]"
                            >
                              {lighting === "day" ? (
                                <>
                                  <Moon className="h-3.5 w-3.5 text-[#60c6f4]" />
                                  <span>Dusk Mode</span>
                                </>
                              ) : (
                                <>
                                  <Sun className="h-3.5 w-3.5 text-amber-300" />
                                  <span>Daylight</span>
                                </>
                              )}
                            </button>

                            {active.videoId ? (
                              <button
                                type="button"
                                onClick={() => setPlayingVideoId(active.videoId ?? null)}
                                className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-full bg-[#60c6f4] px-3.5 py-1 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#08131f] shadow-md transition-colors hover:bg-white"
                              >
                                <Play className="h-3 w-3 fill-current" />
                                <span>3D Film</span>
                              </button>
                            ) : null}

                            <button
                              type="button"
                              onClick={() => setLightboxOpen(true)}
                              aria-label={`Inspect ${active.name} 3D view full screen`}
                              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-[#08131f]/80 text-white backdrop-blur-md transition-colors hover:bg-white hover:text-[#0e1925]"
                            >
                              <Maximize2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>

                        {/* Bottom Stage Caption */}
                        <div className="absolute inset-x-0 bottom-0 z-10 p-4 sm:p-5 text-white">
                          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#60c6f4]">
                            {active.name} · {lighting === "day" ? "Daylight Elevation" : "Dusk Lighting"}
                          </p>
                          <p className="mt-1 text-base sm:text-lg font-medium leading-snug tracking-[-0.02em]">
                            {active.hero3dCaption}
                          </p>
                          <p className="mt-1 text-xs text-white/82">{active.startingPrice}</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Right 5 cols: Offer Sheet, Payment Split Bar & Honest Trade-Off Note */}
                <div className="lg:col-span-5 flex flex-col justify-between rounded-2xl border border-black/[0.07] bg-[#f7fafd] p-5 sm:p-6">
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#d97706]/30 bg-[#fef3c7] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.15em] text-[#92400e]">
                        <Flame className="h-3 w-3 text-[#d97706]" aria-hidden="true" />
                        Current Launch Offer
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#0f4f78]">
                        <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                        0% Buyer Fee
                      </span>
                    </div>

                    <h3 className="mt-3.5 text-xl sm:text-2xl font-medium leading-snug tracking-[-0.03em] text-[#0e1925]">
                      {active.name}
                    </h3>
                    <p className="mt-1.5 text-sm font-medium text-[#0f4f78]">
                      {active.headlineOffer}
                    </p>
                    <p className="mt-2.5 text-xs sm:text-[13.5px] leading-relaxed text-[#334155]">
                      {active.buyerNote}
                    </p>

                    {/* Live Payment Plan Split Bar */}
                    <div className="mt-5 rounded-xl border border-black/[0.07] bg-white p-4">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-[#0e1925]">Payment Schedule Split</span>
                        <span className="font-mono text-[11px] font-semibold text-[#0f4f78]">
                          {active.paymentSplit.label}
                        </span>
                      </div>
                      <div
                        className="mt-2.5 flex h-2.5 w-full overflow-hidden rounded-full bg-[#e2e8f0]"
                        aria-hidden="true"
                      >
                        {active.paymentSplit.booking > 0 ? (
                          <div
                            className="bg-[#0e1925]"
                            style={{ width: `${active.paymentSplit.booking}%` }}
                          />
                        ) : null}
                        {active.paymentSplit.construction > 0 ? (
                          <div
                            className="bg-[#1c75ab]"
                            style={{ width: `${active.paymentSplit.construction}%` }}
                          />
                        ) : null}
                        {active.paymentSplit.handover > 0 ? (
                          <div
                            className="bg-[#60c6f4]"
                            style={{ width: `${active.paymentSplit.handover}%` }}
                          />
                        ) : null}
                        {active.paymentSplit.postHandover > 0 ? (
                          <div
                            className="bg-[#d97706]"
                            style={{ width: `${active.paymentSplit.postHandover}%` }}
                          />
                        ) : null}
                      </div>
                      <div className="mt-2.5 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-[#475569]">
                        <span className="inline-flex items-center gap-1">
                          <span className="h-2 w-2 rounded-full bg-[#0e1925]" />
                          Booking {active.paymentSplit.booking}%
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <span className="h-2 w-2 rounded-full bg-[#1c75ab]" />
                          Build {active.paymentSplit.construction}%
                        </span>
                        {active.paymentSplit.handover > 0 ? (
                          <span className="inline-flex items-center gap-1">
                            <span className="h-2 w-2 rounded-full bg-[#60c6f4]" />
                            Handover {active.paymentSplit.handover}%
                          </span>
                        ) : null}
                        {active.paymentSplit.postHandover > 0 ? (
                          <span className="inline-flex items-center gap-1 font-medium text-[#92400e]">
                            <span className="h-2 w-2 rounded-full bg-[#d97706]" />
                            Post-Handover {active.paymentSplit.postHandover}%
                          </span>
                        ) : null}
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 flex flex-col sm:flex-row gap-2.5 pt-4 border-t border-black/[0.07]">
                    <Link
                      href={`/developers/${active.slug}`}
                      className="inline-flex flex-1 min-h-[42px] items-center justify-center gap-1.5 rounded-full bg-[#0e1925] px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.13em] text-white transition-colors hover:bg-[#1c75ab]"
                    >
                      <span>All {active.shortName} Projects</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                    <a
                      href={devWaHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() =>
                        trackEvent("whatsapp_click", {
                          location: "flagship_showcase_developer",
                          developer: active.slug,
                        })
                      }
                      className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-full border border-[#1c75ab]/35 bg-[#1c75ab]/10 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.13em] text-[#0f4f78] transition-colors hover:bg-[#1c75ab] hover:text-white"
                    >
                      <WhatsAppIcon className="h-3.5 w-3.5" />
                      <span>Price Sheet</span>
                    </a>
                  </div>
                </div>
              </div>

              {/* 3 Hot Projects Grid for Active Developer */}
              <div className="mt-7 border-t border-black/[0.07] pt-6">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#0f4f78]">
                    HOT {active.shortName.toUpperCase()} PROJECTS &amp; CURRENT RELEASES
                  </p>
                  <span className="text-xs text-[#546272]">{active.signatureStrength}</span>
                </div>

                <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                  {active.hotProjects.map((proj) => {
                    const projWaHref = `${SITE.salesWhatsappUrl}?text=${encodeURIComponent(
                      `Hello SWK Properties, please share unit availability, floor plans, and payment plan for ${proj.name} by ${active.name} (${proj.priceGuide}).`,
                    )}`;
                    return (
                      <article
                        key={proj.slug}
                        className="group flex flex-col overflow-hidden rounded-2xl border border-black/[0.08] bg-white shadow-xs transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_40px_rgba(12,56,96,0.12)]"
                      >
                        <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#e7f2f9]">
                          <Link
                            href={`/off-plan/${proj.slug}`}
                            tabIndex={-1}
                            aria-hidden="true"
                            className="block h-full w-full"
                          >
                            <img
                              src={proj.image}
                              alt={`${proj.name} by ${active.name} in ${proj.community}`}
                              loading="lazy"
                              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-[#08131f]/80 via-transparent to-transparent" />
                          </Link>
                          <span className="pointer-events-none absolute top-3 left-3 rounded-full bg-[#08131f]/84 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#60c6f4] backdrop-blur-md">
                            {proj.offerTag}
                          </span>
                          {proj.videoId ? (
                            <button
                              type="button"
                              onClick={() => setPlayingVideoId(proj.videoId ?? null)}
                              aria-label={`Watch 3D film for ${proj.name}`}
                              className="absolute top-3 right-3 inline-flex h-8 cursor-pointer items-center gap-1 rounded-full bg-white/95 px-2.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#0e1925] shadow-sm hover:bg-[#60c6f4]"
                            >
                              <Play className="h-3 w-3 fill-current" />
                              <span>3D</span>
                            </button>
                          ) : null}
                          <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex items-end justify-between gap-2 text-white">
                            <div className="min-w-0">
                              <p className="truncate text-[10.5px] font-medium uppercase tracking-[0.14em] text-white/82">
                                {proj.community}
                              </p>
                              <h4 className="truncate text-base font-semibold leading-tight">
                                {proj.name}
                              </h4>
                            </div>
                            <span className="shrink-0 rounded-full bg-[#60c6f4] px-2.5 py-1 text-[11px] font-bold text-[#08131f] tabular-nums">
                              {proj.priceGuide}
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
                          <div>
                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11.5px] font-medium text-[#0e1925]">
                              <span className="inline-flex items-center gap-1">
                                <Building2 className="h-3.5 w-3.5 text-[#1c75ab]" aria-hidden="true" />
                                {proj.unitTypes}
                              </span>
                            </div>
                            <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#546272]">
                              <span>{proj.paymentPlan}</span>
                              <span className="inline-flex items-center gap-1 font-mono">
                                <Calendar className="h-3 w-3 text-[#1c75ab]" aria-hidden="true" />
                                {proj.handover}
                              </span>
                            </div>
                            <p className="mt-2.5 text-xs leading-relaxed text-[#475569]">
                              {proj.note}
                            </p>
                          </div>

                          <div className="mt-4 flex items-center gap-2 border-t border-black/[0.06] pt-3.5">
                            <Link
                              href={`/off-plan/${proj.slug}`}
                              className="inline-flex flex-1 min-h-[38px] items-center justify-center gap-1 rounded-full bg-[#0e1925] px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-white transition-colors hover:bg-[#1c75ab]"
                            >
                              <span>View Project</span>
                              <ArrowUpRight className="h-3.5 w-3.5" />
                            </Link>
                            <a
                              href={projWaHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={() =>
                                trackEvent("whatsapp_click", {
                                  location: "flagship_project_card",
                                  developer: active.slug,
                                  project: proj.slug,
                                })
                              }
                              className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-full border border-black/12 bg-white px-3.5 py-1.5 text-[11px] font-semibold text-[#0e1925] transition-colors hover:border-[#0e1925] hover:bg-[#0e1925] hover:text-white"
                            >
                              <WhatsAppIcon className="h-3.5 w-3.5 text-[#1c75ab]" />
                              <span>WhatsApp</span>
                            </a>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          <p className="mt-6 border-t border-black/[0.06] pt-4 text-[11px] leading-relaxed text-[#546272]">
            *Indicative launch guides only — exact availability, floor-level premiums, incentives, and payment milestones are confirmed directly with the developer on the day of booking. Primary Dubai off-plan purchases carry 0% buyer agency commission, 4% DLD Oqood registration, and approx. AED 4,000–5,500 developer admin fees.{" "}
            <Link href="/terms" className="font-semibold text-[#0f4f78] underline underline-offset-2">
              Terms &amp; Disclosures
            </Link>
            .
          </p>
        </div>
      </div>

      {/* Fullscreen 3D Perspective Lightbox */}
      <AnimatePresence>
        {lightboxOpen ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxOpen(false)}
            className="fixed inset-0 z-[130] flex items-center justify-center bg-[#060f1a]/92 p-4 sm:p-8 backdrop-blur-xl"
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-label={`${active.name} full-screen 3D architectural view`}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-5xl overflow-hidden rounded-2xl border border-white/20 bg-[#08131f] shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5 text-white">
                <div className="min-w-0">
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#60c6f4]">
                    {active.name} · 3D ARCHITECTURAL ELEVATION
                  </p>
                  <p className="truncate text-sm font-medium">{active.hero3dCaption}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setLightboxOpen(false)}
                  aria-label="Close full-screen 3D view"
                  className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white hover:bg-[#60c6f4] hover:text-[#08131f]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="relative aspect-[16/10] w-full bg-black">
                <img
                  src={active.hero3dImage}
                  alt={active.hero3dAlt}
                  className={`h-full w-full object-contain ${
                    lighting === "dusk" ? "brightness-[0.86] contrast-[1.1] saturate-[1.16]" : ""
                  }`}
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 px-5 py-3.5 text-xs text-white/80">
                <span>{active.startingPrice}</span>
                <div className="flex items-center gap-2">
                  <Link
                    href={`/developers/${active.slug}`}
                    onClick={() => setLightboxOpen(false)}
                    className="rounded-full bg-[#60c6f4] px-4 py-1.5 font-semibold uppercase tracking-[0.12em] text-[#08131f] hover:bg-white"
                  >
                    View {active.shortName} Projects →
                  </Link>
                </div>
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </section>
  );
}
