import React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { SectionEyebrow } from "@/components/avenlo/motion";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export interface AvenloPageHeaderProps {
  eyebrow: string;
  title: React.ReactNode;
  italic?: string;
  lead?: React.ReactNode;
  align?: "center" | "left";
  breadcrumb?: BreadcrumbItem[];
  meta?: React.ReactNode;
  actions?: React.ReactNode;
  compact?: boolean;
  className?: string;
}

/**
 * High-contrast, instant-LCP page header (zero opacity:0 / blur() delay on H1).
 */
export function AvenloPageHeader({
  eyebrow,
  title,
  italic,
  lead,
  align = "center",
  breadcrumb,
  meta,
  actions,
  compact = false,
  className,
}: AvenloPageHeaderProps) {
  return (
    <section
      className={cn(
        "relative overflow-hidden border-b border-[#0e1925]/[0.08] bg-white/75 backdrop-blur-md",
        compact ? "pt-12 pb-12 sm:pt-16 sm:pb-14" : "pt-14 pb-14 sm:pt-20 sm:pb-16",
        className
      )}
    >
      <div className="mx-auto max-w-[1260px] px-4 sm:px-8">
        {breadcrumb && breadcrumb.length > 0 ? (
          <nav aria-label="Breadcrumb" className="mb-5">
            <ol
              className={cn(
                "flex flex-wrap items-center gap-2 text-[11px] font-medium uppercase tracking-[0.16em] text-[#4a5a6b]",
                align === "center" && "justify-center"
              )}
            >
              {breadcrumb.map((item, idx) => {
                const isLast = idx === breadcrumb.length - 1;
                return (
                  <li key={`${item.label}-${idx}`} className="inline-flex items-center gap-2">
                    {idx > 0 ? <span aria-hidden="true">/</span> : null}
                    {item.href && !isLast ? (
                      <Link href={item.href} className="transition-colors hover:text-[#0e1925]">
                        {item.label}
                      </Link>
                    ) : (
                      <span aria-current={isLast ? "page" : undefined} className="font-semibold text-[#0e1925]">
                        {item.label}
                      </span>
                    )}
                  </li>
                );
              })}
            </ol>
          </nav>
        ) : null}

        <div
          className={cn(
            align === "center" ? "mx-auto max-w-4xl text-center" : "max-w-4xl text-left"
          )}
        >
          <SectionEyebrow align={align}>{eyebrow}</SectionEyebrow>

          <h1 className="mt-4 text-[34px] sm:text-[50px] md:text-[64px] font-medium leading-[1.04] tracking-[-0.04em] text-[#0e1925]">
            <span>{title}</span>
            {italic ? (
              <>
                {" "}
                <span className="italic font-light text-[#1c75ab]">{italic}</span>
              </>
            ) : null}
          </h1>

          {meta ? (
            <div
              className={cn(
                "mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm font-medium text-[#3f4e5e]",
                align === "center" && "justify-center"
              )}
            >
              {meta}
            </div>
          ) : null}

          {lead ? (
            <p
              className={cn(
                "mt-4 text-[15px] sm:text-[17px] leading-[1.6] text-[#3f4e5e]",
                align === "center" ? "mx-auto max-w-2xl" : "max-w-2xl"
              )}
            >
              {lead}
            </p>
          ) : null}

          {actions ? (
            <div
              className={cn(
                "mt-8 flex flex-wrap items-center gap-4",
                align === "center" && "justify-center"
              )}
            >
              {actions}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
