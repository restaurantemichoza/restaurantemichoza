"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import { ArrowLeft, ArrowRight, Check, Download, LoaderCircle, ExternalLink, FileUp, ImagePlus, Info, Plus, Printer, QrCode, Trash2, X } from "lucide-react";
import { useAdmin } from "@/components/admin/admin-context";
import { useUploader } from "@/components/admin/image-field";
import { Badge, Button, Field, Modal, PageHeader, Spinner, Toggle, inputCls } from "@/components/admin/ui";
import { asset, mediaUrl, slugify } from "@/lib/format";
import type { Carta } from "@/lib/types";

/** Dirección pública del sitio (los QR siempre apuntan al dominio oficial) */
const SITE = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://michozarestaurante.com").replace(/\/+$/, "");
/** Las cartas originales tienen su propia página; las nuevas funcionan al instante con ?c= */
const BUILT = ["mi-choza", "sports-bar", "ta-rico", "runway"];
const cartaUrl = (slug: string) => (BUILT.includes(slug) ? `${SITE}/carta/${slug}/` : `${SITE}/carta/?c=${slug}`);
/** QR impresos del sitio anterior que siguen funcionando */
const OLD_QR: Record<string, string[]> = {
  "mi-choza": ["/menu-mi-choza-2/"],
  "sports-bar": ["/menu-sport-bar-2/"],
  "ta-rico": ["/menu-ta-rico/", "/elementor-236/"],
  runway: ["/menu-runway-2/"],
};

/** El QR de cada carta: si ya tenía uno impreso, se usa la misma dirección, así el código es el mismo de siempre */
const qrUrl = (slug: string) => (OLD_QR[slug] ? `${SITE}${OLD_QR[slug][0]}` : cartaUrl(slug));

type Progress = { slug: string; text: string } | null;

