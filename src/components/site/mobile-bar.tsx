"use client";
import Link from "next/link";
import { BookOpen, MapPin, Phone } from "lucide-react";
import { useSite } from "@/lib/live";
import { telHref, waHref } from "@/lib/format";
import { WhatsAppIcon } from "@/components/ui/brand-icons";

/** Barra de acciones fija en celulares: lo que el cliente necesita a un toque. */
export function MobileBar() {
  const { settings: s, menus } = useSite();
  const item = "flex flex-1 flex-col items-center justify-center gap-1 py-2 text-[0.68rem] font-medium tracking-wide";
  return (
    <nav
      aria-label="Acciones rápidas"
      className="mobile-bar scope-dark fixed inset-x-0 bottom-0 z-40 border-t border-amber/15 bg-night/92 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden"
    >
      <div className="flex">
        <a href={telHref(s.phone)} className={item}>
          <Phone className="size-5 text-amber" /> Llamar
        </a>
        <a href={waHref(s.whatsapp, "Hola Mi Choza, quisiera información.")} target="_blank" rel="noopener" className={item}>
          <WhatsAppIcon className="size-5 text-[#25d366]" /> WhatsApp
        </a>
        <Link href={`/menu/${menus[0]?.slug ?? "mi-choza"}`} className={item}>
          <BookOpen className="size-5 text-amber" /> Menú
        </Link>
        <a href={s.maps_url ?? "#"} target="_blank" rel="noopener" className={item}>
          <MapPin className="size-5 text-amber" /> Cómo llegar
        </a>
      </div>
    </nav>
  );
}
