"use client";
import { useEffect, useMemo, useState } from "react";
import { Eye, X } from "lucide-react";
import { useSite } from "@/lib/live";
import { INTROS, layoutName, resolveLayout, themeById } from "@/lib/themes";

type Preview = { theme?: string | null; intro?: string | null; layout?: string | null } | null;

function readPreview(): Preview {
  try {
    const q = new URLSearchParams(location.search);
    if (q.get("vista_estilo") || q.get("vista_intro") || q.get("vista_estructura"))
      return { theme: q.get("vista_estilo"), intro: q.get("vista_intro"), layout: q.get("vista_estructura") };
    return JSON.parse(sessionStorage.getItem("mc-preview") || "null");
  } catch {
    return null;
  }
}

/** Aplica el estilo guardado en el panel en cuanto llegan los datos frescos de Supabase. */
export function LookSync() {
  const { settings: s, fresh } = useSite();
  useEffect(() => {
    if (!fresh) return;
    const look = { theme: s.theme || "clasico", intro: s.intro_style || "auto", decor: s.theme_decor !== false, layout: s.layout || "auto" };
    try {
      localStorage.setItem("mc-look", JSON.stringify(look));
    } catch {}
    const pv = readPreview();
    const d = document.documentElement;
    const theme = pv?.theme || look.theme;
    d.setAttribute("data-theme", theme);
    d.setAttribute("data-layout", resolveLayout(pv?.layout || (pv?.theme ? "auto" : look.layout), theme));
    d.setAttribute("data-decor", look.decor ? "1" : "0");
  }, [fresh, s.theme, s.intro_style, s.theme_decor, s.layout]);
  return null;
}

/** Semilla determinista para que las partículas no "salten" entre renders. */
const rnd = (i: number, k: number) => {
  const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

/** Decoración animada del estilo activo (nieve, corazones, confeti…). */
export function ThemeDecor() {
  const [st, setSt] = useState<{ theme: string; on: boolean; small: boolean } | null>(null);
  useEffect(() => {
    const d = document.documentElement;
    const read = () => setSt({ theme: d.dataset.theme || "clasico", on: d.dataset.decor !== "0", small: window.innerWidth < 640 });
    read();
    const mo = new MutationObserver(read);
    mo.observe(d, { attributes: true, attributeFilter: ["data-theme", "data-decor"] });
    return () => mo.disconnect();
  }, []);

  const theme = st ? themeById(st.theme) : null;
  const decor = theme?.decor;
  const items = useMemo(() => {
    if (!decor || !st) return [];
    const n = Math.round((decor.count ?? 18) * (st.small ? 0.55 : 1));
    const dur = { fall: [11, 21], rise: [12, 22], drift: [20, 34], twinkle: [3, 6.5], confetti: [7, 13] }[decor.motion];
    const chipColors = ["var(--color-amber)", "var(--color-ember)", "var(--color-leaf)", "var(--color-amber-2)", "var(--color-cream)"];
    return Array.from({ length: n }, (_, i) => {
      const t = dur[0] + rnd(i, 1) * (dur[1] - dur[0]);
      const chip = decor.motion === "confetti" && i % 2 === 0;
      const style = {
        "--x": `${(rnd(i, 2) * 100).toFixed(1)}%`,
        "--y": `${(4 + rnd(i, 3) * 86).toFixed(1)}%`,
        "--s": `${Math.round(11 + rnd(i, 4) * 13)}px`,
        "--t": `${t.toFixed(1)}s`,
        "--d": `${(-rnd(i, 5) * t).toFixed(1)}s`,
        "--w": `${Math.round(rnd(i, 6) * 90 - 45)}px`,
        "--o": (0.45 + rnd(i, 7) * 0.4).toFixed(2),
        "--c": chipColors[i % chipColors.length],
      } as React.CSSProperties;
      return { key: i, chip, glyph: decor.glyphs[i % decor.glyphs.length], style };
    });
  }, [decor, st]);

  if (!st?.on || !decor) return null;
  return (
    <div className="decor" data-motion={decor.motion} aria-hidden="true">
      {items.map((it) => (it.chip ? <span key={it.key} className="chip" style={it.style} /> : <span key={it.key} style={it.style}>{it.glyph}</span>))}
    </div>
  );
}

/** Aviso flotante cuando el administrador está viendo una vista previa de estilo. */
export function PreviewBar() {
  const [pv, setPv] = useState<Preview>(null);
  useEffect(() => {
    if (new URLSearchParams(location.search).get("embed")) return;
    setPv(readPreview());
  }, []);
  if (!pv) return null;
  const parts = [pv.theme ? themeById(pv.theme).name : null, pv.layout ? `estructura ${layoutName(pv.layout)}` : null, pv.intro ? `animación ${INTROS.find((i) => i.id === pv.intro)?.name ?? pv.intro}` : null].filter(Boolean);
  const exit = () => {
    sessionStorage.removeItem("mc-preview");
    location.href = location.pathname;
  };
  return (
    <div className="preview-bar scope-dark">
      <div className="flex items-center gap-2 rounded-full border border-amber/60 bg-night/95 py-1.5 pl-4 pr-1.5 text-sm text-cream shadow-2xl backdrop-blur">
        <Eye className="size-4 shrink-0 text-amber" />
        <span className="truncate">
          Vista previa: <b>{parts.join(" · ")}</b>
        </span>
        <button type="button" onClick={exit} className="ml-1 inline-flex shrink-0 items-center gap-1 rounded-full bg-amber px-3 py-1 text-xs font-semibold text-ink">
          <X className="size-3.5" /> Salir
        </button>
      </div>
    </div>
  );
}