export default function CartasPage() {
  const { sb, toast } = useAdmin();
  const upload = useUploader();
  const [cartas, setCartas] = useState<Carta[] | null>(null);
  const [busy, setBusy] = useState<Progress>(null);
  const [creating, setCreating] = useState(false);
  const [printing, setPrinting] = useState<{ carta: Carta; png: string } | null>(null);

  const load = useCallback(async () => {
    const { data, error } = await sb.from("menu_cartas").select("*").order("sort");
    if (error) return toast(error.message, "error");
    setCartas(data as Carta[]);
  }, [sb, toast]);
  useEffect(() => { load(); }, [load]);

  const save = async (slug: string, patch: Partial<Carta>, ok = "Cambios guardados") => {
    const { error } = await sb.from("menu_cartas").update(patch).eq("slug", slug);
    if (error) { toast(error.message, "error"); return false; }
    setCartas((cs) => cs?.map((c) => (c.slug === slug ? { ...c, ...patch } : c)) ?? cs);
    toast(ok);
    return true;
  };

  /** Convierte un PDF en imágenes de sus páginas, en este mismo navegador */
  const pdfToPages = async (file: File, slug: string, step: (t: string) => void): Promise<string[]> => {
    const pdfjs = await import("pdfjs-dist");
    pdfjs.GlobalWorkerOptions.workerSrc = asset("/pdfjs/pdf.worker.min.mjs");
    const doc = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
    const out: string[] = [];
    for (let i = 1; i <= doc.numPages; i++) {
      step(`Convirtiendo página ${i} de ${doc.numPages}…`);
      const page = await doc.getPage(i);
      const base = page.getViewport({ scale: 1 });
      const scale = Math.min(3, 1800 / Math.max(base.width, base.height));
      const vp = page.getViewport({ scale });
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(vp.width);
      canvas.height = Math.round(vp.height);
      const ctx = canvas.getContext("2d")!;
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      await page.render({ canvasContext: ctx, viewport: vp }).promise;
      const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/webp", 0.82));
      if (!blob) throw new Error("No se pudo convertir la página " + i);
      const path = await upload(new File([blob], `${slug}-pagina-${i}.webp`, { type: "image/webp" }), `cartas/${slug}`);
      if (!path) throw new Error("No se pudo subir la página " + i);
      out.push(path);
    }
    return out;
  };

  /** Reemplaza la carta (o agrega páginas) con un PDF o con fotos */
  const importFiles = async (carta: Carta, files: FileList, mode: "replace" | "append") => {
    const list = [...files];
    const pdf = list.find((f) => f.type === "application/pdf" || /\.pdf$/i.test(f.name));
    const images = list.filter((f) => f.type.startsWith("image/")).sort((a, b) => a.name.localeCompare(b.name, "es", { numeric: true }));
    if (!pdf && !images.length) return toast("Elija un PDF o fotos (JPG, PNG o WebP).", "error");
    const step = (text: string) => setBusy({ slug: carta.slug, text });
    try {
      let pages: string[] = [];
      let pdfPath: string | null | undefined;
      if (pdf) {
        if (pdf.size > 40 * 1024 * 1024) return toast("El PDF pesa más de 40 MB. Pida una versión más liviana.", "error");
        pages = await pdfToPages(pdf, carta.slug, step);
        if (mode === "replace") {
          // Guardar el PDF original para el botón "Descargar"
          pdfPath = null;
          if (pdf.size <= 20 * 1024 * 1024) {
            step("Guardando el PDF original…");
            const path = `cartas/${carta.slug}/${slugify(pdf.name.replace(/\.pdf$/i, "")).slice(0, 40) || "menu"}-${Math.random().toString(36).slice(2, 7)}.pdf`;
            const { error } = await sb.storage.from("media").upload(path, pdf, { contentType: "application/pdf", cacheControl: "31536000" });
            if (!error) pdfPath = path;
          }
        }
      }
      for (let i = 0; i < images.length; i++) {
        step(`Subiendo foto ${i + 1} de ${images.length}…`);
        const path = await upload(images[i], `cartas/${carta.slug}`);
        if (!path) throw new Error("No se pudo subir " + images[i].name);
        pages.push(path);
      }
      const patch: Partial<Carta> = mode === "replace" ? { pages, pdf: pdf ? pdfPath ?? null : null } : { pages: [...carta.pages, ...pages] };
      await save(carta.slug, patch, mode === "replace" ? `Carta actualizada: ${patch.pages!.length} páginas` : `${pages.length} página(s) agregada(s)`);
    } catch (e) {
      toast(e instanceof Error ? e.message : "No se pudo procesar el archivo", "error");
    } finally {
      setBusy(null);
    }
  };

  const movePage = (c: Carta, i: number, d: -1 | 1) => {
    const p = [...c.pages];
    const j = i + d;
    if (j < 0 || j >= p.length) return;
    [p[i], p[j]] = [p[j], p[i]];
    save(c.slug, { pages: p }, "Orden actualizado");
  };
  const removePage = (c: Carta, i: number) => {
    if (c.pages.length === 1) return toast("La carta necesita al menos una página.", "error");
    if (!confirm(`¿Quitar la página ${i + 1} de “${c.title}”?`)) return;
    save(c.slug, { pages: c.pages.filter((_, k) => k !== i) }, "Página quitada");
  };

  const print = async (c: Carta) => {
    setPrinting({ carta: c, png: await qrPoster(c) });
  };
  useEffect(() => {
    if (!printing) return;
    const t = setTimeout(() => window.print(), 400);
    const after = () => setPrinting(null);
    window.addEventListener("afterprint", after);
    return () => { clearTimeout(t); window.removeEventListener("afterprint", after); };
  }, [printing]);

  if (!cartas) return <Spinner />;

  return (
    <>
      <div className="print:hidden">
        <PageHeader
          title="Cartas del código QR"
          description="El menú que ve el cliente al escanear el QR de la mesa: se muestra como libro, igual que en la página anterior."
          actions={<Button variant="secondary" onClick={() => setCreating(true)}><Plus className="size-4" /> Nueva carta</Button>}
        />

        <div className="mb-6 flex gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
          <Info className="mt-0.5 size-5 shrink-0" />
          <p><b>Los códigos QR que ya están impresos siguen funcionando.</b> Abren estas mismas cartas. Si cambia una carta aquí, el cliente la ve actualizada al instante, sin reimprimir nada.</p>
        </div>

        <div className="space-y-5">
          {cartas.map((c) => (
            <CartaCard key={c.slug} c={c} busy={busy?.slug === c.slug ? busy.text : null} disabled={!!busy}
              onImport={(f, m) => importFiles(c, f, m)} onMove={(i, d) => movePage(c, i, d)} onRemove={(i) => removePage(c, i)}
              onToggle={(v) => save(c.slug, { active: v }, v ? "Carta visible" : "Carta oculta")} onPrint={() => print(c)} />
          ))}
        </div>
      </div>

      <NewCarta open={creating} onClose={() => setCreating(false)} existing={cartas.map((c) => c.slug)} sort={cartas.length}
        onCreated={() => { setCreating(false); load(); }} />

      {printing && (
        <div className="fixed inset-0 z-[100] grid place-items-center overflow-auto bg-white p-6 print:static print:block print:p-0">
          <button type="button" onClick={() => setPrinting(null)} className="absolute right-4 top-4 rounded-full bg-slate-100 p-2 print:hidden" aria-label="Cerrar vista de impresión"><X className="size-5" /></button>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={printing.png} alt={`Código QR de ${printing.carta.title}`} className="mx-auto max-h-[90vh] w-auto print:max-h-none print:w-[12cm]" />
        </div>
      )}
    </>
  );
}

