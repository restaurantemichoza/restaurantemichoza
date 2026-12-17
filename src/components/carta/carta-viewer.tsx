"use client";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Download, Grid3x3, Hand, Minus, Plus, UtensilsCrossed, X, ZoomIn } from "lucide-react";
import { publicClient } from "@/lib/supabase/public";
import { qCartas } from "@/lib/queries";
import { asset, mediaUrl } from "@/lib/format";
import type { Carta } from "@/lib/types";

type Spread = { left?: number; right?: number };
type Anim = { dir: "next" | "prev"; from: number; to: number } | null;
const FLIP_MS = 720;

/** Pliegos del libro: en pantalla ancha, portada sola y luego páginas de dos en dos */
function makeSpreads(n: number, wide: boolean): Spread[] {
  if (!wide) return Array.from({ length: n }, (_, i) => ({ right: i }));
  if (n <= 2) return [{ left: 0, right: n > 1 ? 1 : undefined }];
  const out: Spread[] = [{ right: 0 }];
  for (let i = 1; i < n; i += 2) out.push({ left: i, right: i + 1 < n ? i + 1 : undefined });
  return out;
}

/**
 * Carta del código QR: el menú impreso en pantalla completa, como libro.
 * Igual que en el sitio anterior: se pasan las páginas, se amplían y se puede descargar el PDF.
 */
export function CartaViewer({ initial, slug: slugProp, fromQuery = false }: { initial: Carta[]; slug: string; fromQuery?: boolean }) {
  const [cartas, setCartas] = useState(initial);
  // Cartas creadas después de publicar la página: /carta/?c=nombre
  const [slug, setSlug] = useState(slugProp);
  useEffect(() => {
    if (!fromQuery) return;
    const c = new URLSearchParams(location.search).get("c");
    if (c) setSlug(c);
  }, [fromQuery]);
  const built = useMemo(() => new Set(initial.map((c) => c.slug)), [initial]);
  const href = (s: string) => (built.has(s) ? `/carta/${s}/` : `/carta/?c=${encodeURIComponent(s)}`);
  useEffect(() => {
    let alive = true;
    qCartas(publicClient()).then((c) => alive && c.length && setCartas(c), () => {});
    return () => { alive = false; };
  }, []);
  const carta = cartas.find((c) => c.slug === slug) ?? cartas[0];
  const others = cartas.filter((c) => c.slug !== carta?.slug && c.pages.length);

  if (!carta || !carta.pages.length) {
    return (
      <div className="carta-root grid min-h-dvh place-items-center p-6 text-center">
        <div>
          <p className="text-lg">Esta carta no está disponible en este momento.</p>
          <Link href="/menu/" className="mt-4 inline-block rounded-full bg-[#e7a43c] px-5 py-2.5 font-semibold text-[#1c140d]">Ver el menú</Link>
        </div>
      </div>
    );
  }
  return <Book key={carta.slug + carta.pages.join()} carta={carta} others={others} href={href} />;
}

