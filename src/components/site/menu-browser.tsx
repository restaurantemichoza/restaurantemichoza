"use client";
import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { Search, X } from "lucide-react";
import type { MenuCategory } from "@/lib/types";
import { formatPrice, mediaUrl, slugify } from "@/lib/format";

const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export function MenuBrowser({ categories }: { categories: MenuCategory[] }) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState<string | undefined>(categories[0]?.id);
  const chipsRef = useRef<HTMLDivElement>(null);

  const filtered = useMemo(() => {
    const q = norm(query.trim());
    if (!q) return categories;
    return categories
      .map((c) => ({ ...c, menu_items: c.menu_items.filter((i) => norm(`${i.name} ${i.description ?? ""} ${c.name}`).includes(q)) }))
      .filter((c) => c.menu_items.length > 0);
  }, [categories, query]);

  // Resalta la categoría visible mientras se hace scroll
  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => {
        const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (vis) setActive(vis.target.getAttribute("data-cat") ?? undefined);
      },
      { rootMargin: "-140px 0px -60% 0px" },
    );
    document.querySelectorAll("[data-cat]").forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, [filtered]);

  useEffect(() => {
    const chip = chipsRef.current?.querySelector<HTMLElement>(`[data-chip="${active}"]`);
    chip?.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
  }, [active]);

  return (
    <>
      <div className="sticky-under sticky top-[4.5rem] z-30 border-y border-amber/10 bg-night/90 backdrop-blur-xl sm:top-20">
        <div className="mx-auto max-w-5xl px-4 py-3 sm:px-6">
          <label className="relative block">
            <span className="sr-only">Buscar en el menú</span>
            <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-sand/50" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar plato o bebida…"
              className="w-full rounded-full border border-cream/15 bg-bark py-3 pl-11 pr-11 text-base text-cream placeholder:text-sand/45 focus:border-amber focus:outline-none"
            />
            {query && (
              <button type="button" onClick={() => setQuery("")} className="absolute right-3 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-full bg-cream/10" aria-label="Limpiar búsqueda">
                <X className="size-4" />
              </button>
            )}
          </label>
          <div ref={chipsRef} className="no-scrollbar -mx-4 mt-3 flex gap-2 overflow-x-auto px-4">
            {filtered.map((c) => (
              <a
                key={c.id}
                data-chip={c.id}
                href={`#${slugify(c.name)}`}
                className={`shrink-0 rounded-full px-4 py-1.5 text-sm transition ${active === c.id ? "bg-amber text-ink" : "bg-cream/8 text-sand/85 hover:bg-cream/15"}`}
              >
                {c.name}
              </a>
            ))}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
        {filtered.length === 0 && (
          <p className="rounded-3xl border border-cream/10 bg-bark p-10 text-center text-sand/75">
            No encontramos “{query}”. Pruebe con otra palabra o pregúntenos por WhatsApp.
          </p>
        )}
        <div className="space-y-16">
          {filtered.map((c) => (
            <section key={c.id} id={slugify(c.name)} data-cat={c.id} className="scroll-mt-48">
              <div className="flex items-end gap-4">
                <h2 className="font-display text-3xl font-semibold sm:text-4xl">{c.name}</h2>
                <span className="mb-3 h-px flex-1 bg-gradient-to-r from-amber/50 to-transparent" />
              </div>
              {c.note && <p className="mt-2 text-sm text-sand/70">{c.note}</p>}
              <ul className="menu-items mt-6 grid gap-x-10 gap-y-2 md:grid-cols-2">
                {c.menu_items.map((i) => {
                  const price = formatPrice(i.price, i.price_label);
                  return (
                    <li key={i.id} id={`plato-${i.id}`} className={`menu-item group flex scroll-mt-48 gap-4 rounded-2xl p-3 transition hover:bg-cream/[0.04] ${i.is_available ? "" : "opacity-55"}`}>
                      {i.image && (
                        <div className="menu-thumb relative size-20 shrink-0 overflow-hidden rounded-xl sm:size-24">
                          <Image src={mediaUrl(i.image)} alt={i.name} fill sizes="96px" className="object-cover" />
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline gap-2">
                          <h3 className="font-semibold leading-snug text-cream">
                            {i.name}
                            {i.is_featured && <span className="ml-2 align-middle text-[0.65rem] font-label uppercase tracking-widest text-amber">★ Recomendado</span>}
                          </h3>
                          <span className="mb-1 hidden min-w-4 flex-1 border-b border-dotted border-cream/20 sm:block" />
                          {price && <span className="shrink-0 font-label text-base text-amber">{price}</span>}
                        </div>
                        {i.description && <p className="mt-1 text-sm leading-relaxed text-sand/70">{i.description}</p>}
                        {!i.is_available && <span className="mt-2 inline-block rounded-full bg-ember/20 px-2.5 py-0.5 text-xs text-ember">Agotado por hoy</span>}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </>
  );
}
