/**
 * SWK Properties vector brand identity:
 * - BrandIcon: pure vector geometric emblem (zero raster scaling, infinite DPI clarity)
 * - BrandLockup: horizontal lockup — [Emblem] SWK | PROPERTIES
 *
 * Colors follow SWK Brand Identity Specifications:
 * - Light surfaces: Midnight Navy (#101823) + Steel Blue Accent (#295673)
 * - Dark surfaces:  Pure White (#FFFFFF) + Steel Blue Accent (#295673)
 * - Knockout:       All White (#FFFFFF) or All Black (#101823)
 *
 * Everything in BrandLockup scales in `em`, so controlling size via a Tailwind
 * font-size class (e.g. `text-[14px] xl:text-[16px]`) keeps the emblem, wordmark,
 * hairline divider, descriptor, and optical alignment in exact architectural ratio.
 */

export type BrandTone = "light" | "dark" | "white" | "black";

type IconProps = {
  tone?: BrandTone;
  className?: string;
};

const ICON_COLORS: Record<BrandTone, { primary: string; accent: string }> = {
  light: { primary: "#101823", accent: "#295673" },
  dark: { primary: "#FFFFFF", accent: "#295673" },
  white: { primary: "#FFFFFF", accent: "#FFFFFF" },
  black: { primary: "#101823", accent: "#101823" },
};

export function BrandIcon({ tone = "light", className = "h-8 w-auto" }: IconProps) {
  const { primary, accent } = ICON_COLORS[tone];
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="48 4 164 252"
      aria-hidden="true"
      focusable="false"
      shapeRendering="geometricPrecision"
      className={className}
    >
      <g fill={primary}>
        <polygon points="130.0,7.0 132.2,35.0 134.2,43.0 134.2,67.0 136.5,73.0 136.5,167.0 123.5,167.0 123.5,73.0 125.8,67.0 125.8,43.0 127.8,35.0" />
        <polygon points="100.0,63.0 113.0,63.0 113.0,121.0 100.0,121.0" />
        <polygon points="58.0,93.0 88.0,93.0 88.0,106.0 71.0,106.0 71.0,132.0 113.0,132.0 113.0,178.0 100.0,178.0 100.0,145.0 58.0,145.0" />
        <polygon points="58.0,155.0 71.0,155.0 71.0,169.0 58.0,169.0" />
        <polygon points="52.0,179.0 70.0,179.0 130.0,236.0 190.0,179.0 208.0,179.0 130.0,253.0" />
      </g>
      <g fill={accent}>
        <polygon points="147.0,63.0 160.0,63.0 160.0,178.0 147.0,178.0" />
        <polygon points="188.0,93.0 202.0,93.0 202.0,106.0 170.0,138.0 160.0,138.0 160.0,127.0 188.0,99.0" />
        <polygon points="165.0,135.0 175.0,135.0 202.0,157.0 202.0,169.0 188.0,169.0 160.0,146.0" />
        <polygon points="130.0,179.0 169.0,216.0 154.0,216.0 130.0,193.0 106.0,216.0 91.0,216.0" />
        <polygon points="130.0,207.0 138.5,216.0 130.0,225.0 121.5,216.0" />
      </g>
    </svg>
  );
}

type LockupProps = {
  tone?: "light" | "dark" | "white";
  className?: string;
  priority?: boolean;
};

export function BrandLockup({ tone = "light", className = "" }: LockupProps) {
  const isLight = tone === "light";
  const ink = isLight ? "text-[#101823]" : "text-white";
  const rule = isLight ? "bg-[#101823]/85" : "bg-white/88";

  return (
    <span className={`inline-flex items-center gap-[0.78em] leading-none select-none ${className}`}>
      <BrandIcon tone={tone} className="h-[3.25em] w-auto shrink-0" />
      <span className="inline-flex translate-y-[0.14em] items-center gap-[0.65em]">
        <span
          className={`whitespace-nowrap text-[1.72em] font-semibold uppercase tracking-[0.06em] [margin-right:-0.06em] ${ink}`}
          style={{ fontFamily: "var(--font-brand-serif), 'Noto Serif', Georgia, serif" }}
        >
          SWK
        </span>
        <span aria-hidden="true" className={`block h-[1.82em] w-[1.5px] shrink-0 ${rule}`} />
        <span
          className={`whitespace-nowrap text-[0.68em] font-semibold uppercase tracking-[0.28em] [margin-right:-0.28em] ${ink}`}
          style={{ fontFamily: "var(--font-brand-sans), 'Montserrat', 'Lato', sans-serif" }}
        >
          PROPERTIES
        </span>
      </span>
    </span>
  );
}
