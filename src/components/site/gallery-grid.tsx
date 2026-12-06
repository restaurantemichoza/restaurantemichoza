"use client";
import Image from "next/image";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import type { GalleryImage } from "@/lib/types";

const TABS = [
  { id: "todas", label: "Todas" },
  { id: "platos", label: "Platos" },
  { id: "ambiente", label: "Espacios" },
  { id: "eventos", label: "Eventos" },
] as const;

export function GalleryGrid({ images }: { images: GalleryImage[] }) {
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("todas");
  const [open, setOpen] = useState<number | null>(null);
  const list = useMemo(() => (tab === "todas" ? images : images.filter((i) => i.category === tab)), [images, tab]);

  const move = useCallback((d: number) => setOpen((o) => (o === null ? o : (o + d + list.length) % list.length)), [list.length]);

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") move(1);
      if (e.key === "ArrowLeft") move(-1);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open, move]);

  // Gestos táctiles en el visor
  const [touchX, setTouchX] = useState<number | null>(null);

  return (
    <section className="mx-auto max-w-7xl px-4 pb-24 sm:px-6 lg:px-8">
      <div role="tablist" aria-label="Filtrar galería" className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4">
        {TABS.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`shrink-0 rounded-full border px-5 py-2.5 font-label text-sm uppercase tracking-[0.12em] transition ${tab === t.id ? "border-amber bg-amber text-ink" : "border-cream/20 text-cream/85 hover:border-amber"}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="mt-8 columns-2 gap-3 sm:gap-4 md:columns-3 lg:columns-4">
        {list.map((g, i) => (
          <button key={g.id} type="button" onClick={() => setOpen(i)} className="group relative mb-3 block w-full overflow-hidden rounded-2xl sm:mb-4" aria-label={`Ampliar: ${g.caption ?? "foto"}`}>
            <Image src={g.image} alt={g.caption ?? "Mi Choza"} width={600} height={600} sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw" className="h-auto w-full object-cover transition duration-700 group-hover:scale-[1.03]" />
            {g.caption && (
              <span className="scope-dark absolute inset-x-0 bottom-0 bg-gradient-to-t from-night/85 to-transparent p-3 pt-10 text-left text-sm opacity-0 transition group-hover:opacity-100">{g.caption}</span>
            )}
          </button>
        ))}
      </div>

      {open !== null && list[open] && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={list[open].caption ?? "Foto"}
          className="scope-dark fixed inset-0 z-[70] flex items-center justify-center bg-night/96 p-4 backdrop-blur"
          onClick={() => setOpen(null)}
          onTouchStart={(e) => setTouchX(e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchX === null) return;
            const dx = e.changedTouches[0].clientX - touchX;
            if (Math.abs(dx) > 50) move(dx < 0 ? 1 : -1);
            setTouchX(null);
          }}
        >
          <div className="relative h-[80dvh] w-full max-w-5xl" onClick={(e) => e.stopPropagation()}>
            <Image src={list[open].image} alt={list[open].caption ?? ""} fill sizes="100vw" className="object-contain" />
          </div>
          {list[open].caption && <p className="absolute inset-x-0 bottom-6 text-center text-sand">{list[open].caption}</p>}
          <button className="absolute right-4 top-4 grid size-12 place-items-center rounded-full bg-cream/10" aria-label="Cerrar" onClick={() => setOpen(null)}><X /></button>
          <button className="absolute left-2 top-1/2 hidden size-12 -translate-y-1/2 place-items-center rounded-full bg-cream/10 sm:grid" aria-label="Anterior" onClick={(e) => { e.stopPropagation(); move(-1); }}><ChevronLeft /></button>
          <button className="absolute right-2 top-1/2 hidden size-12 -translate-y-1/2 place-items-center rounded-full bg-cream/10 sm:grid" aria-label="Siguiente" onClick={(e) => { e.stopPropagation(); move(1); }}><ChevronRight /></button>
        </div>
      )}
    </section>
  );
}
