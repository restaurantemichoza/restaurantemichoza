"use client";
import { ResourceManager } from "@/components/admin/resource-manager";
import { SPACE_ICON_OPTIONS } from "@/components/site/icons";

const ICON_LABELS: Record<string, string> = {
  utensils: "Cubiertos (restaurante)", mountain: "Montaña (vista)", tv: "Pantalla (sports bar)", mic: "Micrófono (karaoke)", fish: "Pez (pesca)", party: "Fiesta (eventos)", sparkles: "Destellos (otro)",
};

export default function AreasAdmin() {
  return (
    <ResourceManager
      table="spaces"
      title="Espacios"
      singular="espacio"
      description="Las áreas del restaurante que se muestran en la página de inicio."
      fields={[
        { name: "name", label: "Nombre", type: "text", required: true },
        { name: "icon", label: "Ícono", type: "select", options: SPACE_ICON_OPTIONS.map((v) => ({ value: v, label: ICON_LABELS[v] ?? v })) },
        { name: "description", label: "Descripción", type: "textarea" },
        { name: "image", label: "Foto", type: "image", folder: "venue", aspect: "aspect-[4/3]" },
      ]}
      defaults={{ icon: "sparkles" }}
    />
  );
}
