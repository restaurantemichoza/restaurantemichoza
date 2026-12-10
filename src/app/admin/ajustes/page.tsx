"use client";
import { useEffect, useState } from "react";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { useAdmin, useSaver } from "@/components/admin/admin-context";
import { ImageField } from "@/components/admin/image-field";
import { Button, Field, PageHeader, Spinner, Toggle, inputCls } from "@/components/admin/ui";
import type { Settings } from "@/lib/types";

function Card({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <h2 className="text-lg font-bold">{title}</h2>
      {description && <p className="mt-1 text-sm text-slate-500">{description}</p>}
      <div className="mt-5 grid gap-4 sm:grid-cols-2">{children}</div>
    </section>
  );
}

export default function AjustesAdmin() {
  const { sb } = useAdmin();
  const save = useSaver();
  const [s, setS] = useState<Settings | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    sb.from("site_settings").select("*").eq("id", 1).single().then(({ data }) => setS(data as Settings));
  }, [sb]);

  if (!s) return <Spinner />;
  const set = <K extends keyof Settings>(k: K, v: Settings[K]) => setS({ ...s, [k]: v });
  const text = (k: keyof Settings, label: string, opts: { hint?: string; full?: boolean; area?: boolean; placeholder?: string; type?: string } = {}) => (
    <Field label={label} hint={opts.hint} className={opts.full || opts.area ? "sm:col-span-2" : ""}>
      {opts.area ? (
        <textarea className={inputCls} rows={k === "about_text" ? 8 : 3} value={(s[k] as string) ?? ""} placeholder={opts.placeholder} onChange={(e) => set(k, e.target.value as never)} />
      ) : (
        <input className={inputCls} type={opts.type ?? "text"} value={(s[k] as string | number) ?? ""} placeholder={opts.placeholder} onChange={(e) => set(k, (opts.type === "number" ? Number(e.target.value) || null : e.target.value) as never)} />
      )}
    </Field>
  );

  const submit = async () => {
    setBusy(true);
    const { id: _id, ...payload } = s;
    void _id;
    const clean = Object.fromEntries(Object.entries(payload).map(([k, v]) => [k, v === "" ? null : v]));
    delete (clean as Record<string, unknown>).updated_at;
    // La apariencia se maneja en su propia sección (no sobrescribir cambios hechos allí)
    for (const k of ["theme", "intro_style", "theme_decor", "layout"]) delete (clean as Record<string, unknown>)[k];
    clean.name = clean.name ?? "Restaurante Mi Choza";
    clean.hours = s.hours.filter((h) => h.label.trim() || h.value.trim());
    await save(() => sb.from("site_settings").update(clean).eq("id", 1));
    setBusy(false);
  };

  const moveHero = (i: number, d: -1 | 1) => {
    const a = [...s.hero_images];
    const j = i + d;
    if (j < 0 || j >= a.length) return;
    [a[i], a[j]] = [a[j], a[i]];
    set("hero_images", a);
  };

  return (
    <div className="pb-24">
      <PageHeader title="Información del sitio" description="Datos de contacto, horario, portada, historia y SEO. Se actualizan en todas las páginas." />

      <div className="space-y-6">
        <Card title="Datos de contacto">
          {text("phone", "Teléfono principal", { placeholder: "2512-0086" })}
          {text("whatsapp", "WhatsApp", { hint: "Número con o sin 505. Ej.: 8722-5057" })}
          {text("email", "Correo", { type: "email" })}
          {text("phone_secondary", "Teléfono secundario (opcional)")}
          {text("address", "Dirección", { full: true })}
          {text("address_note", "Referencia / Plus Code", { full: true })}
          {text("maps_url", "Enlace de Google Maps (“Cómo llegar”)", { full: true, type: "url" })}
          {text("maps_embed_url", "Mapa insertado (URL de embed)", { full: true, type: "url", hint: "En Google Maps: Compartir → Insertar un mapa → copie solo la URL del src." })}
        </Card>

        <Card title="Redes sociales">
          {text("facebook_url", "Facebook", { type: "url" })}
          {text("instagram_url", "Instagram", { type: "url" })}
          {text("tiktok_url", "TikTok", { type: "url" })}
        </Card>

        <Card title="Horario" description="Aparece en inicio, contacto y en Google.">
          {text("hours_summary", "Resumen corto", { full: true, placeholder: "Abierto 24 horas, los 7 días" })}
          <div className="space-y-2 sm:col-span-2">
            {s.hours.map((h, i) => (
              <div key={i} className="flex gap-2">
                <input className={inputCls} value={h.label} placeholder="Ej.: Lunes a viernes" onChange={(e) => set("hours", s.hours.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)))} />
                <input className={inputCls} value={h.value} placeholder="Ej.: 7:00 a.m. – 10:00 p.m." onChange={(e) => set("hours", s.hours.map((x, j) => (j === i ? { ...x, value: e.target.value } : x)))} />
                <button type="button" onClick={() => set("hours", s.hours.filter((_, j) => j !== i))} className="grid size-11 shrink-0 place-items-center rounded-xl text-red-600 hover:bg-red-50" aria-label="Quitar fila"><Trash2 className="size-4" /></button>
              </div>
            ))}
            <Button variant="secondary" onClick={() => set("hours", [...s.hours, { label: "", value: "" }])}><Plus className="size-4" /> Agregar fila</Button>
          </div>
        </Card>

        <Card title="Barra de anuncio" description="Franja de color en la parte superior de todas las páginas.">
          {text("announcement", "Texto del anuncio", { full: true })}
          <div className="sm:col-span-2"><Toggle label="Mostrar anuncio" checked={s.announcement_active} onChange={(v) => set("announcement_active", v)} /></div>
        </Card>

        <Card title="Portada (inicio)">
          {text("hero_title", "Título principal", { full: true })}
          {text("hero_subtitle", "Subtítulo", { area: true })}
          <div className="sm:col-span-2">
            <span className="mb-1.5 block text-sm font-medium text-slate-700">Fotos de fondo (se alternan)</span>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              {s.hero_images.map((img, i) => (
                <div key={img + i} className="rounded-2xl border border-slate-200 p-2">
                  <ImageField label={`Foto ${i + 1}`} folder="hero" value={img} onChange={(p) => set("hero_images", p ? s.hero_images.map((x, j) => (j === i ? p : x)) : s.hero_images.filter((_, j) => j !== i))} />
                  <div className="mt-1 flex justify-center gap-1">
                    <button type="button" onClick={() => moveHero(i, -1)} className="grid size-8 place-items-center rounded-lg hover:bg-slate-100" aria-label="Mover antes"><ArrowUp className="size-4 -rotate-90" /></button>
                    <button type="button" onClick={() => moveHero(i, 1)} className="grid size-8 place-items-center rounded-lg hover:bg-slate-100" aria-label="Mover después"><ArrowDown className="size-4 -rotate-90" /></button>
                  </div>
                </div>
              ))}
              {s.hero_images.length < 6 && (
                <div className="rounded-2xl border border-dashed border-slate-300 p-2">
                  <ImageField label="Agregar foto" folder="hero" value={null} onChange={(p) => p && set("hero_images", [...s.hero_images, p])} />
                </div>
              )}
            </div>
          </div>
        </Card>

        <Card title="Nuestra historia">
          {text("about_title", "Título")}
          {text("founded_year", "Año de fundación", { type: "number" })}
          {text("about_text", "Texto", { area: true, hint: "Deje una línea en blanco para separar párrafos." })}
          <div className="sm:col-span-2"><ImageField label="Foto" folder="venue" aspect="aspect-[4/5] max-w-xs" value={s.about_image} onChange={(p) => set("about_image", p)} /></div>
        </Card>

        <Card title="Identidad">
          {text("name", "Nombre del negocio")}
          {text("slogan", "Eslogan")}
          {text("tagline", "Frase principal", { full: true })}
          {text("payment_note", "Nota de pagos", { area: true })}
        </Card>

        <Card title="Google y redes (SEO)" description="Cómo aparece el sitio en Google y cuando se comparte por WhatsApp o Facebook.">
          {text("seo_title", "Título para Google", { full: true, hint: "Ideal: 50–60 caracteres." })}
          {text("seo_description", "Descripción para Google", { area: true, hint: "Ideal: 140–160 caracteres." })}
          <div className="sm:col-span-2"><ImageField label="Imagen al compartir (horizontal)" folder="hero" value={s.og_image} onChange={(p) => set("og_image", p)} /></div>
        </Card>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 px-4 py-3 pb-[max(.75rem,env(safe-area-inset-bottom))] backdrop-blur lg:left-72">
        <div className="mx-auto flex max-w-6xl justify-end">
          <Button onClick={submit} loading={busy} className="w-full sm:w-auto">Guardar y publicar cambios</Button>
        </div>
      </div>
    </div>
  );
}
