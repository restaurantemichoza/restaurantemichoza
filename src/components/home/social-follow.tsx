"use client";
import { ArrowUpRight } from "lucide-react";
import { FacebookIcon, InstagramIcon, TikTokIcon } from "@/components/ui/brand-icons";
import { SectionHeading } from "@/components/ui/section";
import type { Settings } from "@/lib/types";

/** Usuario visible a partir del enlace: "/michozarestaurant" o "@restaurantemichoza" */
export function socialHandle(url: string) {
  try {
    const path = new URL(url).pathname.replace(/\/+$/, "").split("/").filter(Boolean).pop() ?? "";
    return path.startsWith("@") ? path : `/${path}`;
  } catch {
    return url;
  }
}

type Net = { id: string; url: string; name: string; Icon: typeof FacebookIcon; cta: string; hint: string; cls: string };

export function socialNetworks(s: Settings): Net[] {
  return [
    s.facebook_url && { id: "fb", url: s.facebook_url, name: "Facebook", Icon: FacebookIcon, cta: "Seguir en Facebook", hint: "Promociones, eventos y fotos del día", cls: "soc-fb" },
    s.tiktok_url && { id: "tt", url: s.tiktok_url, name: "TikTok", Icon: TikTokIcon, cta: "Seguir en TikTok", hint: "Videos de la cocina y del ambiente", cls: "soc-tt" },
    s.instagram_url && { id: "ig", url: s.instagram_url, name: "Instagram", Icon: InstagramIcon, cta: "Seguir en Instagram", hint: "Nuestros platos más fotogénicos", cls: "soc-ig" },
  ].filter(Boolean) as Net[];
}

/** Sección de inicio: invita a seguir las redes del restaurante */
export function SocialFollow({ s }: { s: Settings }) {
  const nets = socialNetworks(s);
  if (!nets.length) return null;
  return (
    <section className="s-social relative overflow-hidden py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Síganos · Follow us"
          title={<>Sea el primero en enterarse <span className="text-gradient-amber">de lo nuevo</span></>}
          intro="Promociones del día, eventos, música en vivo y lo que sale de nuestra cocina: todo lo publicamos primero en nuestras redes."
        />
        <div className={`mt-12 grid gap-5 ${nets.length > 1 ? "md:grid-cols-2" : ""} ${nets.length > 2 ? "lg:grid-cols-3" : ""}`}>
          {nets.map(({ id, url, name, Icon, cta, hint, cls }) => (
            <a key={id} href={url} target="_blank" rel="noopener" aria-label={`${cta} (${socialHandle(url)})`}
              className={`soc-card reveal group relative isolate flex items-center gap-4 overflow-hidden rounded-[1.75rem] p-5 sm:gap-5 text-white shadow-xl transition duration-300 hover:-translate-y-1 hover:shadow-2xl sm:p-7 ${cls}`}>
              <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-white/15 ring-1 ring-white/25 backdrop-blur sm:size-20">
                <Icon className="size-8 sm:size-10" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-label text-xs uppercase tracking-[0.25em] text-white/75">{name}</span>
                <span className="mt-1 block font-display text-lg font-semibold leading-tight [overflow-wrap:anywhere] sm:text-2xl xl:text-[1.7rem]">{socialHandle(url)}</span>
                <span className="mt-1 block text-sm text-white/80">{hint}</span>
              </span>
              <span className="hidden shrink-0 items-center gap-1.5 rounded-full bg-white px-5 py-2.5 font-label text-sm uppercase tracking-[0.12em] text-black transition group-hover:gap-2.5 sm:inline-flex">
                Seguir <ArrowUpRight className="size-4" />
              </span>
              <ArrowUpRight className="size-6 shrink-0 sm:hidden" />
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Íconos pequeños para el encabezado y el menú móvil */
export function SocialIcons({ s, className = "", size = "size-4" }: { s: Settings; className?: string; size?: string }) {
  return (
    <>
      {socialNetworks(s).map(({ id, url, Icon, cta }) => (
        <a key={id} href={url} target="_blank" rel="noopener" aria-label={cta} title={cta} className={className}>
          <Icon className={size} />
        </a>
      ))}
    </>
  );
}
