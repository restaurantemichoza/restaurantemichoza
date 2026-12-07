"use client";
import { useEffect, useMemo, useState } from "react";
import {
  Check, ExternalLink, Flame, Heart, Layers, Monitor, PartyPopper, Play, RotateCcw, RotateCw, Smartphone, Sparkles, SquareSplitHorizontal, Wand2, Zap, Clapperboard, Moon, CircleOff, FastForward,
} from "lucide-react";
import { useAdmin, useSaver } from "@/components/admin/admin-context";
import { Badge, Button, Modal, PageHeader, Spinner, Toggle } from "@/components/admin/ui";
import { asset, BASE_PATH } from "@/lib/format";
import { INTROS, THEMES, resolveIntro, themeById, type Theme } from "@/lib/themes";

type Look = { theme: string; intro_style: string; theme_decor: boolean };

const FONT_STACK: Record<string, string> = {
  fraunces: "var(--font-fraunces), Georgia, serif",
  playfair: "var(--font-playfair), var(--font-fraunces), Georgia, serif",
  oswald: "var(--font-oswald), system-ui, sans-serif",
};

const INTRO_ICON: Record<string, React.ComponentType<{ className?: string }>> = {
  auto: Wand2, clasico: Flame, elegante: Sparkles, cortina: Clapperboard, impacto: Zap, neon: Moon, deslizar: SquareSplitHorizontal,
  giro: RotateCw, confeti: PartyPopper, latido: Heart, destello: Sparkles, rapida: FastForward, ninguna: CircleOff,
};

