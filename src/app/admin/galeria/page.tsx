"use client";
import { useRef, useState } from "react";
import { Upload } from "lucide-react";
import { ResourceManager } from "@/components/admin/resource-manager";
import { useAdmin, useSaver } from "@/components/admin/admin-context";
import { useUploader } from "@/components/admin/image-field";
import { Button, Field, inputCls } from "@/components/admin/ui";

const CATS = [
  { value: "platos", label: "Platos" },
  { value: "ambiente", label: "Espacios" },
  { value: "eventos", label: "Eventos" },
];

/** Subida múltiple: elija varias fotos a la vez. */
function BulkUpload({ onDone }: { onDone: () => void }) {
  const { sb } = useAdmin();
  const save = useSaver();
  const upload = useUploader();
  const ref = useRef<HTMLInputElement>(null);
  const [cat, setCat] = useState("platos");
  const [progress, setProgress] = useState<string | null>(null);

  const run = async (files: FileList | null) => {
    if (!files?.length) return;
    const paths: string[] = [];
    for (let i = 0; i < files.length; i++) {
      setProgress(`Subiendo ${i + 1} de ${files.length}…`);
      const p = await upload(files[i], "uploads");
      if (p) paths.push(p);
    }
    setProgress(null);
    if (!paths.length) return;
    const { data: last } = await sb.from("gallery_images").select("sort").order("sort", { ascending: false }).limit(1);
    const start = (last?.[0]?.sort ?? 0) + 1;
    await save(() => sb.from("gallery_images").insert(paths.map((image, i) => ({ image, category: cat, sort: start + i, caption: null }))), `${paths.length} foto(s) agregadas a la galería`);
    onDone();
  };

  return (
    <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 sm:flex-row sm:items-end">
      <Field label="Subir varias fotos a la categoría" className="sm:w-64">
        <select className={inputCls} value={cat} onChange={(e) => setCat(e.target.value)}>
          {CATS.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
        </select>
      </Field>
      <input ref={ref} type="file" accept="image/*" multiple className="hidden" onChange={(e) => { run(e.target.files); e.target.value = ""; }} />
      <Button onClick={() => ref.current?.click()} loading={!!progress}><Upload className="size-4" /> {progress ?? "Elegir fotos"}</Button>
    </div>
  );
}

export default function GaleriaAdmin() {
  const [k, setK] = useState(0);
  return (
    <>
      <BulkUpload onDone={() => setK((x) => x + 1)} />
      <ResourceManager
        key={k}
        table="gallery_images"
        title="Galería"
        singular="foto"
        layout="grid"
        description="Toque una foto para editar su descripción o categoría. El ojo la oculta del sitio sin borrarla."
        fields={[
          { name: "caption", label: "Descripción", type: "text", placeholder: "Ej.: Churrasco a la parrilla" },
          { name: "category", label: "Categoría", type: "select", options: CATS },
          { name: "image", label: "Foto", type: "image", folder: "uploads", aspect: "aspect-square max-w-xs" },
        ]}
        defaults={{ category: "platos" }}
      />
    </>
  );
}
