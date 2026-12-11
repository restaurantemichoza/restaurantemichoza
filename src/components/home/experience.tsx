"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChefHat, Clock, CreditCard, Fish, MapPin, Mountain, Pause, Play, Volume2, VolumeX } from "lucide-react";
import { asset, mediaUrl, waHref } from "@/lib/format";
import { Eyebrow, SectionHeading, btn } from "@/components/ui/section";
import { WhatsAppIcon } from "@/components/ui/brand-icons";
import type { Settings } from "@/lib/types";

/* ------------------------------------------------------------------ */
/* Video vertical: se reproduce en silencio al entrar en pantalla.     */
/* ------------------------------------------------------------------ */
function PromoVideo() {
  const ref = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !reduce) v.play().catch(() => {});
        else if (!e.isIntersecting) v.pause();
      },
      { threshold: 0.35 },
    );
    io.observe(v);
    return () => io.disconnect();
  }, []);

  const toggle = () => {
    const v = ref.current;
    if (!v) return;
    if (v.paused) v.play().catch(() => {});
    else v.pause();
  };

  return (
    <div className="xp-video reveal relative mx-auto w-full max-w-[17rem] sm:max-w-[22rem]">
      <div className="absolute -inset-6 -z-10 rounded-[3rem] bg-amber/20 blur-3xl" aria-hidden="true" />
      <div className="relative overflow-hidden rounded-[2.2rem] border border-cream/15 bg-night shadow-2xl ring-8 ring-night/40">
        <video
          ref={ref}
          className="block aspect-[9/16] w-full object-cover"
          src={asset("/media/mi-choza.mp4")}
          poster={asset("/media/mi-choza-poster.webp")}
          muted={muted}
          loop
          playsInline
          preload="none"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onClick={toggle}
          aria-label="Video: así se cocina en Mi Choza"
        />
        {!playing && (
          <button type="button" onClick={toggle} className="absolute inset-0 grid place-items-center bg-night/25" aria-label="Reproducir video">
            <span className="grid size-16 place-items-center rounded-full bg-amber text-ink shadow-xl transition hover:scale-105"><Play className="ml-1 size-7 fill-current" /></span>
          </button>
        )}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between bg-gradient-to-t from-night/85 to-transparent p-4 pt-16">
          <span className="font-label text-[0.68rem] uppercase tracking-[0.25em] text-sand/90">Cocina al momento</span>
          <span className="pointer-events-auto flex gap-2">
            {playing && (
              <button type="button" onClick={toggle} className="grid size-10 place-items-center rounded-full bg-night/70 text-cream backdrop-blur hover:text-amber" aria-label="Pausar video">
                <Pause className="size-4" />
              </button>
            )}
            <button type="button" onClick={() => setMuted((m) => !m)} className="grid size-10 place-items-center rounded-full bg-night/70 text-cream backdrop-blur hover:text-amber" aria-label={muted ? "Activar sonido" : "Silenciar"}>
              {muted ? <VolumeX className="size-4" /> : <Volume2 className="size-4" />}
            </button>
          </span>
        </div>
      </div>
    </div>
  );
}

const HIGHLIGHTS = [
  { icon: Mountain, t: "Vista a Amerrisque", en: "Mountain-view terrace", d: "Terraza bajo la pérgola de luces, con las cordilleras de fondo." },
  { icon: Fish, t: "Pesque aquí", en: "Catch your own fish", d: "Usted pesca y nosotros lo cocinamos a su gusto." },
  { icon: ChefHat, t: "Cocina al momento", en: "Cooked to order", d: "Langosta, mariscos y cortes Angus preparados al ordenar." },
  { icon: Clock, t: "Abierto 24/7", en: "Open 24 hours", d: "Desayuno, almuerzo, cena… y antojos de madrugada." },
];

