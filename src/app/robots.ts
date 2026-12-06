import type { MetadataRoute } from "next";
import { BASE_PATH } from "@/lib/format";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? "https://michozarestaurante.com";
  return { rules: [{ userAgent: "*", allow: "/", disallow: [`${BASE_PATH}/admin/`] }], sitemap: `${site}/sitemap.xml` };
}
