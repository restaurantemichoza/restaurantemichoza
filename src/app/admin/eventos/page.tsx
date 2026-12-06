"use client";
import { ResourceManager } from "@/components/admin/resource-manager";
import { Badge } from "@/components/admin/ui";
import { formatEventDate } from "@/lib/format";

export default function EventosAdmin() {
  return (
    <ResourceManager
      table="events"
      title="Eventos"
      singular="evento"
      description="Los eventos futuros aparecen en “Próximos eventos”; cuando pasan, se mueven solos a “Eventos anteriores”."
      order={{ column: "starts_at", ascending: false }}
      sortable={false}
      fields={[
        { name: "title", label: "Nombre del evento", type: "text", required: true, full: true, placeholder: "Ej.: Noche de karaoke" },
        { name: "description", label: "Descripción", type: "textarea" },
        { name: "image", label: "Imagen", type: "image", folder: "events", aspect: "aspect-[16/10]" },
        { name: "starts_at", label: "Inicio", type: "datetime", required: true },
        { name: "ends_at", label: "Fin (opcional)", type: "datetime" },
        { name: "location", label: "Lugar", type: "select", options: ["Restaurante", "Sports Bar", "Runaway Club", "Terraza", "Salón para eventos"].map((v) => ({ value: v, label: v })) },
      ]}
      defaults={{ location: "Restaurante" }}
      renderMeta={(row) => {
        const d = formatEventDate(row.starts_at as string);
        const past = new Date((row.ends_at as string) ?? (row.starts_at as string)).getTime() < Date.now();
        return (
          <>
            <span className="capitalize">{d.full} · {d.time}</span>
            {past ? <Badge>Pasado</Badge> : <Badge tone="green">Próximo</Badge>}
          </>
        );
      }}
    />
  );
}
