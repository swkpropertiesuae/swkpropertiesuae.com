"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Languages, ShieldCheck } from "lucide-react";
import type { PropertyListing } from "@/lib/listings";
import { LISTINGS } from "@/lib/listings";
import { SITE, deskContact, deskForPurpose, getTeamMember } from "@/lib/swk";
import { usePrefs } from "@/lib/prefs";
import { WhatsAppIcon } from "@/components/site/whatsapp-icon";

/** Desk hours in Gulf Standard Time (UTC+4, no daylight saving): Mon–Fri 10–19, Sat 10–16, Sun closed. */
function deskStatus(now: Date): { online: boolean; label: string } {
  const gst = new Date(now.getTime() + (now.getTimezoneOffset() + 240) * 60_000);
  const day = gst.getDay();
  const hour = gst.getHours() + gst.getMinutes() / 60;
  const close = day === 6 ? 16 : day === 0 ? 0 : 19;
  if (day !== 0 && hour >= 10 && hour < close) return { online: true, label: "Available on WhatsApp now" };
  const nextOpen = day === 6 && hour >= 16 ? "Monday" : day === 0 ? "Monday" : hour < 10 ? "today" : "tomorrow";
  return { online: false, label: `Replies from 10:00 GST ${nextOpen}` };
}

export function AgentStatusCard({ listing }: { listing: PropertyListing }) {
  const { trackEvent } = usePrefs();
  const member = getTeamMember(listing.agentSlug);
  const [status, setStatus] = useState<{ online: boolean; label: string } | null>(null);

  useEffect(() => {
    const tick = () => setStatus(deskStatus(new Date()));
    tick();
    const id = window.setInterval(tick, 60_000);
    return () => window.clearInterval(id);
  }, []);

  const zoneDeals = LISTINGS.filter(
    (l) => l.agentSlug === listing.agentSlug && l.communitySlug === listing.communitySlug,
  ).length;
  const fallbackDesk = deskContact(deskForPurpose(listing.purpose));
  const phone = (listing.agentPhone || fallbackDesk.phoneRaw).replace(/[^\d]/g, "");
  const brn = member?.brn || (listing.dld.permitVerified ? listing.dld.brn : "");

  return (
    <div className="rounded-2xl border border-white/80 bg-white/90 p-5 shadow-[0_14px_40px_rgba(12,56,96,0.08)] backdrop-blur-xl">
      <div className="flex items-start gap-4">
        {member?.photo ? (
          <img
            src={member.photo}
            alt={listing.agentName}
            className="h-14 w-14 shrink-0 rounded-full object-cover object-top"
            loading="lazy"
          />
        ) : null}
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#546272]">Your area advisor</p>
          <Link
            href={`/agents/${listing.agentSlug}`}
            className="mt-1 block text-lg font-medium text-[#0e1925] hover:underline"
          >
            {listing.agentName}
          </Link>
          <p className="text-xs text-[#546272]">{listing.agentRole}</p>
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2 text-xs" aria-live="polite">
        <span
          aria-hidden="true"
          className={`inline-flex h-2.5 w-2.5 shrink-0 rounded-full ${
            status?.online ? "bg-emerald-600" : "bg-[#7c8a99]"
          }`}
        />
        <span className="font-medium text-[#0e1925]">{status ? status.label : SITE.hours.full}</span>
      </div>

      <ul className="mt-4 grid grid-cols-1 gap-2 text-xs text-[#4a5768]">
        <li className="flex items-center gap-2">
          <Languages className="h-3.5 w-3.5 shrink-0 text-[#1c75ab]" aria-hidden="true" />
          <span>{listing.agentLanguages.join(" · ")}</span>
        </li>
        <li className="flex items-center gap-2">
          <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#1c75ab]" aria-hidden="true" />
          <span>
            {brn ? `RERA BRN ${brn} · ` : ""}Brokerage ORN {SITE.reraOrn}
          </span>
        </li>
      </ul>

      {member?.dealsCount || zoneDeals > 0 ? (
        <div className="mt-3 flex flex-wrap gap-1.5 text-xs text-[#334155]">
          {member?.dealsCount ? (
            <span className="rounded-full bg-[#f4f8fb] px-2.5 py-1">{member.dealsCount}</span>
          ) : null}
          {zoneDeals > 0 ? (
            <span className="rounded-full bg-[#f4f8fb] px-2.5 py-1">
              {zoneDeals} active {zoneDeals === 1 ? "listing" : "listings"} in {listing.community}
            </span>
          ) : null}
        </div>
      ) : null}

      <a
        href={`https://wa.me/${phone}?text=${encodeURIComponent(
          `Hello ${listing.agentName.split(" ")[0]}, I'm looking at ${listing.title} (Ref ${listing.reference}).`,
        )}`}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() =>
          trackEvent("whatsapp_click", {
            location: "agent_status_card",
            agentSlug: listing.agentSlug,
            propertyRef: listing.reference,
          })
        }
        className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0e1925] px-4 py-3 text-xs font-medium uppercase tracking-[0.14em] text-white hover:bg-[#1c75ab]"
      >
        <WhatsAppIcon className="h-4 w-4" />
        Message {listing.agentName.split(" ")[0]}
      </a>
    </div>
  );
}
