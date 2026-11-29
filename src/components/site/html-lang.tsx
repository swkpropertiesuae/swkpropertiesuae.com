"use client";

import { useEffect } from "react";

/** Sets <html lang> for a section of the site and restores the site default (English) when the visitor leaves it. */
export function HtmlLang({ lang }: { lang: string }) {
  useEffect(() => {
    const el = document.documentElement;
    el.lang = lang;
    return () => {
      el.lang = "en";
    };
  }, [lang]);
  return null;
}
