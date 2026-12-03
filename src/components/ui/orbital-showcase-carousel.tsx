"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { BorderBeam } from "@/components/ui/border-beam";
import { BracketLink } from "@/components/avenlo/bracket-button";
import { LiveStatusDot } from "@/components/avenlo/motion";

export interface OrbitalShowcaseItem {
  title: string;
  developer: string;
  status: string;
  tone: "launch" | "offer";
  specs: string;
  href: string;
  image: string;
  priceTag?: string;
}

const AUTOPLAY_MS = 5600;

/** Shortest signed circular offset in [-floor(n/2), +floor(n/2)]. */
function circularOffset(index: number, active: number, total: number): number {
  let diff = index - active;
  const half = total / 2;
  if (diff > half) diff -= total;
  if (diff < -half) diff += total;
  return diff;
}

/**
 * 21st.dev-inspired 3D Orbital Coverflow Carousel built on Framer Motion spring physics.
 * Renders a full-width depth arc with interactive side-card focus, touch/mouse swipe,
 * animated BorderBeam active frame, keyboard navigation, and synchronized progress pills.
 */
export function OrbitalShowcaseCarousel({
  items,
  ariaLabel = "Featured UAE Developer Projects Showcase",
}: {
  items: OrbitalShowcaseItem[];
  ariaLabel?: string;
}) {
  const prefersReducedMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [stageWidth, setStageWidth] = useState(1280);
  const stageRef = useRef<HTMLDivElement>(null);
  const dragStartX = useRef<number | null>(null);

  const count = items.length;
  const current = items[activeIndex] ?? items[0];

  const goNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % count);
  }, [count]);

  const goPrev = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + count) % count);
  }, [count]);

  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect.width;
      if (w && w > 0) setStageWidth(w);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const autoplayRunning = !prefersReducedMotion && !isPaused && !isHovered && count > 1;

  useEffect(() => {
    if (!autoplayRunning) return;
    const id = window.setInterval(goNext, AUTOPLAY_MS);
    return () => window.clearInterval(id);
  }, [autoplayRunning, goNext]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      goNext();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      goPrev();
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragStartX.current = e.clientX;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartX.current === null) return;
    const delta = e.clientX - dragStartX.current;
    dragStartX.current = null;
    if (Math.abs(delta) >= 48) {
      if (delta < 0) goNext();
      else goPrev();
    }
  };

  // Responsive card dimensions & 3D arc spacing so cards fill desktop cleanly and fit 390px mobile
  const isCompact = stageWidth < 640;
  const isTablet = stageWidth >= 640 && stageWidth < 1024;
  const cardWidth = isCompact ? Math.min(310, Math.max(264, stageWidth - 52)) : isTablet ? 370 : 420;
  const stepOneX = isCompact ? cardWidth * 0.78 : isTablet ? 305 : 350;
  const stepTwoX = isCompact ? cardWidth * 1.45 : isTablet ? 540 : 635;

  return (
    <section
      aria-label={ariaLabel}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="relative overflow-hidden border-b border-white/10 bg-gradient-to-b from-[#07111d]/97 via-[#0a1829]/96 to-[#0b131e]/98 py-18 sm:py-24 text-white outline-none focus-visible:ring-2 focus-visible:ring-[#60c6f4]/50"
    >
      {/* Ambient Radial Spotlight that gently shifts hue per developer tone */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 h-[540px] w-[900px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl transition-colors duration-700"
        style={{
          background:
            current.tone === "offer"
              ? "radial-gradient(circle, rgba(245,158,11,0.14) 0%, rgba(42,146,206,0.10) 44%, transparent 72%)"
              : "radial-gradient(circle, rgba(96,198,244,0.18) 0%, rgba(28,117,171,0.08) 44%, transparent 72%)",
        }}
      />

      {/* Synchronized Kinetic Header */}
      <div className="relative z-10 mx-auto max-w-[1260px] px-4 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="min-h-[118px] sm:min-h-[132px]">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={current.title}
                initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 12, filter: "blur(6px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -10, filter: "blur(4px)" }}
                transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
              >
                <LiveStatusDot label={current.status} tone={current.tone} surface="dark" />
                <h2 className="mt-4 text-[32px] sm:text-[46px] md:text-[54px] font-medium leading-[1.04] tracking-[-0.04em] text-white">
                  {current.title}
                </h2>
                <p className="mt-2.5 text-[11px] sm:text-[12px] font-medium uppercase tracking-[0.2em] text-white/75">
                  {current.specs}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Prev / Pause / Next Glass Controls */}
            <div className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] p-1.5 backdrop-blur-md">
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous flagship project"
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-white/85 transition-colors hover:bg-white/15 hover:text-white"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setIsPaused((p) => !p)}
                aria-label={isPaused ? "Resume showcase autoplay" : "Pause showcase autoplay"}
                aria-pressed={isPaused}
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-white/80 transition-colors hover:bg-white/15 hover:text-[#60c6f4]"
              >
                {isPaused ? (
                  <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                ) : (
                  <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Next flagship project"
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-white/85 transition-colors hover:bg-white/15 hover:text-white"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <BracketLink href={current.href} variant="white" size="md">
              Inspect Project
            </BracketLink>
          </div>
        </div>
      </div>

      {/* 3D Orbital Coverflow Stage */}
      <div
        ref={stageRef}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => {
          dragStartX.current = null;
        }}
        className="relative z-10 mx-auto mt-8 sm:mt-10 h-[430px] sm:h-[510px] w-full max-w-[1540px] select-none overflow-hidden touch-pan-y"
        style={{ perspective: "1600px" }}
      >
        {/* Subtle edge vignette masks */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-40 hidden w-24 bg-gradient-to-r from-[#081320] to-transparent sm:block"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-40 hidden w-24 bg-gradient-to-l from-[#081320] to-transparent sm:block"
        />

        <div className="relative flex h-full w-full items-center justify-center">
          {items.map((panel, idx) => {
            const offset = circularOffset(idx, activeIndex, count);
            const absOffset = Math.abs(offset);
            const isCenter = offset === 0;
            const isVisible = isCompact ? absOffset <= 1 : absOffset <= 2;

            let x = 0;
            let scale = 1;
            let rotateY = 0;
            let y = 0;
            let opacity = 1;
            let zIndex = 30;

            if (offset === -1) {
              x = -stepOneX;
              scale = 0.87;
              rotateY = 16;
              y = 14;
              opacity = isCompact ? 0.42 : 0.86;
              zIndex = 20;
            } else if (offset === 1) {
              x = stepOneX;
              scale = 0.87;
              rotateY = -16;
              y = 14;
              opacity = isCompact ? 0.42 : 0.86;
              zIndex = 20;
            } else if (offset === -2) {
              x = -stepTwoX;
              scale = 0.73;
              rotateY = 26;
              y = 28;
              opacity = 0.44;
              zIndex = 10;
            } else if (offset === 2) {
              x = stepTwoX;
              scale = 0.73;
              rotateY = -26;
              y = 28;
              opacity = 0.44;
              zIndex = 10;
            } else if (!isCenter) {
              x = offset < 0 ? -stepTwoX * 1.25 : stepTwoX * 1.25;
              scale = 0.62;
              rotateY = offset < 0 ? 32 : -32;
              y = 36;
              opacity = 0;
              zIndex = 1;
            }

            return (
              <motion.div
                key={panel.title}
                aria-hidden={!isVisible}
                initial={false}
                animate={{
                  x,
                  y,
                  scale,
                  rotateY: prefersReducedMotion ? 0 : rotateY,
                  opacity,
                }}
                transition={
                  prefersReducedMotion
                    ? { duration: 0.15 }
                    : { type: "spring", stiffness: 230, damping: 28, mass: 0.9 }
                }
                style={{
                  position: "absolute",
                  width: cardWidth,
                  zIndex,
                  transformStyle: "preserve-3d",
                  pointerEvents: isVisible ? "auto" : "none",
                }}
                onClick={(e) => {
                  if (!isCenter) {
                    e.preventDefault();
                    setActiveIndex(idx);
                  }
                }}
                className="h-[395px] sm:h-[468px]"
              >
                <div
                  className={`group/rcard relative flex h-full w-full flex-col justify-between overflow-hidden rounded-[26px] border bg-[#0d1928] transition-shadow duration-500 ${
                    isCenter
                      ? "border-[#60c6f4]/50 shadow-[0_32px_90px_rgba(0,0,0,0.68)]"
                      : "cursor-pointer border-white/15 shadow-[0_20px_50px_rgba(0,0,0,0.45)] hover:border-[#60c6f4]/55"
                  }`}
                >
                  {/* 21st.dev Luminous Border Beam on Active Center Card */}
                  {isCenter ? (
                    <BorderBeam
                      duration={6.5}
                      borderWidth={1.8}
                      colorFrom={panel.tone === "offer" ? "#f59e0b" : "#2a92ce"}
                      colorMid="#60c6f4"
                      colorTo="#ffffff"
                      className="z-30"
                    />
                  ) : null}

                  <img
                    src={panel.image}
                    alt={`${panel.title} by ${panel.developer}`}
                    draggable={false}
                    loading={absOffset <= 1 ? "eager" : "lazy"}
                    className={`absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out ${
                      isCenter ? "group-hover/rcard:scale-105" : "brightness-[0.78] group-hover/rcard:brightness-95"
                    }`}
                  />

                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#050d17]/95 via-[#050d17]/30 to-[#050d17]/42"
                  />

                  {/* Top Badge + Index */}
                  <div className="relative z-10 flex items-center justify-between gap-3 p-5 sm:p-6">
                    <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-[#08131f]/78 px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-white backdrop-blur-md">
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          panel.tone === "offer" ? "bg-[#f59e0b]" : "bg-[#60c6f4]"
                        }`}
                        aria-hidden="true"
                      />
                      {panel.status}
                    </span>
                    <span className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-[#08131f]/72 font-mono text-xs font-semibold text-white/90 backdrop-blur-md">
                      0{idx + 1}
                    </span>
                  </div>

                  {/* Bottom Details + CTA */}
                  <div className="relative z-10 p-5 sm:p-6">
                    <p className="text-[10.5px] font-semibold uppercase tracking-[0.22em] text-[#7ad1f7]">
                      {panel.developer}
                    </p>
                    <h3 className="mt-1.5 text-[24px] sm:text-[28px] font-medium leading-[1.08] tracking-[-0.03em] text-white">
                      {panel.title}
                    </h3>
                    <p className="mt-2 text-[11px] font-medium uppercase tracking-[0.14em] text-white/80">
                      {panel.specs}
                    </p>

                    <div className="mt-4 flex items-center justify-between gap-3 border-t border-white/15 pt-4">
                      {isCenter ? (
                        <Link
                          href={panel.href}
                          className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0a1624] transition-colors hover:bg-[#60c6f4]"
                        >
                          <span>Open Project</span>
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-white/90">
                          Bring to Focus
                        </span>
                      )}
                      <span className="text-[10.5px] font-medium uppercase tracking-[0.16em] text-white/75">
                        0% Buyer Fee
                      </span>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Interactive Progress Pill Selector for All 8 Flagship Projects */}
      <div className="relative z-10 mx-auto mt-6 max-w-[1260px] px-4 sm:px-8">
        <div
          role="tablist"
          aria-label="Choose featured project"
          className="flex flex-nowrap sm:flex-wrap items-center justify-start sm:justify-center gap-2 overflow-x-auto pb-1 no-scrollbar"
        >
          {items.map((panel, idx) => {
            const active = idx === activeIndex;
            return (
              <button
                key={panel.title}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveIndex(idx)}
                className={`relative shrink-0 cursor-pointer overflow-hidden rounded-full px-3.5 py-2 text-[10.5px] font-semibold uppercase tracking-[0.13em] transition-colors ${
                  active
                    ? "bg-white text-[#0a1624] shadow-[0_8px_24px_rgba(96,198,244,0.28)]"
                    : "border border-white/20 bg-white/[0.07] text-white/85 hover:border-[#60c6f4]/70 hover:bg-white/15 hover:text-white"
                }`}
              >
                {active && autoplayRunning ? (
                  <motion.span
                    key={`prog-${activeIndex}`}
                    aria-hidden="true"
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: AUTOPLAY_MS / 1000, ease: "linear" }}
                    style={{ transformOrigin: "left center" }}
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-[2.5px] bg-[#2a92ce]"
                  />
                ) : null}
                <span className="relative z-10">
                  <span className="mr-1.5 font-mono opacity-65">0{idx + 1}</span>
                  {panel.title}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
