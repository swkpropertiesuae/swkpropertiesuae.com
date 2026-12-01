/**
 * SWK Properties brand identity — official 8K brand kit artwork.
 *
 * - BrandIcon:   the SWK skyline-ribbon emblem
 * - BrandLockup: horizontal lockup — [Emblem] SWK / PROPERTIES
 *
 * Palette (SWK Brand Specs): Deep Navy #0E1925 · Midnight Slate #162436 ·
 * Cerulean Blue #2A92CE · Sky Blue #60C6F4 · Ice #D8F1FD · White #FFFFFF.
 *
 * Tones:
 * - light: full-colour artwork for white / ice surfaces
 * - dark:  metallic artwork for navy / dark surfaces
 * - white / black: pure-vector monochrome emblem (knockouts, tiny sizes)
 *
 * Sizes are expressed in `em`, so a Tailwind font-size class on the lockup
 * (e.g. `text-[14px] xl:text-[16px]`) scales the whole mark proportionally.
 */

export type BrandTone = "light" | "dark" | "white" | "black";

const ICON_SRC: Record<BrandTone, { src: string; w: number; h: number }> = {
  light: { src: "/brand/swk-icon-light.webp", w: 320, h: 317 },
  dark: { src: "/brand/swk-icon-dark.webp", w: 320, h: 318 },
  white: { src: "/brand/swk-icon-mono-white.svg", w: 1024, h: 1024 },
  black: { src: "/brand/swk-icon-mono-navy.svg", w: 1024, h: 1024 },
};

type IconProps = {
  tone?: BrandTone;
  className?: string;
};

export function BrandIcon({ tone = "light", className = "h-8 w-auto" }: IconProps) {
  const { src, w, h } = ICON_SRC[tone];
  return (
    <img
      src={src}
      width={w}
      height={h}
      alt=""
      aria-hidden="true"
      decoding="async"
      draggable={false}
      className={`select-none object-contain ${className}`}
    />
  );
}

type LockupProps = {
  tone?: "light" | "dark" | "white";
  className?: string;
  priority?: boolean;
};

export function BrandLockup({ tone = "light", className = "", priority = false }: LockupProps) {
  const src = tone === "light" ? "/brand/swk-logo-horizontal-light.webp" : "/brand/swk-logo-horizontal-dark.webp";

  return (
    <span className={`inline-flex items-center leading-none select-none ${className}`}>
      <img
        src={src}
        width={900}
        height={307}
        alt="SWK Properties"
        decoding="async"
        draggable={false}
        fetchPriority={priority ? "high" : undefined}
        loading={priority ? "eager" : undefined}
        className="block h-[3.6em] w-auto max-w-none"
      />
    </span>
  );
}
