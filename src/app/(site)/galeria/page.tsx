import { getGallery } from "@/lib/data";
import { mediaUrl } from "@/lib/format";
import { pageMetadata } from "@/lib/seo";
import { PageHero } from "@/components/site/page-hero";
import { GalleryGrid } from "@/components/site/gallery-grid";

export async function generateMetadata() {
  "use cache";
  return pageMetadata({ title: "Galería", description: "Fotos de nuestros platos, espacios y eventos en Restaurante Mi Choza, Juigalpa.", path: "/galeria" });
}

export default async function GaleriaPage() {
  const images = await getGallery();
  return (
    <>
      <PageHero eyebrow="Fotos" title="Galería" intro="Nuestros platos, nuestros espacios y los momentos que compartimos con ustedes." image={mediaUrl("hero/terraza-amerrisque.webp")} />
      <GalleryGrid images={images.map((g) => ({ ...g, image: mediaUrl(g.image) }))} />
    </>
  );
}
