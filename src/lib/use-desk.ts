"use client";

import { usePathname } from "next/navigation";
import { LISTINGS } from "@/lib/listings";
import { deskContact, deskForPath, deskForPurpose, type Desk } from "@/lib/swk";

/** Desk for a path, resolving /properties/<slug> pages by the listing's purpose (sale vs rent). */
export function resolveDesk(pathname: string | null | undefined): Desk {
  const m = pathname?.match(/^\/properties\/([^/]+)/);
  if (m) {
    const listing = LISTINGS.find((l) => l.slug === m[1]);
    if (listing) return deskForPurpose(listing.purpose);
  }
  return deskForPath(pathname);
}

/** Contact details (phone + WhatsApp) of the desk that owns the current page. */
export function useDeskContact() {
  return deskContact(resolveDesk(usePathname()));
}
