import type { MetadataRoute } from "next";
import { asset } from "@/lib/format";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Restaurante Mi Choza",
    short_name: "Mi Choza",
    description: "Restaurante, Sports Bar y eventos en Juigalpa, Chontales.",
    start_url: asset("/"),
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#ff5a36",
    lang: "es-NI",
    icons: [
      { src: asset("/brand/icon-192.png"), sizes: "192x192", type: "image/png" },
      { src: asset("/brand/icon-512.png"), sizes: "512x512", type: "image/png" },
    ],
  };
}
