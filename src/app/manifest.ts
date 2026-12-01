import type { MetadataRoute } from "next"
import { SITE } from "@/lib/swk"

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: `${SITE.name} — Dubai Real Estate`,
    short_name: SITE.name,
    description:
      "RERA-licensed Dubai real estate brokerage (ORN 51517): off-plan launches, ready homes, leasing and property management across the UAE.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#ffffff",
    lang: "en-AE",
    dir: "ltr",
    categories: ["business", "lifestyle", "finance"],
    icons: [
      { src: "/android-chrome-192x192.png?v=10", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/android-chrome-512x512.png?v=10", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/android-chrome-512x512.png?v=10", sizes: "512x512", type: "image/png", purpose: "maskable" },
      { src: "/app-icon-1024.png?v=10", sizes: "1024x1024", type: "image/png", purpose: "any" },
      { src: "/app-icon-1024.png?v=10", sizes: "1024x1024", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Off-plan projects", url: "/off-plan" },
      { name: "Properties for sale", url: "/buy" },
      { name: "Properties for rent", url: "/rent" },
      { name: "Contact SWK", url: "/contact" },
    ],
  }
}
