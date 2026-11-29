"use client";

import React, { useEffect, useRef } from "react";
import "leaflet/dist/leaflet.css";
import type { Map as LeafletMap, LayerGroup } from "leaflet";
import type { PropertyListing } from "@/lib/listings";

/**
 * Map tiles. OpenStreetMap's own tile servers allow light use with attribution only; if traffic
 * grows, switch TILE_URL to a paid provider (MapTiler, Stadia, Mapbox) and add its host to the CSP
 * img-src in next.config.ts and public/_headers.
 */
const TILE_URL = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
const TILE_ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';
const DUBAI: [number, number] = [25.13, 55.23];

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] as string);

const shortPrice = (aed: number) =>
  aed >= 1_000_000 ? `${(aed / 1_000_000).toFixed(aed >= 10_000_000 ? 0 : 1)}M` : `${Math.round(aed / 1000)}K`;

function drawPins(L: typeof import("leaflet"), map: LeafletMap, layer: LayerGroup, listings: PropertyListing[]) {
  layer.clearLayers();
  const points: [number, number][] = [];
  for (const l of listings) {
    if (!Number.isFinite(l.lat) || !Number.isFinite(l.lng)) continue;
    const suffix = l.purpose === "rent" ? "/yr" : "";
    const icon = L.divIcon({
      className: "swk-map-pin",
      html: `<span>AED ${shortPrice(l.priceAed)}${suffix}</span>`,
      iconSize: undefined,
      iconAnchor: [36, 14],
    });
    const beds = l.propertyType === "Office" ? l.propertyType : l.bedrooms === 0 ? "Studio" : `${l.bedrooms} bed`;
    const popup = `<a href="/properties/${encodeURIComponent(l.slug)}" class="swk-map-card">
      <img src="${escapeHtml(l.images[0] ?? "")}" alt="" loading="lazy" />
      <strong>${escapeHtml(l.title)}</strong>
      <span>${escapeHtml(l.community)} · ${escapeHtml(beds)} · AED ${l.priceAed.toLocaleString("en-US")}${suffix}</span>
    </a>`;
    L.marker([l.lat, l.lng], { icon, title: l.title, keyboard: true, riseOnHover: true }).bindPopup(popup, { maxWidth: 240 }).addTo(layer);
    points.push([l.lat, l.lng]);
  }
  if (points.length > 1) map.fitBounds(points, { padding: [40, 40], maxZoom: 14 });
  else if (points.length === 1) map.setView(points[0], 14);
  else map.setView(DUBAI, 11);
  }

/** Interactive map with one price pin per listing; pins open a card linking to the listing page. */
export function ListingsMap({ listings, className = "" }: { listings: PropertyListing[]; className?: string }) {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<LeafletMap | null>(null);
  const layer = useRef<LayerGroup | null>(null);
  const leaflet = useRef<typeof import("leaflet") | null>(null);
  const listingsRef = useRef(listings);

  // Create the map once (Leaflet needs `window`, so it loads on the client only).
  useEffect(() => {
    let cancelled = false;
    import("leaflet").then((L) => {
      if (cancelled || !el.current || map.current) return;
      leaflet.current = L;
      map.current = L.map(el.current, { scrollWheelZoom: false, zoomControl: true }).setView(DUBAI, 11);
      L.tileLayer(TILE_URL, { maxZoom: 18, attribution: TILE_ATTRIBUTION }).addTo(map.current);
      layer.current = L.layerGroup().addTo(map.current);
      drawPins(L, map.current, layer.current, listingsRef.current);
    });
    return () => {
      cancelled = true;
      map.current?.remove();
      map.current = null;
    };
     
  }, []);

  // Redraw pins whenever the filtered listings change.
  useEffect(() => {
    listingsRef.current = listings;
    if (leaflet.current && map.current && layer.current) drawPins(leaflet.current, map.current, layer.current, listings);
  }, [listings]);

  return (
    <div className={`relative overflow-hidden rounded-2xl border border-black/[0.08] bg-[#eef2f5] ${className}`}>
      <div ref={el} className="h-[420px] w-full md:h-[560px]" role="region" aria-label="Map of matching properties" />
      <p className="border-t border-black/[0.06] bg-[#f7f7f7] px-4 py-2.5 text-xs text-[#525252]">
        {listings.length} {listings.length === 1 ? "property" : "properties"} on the map · tap a price to preview
      </p>
    </div>
  );
}
