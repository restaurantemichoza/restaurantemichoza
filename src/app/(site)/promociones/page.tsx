import { getPromotions } from "@/lib/data";
import { pageMetadata } from "@/lib/seo";
import { PromosView } from "@/components/views/promos-view";

export function generateMetadata() {
  return pageMetadata({ title: "Promociones", description: "Promociones vigentes del Restaurante Mi Choza en Juigalpa, Chontales.", path: "/promociones" });
}

export default async function PromocionesPage() {
  return <PromosView initial={await getPromotions()} />;
}
