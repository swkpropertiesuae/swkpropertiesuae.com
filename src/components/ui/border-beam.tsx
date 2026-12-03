"use client";

import React from "react";
import { cn } from "@/lib/utils";

export interface BorderBeamProps {
  className?: string;
  /** Seconds per full perimeter sweep */
  duration?: number;
  /** Animation delay in seconds */
  delay?: number;
  /** Border thickness in px */
  borderWidth?: number;
  /** Start accent color */
  colorFrom?: string;
  /** Peak comet highlight color */
  colorTo?: string;
  /** Trailing glow color */
  colorMid?: string;
}

/**
 * 21st.dev-inspired luminous perimeter comet beam.
 * Uses GPU-composited transform rotation masked cleanly to the element's border ring
 * so it runs smoothly at 60fps across Chrome, Safari, Edge, and Firefox without layout thrash.
 */
export function BorderBeam({
  className,
  duration = 7,
  delay = 0,
  borderWidth = 1.5,
  colorFrom = "#2a92ce",
  colorMid = "#60c6f4",
  colorTo = "#ffffff",
}: BorderBeamProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "swk-border-beam pointer-events-none absolute inset-0 rounded-[inherit]",
        className,
      )}
      style={{
        padding: `${borderWidth}px`,
        WebkitMask:
          "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
        WebkitMaskComposite: "xor",
        mask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
        maskComposite: "exclude",
      }}
    >
      <div
        className="swk-border-beam-spinner absolute top-1/2 left-1/2 aspect-square w-[200%] -translate-x-1/2 -translate-y-1/2"
        style={{
          background: `conic-gradient(from 0deg, transparent 0deg, transparent 255deg, ${colorFrom} 295deg, ${colorMid} 335deg, ${colorTo} 352deg, transparent 360deg)`,
          animationDuration: `${duration}s`,
          animationDelay: `${delay}s`,
        }}
      />
    </div>
  );
}
