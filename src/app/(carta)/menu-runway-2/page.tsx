import { CartaPage, cartaMetadata } from "@/components/carta/carta-page";

/** Dirección del código QR impreso del sitio anterior: muestra la carta como antes. */
export const metadata = cartaMetadata("Runway Club Mi Choza", false);

export default function Page() {
  return <CartaPage slug="runway" />;
}
