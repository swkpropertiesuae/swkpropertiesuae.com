import type { MetadataRoute } from "next"
import { SITE } from "@/lib/swk"

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: `${SITE.name} — Dubai Real Estate`,
    short_name: SITE.name,
    description: `RERA-licensed Dubai real estate brokerage (ORN ${SITE.orn}): off-plan launches, ready homes, leasing and property management across the UAE.`,
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#0e1925",
    theme_color: "#0e1925",
    lang: "en-AE",
    dir: "ltr",
    categories: ["business", "lifestyle", "finance"],
    icons: [
      { src: "/android-chrome-192x192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/android-chrome-512x512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/android-chrome-512x512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
      { src: "/app-icon-1024.png", sizes: "1024x1024", type: "image/png", purpose: "any" },
      { src: "/app-icon-1024.png", sizes: "1024x1024", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Off-Plan Launches", short_name: "Off-Plan", url: "/off-plan" },
      { name: "Ready Properties", short_name: "Buy", url: "/buy" },
      { name: "Rentals & Leasing", short_name: "Rent", url: "/rent" },
      { name: "DLD & Mortgage Calculators", short_name: "Calculators", url: "/calculators" },
    ],
  }
}
