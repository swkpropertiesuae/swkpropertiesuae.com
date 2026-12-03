"use client";

import React from "react";

export const CARD =
  "rounded-2xl border border-white/80 bg-white/88 backdrop-blur-xl shadow-[0_14px_40px_rgba(12,56,96,0.08)]";

export function aed(n: number): string {
  if (!Number.isFinite(n)) return "–";
  const sign = n < 0 ? "–" : "";
  return `${sign}AED ${Math.round(Math.abs(n)).toLocaleString("en-US")}`;
}

export function aedCompact(n: number): string {
  if (!Number.isFinite(n)) return "–";
  const sign = n < 0 ? "–" : "";
  const abs = Math.abs(n);
  if (abs >= 1_000_000) {
    return `${sign}AED ${(abs / 1_000_000).toFixed(2).replace(/\.?0+$/, "")}M`;
  }
  if (abs >= 1_000) {
    return `${sign}AED ${Math.round(abs / 1000)}K`;
  }
  return `${sign}AED ${Math.round(abs).toLocaleString("en-US")}`;
}

export const pct = (n: number, digits = 1) =>
  `${Number.isFinite(n) ? n.toFixed(digits) : "–"}%`;

export function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#546272]">
      {children}
    </p>
  );
}

export function RangeField({
  id,
  label,
  value,
  min,
  max,
  step,
  display,
  onChange,
}: {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  display: string;
  onChange: (v: number) => void;
}) {
  const fill = Math.max(0, Math.min(100, ((value - min) / Math.max(1e-9, max - min)) * 100));
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-xs font-medium text-[#334155]">
          {label}
        </label>
        <span className="font-mono text-xs font-semibold text-[#0e1925] tabular-nums">{display}</span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => {
          const n = Number(e.target.value);
          if (Number.isFinite(n)) onChange(Math.max(min, Math.min(max, n)));
        }}
        className="swk-range mt-2.5 w-full"
        style={{ background: `linear-gradient(to right, #0e1925 ${fill}%, #cdd7e1 ${fill}%)` }}
      />
    </div>
  );
}

export function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { id: T; label: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-1.5">
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          role="radio"
          aria-checked={value === o.id}
          onClick={() => onChange(o.id)}
          className={`min-h-[38px] cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
            value === o.id
              ? "bg-[#0e1925] text-white"
              : "border border-black/12 bg-white text-[#334155] hover:text-[#0e1925]"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