/** Miniatura del sitio pintada con los colores del estilo. */
function ThemeThumb({ t }: { t: Theme }) {
  const L = t.light, D = t.dark;
  const font = FONT_STACK[t.font ?? "fraunces"];
  return (
    <div className="relative aspect-[16/11] overflow-hidden rounded-xl ring-1 ring-black/10" style={{ background: L.bg }}>
      <div className="relative h-[60%] overflow-hidden px-[6%] pt-[4%]" style={{ background: `radial-gradient(90% 80% at 80% 0%, ${D.accent}33, transparent 60%), ${D.bg}` }}>
        <div className="flex items-center justify-between">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={asset("/brand/logo.webp")} alt="" className="h-[11px] w-auto sm:h-3" />
          <div className="flex items-center gap-1">
            {[0, 1, 2].map((i) => <span key={i} className="h-[3px] w-3 rounded-full" style={{ background: D.text, opacity: 0.5 }} />)}
            <span className="ml-1 h-2 w-6 rounded-full" style={{ background: D.accent }} />
          </div>
        </div>
        <p className="mt-[6%] h-[3px] w-10 rounded" style={{ background: D.accentText }} />
        <p className="mt-1.5 text-[13px] leading-[1.05] font-semibold sm:text-[15px]" style={{ color: D.text, fontFamily: font }}>
          Donde cada momento
          <br />
          se disfruta
        </p>
        <div className="mt-2 flex gap-1.5">
          <span className="rounded-full px-2 py-[3px] text-[7px] font-bold uppercase tracking-wider" style={{ background: D.accent, color: D.onAccent }}>Ver menú</span>
          <span className="rounded-full border px-2 py-[3px] text-[7px] uppercase tracking-wider" style={{ borderColor: `${D.text}55`, color: D.text }}>WhatsApp</span>
        </div>
        {t.decor && (
          <div className="pointer-events-none absolute inset-0" aria-hidden="true">
            {t.decor.glyphs.concat(t.decor.glyphs).slice(0, 6).map((g, i) => (
              <span key={i} className="absolute text-[10px]" style={{ left: `${12 + i * 15}%`, top: `${10 + ((i * 37) % 70)}%`, color: D.accent2, opacity: 0.85 }}>{g}</span>
            ))}
          </div>
        )}
      </div>
      <div className="px-[6%] py-[4%]">
        <span className="block h-[3px] w-8 rounded" style={{ background: L.accentText }} />
        <div className="mt-1.5 grid grid-cols-3 gap-1.5">
          {[0, 1, 2].map((i) => (
            <div key={i} className="rounded-md p-1" style={{ background: L.alt }}>
              <div className="h-3 rounded-sm" style={{ background: i === 1 ? L.second : L.alt2 }} />
              <div className="mt-1 flex items-center justify-between">
                <span className="h-[3px] w-5 rounded" style={{ background: L.text, opacity: 0.7 }} />
                <span className="h-[5px] w-3 rounded-full" style={{ background: L.accent }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Swatches({ t }: { t: Theme }) {
  const c = [t.dark.bg, t.light.bg, t.light.accent, t.light.second, t.dark.accent2];
  return (
    <div className="flex -space-x-1.5">
      {c.map((x, i) => <span key={i} className="size-5 rounded-full ring-2 ring-white" style={{ background: x }} title={x} />)}
    </div>
  );
}

/** Vista previa real del sitio dentro del panel (computadora o celular). */
function PreviewModal({ open, onClose, title, src }: { open: boolean; onClose: () => void; title: string; src: string }) {
  const [device, setDevice] = useState<"desk" | "phone">("desk");
  const [n, setN] = useState(0);
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      wide
      footer={
        <>
          <a href={src.replace("&embed=1", "")} target="_blank" rel="noopener" className="mr-auto inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 hover:text-stone-900">
            <ExternalLink className="size-4" /> Abrir en pestaña nueva
          </a>
          <Button variant="secondary" onClick={() => setN((x) => x + 1)}><RotateCcw className="size-4" /> Repetir</Button>
          <Button onClick={onClose}>Cerrar</Button>
        </>
      }
    >
      <div className="mb-3 inline-flex rounded-xl bg-stone-100 p-1 text-sm">
        {([["desk", "Computadora", Monitor], ["phone", "Celular", Smartphone]] as const).map(([id, label, Icon]) => (
          <button key={id} type="button" onClick={() => setDevice(id)} className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-medium ${device === id ? "bg-white shadow-sm" : "text-stone-500"}`}>
            <Icon className="size-4" /> {label}
          </button>
        ))}
      </div>
      <div className="grid place-items-center overflow-hidden rounded-2xl bg-stone-900 p-2 sm:p-3">
        {open && (
          <iframe
            key={`${src}-${n}-${device}`}
            src={src}
            title={title}
            className={`rounded-xl bg-white transition-all ${device === "phone" ? "h-[70dvh] w-[min(390px,100%)]" : "h-[62dvh] w-full"}`}
          />
        )}
      </div>
    </Modal>
  );
}

export default function AparienciaAdmin() {
  const { sb } = useAdmin();
  const save = useSaver();
  const [look, setLook] = useState<Look | null>(null);
  const [tab, setTab] = useState<"todos" | "general" | "temporada">("todos");
  const [busy, setBusy] = useState<string | null>(null);
  const [preview, setPreview] = useState<{ title: string; src: string } | null>(null);

  useEffect(() => {
    sb.from("site_settings").select("theme,intro_style,theme_decor").eq("id", 1).single().then(({ data }) => setLook((data as Look) ?? { theme: "clasico", intro_style: "auto", theme_decor: true }));
  }, [sb]);

  const list = useMemo(() => THEMES.filter((t) => tab === "todos" || t.group === tab), [tab]);
  if (!look) return <Spinner />;

  const current = themeById(look.theme);
  const currentIntro = resolveIntro(look.intro_style, look.theme);
  const introName = (id: string) => INTROS.find((i) => i.id === id)?.name ?? id;

  const update = async (patch: Partial<Look>, key: string, msg: string) => {
    setBusy(key);
    const ok = await save(() => sb.from("site_settings").update(patch).eq("id", 1), msg);
    if (ok) setLook((l) => (l ? { ...l, ...patch } : l));
    setBusy(null);
  };

  const siteUrl = (q: Record<string, string>) => `${BASE_PATH}/?${new URLSearchParams({ ...q, embed: "1" })}`;

  return (
    <div className="space-y-8">
      <PageHeader
        title="Apariencia"
        description="Cambie el estilo de toda la página y la animación del logotipo con un solo clic. Se publica al instante, sin tocar menús ni contenido."
        actions={<Button variant="secondary" onClick={() => setPreview({ title: "Así se ve su página ahora", src: siteUrl({ vista_estilo: look.theme, vista_intro: currentIntro }) })}><Play className="size-4" /> Ver cómo queda</Button>}
      />

      {/* Resumen actual */}
      <section className="grid gap-4 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm sm:p-5 lg:grid-cols-[minmax(0,280px)_1fr]">
        <ThemeThumb t={current} />
        <div className="flex flex-col justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">En uso ahora</p>
            <h2 className="mt-1 text-2xl font-bold">{current.name}</h2>
            <p className="mt-1 text-sm text-stone-600">
              Animación del logotipo: <b>{look.intro_style === "auto" ? `Automática (${introName(currentIntro)})` : introName(currentIntro)}</b>
            </p>
          </div>
          <Toggle
            label="Decoración animada de temporada"
            description="Nieve, corazones, confeti, estrellas… según el estilo. Se oculta sola para quien prefiere menos movimiento."
            checked={look.theme_decor}
            onChange={(v) => update({ theme_decor: v }, "decor", v ? "Decoración activada" : "Decoración desactivada")}
          />
        </div>
      </section>

      {/* Estilos de página */}
      <section>
        <div className="flex flex-col gap-3 xl:flex-row xl:items-end xl:justify-between">
          <div>
            <h2 className="flex items-center gap-2 text-xl font-bold"><Layers className="size-5 text-amber-600" /> Estilo de la página</h2>
            <p className="mt-1 text-sm text-stone-500">Colores, tipografía y decoración de todo el sitio. Funciona en modo claro y oscuro, en celular y computadora.</p>
          </div>
          <div className="no-scrollbar -mx-1 flex shrink-0 gap-1 overflow-x-auto px-1">
            {([["todos", `Todos (${THEMES.length})`], ["general", "Generales"], ["temporada", "Temporadas y fechas"]] as const).map(([id, label]) => (
              <button key={id} type="button" onClick={() => setTab(id)} className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition ${tab === id ? "bg-stone-900 text-white" : "bg-white text-stone-600 ring-1 ring-stone-200 hover:bg-stone-50"}`}>
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {list.map((t) => {
            const active = t.id === look.theme;
            return (
              <article key={t.id} className={`flex flex-col rounded-2xl border bg-white p-3 shadow-sm transition ${active ? "border-amber-400 ring-2 ring-amber-300" : "border-stone-200 hover:shadow-md"}`}>
                <button type="button" onClick={() => setPreview({ title: `Vista previa: ${t.name}`, src: siteUrl({ vista_estilo: t.id, vista_intro: resolveIntro(look.intro_style, t.id) }) })} className="group relative block text-left" aria-label={`Vista previa de ${t.name}`}>
                  <ThemeThumb t={t} />
                  <span className="absolute inset-0 grid place-items-center rounded-xl bg-black/0 opacity-0 transition group-hover:bg-black/35 group-hover:opacity-100">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-sm font-semibold"><Play className="size-4" /> Vista previa</span>
                  </span>
                  {active && <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-amber-400 px-2.5 py-1 text-xs font-bold text-amber-950 shadow"><Check className="size-3.5" /> En uso</span>}
                </button>
                <div className="mt-3 flex items-start justify-between gap-2 px-1">
                  <div className="min-w-0">
                    <h3 className="font-bold leading-tight">{t.name}</h3>
                    {t.when && <p className="mt-0.5 text-xs font-medium text-amber-700">{t.when}</p>}
                  </div>
                  <Swatches t={t} />
                </div>
                <p className="mt-1.5 flex-1 px-1 text-sm text-stone-600">{t.description}</p>
                <div className="mt-3 flex flex-wrap items-center gap-1.5 px-1">
                  {t.decor && <Badge tone="blue">Decoración {t.decor.glyphs.slice(0, 2).join(" ")}</Badge>}
                  <Badge>Animación: {introName(t.intro)}</Badge>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <Button variant="secondary" onClick={() => setPreview({ title: `Vista previa: ${t.name}`, src: siteUrl({ vista_estilo: t.id, vista_intro: resolveIntro(look.intro_style, t.id) }) })}>
                    <Play className="size-4" /> Ver
                  </Button>
                  <Button onClick={() => update({ theme: t.id }, `t-${t.id}`, `Estilo “${t.name}” aplicado. Ya se ve en la página.`)} disabled={active} loading={busy === `t-${t.id}`}>
                    {active ? <><Check className="size-4" /> En uso</> : "Aplicar"}
                  </Button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Animaciones del logotipo */}
      <section>
        <h2 className="flex items-center gap-2 text-xl font-bold"><Sparkles className="size-5 text-amber-600" /> Animación del logotipo al entrar</h2>
        <p className="mt-1 text-sm text-stone-500">Se muestra una vez por visita. Toque “Probar” para verla con el estilo actual.</p>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {INTROS.map((it) => {
            const active = look.intro_style === it.id;
            const Icon = INTRO_ICON[it.id] ?? Sparkles;
            const playId = it.id === "auto" ? current.intro : it.id;
            return (
              <article key={it.id} className={`flex flex-col rounded-2xl border bg-white p-4 shadow-sm ${active ? "border-amber-400 ring-2 ring-amber-300" : "border-stone-200"}`}>
                <div className="flex items-start gap-3">
                  <span className={`grid size-11 shrink-0 place-items-center rounded-xl ${active ? "bg-amber-400 text-amber-950" : "bg-stone-100 text-stone-700"}`}><Icon className="size-5" /></span>
                  <div className="min-w-0 flex-1">
                    <h3 className="flex flex-wrap items-center gap-2 font-bold">
                      {it.name}
                      {it.id === "auto" && <Badge tone="amber">Recomendada</Badge>}
                    </h3>
                    <p className="mt-0.5 text-sm text-stone-600">
                      {it.description}
                      {it.id === "auto" && <> Con “{current.name}”: <b>{introName(current.intro)}</b>.</>}
                    </p>
                  </div>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-2">
                  <Button variant="secondary" disabled={it.id === "ninguna"} onClick={() => setPreview({ title: `Animación: ${it.name}`, src: siteUrl({ vista_estilo: look.theme, vista_intro: playId }) })}>
                    <Play className="size-4" /> Probar
                  </Button>
                  <Button onClick={() => update({ intro_style: it.id }, `i-${it.id}`, `Animación “${it.name}” aplicada.`)} disabled={active} loading={busy === `i-${it.id}`}>
                    {active ? <><Check className="size-4" /> En uso</> : "Usar"}
                  </Button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <p className="rounded-2xl bg-amber-50 p-4 text-sm text-amber-900">
        Consejo: active el estilo de temporada unos días antes de la fecha y vuelva a <b>Clásico Mi Choza</b> cuando termine. Los menús, precios, fotos y textos no cambian al cambiar de estilo.
      </p>

      <PreviewModal open={!!preview} onClose={() => setPreview(null)} title={preview?.title ?? ""} src={preview?.src ?? ""} />
    </div>
  );
}
