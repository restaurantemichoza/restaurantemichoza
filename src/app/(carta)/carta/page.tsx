import { CartaPage, cartaMetadata } from "@/components/carta/carta-page";

export const metadata = cartaMetadata("Restaurante Mi Choza");

export default function Page() {
  return <CartaPage slug="mi-choza" fromQuery />;
}
