import { getGallery } from "@/lib/data";
import { pageMetadata } from "@/lib/seo";
import { GalleryView } from "@/components/views/gallery-view";

export function generateMetadata() {
  return pageMetadata({ title: "Galería", description: "Fotos de nuestros platos, espacios y eventos en Restaurante Mi Choza, Juigalpa.", path: "/galeria" });
}

export default async function GaleriaPage() {
  return <GalleryView initial={await getGallery()} />;
}
