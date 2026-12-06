"use client";
import Image from "next/image";
import { useState } from "react";
import { CircleAlert, LoaderCircle, LogIn, Mail } from "lucide-react";
import { useAdmin } from "./admin-context";
import { inputCls } from "./ui";
import { asset, BASE_PATH } from "@/lib/format";

export function LoginForm() {
  const { sb } = useAdmin();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const { error } = await sb.auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    if (error) setError(/invalid/i.test(error.message) ? "Correo o contraseña incorrectos." : error.message);
  };

  const forgot = async () => {
    if (!email.trim()) return setError("Escriba su correo y vuelva a tocar “¿Olvidó su contraseña?”.");
    setBusy(true);
    const { error } = await sb.auth.resetPasswordForEmail(email.trim(), { redirectTo: `${window.location.origin}${BASE_PATH}/admin/restablecer/` });
    setBusy(false);
    if (error) setError(error.message);
    else setInfo("Le enviamos un correo con un enlace para crear una nueva contraseña.");
  };

  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-[#120a06] lg:block">
        <Image src={`${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/media/hero/terraza-amerrisque.webp`} alt="" fill sizes="50vw" className="object-cover opacity-50" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#120a06] to-transparent" />
        <div className="absolute inset-x-10 bottom-10 text-[#f7efe2]">
          <Image src={asset("/brand/logo-full.webp")} alt="Mi Choza" width={709} height={264} className="h-auto w-72" />
          <p className="mt-4 max-w-sm text-lg text-[#eadbc3]">Administre su menú, promociones, eventos y fotos desde cualquier dispositivo.</p>
        </div>
      </div>
      <div className="flex items-center justify-center p-6">
        <form onSubmit={submit} className="w-full max-w-sm">
          <div className="mb-8 rounded-2xl bg-[#120a06] p-5 lg:hidden"><Image src={asset("/brand/logo.webp")} alt="Mi Choza" width={694} height={183} className="mx-auto h-auto w-60" /></div>
          <h1 className="text-3xl font-bold tracking-tight">Panel administrativo</h1>
          <p className="mt-2 text-stone-500">Ingrese con su cuenta de administrador.</p>
          <div className="mt-8 space-y-4">
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-stone-700">Correo</span>
              <input className={inputCls} type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-stone-700">Contraseña</span>
              <input className={inputCls} type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
            </label>
            {error && <p role="alert" className="flex gap-2 rounded-xl bg-red-50 p-3 text-sm text-red-700"><CircleAlert className="size-4 shrink-0" />{error}</p>}
            {info && <p role="status" className="flex gap-2 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800"><Mail className="size-4 shrink-0" />{info}</p>}
            <button type="submit" disabled={busy} className="flex w-full items-center justify-center gap-2 rounded-xl bg-stone-900 py-3.5 font-semibold text-white transition hover:bg-stone-800 disabled:opacity-60">
              {busy ? <LoaderCircle className="size-5 animate-spin" /> : <LogIn className="size-5" />} Ingresar
            </button>
            <button type="button" onClick={forgot} className="w-full text-center text-sm text-stone-500 underline-offset-4 hover:underline">¿Olvidó su contraseña?</button>
          </div>
        </form>
      </div>
    </div>
  );
}
