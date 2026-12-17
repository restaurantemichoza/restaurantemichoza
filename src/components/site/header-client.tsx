"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { LockKeyhole, Menu, Phone, X } from "lucide-react";
import { NAV } from "./nav-links";
import { ThemeToggle } from "./theme-toggle";
import { AdminShortcut } from "./admin-shortcut";
import { L } from "./layout-variant";
import { telHref, waHref } from "@/lib/format";
import { WhatsAppIcon } from "@/components/ui/brand-icons";
import { asset } from "@/lib/format";
import { SocialIcons } from "@/components/home/social-follow";
import type { Settings } from "@/lib/types";

export function HeaderClient({ phone, whatsapp, s }: { phone: string | null; whatsapp: string | null; s: Settings }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const overHero = pathname === "/";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);

  const solid = scrolled || !overHero || open;
  const isActive = (href: string, match?: string) => (match ? pathname.startsWith(match) : pathname === href);

  return (
    <>
    <header
      className={`hdr scope-dark sticky top-0 z-40 transition-[background-color,box-shadow,backdrop-filter] duration-500 ${
        solid ? "bg-night/95 shadow-[0_1px_0_color-mix(in_oklab,var(--color-amber)_18%,transparent)] backdrop-blur-xl" : "bg-transparent"
      } ${overHero ? "hdr-over -mb-[4.5rem] sm:-mb-20" : ""} ${solid ? "hdr-solid" : ""}`}
    >
      <div className="hdr-in mx-auto flex h-[4.5rem] max-w-7xl items-center justify-between gap-4 px-4 sm:h-20 sm:px-6 lg:px-8">
        <Link href="/" className="hdr-logo relative z-10 flex shrink-0 items-center" aria-label="Restaurante Mi Choza — inicio">
          <Image src={asset("/brand/logo.webp")} alt="Restaurante Mi Choza" width={680} height={211} priority className="h-11 w-auto sm:h-14" />
        </Link>

        <nav aria-label="Principal" className="hdr-nav hidden lg:block">
          <ul className="flex items-center gap-1">
            {NAV.map((n) => (
              <li key={n.href}>
                <Link
                  href={n.href}
                  className={`relative rounded-full px-4 py-2 font-label text-sm uppercase tracking-[0.14em] transition-colors ${
                    isActive(n.href, n.match) ? "text-amber" : "text-cream/80 hover:text-cream"
                  }`}
                >
                  {n.label}
                  {isActive(n.href, n.match) && <span className="absolute inset-x-4 -bottom-0.5 h-px bg-amber" />}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <L show="lateral">
          <div className="hdr-extra hidden space-y-3 text-sm text-sand/80">
            <p className="font-label text-xs uppercase tracking-[0.25em] text-amber">Abierto 24/7</p>
            <p>Salida a Managua, Juigalpa, Chontales.</p>
          </div>
        </L>
        <div className="hdr-act flex items-center gap-2">
          <span className="hidden items-center sm:flex lg:hidden xl:flex">
            <SocialIcons s={s} className="hdr-soc text-cream/80 hover:text-amber" />
          </span>
          <a href={telHref(phone)} className="hidden items-center gap-2 whitespace-nowrap rounded-full px-3 py-2 text-sm text-cream/80 transition hover:text-amber md:flex lg:hidden xl:flex">
            <Phone className="size-4" /> {phone}
          </a>
          <a
            href={waHref(whatsapp, "Hola, quisiera hacer una reservación en Mi Choza.")}
            target="_blank"
            rel="noopener"
            className="hidden items-center gap-2 rounded-full bg-amber px-5 py-2.5 font-label text-sm uppercase tracking-[0.12em] text-ink shadow-lg shadow-amber/20 transition hover:bg-amber-2 sm:inline-flex"
          >
            <WhatsAppIcon className="size-4" /> Reservar
          </a>
          <AdminShortcut />
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="relative z-10 grid size-11 place-items-center rounded-full border border-cream/15 text-cream lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Cerrar menú" : "Abrir menú"}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

    </header>
      {/* Menú móvil a pantalla completa */}
      <div
        id="mobile-nav"
        className={`scope-dark fixed inset-0 z-30 bg-night wood-lines transition-[opacity,visibility] duration-300 lg:hidden ${
          open ? "visible opacity-100" : "invisible opacity-0"
        }`}
      >
        <nav aria-label="Móvil" className="flex h-dvh flex-col justify-between gap-6 overflow-y-auto px-6 pb-[max(2rem,env(safe-area-inset-bottom))] pt-40">
          <ul className="space-y-1">
            {NAV.map((n, i) => (
              <li key={n.href} style={{ transitionDelay: open ? `${i * 45}ms` : "0ms" }} className={`transition duration-500 ${open ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"}`}>
                <Link href={n.href} className={`block py-2.5 font-display text-4xl ${isActive(n.href, n.match) ? "text-amber" : "text-cream"}`}>
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2 flex items-center justify-center gap-3 pb-1">
              <span className="font-label text-xs uppercase tracking-[0.25em] text-sand/70">Síganos</span>
              <SocialIcons s={s} size="size-5" className="grid size-11 place-items-center rounded-full border border-cream/15 text-cream transition hover:border-amber hover:text-amber" />
            </div>
            <a href={telHref(phone)} className="flex items-center justify-center gap-2 rounded-2xl border border-cream/15 py-4 font-label uppercase tracking-wider">
              <Phone className="size-5" /> Llamar
            </a>
            <a href={waHref(whatsapp)} target="_blank" rel="noopener" className="flex items-center justify-center gap-2 rounded-2xl bg-amber py-4 font-label uppercase tracking-wider text-ink">
              <WhatsAppIcon className="size-5" /> WhatsApp
            </a>
            <Link href="/admin" className="col-span-2 flex items-center justify-center gap-2 py-2 text-sm text-sand/70 hover:text-amber">
              <LockKeyhole className="size-4" /> Acceso administrativo
            </Link>
          </div>
        </nav>
      </div>
    </>
  );
}
