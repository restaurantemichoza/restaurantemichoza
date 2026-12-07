"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  BookOpen, CalendarDays, CircleAlert, CircleCheck, ExternalLink, Images, Inbox, KeyRound, LayoutDashboard, LoaderCircle, LogOut, MapPinned, Menu as MenuIcon, Palette, Settings, Tag, X,
} from "lucide-react";
import { AdminProvider, useAdmin } from "./admin-context";
import { LoginForm } from "./login-form";
import { Button } from "./ui";
import { asset } from "@/lib/format";

export const ADMIN_NAV = [
  { href: "/admin", label: "Inicio", Icon: LayoutDashboard },
  { href: "/admin/mensajes", label: "Mensajes", Icon: Inbox },
  { href: "/admin/menus", label: "Menús y platos", Icon: BookOpen },
  { href: "/admin/promociones", label: "Promociones", Icon: Tag },
  { href: "/admin/eventos", label: "Eventos", Icon: CalendarDays },
  { href: "/admin/areas", label: "Espacios", Icon: MapPinned },
  { href: "/admin/galeria", label: "Galería", Icon: Images },
  { href: "/admin/apariencia", label: "Apariencia", Icon: Palette },
  { href: "/admin/ajustes", label: "Información del sitio", Icon: Settings },
  { href: "/admin/cuenta", label: "Mi cuenta", Icon: KeyRound },
];

function Toasts() {
  const { toasts } = useAdmin();
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-4 z-[60] flex flex-col items-center gap-2 px-4">
      {toasts.map((t) => (
        <div key={t.id} className={`pointer-events-auto flex max-w-md items-center gap-2 rounded-2xl px-4 py-3 text-sm font-medium shadow-xl ${t.kind === "ok" ? "bg-stone-900 text-white" : "bg-red-600 text-white"}`}>
          {t.kind === "ok" ? <CircleCheck className="size-5 shrink-0 text-emerald-400" /> : <CircleAlert className="size-5 shrink-0" />}
          {t.text}
        </div>
      ))}
    </div>
  );
}

function Gate({ children }: { children: React.ReactNode }) {
  const { session, isAdmin, loading, sb } = useAdmin();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  if (pathname === "/admin/restablecer") return <>{children}</>;
  if (loading) return <div className="grid min-h-dvh place-items-center"><LoaderCircle className="size-8 animate-spin text-amber-600" /></div>;
  if (!session) return <LoginForm />;
  if (!isAdmin)
    return (
      <div className="grid min-h-dvh place-items-center p-6 text-center">
        <div>
          <p className="text-lg font-semibold">Esta cuenta no tiene acceso al panel.</p>
          <Button className="mt-4" onClick={() => sb.auth.signOut()}>Cerrar sesión</Button>
        </div>
      </div>
    );

  const isActive = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));

  const nav = (
    <nav className="flex flex-1 flex-col gap-1">
      {ADMIN_NAV.map(({ href, label, Icon }) => (
        <Link key={href} href={href} onClick={() => setOpen(false)} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] font-medium transition ${isActive(href) ? "bg-amber-100 text-amber-900" : "text-stone-600 hover:bg-stone-100 hover:text-stone-900"}`}>
          <Icon className="size-5" /> {label}
        </Link>
      ))}
      <div className="mt-auto space-y-1 border-t border-stone-200 pt-3">
        <a href="/" target="_blank" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] font-medium text-stone-600 hover:bg-stone-100"><ExternalLink className="size-5" /> Ver sitio web</a>
        <button type="button" onClick={() => sb.auth.signOut()} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] font-medium text-stone-600 hover:bg-stone-100"><LogOut className="size-5" /> Cerrar sesión</button>
      </div>
    </nav>
  );

  return (
    <div className="min-h-dvh lg:pl-72">
      {/* Barra superior móvil */}
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-stone-200 bg-white/90 px-4 backdrop-blur lg:hidden">
        <button type="button" onClick={() => setOpen(true)} className="grid size-10 place-items-center rounded-xl hover:bg-stone-100" aria-label="Abrir menú"><MenuIcon className="size-6" /></button>
        <span className="font-bold">Panel Mi Choza</span>
        <a href="/" target="_blank" className="grid size-10 place-items-center rounded-xl hover:bg-stone-100" aria-label="Ver sitio"><ExternalLink className="size-5" /></a>
      </header>

      {/* Lateral escritorio */}
      <aside className="fixed inset-y-0 left-0 hidden w-72 flex-col border-r border-stone-200 bg-white p-5 lg:flex">
        <div className="mb-6 rounded-2xl bg-[#120a06] p-4"><Image src={asset("/brand/logo.webp")} alt="Mi Choza" width={694} height={183} className="h-auto w-full" /></div>
        {nav}
        <p className="mt-4 truncate text-xs text-stone-400">{session.user.email}</p>
      </aside>

      {/* Lateral móvil */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-stone-950/40" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 flex w-[82vw] max-w-xs flex-col bg-white p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-2xl">
            <div className="mb-6 flex items-center gap-3">
              <div className="flex-1 rounded-2xl bg-[#120a06] p-3"><Image src={asset("/brand/logo.webp")} alt="Mi Choza" width={694} height={183} className="h-auto w-full" /></div>
              <button type="button" onClick={() => setOpen(false)} className="grid size-10 place-items-center rounded-xl hover:bg-stone-100" aria-label="Cerrar menú"><X className="size-5" /></button>
            </div>
            {nav}
          </aside>
        </div>
      )}

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10 lg:px-10">{children}</main>
    </div>
  );
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  return (
    <AdminProvider>
      <div className="min-h-dvh bg-[#f6f2eb] font-sans text-stone-900 [color-scheme:light]">
        <Gate>{children}</Gate>
        <Toasts />
      </div>
    </AdminProvider>
  );
}
