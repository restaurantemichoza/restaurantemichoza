"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { ImagePlus, Images, LoaderCircle, Trash2, Upload } from "lucide-react";
import { useAdmin } from "./admin-context";
import { Button, Modal } from "./ui";
import { mediaUrl, slugify } from "@/lib/format";

/** Reduce la imagen en el navegador (máx. 1800px) y la convierte a WebP antes de subirla. */
async function optimize(file: File): Promise<Blob> {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return file;
  const bmp = await createImageBitmap(file);
  const max = 1800;
  const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bmp.width * scale);
  canvas.height = Math.round(bmp.height * scale);
  canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/webp", 0.82));
  return blob && blob.size < file.size ? blob : file;
}

export function useUploader() {
  const { sb, toast } = useAdmin();
  return useCallback(
    async (file: File, folder = "uploads"): Promise<string | null> => {
      if (file.size > 15 * 1024 * 1024) {
        toast("La imagen pesa más de 15 MB. Elija una más liviana.", "error");
        return null;
      }
      const blob = await optimize(file);
      const ext = blob.type === "image/webp" ? "webp" : (file.name.split(".").pop() ?? "jpg").toLowerCase();
      const d = new Date();
      const base = slugify(file.name.replace(/\.[^.]+$/, "")).slice(0, 40) || "imagen";
      const path = `${folder}/${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}/${base}-${Math.random().toString(36).slice(2, 7)}.${ext}`;
      const { error } = await sb.storage.from("media").upload(path, blob, { contentType: blob.type || file.type, cacheControl: "31536000" });
      if (error) {
        toast("No se pudo subir la imagen: " + error.message, "error");
        return null;
      }
      return path;
    },
    [sb, toast],
  );
}

const FOLDERS = ["uploads", "dishes", "promos", "events", "hero", "venue", "social", "brand", "menus"];

type Obj = { path: string; created_at?: string };

export function MediaLibrary({ open, onClose, onPick }: { open: boolean; onClose: () => void; onPick: (path: string) => void }) {
  const { sb } = useAdmin();
  const [items, setItems] = useState<Obj[] | null>(null);
  const [folder, setFolder] = useState("todas");

  useEffect(() => {
    if (!open) return;
    let alive = true;
    (async () => {
      setItems(null);
      const out: Obj[] = [];
      const listFolder = async (prefix: string) => {
        const { data } = await sb.storage.from("media").list(prefix, { limit: 500, sortBy: { column: "created_at", order: "desc" } });
        for (const o of data ?? []) {
          if (o.id === null) await listFolder(`${prefix}/${o.name}`); // subcarpeta
          else out.push({ path: `${prefix}/${o.name}`, created_at: o.created_at ?? undefined });
        }
      };
      await Promise.all(FOLDERS.map((f) => listFolder(f)));
      out.sort((a, b) => (b.created_at ?? "").localeCompare(a.created_at ?? ""));
      if (alive) setItems(out);
    })();
    return () => {
      alive = false;
    };
  }, [open, sb]);

  const shown = (items ?? []).filter((i) => folder === "todas" || i.path.startsWith(folder + "/"));

  return (
    <Modal open={open} onClose={onClose} title="Biblioteca de imágenes" wide>
      <div className="no-scrollbar -mx-1 mb-4 flex gap-2 overflow-x-auto px-1">
        {["todas", ...FOLDERS].map((f) => (
          <button key={f} type="button" onClick={() => setFolder(f)} className={`shrink-0 rounded-full px-3 py-1.5 text-sm capitalize ${folder === f ? "bg-stone-900 text-white" : "bg-white text-stone-600 ring-1 ring-stone-200"}`}>
            {f === "uploads" ? "Subidas" : f}
          </button>
        ))}
      </div>
      {!items ? (
        <div className="grid place-items-center py-16"><LoaderCircle className="size-7 animate-spin text-stone-400" /></div>
      ) : (
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
          {shown.map((i) => (
            <button key={i.path} type="button" onClick={() => { onPick(i.path); onClose(); }} className="group relative aspect-square overflow-hidden rounded-xl bg-stone-200 ring-amber-500 hover:ring-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={mediaUrl(i.path)} alt="" loading="lazy" className="size-full object-cover" />
            </button>
          ))}
          {shown.length === 0 && <p className="col-span-full py-10 text-center text-sm text-stone-500">No hay imágenes en esta carpeta.</p>}
        </div>
      )}
    </Modal>
  );
}

export function ImageField({ value, onChange, folder = "uploads", aspect = "aspect-video", label = "Imagen" }: { value: string | null; onChange: (v: string | null) => void; folder?: string; aspect?: string; label?: string }) {
  const upload = useUploader();
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [lib, setLib] = useState(false);
  const [drag, setDrag] = useState(false);

  const handle = async (file?: File) => {
    if (!file) return;
    setBusy(true);
    const path = await upload(file, folder);
    setBusy(false);
    if (path) onChange(path);
  };

  return (
    <div>
      <span className="mb-1.5 block text-sm font-medium text-stone-700">{label}</span>
      <div
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); handle(e.dataTransfer.files[0]); }}
        className={`relative overflow-hidden rounded-2xl border-2 border-dashed ${drag ? "border-amber-500 bg-amber-50" : "border-stone-300 bg-white"} ${aspect}`}
      >
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={mediaUrl(value)} alt="" className="absolute inset-0 size-full object-cover" />
        ) : (
          <button type="button" onClick={() => inputRef.current?.click()} className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-stone-500">
            <ImagePlus className="size-8" />
            <span className="text-sm">Toque para subir o arrastre una imagen</span>
          </button>
        )}
        {busy && (
          <div className="absolute inset-0 grid place-items-center bg-white/80"><LoaderCircle className="size-7 animate-spin text-amber-600" /></div>
        )}
      </div>
      <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={(e) => { handle(e.target.files?.[0]); e.target.value = ""; }} />
      <div className="mt-2 flex flex-wrap gap-2">
        <Button type="button" variant="secondary" onClick={() => inputRef.current?.click()} className="!min-h-9 !px-3 text-xs"><Upload className="size-4" /> Subir</Button>
        <Button type="button" variant="secondary" onClick={() => setLib(true)} className="!min-h-9 !px-3 text-xs"><Images className="size-4" /> Biblioteca</Button>
        {value && <Button type="button" variant="ghost" onClick={() => onChange(null)} className="!min-h-9 !px-3 text-xs text-red-600"><Trash2 className="size-4" /> Quitar</Button>}
      </div>
      <MediaLibrary open={lib} onClose={() => setLib(false)} onPick={onChange} />
    </div>
  );
}
