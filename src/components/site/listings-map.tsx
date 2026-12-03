"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import "leaflet/dist/leaflet.css";
import type { Map as LeafletMap, LayerGroup } from "leaflet";
import type { PropertyListing } from "@/lib/listings";
import { usePrefs } from "@/lib/prefs";

const TILE_URL = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
const TILE_ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';
const DUBAI: [number, number] = [25.13, 55.23];

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] as string);

function drawPins(
  L: typeof import("leaflet"),
  map: LeafletMap,
  layer: LayerGroup,
  listings: PropertyListing[],
  formatPrice: (aed: number, opts?: { compact?: boolean; includeApprox?: boolean }) => string
) {
  layer.clearLayers();
  const points: [number, number][] = [];
  for (const l of listings) {
    if (!Number.isFinite(l.lat) || !Number.isFinite(l.lng)) continue;
    const suffix = l.purpose === "rent" ? "/yr" : "";
    const pinLabel = `${formatPrice(l.priceAed, { compact: true, includeApprox: false })}${suffix}`;
    const icon = L.divIcon({
      className: "swk-map-pin",
      html: `<span>${escapeHtml(pinLabel)}</span>`,
      iconSize: [0, 0],
      iconAnchor: [0, 0],
    });
    const beds = l.propertyType === "Office" ? l.propertyType : l.bedrooms === 0 ? "Studio" : `${l.bedrooms} bed`;
    const imgMarkup = l.images[0]
      ? `<img src="${escapeHtml(l.images[0])}" alt="${escapeHtml(l.title)}" loading="lazy" />`
      : "";
    const popup = `<a href="/properties/${encodeURIComponent(l.slug)}" class="swk-map-card">
      ${imgMarkup}
      <strong>${escapeHtml(l.title)}</strong>
      <span>${escapeHtml(l.community)} · ${escapeHtml(beds)} · ${escapeHtml(formatPrice(l.priceAed, { includeApprox: false }))}${suffix}</span>
    </a>`;
    L.marker([l.lat, l.lng], { icon, title: l.title, keyboard: true, riseOnHover: true })
      .bindPopup(popup, { maxWidth: 250 })
      .addTo(layer);
    points.push([l.lat, l.lng]);
  }
  if (points.length > 1) map.fitBounds(points, { padding: [40, 40], maxZoom: 14 });
  else if (points.length === 1) map.setView(points[0], 14);
  else map.setView(DUBAI, 11);
}

/** Interactive map isolated in its own stacking context so Leaflet panes never overlap sticky header or modals. */
export function ListingsMap({ listings, className = "" }: { listings: PropertyListing[]; className?: string }) {
  const { formatPrice } = usePrefs();
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<LeafletMap | null>(null);
  const layer = useRef<LayerGroup | null>(null);
  const leaflet = useRef<typeof import("leaflet") | null>(null);
  const listingsRef = useRef(listings);
  const formatPriceRef = useRef(formatPrice);
  const [mapError, setMapError] = useState(false);

  const mappedCount = useMemo(
    () => listings.filter((l) => Number.isFinite(l.lat) && Number.isFinite(l.lng)).length,
    [listings]
  );

  useEffect(() => {
    let cancelled = false;
    import("leaflet")
      .then((L) => {
        if (cancelled || !el.current || map.current) return;
        leaflet.current = L;
        map.current = L.map(el.current, { scrollWheelZoom: false, zoomControl: true }).setView(DUBAI, 11);
        L.tileLayer(TILE_URL, { maxZoom: 18, attribution: TILE_ATTRIBUTION }).addTo(map.current);
        layer.current = L.layerGroup().addTo(map.current);
        drawPins(L, map.current, layer.current, listingsRef.current, formatPriceRef.current);
      })
      .catch(() => {
        if (!cancelled) setMapError(true);
      });
    return () => {
      cancelled = true;
      map.current?.remove();
      map.current = null;
      layer.current = null;
      leaflet.current = null;
    };
  }, []);

  useEffect(() => {
    listingsRef.current = listings;
    formatPriceRef.current = formatPrice;
    if (leaflet.current && map.current && layer.current) {
      drawPins(leaflet.current, map.current, layer.current, listings, formatPrice);
    }
  }, [listings, formatPrice]);

  return (
    <div className={`relative isolate z-0 overflow-hidden rounded-2xl border border-[#0e1925]/12 bg-[#eef4f9] ${className}`}>
      {mapError ? (
        <div className="flex h-[320px] items-center justify-center p-6 text-center text-sm text-[#3f4e5e]">
          Map tiles could not load right now. Switch back to Grid view to browse all {listings.length} matching properties.
        </div>
      ) : (
        <div ref={el} className="h-[420px] w-full md:h-[560px]" role="region" aria-label="Map of matching properties" />
      )}
      <p className="border-t border-black/[0.06] bg-[#f4f8fb] px-4 py-2.5 text-xs text-[#3f4e5e]">
        {mappedCount} {mappedCount === 1 ? "property" : "properties"} pinned · tap any price badge to preview
      </p>
    </div>
  );
}
