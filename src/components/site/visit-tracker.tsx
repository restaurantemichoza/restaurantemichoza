"use client";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { publicClient } from "@/lib/supabase/public";
import { BASE_PATH } from "@/lib/format";
import { ONLINE_CHANNEL, STAFF_FLAG, detectDevice, visitorId } from "@/lib/visits";

/**
 * Cuenta las visitas del sitio y anuncia "en línea" a quien tiene la página abierta.
 * No cuenta: el personal (navegadores donde se entró al panel), las vistas previas
 * del panel (iframe / ?embed=1) ni los navegadores automáticos.
 */
function shouldTrack() {
  try {
    if (window.top !== window.self) return false;
    if (new URLSearchParams(location.search).has("embed")) return false;
    if (localStorage.getItem(STAFF_FLAG)) return false;
    if (navigator.webdriver && !localStorage.getItem("mz_track_force")) return false;
    return true;
  } catch {
    return false;
  }
}

function cleanPath(p: string) {
  let path = BASE_PATH && p.startsWith(BASE_PATH) ? p.slice(BASE_PATH.length) : p;
  path = path.replace(/\/+$/, "") || "/";
  return path;
}

export function VisitTracker() {
  const pathname = usePathname();
  const ch = useRef<RealtimeChannel | null>(null);
  const meta = useRef<{ device: string; since: string } | null>(null);

  // Registro de la página vista
  useEffect(() => {
    if (!shouldTrack()) return;
    const path = cleanPath(pathname || "/");
    let ref: string | null = null;
    try {
      const h = document.referrer ? new URL(document.referrer).hostname : "";
      ref = h && h !== location.hostname ? h : null;
    } catch {}
    const device = detectDevice();
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone ?? null;
    publicClient()
      .rpc("track_view", { p_visitor: visitorId(), p_path: path, p_referrer: ref, p_device: device, p_tz: tz })
      .then(() => {}, () => {});

    // "En línea ahora": se actualiza la página que está viendo
    meta.current ??= { device, since: new Date().toISOString() };
    if (ch.current) ch.current.track({ path, ...meta.current }).catch(() => {});
  }, [pathname]);

  // Conexión en vivo (una por pestaña)
  useEffect(() => {
    if (!shouldTrack()) return;
    const sb = publicClient();
    const c = sb.channel(ONLINE_CHANNEL, { config: { presence: { key: visitorId() } } });
    ch.current = c;
    c.subscribe((status) => {
      if (status === "SUBSCRIBED") {
        meta.current ??= { device: detectDevice(), since: new Date().toISOString() };
        c.track({ path: cleanPath(location.pathname), ...meta.current }).catch(() => {});
      }
    });
    return () => {
      ch.current = null;
      sb.removeChannel(c);
    };
  }, []);

  return null;
}
