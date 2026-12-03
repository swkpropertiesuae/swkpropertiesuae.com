"use client";

import { usePathname } from "next/navigation";
import { RENT_LISTING_SLUGS } from "@/lib/listing-desk-index";
import { deskContact, deskForPath, type Desk } from "@/lib/swk";

/** Desk for a path, resolving /properties/<slug> pages without bundling full listing JSON. */
export function resolveDesk(pathname: string | null | undefined): Desk {
  const m = pathname?.match(/^\/properties\/([^/]+)/);
  if (m) {
    return RENT_LISTING_SLUGS.has(m[1]) ? "general" : "sales";
  }
  return deskForPath(pathname);
}

/** Contact details (phone + WhatsApp) of the desk that owns the current page. */
export function useDeskContact() {
  return deskContact(resolveDesk(usePathname()));
}