function Book({ carta, others, href }: { carta: Carta; others: Carta[]; href: (slug: string) => string }) {
  const pages = useMemo(() => carta.pages.map((p) => mediaUrl(p)), [carta.pages]);
  const stage = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ w: 0, h: 0 });
  const [ratio, setRatio] = useState(0.72); // ancho / alto de la página
  const wide = box.w > 0 && box.w / Math.max(box.h, 1) > 1.15 && box.w >= 760 && pages.length > 1;
  const spreads = useMemo(() => makeSpreads(pages.length, wide), [pages.length, wide]);
  const [idx, setIdx] = useState(0);
  const [anim, setAnim] = useState<Anim>(null);
  const [zoom, setZoom] = useState<number | null>(null);
  const [thumbs, setThumbs] = useState(false);
  const [hint, setHint] = useState(true);

  // Al cambiar de una a dos páginas por pliego, conservar la página que se estaba viendo
  const lastPage = useRef(0);
  useEffect(() => {
    const target = lastPage.current;
    const i = spreads.findIndex((s) => s.left === target || s.right === target);
    setIdx(i < 0 ? 0 : i);
  }, [spreads]);
  const cur = spreads[Math.min(idx, spreads.length - 1)] ?? { right: 0 };
  useEffect(() => { lastPage.current = cur.left ?? cur.right ?? 0; }, [cur]);

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setBox({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  useEffect(() => {
    const t = setTimeout(() => setHint(false), 4200);
    return () => clearTimeout(t);
  }, []);

  // Proporción real de la página (de la portada)
  useEffect(() => {
    const im = new window.Image();
    im.onload = () => im.naturalWidth && setRatio(im.naturalWidth / im.naturalHeight);
    im.src = pages[0];
  }, [pages]);

  // Precargar las páginas vecinas
  useEffect(() => {
    const near = [cur.left, cur.right].filter((n): n is number => n !== undefined);
    const lo = Math.max(0, Math.min(...near) - 2), hi = Math.min(pages.length - 1, Math.max(...near) + 2);
    for (let i = lo; i <= hi; i++) { const im = new window.Image(); im.src = pages[i]; }
  }, [cur, pages]);

  const go = useCallback((dir: "next" | "prev") => {
    if (anim) return;
    const to = dir === "next" ? idx + 1 : idx - 1;
    if (to < 0 || to >= spreads.length) return;
    setHint(false);
    setAnim({ dir, from: idx, to });
    setTimeout(() => { setIdx(to); setAnim(null); }, FLIP_MS);
  }, [anim, idx, spreads.length]);

  const jump = (page: number) => {
    const i = spreads.findIndex((s) => s.left === page || s.right === page);
    if (i >= 0) setIdx(i);
    setThumbs(false);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (zoom !== null) { if (e.key === "Escape") setZoom(null); return; }
      if (e.key === "ArrowRight") go("next");
      if (e.key === "ArrowLeft") go("prev");
      if (e.key === "Escape") setThumbs(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, zoom]);

  // Deslizar con el dedo
  const swipe = useRef<{ x: number; y: number; t: number } | null>(null);
  const onDown = (e: React.PointerEvent) => { swipe.current = { x: e.clientX, y: e.clientY, t: Date.now() }; };
  const onUp = (e: React.PointerEvent, page?: number) => {
    const s = swipe.current; swipe.current = null;
    if (!s) return;
    const dx = e.clientX - s.x, dy = e.clientY - s.y;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? "next" : "prev");
    else if (Math.abs(dx) < 8 && Math.abs(dy) < 8 && Date.now() - s.t < 500 && page !== undefined) setZoom(page);
  };

  // Tamaño del libro para que quepa completo
  const cols = wide ? 2 : 1;
  const pageH = Math.max(0, Math.min(box.h, (box.w / cols) / ratio));
  const pageW = pageH * ratio;

  const a = anim ? { from: spreads[anim.from], to: spreads[anim.to] } : null;
  // Lo que se ve debajo de la hoja que gira
  let under: Spread = cur;
  if (anim && a) {
    under = wide
      ? anim.dir === "next" ? { left: a.from.left, right: a.to.right } : { left: a.to.left, right: a.from.right }
      : anim.dir === "next" ? { right: a.to.right } : { right: a.from.right };
  }
  const shown = [cur.left, cur.right].filter((n): n is number => n !== undefined);
  const label = shown.length > 1 ? `Páginas ${shown[0] + 1}–${shown[1] + 1} de ${pages.length}` : `Página ${shown[0] + 1} de ${pages.length}`;

  const page = (n: number | undefined, side: "left" | "right" | "single", priority = false) =>
    n === undefined ? <div className="carta-blank" /> : (
      <button type="button" className={`carta-page carta-${side}`} aria-label={`Ampliar página ${n + 1}`}
        onPointerDown={onDown} onPointerUp={(e) => onUp(e, n)} onKeyDown={(e) => e.key === "Enter" && setZoom(n)}>
        <Image src={pages[n]} alt={`${carta.title}, página ${n + 1}`} fill sizes={wide ? "50vw" : "100vw"} priority={priority} className="object-contain" draggable={false} unoptimized />
      </button>
    );

  return (
    <div className="carta-root flex h-dvh flex-col overflow-hidden">
      {/* Barra superior */}
      <header className="relative z-20 flex items-center gap-3 px-3 pt-[max(0.6rem,env(safe-area-inset-top))] pb-2 sm:px-5">
        <Link href="/" className="shrink-0" aria-label="Ir a la página principal">
          <Image src={asset("/brand/logo.webp")} alt="Restaurante Mi Choza" width={680} height={211} className="h-9 w-auto sm:h-11" priority />
        </Link>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[0.65rem] font-semibold uppercase tracking-[0.25em] text-[#e7a43c]">Menú</p>
          <h1 className="truncate text-base font-semibold leading-tight sm:text-lg">{carta.title}</h1>
        </div>
        {carta.menu_slug && (
          <Link href={`/menu/${carta.menu_slug}/`} className="carta-btn hidden sm:inline-flex"><UtensilsCrossed className="size-4" /> Menú con fotos</Link>
        )}
        {carta.pdf && (
          <a href={mediaUrl(carta.pdf)} download className="carta-btn" aria-label="Descargar el menú en PDF"><Download className="size-4" /><span className="hidden sm:inline">PDF</span></a>
        )}
      </header>

      {/* Otras cartas */}
      {others.length > 0 && (
        <nav aria-label="Otras cartas" className="relative z-20 -mt-0.5 flex gap-2 overflow-x-auto px-3 pb-2 text-sm [scrollbar-width:none] sm:px-5">
          <span className="carta-chip carta-chip-on shrink-0">{carta.title}</span>
          {others.map((o) => (
            <Link key={o.slug} href={href(o.slug)} className="carta-chip shrink-0">{o.title}</Link>
          ))}
        </nav>
      )}

      {/* Libro */}
      <main className="relative flex min-h-0 flex-1 items-center justify-center px-2 sm:px-6">
        <div ref={stage} className="absolute inset-x-2 inset-y-1 sm:inset-x-14 sm:inset-y-2" />
        {pageH > 0 && (
          <div className="carta-book relative" style={{ width: pageW * cols, height: pageH }}>
            {/* Páginas fijas */}
            {wide ? (
              <div className="absolute inset-0 grid grid-cols-2">
                <div className="relative">{page(under.left, "left", true)}</div>
                <div className="relative">{page(under.right, "right", true)}</div>
              </div>
            ) : (
              <div className="absolute inset-0">{page(under.right, "single", true)}</div>
            )}
            {wide && <div className="carta-spine pointer-events-none absolute inset-y-0 left-1/2 w-10 -translate-x-1/2" />}

            {/* Hoja que gira */}
            {anim && a && (
              wide ? (
                <div className={`carta-leaf ${anim.dir === "next" ? "carta-leaf-r carta-turn-next" : "carta-leaf-l carta-turn-prev"}`}>
                  <div className="carta-face">{anim.dir === "next" ? page(a.from.right, "right") : page(a.from.left, "left")}</div>
                  <div className="carta-face carta-back">{anim.dir === "next" ? page(a.to.left, "left") : page(a.to.right, "right")}</div>
                </div>
              ) : (
                <div className={`carta-leaf carta-leaf-single ${anim.dir === "next" ? "carta-out" : "carta-in"}`}>
                  <div className="carta-face">{page(anim.dir === "next" ? a.from.right : a.to.right, "single")}</div>
                </div>
              )
            )}
          </div>
        )}

        {/* Flechas laterales */}
        <button type="button" onClick={() => go("prev")} disabled={idx === 0 || !!anim} aria-label="Página anterior" className="carta-arrow left-1 sm:left-3"><ChevronLeft className="size-6" /></button>
        <button type="button" onClick={() => go("next")} disabled={idx >= spreads.length - 1 || !!anim} aria-label="Página siguiente" className="carta-arrow right-1 sm:right-3"><ChevronRight className="size-6" /></button>

        {hint && pages.length > 1 && (
          <div className="carta-hint pointer-events-none absolute bottom-4 left-1/2 z-30 -translate-x-1/2">
            <Hand className="size-4" /> Deslice para pasar la página · toque para ampliar
          </div>
        )}
      </main>

      {/* Barra inferior */}
      <footer className="relative z-20 flex items-center justify-center gap-2 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2">
        <button type="button" onClick={() => setThumbs(true)} className="carta-btn" aria-label="Ver todas las páginas"><Grid3x3 className="size-4" /><span className="hidden sm:inline">Páginas</span></button>
        <p className="min-w-36 text-center text-sm tabular-nums text-white/80" aria-live="polite">{label}</p>
        <button type="button" onClick={() => setZoom(shown[0])} className="carta-btn" aria-label="Ampliar"><ZoomIn className="size-4" /><span className="hidden sm:inline">Ampliar</span></button>
        {carta.menu_slug && (
          <Link href={`/menu/${carta.menu_slug}/`} className="carta-btn sm:hidden" aria-label="Menú con fotos"><UtensilsCrossed className="size-4" /></Link>
        )}
      </footer>

      {/* Miniaturas */}
      {thumbs && (
        <div className="carta-overlay z-40 overflow-y-auto p-4 sm:p-8" role="dialog" aria-label="Todas las páginas">
          <div className="mx-auto flex max-w-5xl items-center justify-between pb-4">
            <p className="font-semibold">{carta.title} · {pages.length} páginas</p>
            <button type="button" onClick={() => setThumbs(false)} className="carta-btn" aria-label="Cerrar"><X className="size-4" /></button>
          </div>
          <div className="mx-auto grid max-w-5xl grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5">
            {pages.map((src, i) => (
              <button key={src + i} type="button" onClick={() => jump(i)} className={`group relative overflow-hidden rounded-lg bg-white ring-2 ${shown.includes(i) ? "ring-[#e7a43c]" : "ring-transparent hover:ring-white/40"}`} style={{ aspectRatio: String(ratio) }}>
                <Image src={src} alt={`Página ${i + 1}`} fill sizes="200px" className="object-contain" unoptimized />
                <span className="absolute bottom-1 right-1 rounded bg-black/70 px-1.5 text-xs text-white">{i + 1}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {zoom !== null && <Zoom src={pages[zoom]} n={zoom} total={pages.length} title={carta.title} onClose={() => setZoom(null)} onNav={(d) => setZoom((z) => (z === null ? z : Math.min(pages.length - 1, Math.max(0, z + d))))} />}
    </div>
  );
}

/** Página ampliada: se puede acercar con los botones o con dos dedos, y desplazar */
function Zoom({ src, n, total, title, onClose, onNav }: { src: string; n: number; total: number; title: string; onClose: () => void; onNav: (d: number) => void }) {
  const [scale, setScale] = useState(1);
  useEffect(() => setScale(1), [src]);
  return (
    <div className="carta-overlay z-50 flex flex-col" role="dialog" aria-label={`Página ${n + 1} ampliada`}>
      <div className="flex items-center gap-2 px-3 pb-2 pt-[max(0.6rem,env(safe-area-inset-top))]">
        <p className="min-w-0 flex-1 truncate text-sm text-white/80">{title} · página {n + 1} de {total}</p>
        <button type="button" onClick={() => setScale((s) => Math.max(1, s - 0.5))} disabled={scale <= 1} className="carta-btn" aria-label="Alejar"><Minus className="size-4" /></button>
        <span className="w-12 text-center text-sm tabular-nums">{Math.round(scale * 100)}%</span>
        <button type="button" onClick={() => setScale((s) => Math.min(4, s + 0.5))} disabled={scale >= 4} className="carta-btn" aria-label="Acercar"><Plus className="size-4" /></button>
        <button type="button" onClick={onClose} className="carta-btn" aria-label="Cerrar"><X className="size-4" /></button>
      </div>
      <div className="min-h-0 flex-1 overflow-auto overscroll-contain" onDoubleClick={() => setScale((s) => (s > 1 ? 1 : 2))}>
        <div className="mx-auto" style={{ width: `${scale * 100}%`, maxWidth: scale === 1 ? "min(100%, 900px)" : undefined }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} alt={`${title}, página ${n + 1}`} className="block h-auto w-full bg-white" />
        </div>
      </div>
      <div className="flex items-center justify-center gap-3 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2">
        <button type="button" onClick={() => onNav(-1)} disabled={n === 0} className="carta-btn"><ChevronLeft className="size-4" /> Anterior</button>
        <button type="button" onClick={() => onNav(1)} disabled={n >= total - 1} className="carta-btn">Siguiente <ChevronRight className="size-4" /></button>
      </div>
    </div>
  );
}
