import { pageMetadata } from "@/lib/seo";
import { ContactView } from "@/components/views/contact-view";

export function generateMetadata() {
  return pageMetadata({ title: "Contacto y ubicación", description: "Teléfono, WhatsApp, horario y cómo llegar al Restaurante Mi Choza, salida a Managua en Juigalpa, Chontales.", path: "/contacto" });
}

export default function ContactoPage() {
  return <ContactView />;
}
