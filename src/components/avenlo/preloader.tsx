"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { SITE } from "@/lib/swk";

export function AvenloPreloader() {
  const reduced = useReducedMotion();
  const [visible, setVisible] = useState(false);
  const [pct, setPct] = useState(0);

  useEffect(() => {
    if (reduced) return;
    try {
      if (sessionStorage.getItem("swk_intro_seen")) return;
    } catch {
      return;
    }

    let stepId: number | undefined;
    let hideId: number | undefined;
    const rafId = window.requestAnimationFrame(() => {
      setVisible(true);
      let current = 0;
      stepId = window.setInterval(() => {
        current = Math.min(100, current + 25);
        setPct(current);
        if (current >= 100) {
          if (stepId) window.clearInterval(stepId);
          try {
            sessionStorage.setItem("swk_intro_seen", "1");
          } catch {}
          hideId = window.setTimeout(() => setVisible(false), 120);
        }
      }, 45);
    });

    return () => {
      window.cancelAnimationFrame(rafId);
      if (stepId) window.clearInterval(stepId);
      if (hideId) window.clearTimeout(hideId);
    };
  }, [reduced]);

  return (
    <AnimatePresence>
      {visible ? (
        <motion.div
          key="swk-preloader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none fixed inset-0 z-[120] flex flex-col items-center justify-between bg-[#121212] px-6 py-10 text-white"
          aria-hidden="true"
        >
          <div className="text-[11px] font-medium uppercase tracking-[0.26em] text-white/45">
            RERA ORN {SITE.reraOrn} · DUBAI
          </div>

          <img
            src="/brand/swk-logo-960.webp?v=9"
            srcSet="/brand/swk-logo-960.webp?v=9 960w, /brand/swk-logo.webp?v=9 1848w"
            sizes="(min-width: 640px) 360px, 280px"
            width={1848}
            height={450}
            alt="SWK Properties"
            className="h-[68px] sm:h-[88px] w-auto max-w-[88vw] object-contain"
          />

          <div className="font-mono text-xs tracking-[0.2em] text-white/60 tabular-nums">
            {String(pct).padStart(3, "0")}%
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
