"use client";
import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { CircleAlert, Delete, Eye, EyeOff, KeyRound, LoaderCircle, LogIn, Mail, MonitorSmartphone } from "lucide-react";
import { useAdmin } from "./admin-context";
import { inputCls } from "./ui";
import { asset, BASE_PATH } from "@/lib/format";
import { forgetDevice, getDevice, registerThisDevice, staffFn, type Device } from "@/lib/pos";
import { ORDERS_ENABLED } from "@/lib/features";

export function LoginForm() {
  const [device, setDevice] = useState<Device | null>(null);
  const [mode, setMode] = useState<"pin" | "email" | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    const d = getDevice();
    setDevice(d);
    setMode(d ? "pin" : "email");
    if (!d) return;
    // Si el administrador quitó este equipo, se vuelve al correo
    staffFn({ action: "device_check", device_id: d.device_id, secret: d.secret }).then((r) => {
      if (r.status === 403) {
        forgetDevice();
        setDevice(null);
        setMode("email");
        setNotice("Este equipo ya no está autorizado para entrar con PIN. Un administrador debe activarlo de nuevo.");
      }
    });
  }, []);

  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-slate-900 lg:block">
        <Image src={`${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/media/hero/terraza-amerrisque.webp`} alt="" fill sizes="50vw" className="object-cover opacity-50" />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900 to-transparent" />
        <div className="absolute inset-x-10 bottom-10 text-white">
          <Image src={asset("/brand/logo-full.webp")} alt="Mi Choza" width={760} height={297} className="h-auto w-72" />
          <p className="mt-4 max-w-sm text-lg text-slate-200">{ORDERS_ENABLED ? "Pedidos, cocina, caja y sitio web en un solo lugar." : "Administre su sitio web: menú, promociones, eventos y fotos."}</p>
        </div>
      </div>
      <div className="flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <div className="mb-8 rounded-2xl bg-slate-900 p-5 lg:hidden"><Image src={asset("/brand/logo.webp")} alt="Mi Choza" width={680} height={211} className="mx-auto h-auto w-60" /></div>
          {mode === null ? (
            <LoaderCircle className="mx-auto size-8 animate-spin text-brand" />
          ) : mode === "pin" && device ? (
            <PinPad device={device} onEmail={() => setMode("email")} onDeviceLost={(msg) => { forgetDevice(); setDevice(null); setMode("email"); setNotice(msg); }} />
          ) : (
            <EmailForm notice={notice} hasDevice={!!device} onPin={device ? () => setMode("pin") : undefined} />
          )}
        </div>
      </div>
    </div>
  );
}

function PinPad({ device, onEmail, onDeviceLost }: { device: Device; onEmail: () => void; onDeviceLost: (msg: string) => void }) {
  const { sb } = useAdmin();
  const [pin, setPin] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [shake, setShake] = useState(false);

  const submit = useCallback(
    async (value: string) => {
      setBusy(true);
      setError(null);
      const r = await staffFn({ action: "pin_login", device_id: device.device_id, secret: device.secret, pin: value });
      if (r.ok && r.data.access_token) {
        const { error } = await sb.auth.setSession({ access_token: String(r.data.access_token), refresh_token: String(r.data.refresh_token) });
        if (!error) return; // El panel se abre solo
        setError(error.message);
      } else if (r.status === 403 && r.data.device === false) {
        return onDeviceLost(String(r.data.error));
      } else {
        setError(String(r.data.error ?? "No se pudo entrar."));
      }
      setBusy(false);
      setPin("");
      setShake(true);
      setTimeout(() => setShake(false), 450);
    },
    [device, sb, onDeviceLost],
  );

  const press = useCallback(
    (k: string) => {
      if (busy) return;
      setError(null);
      if (k === "del") return setPin(pin.slice(0, -1));
      if (pin.length >= 4) return;
      const next = pin + k;
      setPin(next);
      if (next.length === 4) {
        setBusy(true);
        setTimeout(() => submit(next), 120);
      }
    },
    [busy, pin, submit],
  );

  // Teclado físico
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (/^[0-9]$/.test(e.key)) press(e.key);
      else if (e.key === "Backspace") press("del");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [press]);

  return (
    <div className="text-center">
      <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-brand-50 text-brand"><KeyRound className="size-7" /></span>
      <h1 className="mt-4 text-3xl font-bold tracking-tight">Ingrese su PIN</h1>
      <p className="mt-1 flex items-center justify-center gap-1.5 text-sm text-slate-500"><MonitorSmartphone className="size-4" /> {device.name}</p>

      <div className={`mt-8 flex justify-center gap-4 ${shake ? "animate-[shake_0.4s]" : ""}`} aria-label={`${pin.length} de 4 dígitos`}>
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className={`size-4 rounded-full transition ${i < pin.length ? "scale-110 bg-slate-900" : "bg-slate-200"}`} />
        ))}
      </div>
      <p role="alert" className="mt-4 min-h-5 text-sm font-medium text-rose-600">{busy ? <LoaderCircle className="mx-auto size-5 animate-spin text-slate-400" /> : error}</p>

      <div className="mx-auto mt-4 grid max-w-[18rem] grid-cols-3 gap-3">
        {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((k) => (
          <Key key={k} onClick={() => press(k)}>{k}</Key>
        ))}
        <span />
        <Key onClick={() => press("0")}>0</Key>
        <button type="button" onClick={() => press("del")} aria-label="Borrar" className="grid h-16 place-items-center rounded-2xl text-slate-500 active:bg-slate-100">
          <Delete className="size-6" />
        </button>
      </div>

      <button type="button" onClick={onEmail} className="mt-8 text-sm text-slate-500 underline-offset-4 hover:underline">Entrar con correo y contraseña</button>
      <style>{`@keyframes shake{0%,100%{transform:translateX(0)}20%,60%{transform:translateX(-8px)}40%,80%{transform:translateX(8px)}}`}</style>
    </div>
  );
}

