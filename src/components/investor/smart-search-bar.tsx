"use client";

import React, { useId, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Search } from "lucide-react";
import { parseSmartQuery } from "@/lib/smart-search";

const EXAMPLES = [
  "2-bed waterfront apartment under AED 3.2M",
  "Off-plan villa in Dubai Hills with payment plan",
  "Studio in JVC for high rental yield",
  "3 bedroom townhouse for rent under 250k",
];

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
  const inputId = useId();
  const [text, setText] = useState("");
  const [chips, setChips] = useState<string[] | null>(null);

  const run = (value: string) => {
    const trimmed = value.trim();
    if (!trimmed) return;
    const { params, chips: understood } = parseSmartQuery(trimmed);
    setChips(understood);
    const qs = new URLSearchParams(params);
    if (understood.length === 0) qs.set("q", trimmed.slice(0, 120));
    router.push(`/properties${qs.toString() ? `?${qs}` : ""}`);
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
        className={`flex items-center gap-2 rounded-2xl border p-2 pl-4 transition-shadow focus-within:ring-2 ${
          dark
            ? "border-white/20 bg-white/10 backdrop-blur-xl focus-within:ring-[#60c6f4]/50"
            : "border-black/10 bg-white/92 shadow-[0_14px_40px_rgba(12,56,96,0.08)] backdrop-blur-xl focus-within:ring-[#0e1925]/25"
        }`}
      >
        <Search className={`h-4 w-4 shrink-0 ${dark ? "text-[#60c6f4]" : "text-[#1c75ab]"}`} aria-hidden="true" />
        <label htmlFor={inputId} className="sr-only">
          Describe the property you want
        </label>
        <input
          id={inputId}
          type="text"
          value={text}
          maxLength={300}
          onChange={(e) => setText(e.target.value)}
          placeholder='Describe what you want: "2-bed waterfront apartment under AED 3.2M"'
          className={`min-w-0 flex-1 bg-transparent py-2 text-base sm:text-sm focus:outline-none ${
            dark ? "text-white placeholder:text-white/70" : "text-[#0e1925] placeholder:text-[#5c6b7c]"
          }`}
        />
        <button
          type="submit"
          aria-label="Search properties"
          className="inline-flex min-h-[40px] shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-[#0e1925] px-4 py-2.5 text-xs font-medium uppercase tracking-[0.12em] text-white hover:bg-[#1c75ab]"
        >
          <span className="hidden sm:inline">Search</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </form>

      <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-xs sm:justify-start">
        {chips && chips.length > 0 ? (
          <>
            <span className={dark ? "text-white/75" : "text-[#546272]"}>Matched filters:</span>
            {chips.map((c) => (
              <span
                key={c}
                className={`rounded-full px-2.5 py-1 font-medium ${
                  dark ? "bg-white/15 text-white" : "bg-[#e6f4fc] text-[#0e1925]"
                }`}
              >
                {c}
              </span>
            ))}
          </>
        ) : chips ? (
          <span className={dark ? "text-white/75" : "text-[#546272]"}>
            Searching listings for your keywords — try adding beds, budget, or a community.
          </span>
        ) : (
          <>
            <span className={dark ? "text-white/75" : "text-[#546272]"}>Try:</span>
            {EXAMPLES.slice(0, maxExamples).map((ex) => (
              <button
                key={ex}
                type="button"
                onClick={() => {
                  setText(ex);
                  run(ex);
                }}
                className={`cursor-pointer rounded-full border px-3 py-1.5 transition-colors ${
                  dark
                    ? "border-white/20 text-white/85 hover:bg-white/15"
                    : "border-black/12 bg-white text-[#334155] hover:border-[#0e1925] hover:text-[#0e1925]"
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
