import Link from "next/link";
import { btn } from "@/components/ui/section";

export default function NotFound() {
  return (
    <section className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-4 py-24 text-center">
      <p className="font-label text-sm uppercase tracking-[0.3em] text-amber">Error 404</p>
      <h1 className="mt-4 font-display text-5xl font-semibold">Esta página no está en el menú</h1>
      <p className="mt-4 text-sand/75">Puede que el enlace haya cambiado. Le invitamos a volver al inicio.</p>
      <Link href="/" className={`${btn.primary} mt-8`}>Volver al inicio</Link>
    </section>
  );
}
