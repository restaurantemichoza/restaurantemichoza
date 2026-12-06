import type { Metadata } from "next";
import { getSettings } from "./data";
import { mediaUrl } from "./format";

export async function pageMetadata(opts: { title?: string; description?: string; path?: string; image?: string | null } = {}): Promise<Metadata> {
  const s = await getSettings();
  const title = opts.title ? `${opts.title} | ${s.name}` : (s.seo_title ?? s.name);
  const description = opts.description ?? s.seo_description ?? undefined;
  const image = mediaUrl(opts.image ?? s.og_image);
  return {
    title,
    description,
    alternates: { canonical: opts.path ?? "/" },
    openGraph: {
      type: "website",
      locale: "es_NI",
      siteName: s.name,
      title,
      description,
      url: opts.path ?? "/",
      images: [{ url: image, width: 1200, height: 630, alt: s.name }],
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}
