"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** Redirección para sitios estáticos (GitHub Pages no tiene redirecciones del servidor). */
export function RedirectTo({ href }: { href: string }) {
  const router = useRouter();
  useEffect(() => router.replace(href), [router, href]);
  return (
    <p className="mx-auto max-w-xl px-4 py-24 text-center text-sand/80">
      Redirigiendo… <Link href={href} className="text-amber underline">Continuar</Link>
    </p>
  );
}
