import { getEvents } from "@/lib/data";
import { pageMetadata } from "@/lib/seo";
import { EventsView } from "@/components/views/events-view";

export function generateMetadata() {
  return pageMetadata({ title: "Eventos y salón para fiestas", description: "Próximos eventos en Mi Choza y salón para cumpleaños, bodas, graduaciones y eventos corporativos en Juigalpa.", path: "/eventos" });
}

export default async function EventosPage() {
  return <EventsView initial={await getEvents()} />;
}
