"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Sparkles, ArrowRight } from "lucide-react";
import { parseSmartQuery } from "@/lib/smart-search";

const EXAMPLES = [
  "2-bed waterfront apartment under AED 3.2M",
  "Off-plan villa in Dubai Hills with payment plan",
  "Studio in JVC for high rental yield",
  "3 bedroom townhouse for rent under 250k",
];

/**
 * Plain-English search box. Parsing happens in the browser and resolves to the same URL filters
 * as the dropdowns, so results stay shareable and crawlable.
 */
export function SmartSearchBar({
  className = "",
  tone = "light",
  maxExamples = EXAMPLES.length,
}: {
  className?: string;
  tone?: "light" | "dark";
  maxExamples?: number;
}) {
  const router = useRouter();
  const [text, setText] = useState("");
  const [chips, setChips] = useState<string[] | null>(null);

  const run = (value: string) => {
    const trimmed = value.trim();
    if (!trimmed) return;
    const { params, chips: understood } = parseSmartQuery(trimmed);
    setChips(understood);
    const qs = new URLSearchParams(params);
    if (understood.length === 0) qs.set("q", trimmed.slice(0, 120));
    router.push(`/properties${qs.toString() ? `?${qs}` : ""}`, { scroll: false });
  };

  const dark = tone === "dark";

  return (
    <div className={className}>
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          run(text);
        }}
        className={`flex items-center gap-2 rounded-2xl border p-2 pl-4 ${
          dark
            ? "border-white/15 bg-white/10 backdrop-blur-xl"
            : "border-white/80 bg-white/85 shadow-[0_14px_40px_rgba(24,22,18,0.08)] backdrop-blur-xl"
        }`}
      >
        <Sparkles className={`h-4 w-4 shrink-0 ${dark ? "text-[#e8dcc3]" : "text-[#8a6a3c]"}`} aria-hidden />
        <label htmlFor="smart-search" className="sr-only">
          Describe the property you want
        </label>
        <input
          id="smart-search"
          type="text"
          value={text}
          maxLength={300}
          onChange={(e) => setText(e.target.value)}
          placeholder="Describe it: “2-bed waterfront apartment under AED 3.2M with payment plan”"
          className={`min-w-0 flex-1 bg-transparent py-2 text-sm focus:outline-none ${
            dark ? "text-white placeholder:text-white/50" : "text-[#0e1925] placeholder:text-[#a2a3a6]"
          }`}
        />
        <button
          type="submit"
          className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-[#0e1925] px-4 py-2.5 text-xs font-medium uppercase tracking-[0.12em] text-white hover:bg-[#22344a]"
        >
          <span className="hidden sm:inline">Search</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </form>

      <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-xs sm:justify-start">
        {chips && chips.length > 0 ? (
          <>
            <span className={dark ? "text-white/60" : "text-[#7b7d82]"}>Understood:</span>
            {chips.map((c) => (
              <span
                key={c}
                className={`rounded-full px-2.5 py-1 font-medium ${
                  dark ? "bg-white/10 text-white" : "bg-[#f3ede1] text-[#0e1925]"
                }`}
              >
                {c}
              </span>
            ))}
          </>
        ) : chips ? (
          <span className={dark ? "text-white/60" : "text-[#7b7d82]"}>
            Searching listing titles for your words — try adding beds, budget or a community.
          </span>
        ) : (
          <>
            <span className={dark ? "text-white/60" : "text-[#7b7d82]"}>Try:</span>
            {EXAMPLES.slice(0, maxExamples).map((ex) => (
              <button
                key={ex}
                type="button"
                onClick={() => {
                  setText(ex);
                  run(ex);
                }}
                className={`cursor-pointer rounded-full border px-2.5 py-1 ${
                  dark
                    ? "border-white/15 text-white/80 hover:bg-white/10"
                    : "border-black/10 bg-white text-[#4a4d53] hover:border-[#0e1925] hover:text-[#0e1925]"
                }`}
              >
                {ex}
              </button>
            ))}
          </>
        )}
      </div>
    </div>
  );
}
