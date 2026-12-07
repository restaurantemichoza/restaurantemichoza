"use client";
import Image from "next/image";
import Link from "next/link";
import { BookOpen, Clock, MapPin, Phone, Star } from "lucide-react";
import { formatPrice, telHref, waHref, mediaUrl } from "@/lib/format";
import { Eyebrow, btn } from "@/components/ui/section";
import { WhatsAppIcon } from "@/components/ui/brand-icons";
import { HeroSlides } from "@/components/site/hero-slides";
import type { Menu, Settings } from "@/lib/types";
import type { FeaturedItem } from "@/lib/queries";

/**
 * Portadas alternativas de la página de inicio, una por estructura.
 * Todas usan los mismos datos (textos del panel, fotos de portada, platos estrella).
 */
export type HeroProps = { s: Settings; menus: Menu[]; images: string[]; featured: FeaturedItem[]; extra: string[] };

const menuHref = (menus: Menu[]) => `/menu/${menus[0]?.slug ?? "mi-choza"}`;
const reserve = (s: Settings) => waHref(s.whatsapp, "Hola Mi Choza, quisiera hacer una reservación.");

function Actions({ s, menus, center = false, menuLabel = "Ver el menú" }: { s: Settings; menus: Menu[]; center?: boolean; menuLabel?: string }) {
  return (
    <div className={`mt-9 flex flex-col gap-3 sm:flex-row ${center ? "sm:justify-center" : ""}`}>
      <Link href={menuHref(menus)} className={btn.primary}>
        <BookOpen className="size-4" /> {menuLabel}
      </Link>
      <a href={reserve(s)} target="_blank" rel="noopener" className={btn.ghost}>
        <WhatsAppIcon className="size-4" /> Reservar por WhatsApp
      </a>
    </div>
  );
}

/** Ornamento centrado: ── ✦ TEXTO ✦ ── */
export function Ornament({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <p className={`flex items-center justify-center gap-3 font-label text-[0.7rem] uppercase tracking-[0.35em] text-amber sm:gap-4 sm:text-xs ${className}`}>
      <span className="h-px w-8 bg-gradient-to-r from-transparent to-amber sm:w-14" />
      <span aria-hidden="true">✦</span>
      <span>{children}</span>
      <span aria-hidden="true">✦</span>
      <span className="h-px w-8 bg-gradient-to-l from-transparent to-amber sm:w-14" />
    </p>
  );
}

/* ---------------- Alta cocina: todo centrado sobre la foto ---------------- */
export function HeroCentrado({ s, menus, images }: HeroProps) {
  return (
    <section className="scope-dark s-hero relative isolate flex min-h-[100svh] flex-col overflow-hidden">
      <HeroSlides images={images} overlay="center" dots={false} />
      <div className="relative z-10 mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center px-5 pb-12 pt-32 text-center sm:pt-40 lg:pt-40">
        <Ornament className="animate-fade-up [animation-delay:.2s]">Juigalpa · Chontales<span className="hidden sm:inline"> · {s.founded_year ?? 1992}</span></Ornament>
        <h1 className="mt-7 animate-fade-up font-display text-[clamp(2.6rem,7.4vw,6.2rem)] leading-[1.02] font-medium tracking-tight text-balance [animation-delay:.35s]">
          {s.hero_title}
        </h1>
        <span className="mt-8 flex animate-fade-up items-center gap-3 [animation-delay:.45s]" aria-hidden="true">
          <span className="h-px w-16 bg-amber/70" />
          <span className="size-2 rotate-45 border border-amber" />
          <span className="h-px w-16 bg-amber/70" />
        </span>
        <p className="mt-7 max-w-2xl animate-fade-up text-lg leading-relaxed text-pretty text-sand/90 [animation-delay:.5s] sm:text-xl">{s.hero_subtitle}</p>
        <div className="w-full animate-fade-up [animation-delay:.65s] sm:w-auto">
          <Actions s={s} menus={menus} center menuLabel="Ver la carta" />
        </div>
      </div>
      <div className="relative z-10 border-t border-cream/15 bg-night/45 backdrop-blur-md">
        <ul className="mx-auto grid max-w-5xl divide-cream/15 px-4 text-center text-sm text-sand/90 sm:grid-cols-3 sm:divide-x">
          <li className="flex items-center justify-center gap-2 py-3.5 sm:py-5"><Clock className="size-4 text-amber" />{s.hours_summary}</li>
          <li className="hidden items-center justify-center gap-2 py-5 sm:flex"><MapPin className="size-4 text-amber" />Salida a Managua, Juigalpa</li>
          <li className="hidden sm:block"><a href={telHref(s.phone)} className="flex items-center justify-center gap-2 py-5 hover:text-amber"><Phone className="size-4 text-amber" />{s.phone}</a></li>
        </ul>
      </div>
    </section>
  );
}