function CartaCard({ c, busy, disabled, onImport, onMove, onRemove, onToggle, onPrint }: {
  c: Carta; busy: string | null; disabled: boolean;
  onImport: (f: FileList, mode: "replace" | "append") => void; onMove: (i: number, d: -1 | 1) => void; onRemove: (i: number) => void;
  onToggle: (v: boolean) => void; onPrint: () => void;
}) {
  const [qr, setQr] = useState<string>("");
  const replaceRef = useRef<HTMLInputElement>(null);
  const appendRef = useRef<HTMLInputElement>(null);
  const url = qrUrl(c.slug);
  useEffect(() => {
    QRCode.toDataURL(url, { errorCorrectionLevel: "H", margin: 1, width: 360, color: { dark: "#1c140d", light: "#ffffff" } }).then(setQr, () => {});
  }, [url]);

  const download = async () => {
    const png = await qrPoster(c);
    const a = document.createElement("a");
    a.href = png;
    a.download = `QR-menu-${c.slug}.png`;
    a.click();
  };

  return (
    <section className={`rounded-2xl border bg-white p-4 shadow-sm sm:p-5 ${c.active ? "border-slate-200" : "border-dashed border-slate-300 opacity-75"}`}>
      <div className="flex flex-col gap-5 lg:flex-row">
        {/* QR */}
        <div className="flex shrink-0 flex-row items-center gap-4 lg:w-48 lg:flex-col lg:items-stretch">
          <div className="w-32 shrink-0 rounded-xl border border-slate-200 bg-white p-2 lg:w-full">
            {qr ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={qr} alt={`Código QR de ${c.title}`} className="aspect-square w-full" />
            ) : <div className="aspect-square w-full animate-pulse rounded bg-slate-100" />}
          </div>
          <div className="grid flex-1 content-start gap-2 lg:flex-none">
            <Button variant="secondary" onClick={download} className="w-full"><Download className="size-4" /> Descargar QR</Button>
            <Button variant="secondary" onClick={onPrint} className="w-full"><Printer className="size-4" /> Imprimir QR</Button>
            {BUILT.includes(c.slug) && OLD_QR[c.slug] && (
              <a href={asset(`/cartas/${c.slug}/qr-original.jpg`)} download={`QR-original-${c.slug}.jpg`} title="Descargar la imagen original del QR que ya está impreso" className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-xl px-3 text-center text-sm font-semibold text-brand-700 hover:bg-brand-50">
                <Download className="size-4" /> QR original
              </a>
            )}
          </div>
        </div>

        {/* Datos y páginas */}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <h2 className="flex flex-wrap items-center gap-2 text-lg font-bold">
                {c.title}
                <Badge tone={c.active ? "green" : "stone"}>{c.active ? "Visible" : "Oculta"}</Badge>
              </h2>
              <p className="mt-0.5 break-all text-xs text-slate-500"><QrCode className="mr-1 inline size-3.5" />{url.replace(/^https?:\/\//, "")}</p>
              {OLD_QR[c.slug] && (
                <p className="mt-1 inline-flex items-center gap-1 rounded-md bg-green-50 px-2 py-0.5 text-xs font-medium text-green-700"><Check className="size-3.5" /> Es el mismo QR de la carta impresa. No hay que reimprimir.</p>
              )}
            </div>
            <a href={asset(BUILT.includes(c.slug) ? `/carta/${c.slug}/` : `/carta/?c=${c.slug}`)} target="_blank" rel="noopener" className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-800 shadow-sm hover:bg-slate-50">
              <ExternalLink className="size-4" /> Ver carta
            </a>
          </div>

          <p className="mt-4 text-sm font-semibold text-slate-700">{c.pages.length} {c.pages.length === 1 ? "página" : "páginas"}{c.pdf && <span className="font-normal text-slate-500"> · con PDF para descargar</span>}</p>
          <ol className="mt-2 flex gap-3 overflow-x-auto pb-2">
            {c.pages.map((p, i) => (
              <li key={p + i} className="w-24 shrink-0 sm:w-28">
                <div className="relative overflow-hidden rounded-lg border border-slate-200 bg-slate-50" style={{ aspectRatio: "0.72" }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={mediaUrl(p)} alt={`Página ${i + 1}`} loading="lazy" className="absolute inset-0 size-full object-contain" />
                  <span className="absolute left-1 top-1 rounded bg-black/70 px-1.5 text-xs font-semibold text-white">{i + 1}</span>
                </div>
                <div className="mt-1 flex justify-between">
                  <button type="button" disabled={disabled || i === 0} onClick={() => onMove(i, -1)} className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 disabled:opacity-30" aria-label={`Mover página ${i + 1} a la izquierda`}><ArrowLeft className="size-4" /></button>
                  <button type="button" disabled={disabled} onClick={() => onRemove(i)} className="rounded-md p-1.5 text-red-500 hover:bg-red-50 disabled:opacity-30" aria-label={`Quitar página ${i + 1}`}><Trash2 className="size-4" /></button>
                  <button type="button" disabled={disabled || i === c.pages.length - 1} onClick={() => onMove(i, 1)} className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 disabled:opacity-30" aria-label={`Mover página ${i + 1} a la derecha`}><ArrowRight className="size-4" /></button>
                </div>
              </li>
            ))}
          </ol>

          {busy ? (
            <div className="mt-3 flex items-center gap-3 rounded-xl bg-brand-50 p-3 text-sm font-medium text-brand-700"><LoaderCircle className="size-5 animate-spin" /> {busy} <span className="font-normal text-brand-700/70">No cierre esta página.</span></div>
          ) : (
            <div className="mt-3 flex flex-wrap gap-2">
              <Button onClick={() => replaceRef.current?.click()} disabled={disabled}><FileUp className="size-4" /> Cambiar carta (PDF o fotos)</Button>
              <Button variant="secondary" onClick={() => appendRef.current?.click()} disabled={disabled}><ImagePlus className="size-4" /> Agregar páginas</Button>
            </div>
          )}
          <input ref={replaceRef} type="file" accept="application/pdf,image/jpeg,image/png,image/webp" multiple hidden onChange={(e) => { if (e.target.files?.length) onImport(e.target.files, "replace"); e.target.value = ""; }} />
          <input ref={appendRef} type="file" accept="application/pdf,image/jpeg,image/png,image/webp" multiple hidden onChange={(e) => { if (e.target.files?.length) onImport(e.target.files, "append"); e.target.value = ""; }} />

          <div className="mt-4 max-w-md">
            <Toggle checked={c.active} onChange={onToggle} label="Mostrar esta carta" description="Si la oculta, su QR deja de mostrarla y no aparece entre las otras cartas." />
          </div>
        </div>
      </div>
    </section>
  );
}

function NewCarta({ open, onClose, existing, sort, onCreated }: { open: boolean; onClose: () => void; existing: string[]; sort: number; onCreated: () => void }) {
  const { sb, toast } = useAdmin();
  const [title, setTitle] = useState("");
  const [saving, setSaving] = useState(false);
  const slug = slugify(title).slice(0, 40);
  const create = async () => {
    if (slug.length < 2) return toast("Escriba el nombre de la carta.", "error");
    if (existing.includes(slug)) return toast("Ya existe una carta con ese nombre.", "error");
    setSaving(true);
    const { error } = await sb.from("menu_cartas").insert({ slug, title: title.trim(), pages: [], sort });
    setSaving(false);
    if (error) return toast(error.message, "error");
    toast("Carta creada. Ahora suba el PDF o las fotos.");
    setTitle("");
    onCreated();
  };
  return (
    <Modal open={open} onClose={onClose} title="Nueva carta"
      footer={<><Button variant="ghost" onClick={onClose}>Cancelar</Button><Button onClick={create} loading={saving}>Crear carta</Button></>}>
      <Field label="Nombre" hint={slug ? `Dirección: ${cartaUrl(slug).replace(/^https?:\/\//, "")}` : "Por ejemplo: Menú de eventos, Carta de vinos"}>
        <input className={inputCls} value={title} onChange={(e) => setTitle(e.target.value)} maxLength={80} autoFocus />
      </Field>
    </Modal>
  );
}

/** Imagen para imprimir: logo, instrucción, QR grande y nombre de la carta */
async function qrPoster(c: Carta): Promise<string> {
  const W = 1200, H = 1650;
  const canvas = document.createElement("canvas");
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, W, H);
  // borde
  ctx.strokeStyle = "#e7a43c"; ctx.lineWidth = 14; ctx.strokeRect(40, 40, W - 80, H - 80);
  // logo
  const logo = await loadImg(asset("/brand/logo.webp")).catch(() => null);
  if (logo) { const lw = 620, lh = lw * logo.height / logo.width; ctx.drawImage(logo, (W - lw) / 2, 110, lw, lh); }
  ctx.textAlign = "center"; ctx.fillStyle = "#1c140d";
  ctx.font = "700 64px Inter, system-ui, sans-serif"; ctx.fillText("Escanee para ver el menú", W / 2, 410);
  ctx.font = "500 40px Inter, system-ui, sans-serif"; ctx.fillStyle = "#7a5a3a"; ctx.fillText(c.title, W / 2, 470);
  // QR
  const qrCanvas = document.createElement("canvas");
  await QRCode.toCanvas(qrCanvas, qrUrl(c.slug), { errorCorrectionLevel: "H", margin: 0, width: 820, color: { dark: "#1c140d", light: "#ffffff" } });
  ctx.drawImage(qrCanvas, (W - 820) / 2, 540);
  ctx.font = "500 30px Inter, system-ui, sans-serif"; ctx.fillStyle = "#555";
  ctx.fillText("Abra la cámara de su celular y apunte al código", W / 2, 1440);
  ctx.font = "600 30px Inter, system-ui, sans-serif"; ctx.fillStyle = "#1c140d";
  ctx.fillText(qrUrl(c.slug).replace(/^https?:\/\//, "").replace(/\/$/, ""), W / 2, 1500);
  return canvas.toDataURL("image/png");
}

function loadImg(src: string) {
  return new Promise<HTMLImageElement>((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = src; });
}