/* ------------------------------------------------------------------ */
/* 1. La experiencia (video + lo que nos hace únicos)                  */
/* ------------------------------------------------------------------ */
export function Experience({ s }: { s: Settings }) {
  return (
    <section className="s-video relative overflow-hidden py-20 sm:py-28">
      <div className="mx-auto grid max-w-7xl items-center gap-14 px-4 sm:px-6 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-20 lg:px-8">
        <PromoVideo />
        <div>
          <SectionHeading
            eyebrow="La experiencia Mi Choza"
            title={<>Del fogón a su mesa, <span className="text-gradient-amber">frente a Amerrisque</span></>}
            intro="Ingredientes frescos, recetas de la casa y una vista que no se olvida. Así se vive un día en Mi Choza."
          />
          <ul className="mt-10 grid gap-4 sm:grid-cols-2">
            {HIGHLIGHTS.map(({ icon: Icon, t, en, d }) => (
              <li key={t} className="xp-card reveal group rounded-3xl border border-cream/10 bg-bark/70 p-5 transition hover:-translate-y-0.5 hover:border-amber/40">
                <span className="grid size-11 place-items-center rounded-2xl bg-amber/15 text-amber transition group-hover:bg-amber group-hover:text-ink"><Icon className="size-5" /></span>
                <h3 className="mt-4 font-display text-xl font-semibold leading-tight">{t}</h3>
                <p className="mt-0.5 font-label text-[0.66rem] uppercase tracking-[0.22em] text-sand/55" lang="en">{en}</p>
                <p className="mt-2 text-sm leading-relaxed text-sand/80">{d}</p>
              </li>
            ))}
          </ul>
          {/* Para visitantes extranjeros */}
          <div className="xp-travel reveal mt-6 rounded-3xl border border-amber/25 bg-amber/[0.07] p-5">
            <p className="font-label text-xs uppercase tracking-[0.25em] text-amber">
              ¿Nos visita? <span className="text-sand/60" lang="en">· Welcome, travelers</span>
            </p>
            <ul className="mt-3 grid gap-x-6 gap-y-2 text-sm text-sand/85 sm:grid-cols-2">
              <li className="flex items-start gap-2"><CreditCard className="mt-0.5 size-4 shrink-0 text-amber" /><span>Aceptamos tarjetas <span className="text-sand/55" lang="en">· Cards accepted</span></span></li>
              <li className="flex items-start gap-2"><Clock className="mt-0.5 size-4 shrink-0 text-amber" /><span>Abierto 24/7 <span className="text-sand/55" lang="en">· Open 24/7</span></span></li>
              <li className="flex items-start gap-2"><MapPin className="mt-0.5 size-4 shrink-0 text-amber" /><span>Salida a Managua, Juigalpa <span className="text-sand/55" lang="en">· Managua highway exit</span></span></li>
              <li className="flex items-start gap-2"><WhatsAppIcon className="mt-0.5 size-4 shrink-0 text-amber" /><a href={waHref(s.whatsapp, "Hola Mi Choza, quisiera hacer una reservación.")} target="_blank" rel="noopener" className="hover:text-amber">Reserve por WhatsApp <span className="text-sand/55" lang="en">· Book on WhatsApp</span></a></li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* 2. Área de pesca                                                    */
/* ------------------------------------------------------------------ */
const STEPS = [
  { n: "01", t: "Lance el anzuelo", d: "Desde nuestra baranda, con el valle de Amerrisque de fondo." },
  { n: "02", t: "Elija la preparación", d: "Frito, en salsa de ajo, a la diabla o en salsa criolla." },
  { n: "03", t: "A la mesa", d: "Servido con tostones y arroz. Se cobra según el peso." },
];

export function Fishing({ s }: { s: Settings }) {
  return (
    <section className="s-pesca scope-dark relative isolate overflow-hidden py-20 sm:py-28">
      <Image src={mediaUrl("venue/2026/area-de-pesca.webp")} alt="" fill sizes="100vw" className="-z-20 object-cover object-[60%_40%]" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-night via-night/92 to-night/55" />
      <div className="mx-auto grid max-w-7xl items-center gap-14 px-4 sm:px-6 lg:grid-cols-2 lg:gap-20 lg:px-8">
        <div className="reveal">
          <Eyebrow>Área de pesca · <span lang="en">Fishing area</span></Eyebrow>
          <h2 className="mt-4 font-display text-4xl leading-[1.05] font-semibold text-balance sm:text-6xl">Pesque su almuerzo, <span className="text-gradient-amber">nosotros lo cocinamos</span></h2>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-sand/85">Una experiencia única en Juigalpa para grandes y pequeños: tome la caña, disfrute la vista y reciba su pescado recién preparado.</p>
          <ol className="mt-10 space-y-5">
            {STEPS.map((st) => (
              <li key={st.n} className="flex gap-5">
                <span className="font-display text-3xl font-semibold leading-none text-amber/90">{st.n}</span>
                <div className="border-l border-amber/30 pl-5">
                  <h3 className="font-display text-xl font-semibold">{st.t}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-sand/80">{st.d}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <Link href="/menu/mi-choza" className={btn.primary}>Ver platos del mar <ArrowRight className="size-4" /></Link>
            <a href={waHref(s.whatsapp, "Hola Mi Choza, quiero visitar el área de pesca.")} target="_blank" rel="noopener" className={btn.ghost}><WhatsAppIcon className="size-4" /> Preguntar por WhatsApp</a>
          </div>
        </div>
        <div className="pesca-collage relative mx-auto h-[30rem] w-full max-w-md sm:h-[36rem]">
          <div className="reveal absolute left-0 top-0 h-[78%] w-[64%] overflow-hidden rounded-[2rem] border border-cream/15 shadow-2xl">
            <Image src={mediaUrl("venue/2026/pesca-pergola.webp")} alt="Pescando en la terraza de Mi Choza" fill sizes="(min-width: 1024px) 22rem, 64vw" className="object-cover" />
          </div>
          <div className="reveal absolute bottom-0 right-0 h-[62%] w-[52%] overflow-hidden rounded-[2rem] border-4 border-night shadow-2xl">
            <Image src={mediaUrl("venue/2026/anzuelo-amerrisque.webp")} alt="Anzuelo con el valle de Amerrisque de fondo" fill sizes="(min-width: 1024px) 18rem, 52vw" className="object-cover" />
          </div>
          <span className="absolute bottom-[40%] left-[52%] -translate-x-1/2 rounded-full bg-amber px-4 py-2 font-label text-xs uppercase tracking-[0.2em] text-ink shadow-xl">Pesque aquí</span>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* 3. Vista panorámica                                                 */
/* ------------------------------------------------------------------ */
export function ViewBand({ s }: { s: Settings }) {
  return (
    <section className="s-vista scope-dark relative isolate flex min-h-[78svh] items-end overflow-hidden">
      <Image src={mediaUrl("venue/2026/terraza-luces.webp")} alt="Terraza de Mi Choza con luces y vista a las cordilleras de Amerrisque" fill sizes="100vw" className="vista-img -z-20 object-cover" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-night via-night/45 to-night/5" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-night/75 via-night/35 to-transparent" />
      <div className="mx-auto w-full max-w-7xl px-4 pb-16 pt-40 sm:px-6 sm:pb-20 lg:px-8">
        <div className="reveal max-w-3xl">
          <Eyebrow>Terraza · Cordilleras de Amerrisque</Eyebrow>
          <p className="mt-4 font-display text-[clamp(2.4rem,6.5vw,5rem)] leading-[1] font-semibold text-balance">La mejor vista de Juigalpa se disfruta en la mesa.</p>
          <p className="mt-4 text-sand/85" lang="en">The best view in Juigalpa — right from your table.</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a href={waHref(s.whatsapp, "Hola Mi Choza, quisiera reservar una mesa en la terraza.")} target="_blank" rel="noopener" className={btn.primary}><WhatsAppIcon className="size-4" /> Reservar en la terraza</a>
            <Link href="/galeria" className={btn.ghost}>Ver fotos del lugar</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
