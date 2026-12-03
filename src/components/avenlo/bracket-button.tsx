"use client";

import React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

type BracketVariant = "light" | "dark" | "white";
type BracketSize = "sm" | "md" | "lg";

interface SharedProps {
  children: React.ReactNode;
  variant?: BracketVariant;
  size?: BracketSize;
  fullWidth?: boolean;
  className?: string;
}

const SIZE_CLASSES: Record<BracketSize, string> = {
  sm: "px-5 py-2.5 text-[11px] tracking-[0.14em]",
  md: "px-7 py-3.5 text-[12px] tracking-[0.14em]",
  lg: "px-9 py-4 text-[12px] tracking-[0.16em]",
};

const SURFACE_CLASSES: Record<BracketVariant, string> = {
  light:
    "bg-white/90 text-[#0e1925] backdrop-blur-md shadow-[0_10px_28px_rgba(12,56,96,0.1)] hover:-translate-y-0.5 hover:bg-[#0e1925] hover:text-white hover:shadow-[0_16px_36px_rgba(12,35,58,0.28)] active:translate-y-0 active:scale-[0.98]",
  dark:
    "bg-[#0e1925]/88 text-white backdrop-blur-md hover:-translate-y-0.5 hover:bg-[#60c6f4] hover:text-[#0a1624] hover:shadow-[0_14px_34px_rgba(96,198,244,0.3)] active:translate-y-0 active:scale-[0.98]",
  white:
    "bg-white text-[#0e1925] shadow-[0_10px_28px_rgba(0,0,0,0.2)] hover:-translate-y-0.5 hover:bg-[#60c6f4] hover:text-[#0a1624] hover:shadow-[0_16px_38px_rgba(96,198,244,0.34)] active:translate-y-0 active:scale-[0.98]",
};

const BRACKET_BORDER: Record<BracketVariant, string> = {
  light: "border-[#0b2640]/35 group-hover/brk:border-[#60c6f4]",
  dark: "border-white/45 group-hover/brk:border-[#60c6f4]",
  white: "border-white/60 group-hover/brk:border-[#60c6f4]",
};

function CornerTicks({ variant }: { variant: BracketVariant }) {
  const color = BRACKET_BORDER[variant];
  return (
    <>
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute -top-[4px] -left-[4px] h-[8px] w-[8px] border-t-2 border-l-2 transition-all duration-300 ease-out group-hover/brk:-top-[6px] group-hover/brk:-left-[6px]",
          color
        )}
      />
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute -top-[4px] -right-[4px] h-[8px] w-[8px] border-t-2 border-r-2 transition-all duration-300 ease-out group-hover/brk:-top-[6px] group-hover/brk:-right-[6px]",
          color
        )}
      />
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute -bottom-[4px] -left-[4px] h-[8px] w-[8px] border-b-2 border-l-2 transition-all duration-300 ease-out group-hover/brk:-bottom-[6px] group-hover/brk:-left-[6px]",
          color
        )}
      />
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute -bottom-[4px] -right-[4px] h-[8px] w-[8px] border-b-2 border-r-2 transition-all duration-300 ease-out group-hover/brk:-bottom-[6px] group-hover/brk:-right-[6px]",
          color
        )}
      />
    </>
  );
}

export interface BracketLinkProps extends SharedProps {
  href: string;
  external?: boolean;
  onClick?: () => void;
  ariaLabel?: string;
}

function sanitizeHref(raw: string): string {
  const trimmed = (raw || "").trim();
  if (!trimmed) return "#";
  if (/^(?:javascript|data|vbscript):/i.test(trimmed)) return "#";
  return trimmed;
}

export function BracketLink({
  href,
  external,
  onClick,
  ariaLabel,
  children,
  variant = "light",
  size = "md",
  fullWidth = false,
  className,
}: BracketLinkProps) {
  const safeHref = sanitizeHref(href);
  const isSchemeLink = /^(?:tel|mailto):/i.test(safeHref);
  const isExternalHttp = Boolean(external) && !isSchemeLink;

  const innerClass = cn(
    "group/brk relative inline-flex items-center justify-center gap-2 font-medium uppercase whitespace-nowrap transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-2 focus-visible:outline-offset-4",
    variant === "light" ? "focus-visible:outline-[#0e1925]" : "focus-visible:outline-[#60c6f4]",
    SIZE_CLASSES[size],
    SURFACE_CLASSES[variant],
    fullWidth && "w-full",
    className
  );

  if (isSchemeLink) {
    return (
      <a
        href={safeHref}
        onClick={onClick}
        aria-label={ariaLabel}
        className={innerClass}
      >
        <CornerTicks variant={variant} />
        <span>{children}</span>
      </a>
    );
  }

  if (isExternalHttp) {
    return (
      <a
        href={safeHref}
        target="_blank"
        rel="noopener noreferrer"
        onClick={onClick}
        aria-label={ariaLabel}
        className={innerClass}
      >
        <CornerTicks variant={variant} />
        <span>{children}</span>
      </a>
    );
  }

  return (
    <Link href={safeHref} onClick={onClick} aria-label={ariaLabel} className={innerClass}>
      <CornerTicks variant={variant} />
      <span>{children}</span>
    </Link>
  );
}

export interface BracketButtonProps extends SharedProps {
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
  ariaLabel?: string;
}

export function BracketButton({
  type = "button",
  disabled,
  onClick,
  ariaLabel,
  children,
  variant = "light",
  size = "md",
  fullWidth = false,
  className,
}: BracketButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      aria-label={ariaLabel}
      className={cn(
        "group/brk relative inline-flex cursor-pointer items-center justify-center gap-2 font-medium uppercase whitespace-nowrap transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-4",
        variant === "light" ? "focus-visible:outline-[#0e1925]" : "focus-visible:outline-[#60c6f4]",
        SIZE_CLASSES[size],
        SURFACE_CLASSES[variant],
        fullWidth && "w-full",
        className
      )}
    >
      <CornerTicks variant={variant} />
      <span>{children}</span>
    </button>
  );
}
