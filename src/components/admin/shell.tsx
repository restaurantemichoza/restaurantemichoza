"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  BarChart3, BookOpen, CalendarDays, ChefHat, CircleAlert, CircleCheck, ClipboardList, ExternalLink, Images, Inbox, KeyRound, LayoutDashboard,
  LineChart, Music2, LoaderCircle, LogOut, MapPinned, Menu as MenuIcon, Palette, QrCode, Settings, Tag, Users, Wallet, Wine, X,
} from "lucide-react";
import { AdminProvider, useAdmin } from "./admin-context";
import { LoginForm } from "./login-form";
import { Button } from "./ui";
import { asset } from "@/lib/format";
import { ROLE_LABEL, type StaffRole } from "@/lib/orders";
import { getDevice, isPinOnlyEmail, type Module } from "@/lib/pos";
import { ORDERS_ENABLED } from "@/lib/features";
import { STAFF_FLAG } from "@/lib/visits";

/** module: pantalla operativa que se habilita por persona; roles: acceso fijo por rol */
type NavItem = { href: string; label: string; Icon: typeof Inbox; roles: StaffRole[]; module?: Module };

const MANAGERS: StaffRole[] = ["owner", "admin"];
const CONTENT: StaffRole[] = ["owner", "admin", "editor"];

const ALL_NAV_GROUPS: { title: string; items: NavItem[] }[] = [
  {
    title: "Pedidos en vivo",
    items: [
      { href: "/admin/comandas", label: "Comandas", Icon: ClipboardList, roles: MANAGERS, module: "comandas" },
      { href: "/admin/cocina", label: "Cocina", Icon: ChefHat, roles: MANAGERS, module: "cocina" },
      { href: "/admin/bar", label: "Bar", Icon: Wine, roles: MANAGERS, module: "bar" },
      { href: "/admin/caja", label: "Caja", Icon: Wallet, roles: MANAGERS, module: "caja" },
    ],
  },
  {
    title: "Gestión",
    items: [
      { href: "/admin/mesas", label: "Mesas y códigos QR", Icon: QrCode, roles: MANAGERS },
      { href: "/admin/ventas", label: "Ventas", Icon: BarChart3, roles: MANAGERS },
      { href: "/admin/personal", label: "Personal", Icon: Users, roles: MANAGERS },
    ],
  },
  {
    title: "Sitio web",
    items: [
      { href: "/admin", label: "Inicio", Icon: LayoutDashboard, roles: CONTENT },
      { href: "/admin/estadisticas", label: "Estadísticas", Icon: LineChart, roles: CONTENT },
      { href: "/admin/mensajes", label: "Mensajes", Icon: Inbox, roles: CONTENT },
      { href: "/admin/menus", label: "Menús y platos", Icon: BookOpen, roles: CONTENT },
      { href: "/admin/cartas", label: "Cartas del QR", Icon: QrCode, roles: CONTENT },
      { href: "/admin/musica", label: "Música", Icon: Music2, roles: CONTENT },
      { href: "/admin/promociones", label: "Promociones", Icon: Tag, roles: CONTENT },
      { href: "/admin/eventos", label: "Eventos", Icon: CalendarDays, roles: CONTENT },
      { href: "/admin/areas", label: "Espacios", Icon: MapPinned, roles: CONTENT },
      { href: "/admin/galeria", label: "Galería", Icon: Images, roles: CONTENT },
      { href: "/admin/apariencia", label: "Apariencia", Icon: Palette, roles: CONTENT },
      { href: "/admin/ajustes", label: "Información del sitio", Icon: Settings, roles: CONTENT },
    ],
  },
  {
    title: "",
    items: [{ href: "/admin/cuenta", label: "Mi cuenta", Icon: KeyRound, roles: ["owner", "admin", "editor", "mesero", "cocina", "bar", "caja"] }],
  },
];

/** Sin pedidos en mesa, el panel muestra solo la administración del sitio web */
const ORDER_GROUPS = ["Pedidos en vivo", "Gestión"];
export const NAV_GROUPS = ORDERS_ENABLED ? ALL_NAV_GROUPS : ALL_NAV_GROUPS.filter((g) => !ORDER_GROUPS.includes(g.title));

