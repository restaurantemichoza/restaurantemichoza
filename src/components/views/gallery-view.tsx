"use client";
import { mediaUrl } from "@/lib/format";
import { PageHero } from "@/components/site/page-hero";
import { GalleryGrid } from "@/components/site/gallery-grid";
import { useLive } from "@/lib/live";
import { qGallery } from "@/lib/queries";
import type { GalleryImage } from "@/lib/types";

export function GalleryView({ initial }: { initial: GalleryImage[] }) {
  const images = useLive(initial, qGallery);
  return (
    <>
      <PageHero eyebrow="Fotos" title="Galería" intro="Nuestros platos, nuestros espacios y los momentos que compartimos con ustedes." image={mediaUrl("hero/terraza-amerrisque.webp")} />
      <GalleryGrid images={images.map((g) => ({ ...g, image: mediaUrl(g.image) }))} />
    </>
  );
}