/* ---------------- Revista: dividida en dos ---------------- */
export function HeroDividido({ s, menus, images, featured }: HeroProps) {
  const star = featured[0];
  return (
    <section className="s-hero relative overflow-hidden bg-night">
      <div className="pointer-events-none absolute -right-40 -top-40 size-[36rem] rounded-full bg-amber/10 blur-3xl" aria-hidden="true" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 pb-20 pt-8 sm:px-6 sm:pt-12 lg:min-h-[calc(100svh-5rem)] lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:px-8 lg:py-14">
        <div className="order-2 lg:order-1">
          <Eyebrow className="animate-fade-up [animation-delay:.2s]">Juigalpa, Chontales · Desde {s.founded_year ?? 1992}</Eyebrow>
          <h1 className="mt-5 animate-fade-up font-display text-[clamp(2.5rem,6vw,5.4rem)] leading-[0.98] font-semibold tracking-tight text-balance [animation-delay:.35s]">{s.hero_title}</h1>
          <p className="mt-6 max-w-xl animate-fade-up text-lg leading-relaxed text-pretty text-sand/85 [animation-delay:.5s]">{s.hero_subtitle}</p>
          <div className="animate-fade-up [animation-delay:.65s]">
            <Actions s={s} menus={menus} />
          </div>
          <dl className="mt-12 grid max-w-lg animate-fade-up grid-cols-3 border-y border-cream/15 [animation-delay:.8s]">
            {[
              ["24/7", "Abierto"],
              [String(s.founded_year ?? 1992), "Desde"],
              [String(menus.length || 3), "Menús"],
            ].map(([v, l], i) => (
              <div key={l} className={`py-4 ${i ? "border-l border-cream/15 pl-4 sm:pl-6" : ""}`}>
                <dd className="font-display text-3xl font-semibold text-amber sm:text-4xl">{v}</dd>
                <dt className="mt-1 font-label text-[0.68rem] uppercase tracking-[0.2em] text-sand/70">{l}</dt>
              </div>
            ))}
          </dl>
        </div>

        <div className="relative order-1 mb-8 lg:order-2 lg:mb-0">
          <div className="absolute -right-3 -top-3 hidden h-full w-full rounded-[2rem] border-2 border-amber/40 sm:block" aria-hidden="true" />
          <div className="scope-dark relative aspect-[4/3] overflow-hidden rounded-[2rem] shadow-2xl sm:aspect-[5/4] lg:aspect-[4/5] lg:max-h-[76svh] lg:w-full">
            <HeroSlides images={images} overlay="soft" dots={false} />
            <span className="absolute right-4 top-4 z-10 rounded-full bg-amber px-4 py-2 font-label text-xs uppercase tracking-[0.18em] text-ink shadow-lg">Abierto 24/7</span>
          </div>
          {star && (
            <Link
              href={`/menu/${star.menu_slug}#plato-${star.id}`}
              className="absolute -bottom-8 left-3 z-10 flex max-w-[19rem] items-center gap-3 rounded-2xl border border-cream/10 bg-night/95 p-3 pr-5 shadow-2xl backdrop-blur transition hover:-translate-y-1 sm:-left-6"
            >
              <span className="relative size-16 shrink-0 overflow-hidden rounded-xl">
                <Image src={mediaUrl(star.image)} alt={star.name} fill sizes="64px" className="object-cover" />
              </span>
              <span className="min-w-0">
                <span className="flex items-center gap-1 font-label text-[0.65rem] uppercase tracking-[0.2em] text-amber"><Star className="size-3 fill-current" /> Plato estrella</span>
                <span className="mt-0.5 block truncate font-display text-lg font-semibold leading-tight">{star.name}</span>
                <span className="font-label text-sm text-amber">{formatPrice(star.price, star.price_label)}</span>
              </span>
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}

/* ---------------- Mosaico: título centrado + collage ---------------- */
export function HeroMosaico({ s, menus, images, extra }: HeroProps) {
  const pics = [...images, ...extra].filter((v, i, a) => a.indexOf(v) === i);
  const p = (i: number) => pics[i % pics.length];
  const tile = "relative overflow-hidden rounded-3xl";
  return (
    <section className="s-hero relative overflow-hidden bg-night pb-16 pt-12 sm:pb-20 sm:pt-16">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-[radial-gradient(60%_100%_at_50%_0%,color-mix(in_oklab,var(--color-amber)_16%,transparent),transparent)]" aria-hidden="true" />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <p className="inline-flex animate-fade-up items-center gap-2 rounded-full border border-amber/30 bg-amber/10 px-4 py-1.5 font-label text-xs uppercase tracking-[0.25em] text-amber [animation-delay:.2s]">
            <span className="size-1.5 rounded-full bg-amber" /> Juigalpa · Desde {s.founded_year ?? 1992}
          </p>
          <h1 className="mt-6 animate-fade-up font-display text-[clamp(2.4rem,6.4vw,5.2rem)] leading-[1] font-semibold tracking-tight text-balance [animation-delay:.35s]">{s.hero_title}</h1>
          <p className="mx-auto mt-5 max-w-2xl animate-fade-up text-lg leading-relaxed text-pretty text-sand/85 [animation-delay:.5s]">{s.hero_subtitle}</p>
          <div className="animate-fade-up [animation-delay:.65s]">
            <Actions s={s} menus={menus} center />
          </div>
        </div>

        <div className="mt-12 grid animate-fade-up auto-rows-[8.5rem] grid-cols-2 gap-3 [animation-delay:.8s] sm:auto-rows-[11rem] sm:gap-4 md:grid-cols-4 lg:auto-rows-[13.5rem]">
          <div className={`${tile} scope-dark col-span-2 row-span-2`}>
            <HeroSlides images={images} overlay="soft" dots={false} />
            <span className="absolute bottom-4 left-4 z-10 rounded-full bg-night/70 px-3 py-1.5 text-xs text-cream backdrop-blur">Frente a las cordilleras de Amerrisque</span>
          </div>
          <div className={`${tile} md:row-span-2`}>
            <Image src={p(1)} alt="" fill sizes="(min-width: 768px) 25vw, 50vw" className="object-cover transition duration-700 hover:scale-105" />
          </div>
          <div className={`${tile} flex flex-col justify-between bg-amber p-5 text-ink`}>
            <Clock className="size-6" />
            <div>
              <p className="font-display text-4xl font-bold leading-none sm:text-5xl">24/7</p>
              <p className="mt-1 text-sm font-medium opacity-80">Abierto todos los días</p>
            </div>
          </div>
          <div className={tile}>
            <Image src={p(2)} alt="" fill sizes="(min-width: 768px) 25vw, 50vw" className="object-cover transition duration-700 hover:scale-105" />
          </div>
          <a href={telHref(s.phone)} className={`${tile} scope-dark flex flex-col justify-between bg-bark p-5 md:hidden`}>
            <Phone className="size-6 text-amber" />
            <div>
              <p className="font-display text-2xl font-semibold">{s.phone}</p>
              <p className="mt-1 text-sm text-sand/75">Llámenos</p>
            </div>
          </a>
        </div>
      </div>
    </section>
  );
}

/* ---------------- Cartel: afiche con letras gigantes ---------------- */
export function HeroCartel({ s, menus, images }: HeroProps) {
  const words = (s.hero_title ?? "").split(/\s+/).filter(Boolean);
  const cut = Math.max(1, words.length - 2);
  return (
    <section className="scope-dark grain s-hero relative isolate overflow-hidden bg-night pb-16 pt-28 sm:pb-20 sm:pt-32 lg:min-h-[100svh] lg:pt-36">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(50%_60%_at_85%_30%,color-mix(in_oklab,var(--color-ember)_35%,transparent),transparent),radial-gradient(45%_55%_at_5%_90%,color-mix(in_oklab,var(--color-amber)_22%,transparent),transparent)]" aria-hidden="true" />
      <div className="mx-auto grid max-w-7xl items-center gap-14 px-4 sm:px-6 lg:grid-cols-[1.35fr_1fr] lg:px-8">
        <div>
          <p className="inline-block -rotate-2 animate-fade-up rounded-md bg-ember px-3 py-1.5 font-label text-sm uppercase tracking-[0.2em] text-cream shadow-lg [animation-delay:.2s]">
            Juigalpa · Chontales
          </p>
          <h1 className="mt-6 animate-fade-up font-label text-[clamp(3.1rem,9.6vw,8.4rem)] leading-[0.88] font-bold uppercase tracking-[-0.01em] text-balance [animation-delay:.35s]">
            {words.slice(0, cut).join(" ")} <span className="text-amber">{words.slice(cut).join(" ")}</span>
          </h1>
          <p className="mt-7 max-w-xl animate-fade-up text-lg leading-relaxed text-sand/90 [animation-delay:.5s]">{s.hero_subtitle}</p>
          <div className="animate-fade-up [animation-delay:.65s]">
            <Actions s={s} menus={menus} />
          </div>
        </div>
        <div className="relative mx-auto w-full max-w-[22rem] animate-fade-up [animation-delay:.5s] sm:max-w-md">
          <div className="relative aspect-[4/5] rotate-[3deg] overflow-hidden rounded-[2rem] border-4 border-amber shadow-[14px_14px_0_var(--color-ember)]">
            <HeroSlides images={images} overlay="soft" dots={false} />
          </div>
          <svg viewBox="0 0 200 200" className="spin-slow absolute -left-6 -top-8 size-28 drop-shadow-xl sm:-left-10 sm:size-36" aria-hidden="true">
            <circle cx="100" cy="100" r="98" fill="var(--color-amber)" />
            <defs><path id="cartel-c" d="M100,100 m-70,0 a70,70 0 1,1 140,0 a70,70 0 1,1 -140,0" /></defs>
            <text fill="var(--color-ink)" fontSize="19" fontWeight="700" letterSpacing="4" style={{ fontFamily: "var(--font-label)" }}>
              <textPath href="#cartel-c">ABIERTO 24/7 • SABOR CHONTALEÑO •</textPath>
            </text>
            <text x="100" y="114" textAnchor="middle" fontSize="40" fill="var(--color-ink)">★</text>
          </svg>
          <span className="absolute -bottom-5 -right-1 -rotate-6 rounded-xl bg-cream px-5 py-3 text-center font-label uppercase leading-none text-night shadow-xl sm:-right-6">
            <span className="block text-[0.65rem] tracking-[0.25em]">Desde</span>
            <span className="block text-3xl font-bold">{s.founded_year ?? 1992}</span>
          </span>
        </div>
      </div>
    </section>
  );
}

/* ---------------- Enmarcada: foto con marco redondeado y tarjeta de vidrio ---------------- */
export function HeroMarco({ s, menus, images }: HeroProps) {
  return (
    <section className="s-hero bg-night px-2 pb-2 pt-[5rem] sm:px-3 sm:pb-3 sm:pt-[5.75rem]">
      <div className="scope-dark relative isolate flex min-h-[calc(100svh-5.5rem)] flex-col justify-end overflow-hidden rounded-[1.75rem] sm:min-h-[calc(100svh-6.5rem)] sm:rounded-[2.5rem]">
        <HeroSlides images={images} overlay="soft" dots={false} />
        <div className="relative z-10 grid gap-4 p-2.5 sm:p-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end lg:p-8">
          <div className="max-w-2xl animate-fade-up rounded-[1.5rem] border border-cream/15 bg-night/55 p-6 shadow-2xl backdrop-blur-xl [animation-delay:.3s] sm:rounded-[2rem] sm:p-10">
            <Eyebrow>Juigalpa, Chontales · Desde {s.founded_year ?? 1992}</Eyebrow>
            <h1 className="mt-4 font-display text-[clamp(2.2rem,5.4vw,4.6rem)] leading-[1] font-semibold tracking-tight text-balance">{s.hero_title}</h1>
            <p className="mt-5 text-base leading-relaxed text-pretty text-sand/90 sm:text-lg">{s.hero_subtitle}</p>
            <Actions s={s} menus={menus} />
          </div>
          <ul className="hidden animate-fade-up gap-3 [animation-delay:.6s] lg:grid">
            {[
              [Clock, s.hours_summary, null],
              [MapPin, "Salida a Managua, Juigalpa", s.maps_url],
              [Phone, s.phone, telHref(s.phone)],
            ].map(([Icon, label, href], i) => {
              const I = Icon as typeof Clock;
              const inner = (
                <>
                  <span className="grid size-10 place-items-center rounded-full bg-amber text-ink"><I className="size-4" /></span>
                  <span className="pr-2 text-sm text-cream">{label as string}</span>
                </>
              );
              return (
                <li key={i}>
                  {href ? (
                    <a href={href as string} target={i === 1 ? "_blank" : undefined} rel="noopener" className="flex items-center gap-3 rounded-full border border-cream/15 bg-night/55 p-1.5 backdrop-blur-xl transition hover:border-amber">{inner}</a>
                  ) : (
                    <div className="flex items-center gap-3 rounded-full border border-cream/15 bg-night/55 p-1.5 backdrop-blur-xl">{inner}</div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