/** Compatibilidad con código anterior */
export const ADMIN_NAV = NAV_GROUPS.flatMap((g) => g.items);

/** Pantalla de inicio según rol y módulos */
export function homeFor(role: StaffRole, modules: Module[]) {
  if (CONTENT.includes(role)) return "/admin";
  const first = ["comandas", "caja", "cocina", "bar"].find((m) => modules.includes(m as Module));
  return first ? `/admin/${first}` : "/admin/cuenta";
}

/** Pantallas a pantalla completa (tabletas de cocina y bar) */
const FULLSCREEN = ["/admin/cocina", "/admin/bar"];

const clean = (p: string) => (p.length > 1 ? p.replace(/\/+$/, "") : p);

function Toasts() {
  const { toasts } = useAdmin();
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-4 z-[60] flex flex-col items-center gap-2 px-4">
      {toasts.map((t) => (
        <div key={t.id} className={`pointer-events-auto flex max-w-md items-center gap-2 rounded-2xl px-4 py-3 text-sm font-medium shadow-xl ${t.kind === "ok" ? "bg-slate-900 text-white" : "bg-rose-600 text-white"}`}>
          {t.kind === "ok" ? <CircleCheck className="size-5 shrink-0 text-emerald-400" /> : <CircleAlert className="size-5 shrink-0" />}
          {t.text}
        </div>
      ))}
    </div>
  );
}

function Logo({ className = "" }: { className?: string }) {
  return (
    <div className={`rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 p-4 ${className}`}>
      <Image src={asset("/brand/logo.webp")} alt="Mi Choza" width={680} height={211} className="h-auto w-full" />
    </div>
  );
}

