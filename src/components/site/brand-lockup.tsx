/**
 * SWK brand lockup: gold mark | SWK PROPERTIES / OWN THE DUBAI SKYLINE.
 *
 * Everything is sized in `em`, so set the lockup's size with a font-size
 * class (e.g. `text-[12px] sm:text-[15px]`) and the mark, divider, gaps and
 * both text lines scale together. The wordmark and tagline tracking are
 * tuned so both lines span the same width.
 *
 * The divider and text block are shifted down by 0.67em so they centre on
 * the S/W/K letters rather than on the whole mark (whose building rises
 * above the letters), matching the master logo artwork.
 */
import type { CSSProperties } from "react";

// Letter-spacing for each line, tuned so both lines are the same width.
const TRACKING = { "--lk-word": "0.16em", "--lk-tag": "0.1em" } as CSSProperties;

type Props = {
  tone?: "light" | "dark";
  className?: string;
  priority?: boolean;
};

export function BrandLockup({ tone = "light", className = "", priority = false }: Props) {
  const dark = tone === "dark";
  return (
    <span className={`inline-flex items-center gap-[0.8em] leading-none ${className}`} style={TRACKING}>
      <img
        src="/brand/swk-mark-960.webp?v=9"
        srcSet="/brand/swk-mark-960.webp?v=9 960w, /brand/swk-mark.webp?v=9 1896w"
        sizes="200px"
        width={1896}
        height={796}
        alt=""
        decoding="async"
        {...(priority ? { fetchPriority: "high" as const } : { loading: "lazy" as const })}
        className={`h-[3.6em] w-auto shrink-0 object-contain ${
          dark ? "" : "drop-shadow-[0_1px_1.5px_rgba(18,18,18,0.28)]"
        }`}
      />
      <span
        aria-hidden="true"
        className={`block h-[2.7em] w-px shrink-0 translate-y-[0.67em] ${dark ? "bg-white/35" : "bg-[#8b7355]/60"}`}
      />
      <span className="flex translate-y-[0.67em] flex-col gap-[0.55em]">
        <span
          className={`block whitespace-nowrap text-[1em] font-semibold uppercase tracking-[var(--lk-word)] [margin-right:calc(var(--lk-word)*-1)] ${
            dark ? "text-white" : "text-[#121212]"
          }`}
        >
          SWK Properties
        </span>
        <span
          className={`block whitespace-nowrap text-[0.74em] font-medium uppercase tracking-[var(--lk-tag)] [margin-right:calc(var(--lk-tag)*-1)] ${
            dark ? "text-white/70" : "text-[#3d3d3d]"
          }`}
        >
          Own the{" "}
          <span className={`font-semibold ${dark ? "text-[#5fc3cc]" : "text-[#14505e]"}`}>Dubai</span>{" "}
          Skyline.
        </span>
      </span>
    </span>
  );
}
