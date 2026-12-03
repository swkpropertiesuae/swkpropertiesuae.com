"use client";

import { useEffect } from "react";

/** Sets <html lang> and <html dir> for localized routes and restores English LTR on exit. */
export function HtmlLang({ lang, dir }: { lang: string; dir?: "ltr" | "rtl" }) {
  useEffect(() => {
    const el = document.documentElement;
    el.lang = lang;
    el.dir = dir ?? (lang === "ar" ? "rtl" : "ltr");
    return () => {
      el.lang = "en";
      el.dir = "ltr";
    };
  }, [lang, dir]);
  return null;
}