function Gate({ children }: { children: React.ReactNode }) {
  const { session, role, modules, staffName, loading, sb } = useAdmin();
  const pathname = clean(usePathname());
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const allowed = (href: string) =>
    !!role && ADMIN_NAV.some((n) => n.href === href && (n.module ? modules.includes(n.module) : n.roles.includes(role)));
  const home = role ? homeFor(role, modules) : "/admin";
  const [pinDevice, setPinDevice] = useState(false);
  // Se revisa también al navegar: el equipo se activa justo después de iniciar sesión
  useEffect(() => setPinDevice(!!getDevice()), [session, pathname]);
  // Este navegador es del personal: sus visitas al sitio no se cuentan en Estadísticas
  useEffect(() => {
    if (session) try { localStorage.setItem(STAFF_FLAG, "1"); } catch {}
  }, [session]);
  // Cierra solo en este equipo (otras tabletas con la misma cuenta siguen abiertas)
  const signOut = () => sb.auth.signOut({ scope: "local" });
  const current = ADMIN_NAV.filter((n) => (n.href === "/admin" ? pathname === "/admin" : pathname.startsWith(n.href))).sort((a, b) => b.href.length - a.href.length)[0];
  const canSee = !current || allowed(current.href);

  // El personal entra directo a su pantalla. Si la tableta quedó en una pantalla
  // de otra persona (p. ej. "Personal" del dueño), al entrar con PIN se le lleva a la suya.
  useEffect(() => {
    if (role && ((pathname === "/admin" && !allowed("/admin")) || !canSee)) router.replace(home);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [role, pathname, canSee]);

  if (pathname === "/admin/restablecer") return <>{children}</>;
  if (loading) return <div className="grid min-h-dvh place-items-center"><LoaderCircle className="size-8 animate-spin text-brand" /></div>;
  if (!session) return <LoginForm />;
  if (!role)
    return (
      <div className="grid min-h-dvh place-items-center p-6 text-center">
        <div>
          <p className="text-lg font-semibold">Esta cuenta no tiene acceso al panel.</p>
          <Button className="mt-4" onClick={signOut}>Cerrar sesión</Button>
        </div>
      </div>
    );

  const denied = (
    <div className="grid min-h-[60dvh] place-items-center text-center">
      <div>
        <p className="text-lg font-semibold">Esta sección no está habilitada para su usuario ({ROLE_LABEL[role]}).</p>
        <Link href={home} className="mt-4 inline-flex min-h-10 items-center rounded-xl bg-slate-900 px-4 text-sm font-semibold text-white">Ir a mi pantalla</Link>
      </div>
    </div>
  );

  if (FULLSCREEN.includes(pathname)) return <>{canSee ? children : denied}</>;

  const isActive = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));
  const groups = NAV_GROUPS.map((g) => ({ ...g, items: g.items.filter((i) => allowed(i.href)) })).filter((g) => g.items.length);

  const nav = (
    <nav className="flex flex-1 flex-col gap-5 overflow-y-auto">
      {groups.map((g, gi) => (
        <div key={gi}>
          {g.title && <p className="mb-1.5 px-3 text-xs font-semibold text-slate-400">{g.title}</p>}
          <div className="flex flex-col gap-0.5">
            {g.items.map(({ href, label, Icon }) => (
              <Link key={href} href={href} onClick={() => setOpen(false)} className={`flex items-center gap-3 rounded-xl px-3 py-2 text-[15px] font-medium transition ${isActive(href) ? "bg-brand-50 text-brand-700" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"}`}>
                <Icon className={`size-[18px] ${isActive(href) ? "text-brand" : ""}`} /> {label}
              </Link>
            ))}
          </div>
        </div>
      ))}
      <div className="mt-auto space-y-0.5 border-t border-slate-200 pt-3">
        <a href={asset("/")} target="_blank" className="flex items-center gap-3 rounded-xl px-3 py-2 text-[15px] font-medium text-slate-600 hover:bg-slate-100"><ExternalLink className="size-[18px]" /> Ver sitio web</a>
        <button type="button" onClick={signOut} className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-[15px] font-medium text-slate-600 hover:bg-slate-100"><LogOut className="size-[18px]" /> {pinDevice ? "Cambiar de usuario" : "Cerrar sesión"}</button>
      </div>
    </nav>
  );

  return (
    <div className="min-h-dvh lg:pl-72 print:!pl-0">
      {/* Barra superior móvil */}
      <header className="sticky top-0 z-30 flex h-16 print:hidden items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur lg:hidden">
        <button type="button" onClick={() => setOpen(true)} className="grid size-10 place-items-center rounded-xl hover:bg-slate-100" aria-label="Abrir menú"><MenuIcon className="size-6" /></button>
        <span className="font-bold">Panel Mi Choza</span>
        <a href={asset("/")} target="_blank" className="grid size-10 place-items-center rounded-xl hover:bg-slate-100" aria-label="Ver sitio"><ExternalLink className="size-5" /></a>
      </header>

      {/* Lateral escritorio */}
      <aside className="fixed inset-y-0 left-0 hidden w-72 print:!hidden flex-col border-r border-slate-200 bg-white p-5 lg:flex">
        <Logo className="mb-6" />
        {nav}
        <div className="mt-4 rounded-xl bg-slate-50 px-3 py-2">
          <p className="truncate text-xs font-medium text-slate-700">{staffName ?? (isPinOnlyEmail(session.user.email) ? "Personal" : session.user.email)}</p>
          <p className="text-xs text-slate-400">{ROLE_LABEL[role]}</p>
        </div>
      </aside>

      {/* Lateral móvil */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-slate-950/40" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 flex w-[82vw] max-w-xs flex-col bg-white p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-2xl">
            <div className="mb-6 flex items-center gap-3">
              <Logo className="flex-1 !p-3" />
              <button type="button" onClick={() => setOpen(false)} className="grid size-10 place-items-center rounded-xl hover:bg-slate-100" aria-label="Cerrar menú"><X className="size-5" /></button>
            </div>
            {nav}
          </aside>
        </div>
      )}

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10 lg:px-10 print:max-w-none print:p-0">{canSee ? children : denied}</main>
    </div>
  );
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  return (
    <AdminProvider>
      <div className="min-h-dvh bg-[#f6f7fb] font-sans text-slate-900 [color-scheme:light]">
        <Gate>{children}</Gate>
        <Toasts />
      </div>
    </AdminProvider>
  );
}
