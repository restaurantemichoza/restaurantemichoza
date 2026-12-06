"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { LayoutDashboard } from "lucide-react";
import { browserClient } from "@/lib/supabase/browser";

/** Si el administrador ya inició sesión en este dispositivo, muestra un botón directo al panel en el encabezado. */
export function AdminShortcut() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    let alive = true;
    browserClient()
      .auth.getSession()
      .then(({ data }) => alive && setShow(!!data.session));
    return () => {
      alive = false;
    };
  }, []);
  if (!show) return null;
  return (
    <Link
      href="/admin"
      aria-label="Panel administrativo"
      title="Panel administrativo"
      className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-amber/50 px-3 text-sm text-amber transition hover:bg-amber hover:text-ink xl:px-4"
    >
      <LayoutDashboard className="size-5" /> <span className="hidden xl:inline">Panel</span>
    </Link>
  );
}
