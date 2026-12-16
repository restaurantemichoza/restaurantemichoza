"use client";
import { useSite } from "@/lib/live";
import { HeaderClient } from "./header-client";

export function Header() {
  const { settings: s } = useSite();
  return (
    <>
      {s.announcement_active && s.announcement ? (
        <div className="scope-dark relative z-50 bg-ember text-center font-label text-[0.7rem] uppercase tracking-[0.2em] text-cream sm:text-xs">
          <p className="mx-auto max-w-7xl px-4 py-2">{s.announcement}</p>
        </div>
      ) : null}
      <HeaderClient phone={s.phone} whatsapp={s.whatsapp} s={s} />
    </>
  );
}
