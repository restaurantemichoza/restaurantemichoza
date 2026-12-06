import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { getSettings } from "@/lib/data";
import { waHref } from "@/lib/format";
import { WhatsAppIcon } from "@/components/ui/brand-icons";
import { HeaderClient } from "./header-client";
import { NAV } from "./nav-links";

/** Versión estática del encabezado (se muestra mientras se resuelve la URL en rutas dinámicas). */
function HeaderFallback({ whatsapp }: { whatsapp: string | null }) {
  return (
    <header className="scope-dark sticky top-0 z-40 bg-night/95 shadow-[0_1px_0_rgb(231_164_60/0.15)] backdrop-blur-xl">
      <div className="mx-auto flex h-[4.5rem] max-w-7xl items-center justify-between gap-4 px-4 sm:h-20 sm:px-6 lg:px-8">
        <Link href="/" aria-label="Restaurante Mi Choza — inicio"><Image src="/brand/logo.webp" alt="Restaurante Mi Choza" width={694} height={183} priority className="h-10 w-auto sm:h-12" /></Link>
        <nav aria-label="Principal" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {NAV.map((n) => <li key={n.href}><Link href={n.href} className="rounded-full px-4 py-2 font-label text-sm uppercase tracking-[0.14em] text-cream/80">{n.label}</Link></li>)}
          </ul>
        </nav>
        <a href={waHref(whatsapp)} className="hidden items-center gap-2 rounded-full bg-amber px-5 py-2.5 font-label text-sm uppercase tracking-[0.12em] text-ink sm:inline-flex"><WhatsAppIcon className="size-4" /> Reservar</a>
        <span className="w-24 lg:hidden" />
      </div>
    </header>
  );
}

export async function Header() {
  const s = await getSettings();
  return (
    <>
      {s.announcement_active && s.announcement ? (
        <div className="scope-dark relative z-50 bg-ember text-center font-label text-[0.7rem] uppercase tracking-[0.2em] text-cream sm:text-xs">
          <p className="mx-auto max-w-7xl px-4 py-2">{s.announcement}</p>
        </div>
      ) : null}
      <Suspense fallback={<HeaderFallback whatsapp={s.whatsapp} />}>
        <HeaderClient phone={s.phone} whatsapp={s.whatsapp} />
      </Suspense>
    </>
  );
}
