"use client";
import { ResourceManager } from "@/components/admin/resource-manager";
import { Badge } from "@/components/admin/ui";
import { formatDate } from "@/lib/format";

function estado(row: Record<string, unknown>) {
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "America/Managua" });
  const s = row.starts_on as string | null;
  const e = row.ends_on as string | null;
  if (!row.active) return null;
  if (e && e < today) return <Badge tone="red">Vencida · se ocultó sola</Badge>;
  if (s && s > today) return <Badge tone="blue">Programada · desde {formatDate(s)}</Badge>;
  return <Badge tone="green">Activa{e ? ` · hasta ${formatDate(e)}` : ""}</Badge>;
}

export default function PromocionesAdmin() {
  return (
    <ResourceManager
      table="promotions"
      title="Promociones"
      singular="promoción"
      description="Las promociones con fecha de fin se ocultan solas cuando vencen. Las programadas aparecen solas en su fecha de inicio."
      fields={[
        { name: "title", label: "Título", type: "text", required: true, full: true, placeholder: "Ej.: 2x1 en cócteles" },
        { name: "description", label: "Descripción", type: "textarea", placeholder: "Detalles, condiciones, horarios…" },
        { name: "image", label: "Imagen (vertical, 4:5 recomendada)", type: "image", folder: "promos", aspect: "aspect-[4/5] max-w-xs" },
        { name: "badge", label: "Etiqueta destacada", type: "text", hint: "Texto corto sobre la imagen. Ej.: 40 %, C$420, Nuevo" },
        { name: "cta_label", label: "Texto del botón", type: "text", placeholder: "Pedir por WhatsApp" },
        { name: "starts_on", label: "Fecha de inicio (opcional)", type: "date" },
        { name: "ends_on", label: "Fecha de fin (opcional)", type: "date" },
        { name: "cta_url", label: "Enlace del botón (opcional)", type: "url", hint: "Si lo deja vacío, el botón abre WhatsApp con el nombre de la promoción.", full: true },
      ]}
      renderMeta={estado}
    />
  );
}
