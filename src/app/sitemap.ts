import type { MetadataRoute } from "next";
import { getMenus } from "@/lib/data";

export const dynamic = "force-static";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? "https://michozarestaurante.com";
  const menus = await getMenus();
  return [
    { url: site, changeFrequency: "weekly", priority: 1 },
    ...menus.map((m) => ({ url: `${site}/menu/${m.slug}/`, changeFrequency: "weekly" as const, priority: 0.9 })),
    ...["promociones", "eventos", "galeria", "contacto"].map((p) => ({ url: `${site}/${p}/`, changeFrequency: "weekly" as const, priority: 0.7 })),
  ];
}
