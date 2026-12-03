"use client";

import React, { useRef } from "react";
import { motion, useScroll, useTransform, useReducedMotion, type MotionValue } from "framer-motion";
import { cn } from "@/lib/utils";
import { BracketLink } from "@/components/avenlo/bracket-button";

export function SectionEyebrow({
  children,
  tone = "light",
  align = "left",
  className,
}: {
  children: React.ReactNode;
  tone?: "light" | "dark";
  align?: "left" | "center";
  className?: string;
}) {
  return (
    <div
      className={cn(
        "inline-flex items-center gap-2.5 text-[11px] sm:text-[12px] font-semibold uppercase tracking-[0.2em]",
        tone === "dark" ? "text-[#9dd8f7]" : "text-[#1c75ab]",
        align === "center" && "justify-center",
        className
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "inline-block h-[5px] w-[5px] shrink-0",
          tone === "dark" ? "bg-[#60c6f4]" : "bg-[#1c75ab]"
        )}
      />
      <span>{children}</span>
    </div>
  );
}

export function SplitHeading({
  primary,
  muted,
  as: Tag = "h2",
  tone = "light",
  align = "left",
  size = "lg",
  inline = false,
  className,
}: {
  primary: React.ReactNode;
  muted?: React.ReactNode;
  as?: "h2" | "h3";
  tone?: "light" | "dark";
  align?: "left" | "center";
  size?: "md" | "lg";
  inline?: boolean;
  className?: string;
}) {
  const sizeClass =
    size === "lg"
      ? "text-[30px] sm:text-[40px] md:text-[48px] leading-[1.06] tracking-[-0.036em]"
      : "text-[24px] sm:text-[30px] md:text-[36px] leading-[1.1] tracking-[-0.03em]";

  return (
    <Tag
      className={cn(
        "font-medium",
        sizeClass,
        align === "center" && "text-center",
        tone === "dark" ? "text-white" : "text-[#0e1925]",
        className
      )}
    >
      <span className={inline ? "inline" : "block"}>{primary}</span>
      {muted ? (
        <span
          className={cn(
            inline ? "inline ml-2" : "block",
            tone === "dark" ? "text-[#b6c6d8]" : "text-[#4a5a6b]"
          )}
        >
          {muted}
        </span>
      ) : null}
    </Tag>
  );
}

export function BlurReveal({
  children,
  delay = 0,
  className,
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const reduced = useReducedMotion();

  return (
    <motion.div
      initial={reduced ? false : { opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={reduced ? { duration: 0 } : { duration: 0.48, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

function ScrollWord({
  word,
  range,
  progress,
  reduced,
}: {
  word: string;
  range: [number, number];
  progress: MotionValue<number>;
  reduced: boolean | null;
}) {
  const opacity = useTransform(progress, range, [0.3, 1]);
  return (
    <>
      <span className="relative mr-[0.26em] inline-block">
        <span className="text-[#526273]/35" aria-hidden="true">
          {word}
        </span>
        <motion.span
          style={reduced ? { opacity: 1 } : { opacity }}
          className="absolute inset-0 text-[#0e1925]"
        >
          {word}
        </motion.span>
      </span>{" "}
    </>
  );
}

export function ScrollRevealStatement({
  text,
  className,
}: {
  text: string;
  className?: string;
}) {
  const ref = useRef<HTMLParagraphElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 0.88", "end 0.45"],
  });

  const words = text.split(" ");

  return (
    <p
      ref={ref}
      className={cn(
        "flex flex-wrap text-[26px] sm:text-[34px] md:text-[44px] font-medium leading-[1.16] tracking-[-0.036em]",
        className
      )}
    >
      {words.map((word, idx) => {
        const start = idx / words.length;
        const end = Math.min(1, start + 1 / words.length + 0.08);
        return (
          <ScrollWord
            key={`${word}-${idx}`}
            word={word}
            range={[start, end]}
            progress={scrollYProgress}
            reduced={reduced}
          />
        );
      })}
    </p>
  );
}

export function LiveStatusDot({
  label,
  tone = "launch",
  surface = "dark",
  className,
}: {
  label: string;
  tone?: "launch" | "sale" | "offer" | "sold";
  surface?: "light" | "dark";
  className?: string;
}) {
  const dotColor =
    tone === "launch"
      ? "bg-[#60c6f4]"
      : tone === "sale"
      ? "bg-[#2a92ce]"
      : tone === "offer"
      ? "bg-[#1c75ab]"
      : "bg-[#dc2626]";

  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em]",
        surface === "dark" ? "text-white/90" : "text-[#0e1925]",
        className
      )}
    >
      <span className={cn("h-2 w-2 shrink-0 rounded-[2px]", dotColor)} aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}

export function CtaBanner({
  eyebrow = "SHEIKH ZAYED ROAD DESK",
  primary = "Want straight numbers before you",
  italic = "shortlist a unit?",
  primaryHref = "/contact",
  primaryLabel = "Speak With an Advisor",
  secondaryHref = "/calculators",
  secondaryLabel = "Run DLD & Yield Math",
  image = "/img/hero/cta-dubai-banner.webp",
}: {
  eyebrow?: string;
  primary?: string;
  italic?: string;
  primaryHref?: string;
  primaryLabel?: string;
  secondaryHref?: string;
  secondaryLabel?: string;
  image?: string;
}) {
  return (
    <section className="relative overflow-hidden bg-[#0e1925]">
      <div className="relative mx-auto flex min-h-[420px] md:min-h-[480px] w-full items-center justify-center px-4 py-20 sm:px-8">
        <img
          src={image}
          alt="Dubai skyline at dusk along Sheikh Zayed Road"
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-45"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#0e1925]/65 via-[#0e1925]/60 to-[#0e1925]"
        />

        <div className="relative z-10 mx-auto max-w-4xl text-center">
          <SectionEyebrow tone="dark" align="center">
            {eyebrow}
          </SectionEyebrow>
          <h2 className="mt-5 text-[34px] sm:text-[48px] md:text-[58px] font-medium leading-[1.04] tracking-[-0.04em] text-white">
            {primary}{" "}
            <span className="italic font-light text-[#d8f1fd]">{italic}</span>
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-sm sm:text-base leading-relaxed text-white/80">
            Get recent DLD closed sales, real Mollak service charges, and exact developer payment schedules sent in writing from Al Saqr Building (RERA ORN 51517).
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <BracketLink href={primaryHref} variant="white" size="lg">
              {primaryLabel}
            </BracketLink>
            {secondaryHref && secondaryLabel ? (
              <BracketLink href={secondaryHref} variant="dark" size="lg">
                {secondaryLabel}
              </BracketLink>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