function Key({ children, onClick }: { children: React.ReactNode; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="h-16 rounded-2xl bg-white text-2xl font-semibold text-slate-900 shadow-sm ring-1 ring-slate-200 transition active:scale-95 active:bg-slate-100">
      {children}
    </button>
  );
}

function EmailForm({ notice, hasDevice, onPin }: { notice: string | null; hasDevice: boolean; onPin?: () => void }) {
  const { sb } = useAdmin();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [activate, setActivate] = useState(ORDERS_ENABLED && !hasDevice);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    // El celular a veces agrega espacios o mayúsculas: se limpian antes de enviar
    const { data, error } = await sb.auth.signInWithPassword({ email: email.trim().toLowerCase(), password: password.trim() });
    setBusy(false);
    if (error) return setError(/invalid/i.test(error.message) ? "Correo o contraseña incorrectos. Toque el ojo 👁 para ver lo que escribió y revise mayúsculas y minúsculas." : error.message);
    // Solo el dueño o un administrador puede activar el equipo; para los demás no pasa nada
    if (activate && data.session) await registerThisDevice(data.session.access_token);
  };

  const forgot = async () => {
    if (!email.trim()) return setError("Escriba su correo y vuelva a tocar “¿Olvidó su contraseña?”.");
    setBusy(true);
    const { error } = await sb.auth.resetPasswordForEmail(email.trim().toLowerCase(), { redirectTo: `${window.location.origin}${BASE_PATH}/admin/restablecer/` });
    setBusy(false);
    if (error) setError(error.message);
    else setInfo("Le enviamos un correo con un enlace para crear una nueva contraseña.");
  };

  return (
    <form onSubmit={submit}>
      <h1 className="text-3xl font-bold tracking-tight">Panel administrativo</h1>
      <p className="mt-2 text-slate-500">Ingrese con su correo de dueño o administrador.</p>
      {notice && <p className="mt-4 flex gap-2 rounded-xl bg-amber-50 p-3 text-sm text-amber-800"><CircleAlert className="size-4 shrink-0" />{notice}</p>}
      <div className="mt-8 space-y-4">
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-slate-700">Correo</span>
          <input className={inputCls} type="email" inputMode="email" autoComplete="username" autoCapitalize="none" autoCorrect="off" spellCheck={false} required value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-slate-700">Contraseña</span>
          <div className="relative">
            <input className={`${inputCls} pr-12`} type={showPw ? "text" : "password"} autoComplete="current-password" autoCapitalize="none" autoCorrect="off" spellCheck={false} required value={password} onChange={(e) => setPassword(e.target.value)} />
            <button type="button" onClick={() => setShowPw((v) => !v)} aria-label={showPw ? "Ocultar contraseña" : "Mostrar contraseña"} className="absolute inset-y-0 right-0 grid w-12 place-items-center text-slate-500 hover:text-slate-900">
              {showPw ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
            </button>
          </div>
        </label>
        {ORDERS_ENABLED && !hasDevice && (
          <label className="flex cursor-pointer gap-3 rounded-xl bg-slate-50 p-3 ring-1 ring-slate-200">
            <input type="checkbox" className="mt-0.5 size-4 accent-[var(--color-brand)]" checked={activate} onChange={(e) => setActivate(e.target.checked)} />
            <span className="text-sm">
              <span className="block font-semibold text-slate-800">Activar este equipo para entrar con PIN</span>
              <span className="block text-slate-500">Desde aquí el personal podrá entrar solo con su PIN de 4 números.</span>
            </span>
          </label>
        )}
        {error && <p role="alert" className="flex gap-2 rounded-xl bg-red-50 p-3 text-sm text-red-700"><CircleAlert className="size-4 shrink-0" />{error}</p>}
        {info && <p role="status" className="flex gap-2 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800"><Mail className="size-4 shrink-0" />{info}</p>}
        <button type="submit" disabled={busy} className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 py-3.5 font-semibold text-white transition hover:bg-slate-800 disabled:opacity-60">
          {busy ? <LoaderCircle className="size-5 animate-spin" /> : <LogIn className="size-5" />} Ingresar
        </button>
        <button type="button" onClick={forgot} className="w-full text-center text-sm text-slate-500 underline-offset-4 hover:underline">¿Olvidó su contraseña?</button>
        {onPin && <button type="button" onClick={onPin} className="w-full text-center text-sm font-semibold text-brand-700 underline-offset-4 hover:underline">Entrar con PIN</button>}
      </div>
    </form>
  );
}
