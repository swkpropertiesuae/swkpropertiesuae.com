/**
 * SWK Properties brand identity — Zero-Blur web bundle (pure <path> vectors).
 *
 * - BrandIcon:    the SWK tower emblem (36px compact mark)
 * - BrandLockup:  horizontal header lockup, viewBox 35 34 2788 955 (2.919:1)
 * - BrandStacked: stacked lockup for the footer and dossier covers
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
  light: { src: "/brand/swk-header-icon-mobile-light.svg", w: 36, h: 36 },
  dark: { src: "/brand/swk-header-icon-mobile-dark.svg", w: 36, h: 36 },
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
  /** Enables a liquid-glass specular shine sweep & spire glint across the skyline icon. */
  shine?: boolean;
  /** Height classes for the logo image. Header spec: 36px mobile, 44px desktop. */
  imgClassName?: string;
};

export function BrandLockup({
  tone = "light",
  className = "",
  priority = false,
  shine = false,
  imgClassName = "h-[3.6em]",
}: LockupProps) {
  const src = tone === "light" ? "/brand/swk-header-light.svg" : "/brand/swk-header-dark.svg";

  return (
    <span className={`relative inline-flex items-center leading-none select-none ${className}`}>
      <img
        src={src}
        width={129}
        height={44}
        alt="SWK Properties"
        decoding={priority ? "sync" : "async"}
        draggable={false}
        fetchPriority={priority ? "high" : undefined}
        loading={priority ? "eager" : undefined}
        className={`block ${imgClassName} w-auto max-w-none shrink-0 object-contain transition-[filter] duration-300 ${
          shine ? "swk-icon-gloss-img" : ""
        }`}
      />
      {shine ? (
        <>
          <span
            aria-hidden="true"
            className="swk-icon-gloss-mask"
            style={{
              WebkitMaskImage: `url(${src})`,
              maskImage: `url(${src})`,
            }}
          />
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="swk-icon-glint"
            fill="none"
          >
            <path
              d="M12 1L14.3 9.7L23 12L14.3 14.3L12 23L9.7 14.3L1 12L9.7 9.7L12 1Z"
              fill="#FFFFFF"
              stroke="#60C6F4"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
          </svg>
        </>
      ) : null}
    </span>
  );
}

/** Stacked lockup (footer / investor dossier cover). Spec height 80–110px, width auto. */
export function BrandStacked({ tone = "dark", className = "h-20 md:h-24" }: { tone?: "light" | "dark"; className?: string }) {
  return (
    <img
      src={tone === "light" ? "/brand/swk-stacked-light.svg" : "/brand/swk-stacked-dark.svg"}
      alt="SWK Properties"
      decoding="async"
      loading="lazy"
      draggable={false}
      className={`block w-auto shrink-0 select-none object-contain ${className}`}
    />
  );
}
