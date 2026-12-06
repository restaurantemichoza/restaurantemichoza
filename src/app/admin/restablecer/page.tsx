"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAdmin } from "@/components/admin/admin-context";
import { Button, Field, inputCls } from "@/components/admin/ui";

/** Página a la que llega el enlace de "¿Olvidó su contraseña?". */
export default function Restablecer() {
  const { sb, session, loading, toast } = useAdmin();
  const router = useRouter();
  const [pw, setPw] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pw.length < 10) return toast("Mínimo 10 caracteres.", "error");
    setBusy(true);
    const { error } = await sb.auth.updateUser({ password: pw });
    setBusy(false);
    if (error) return toast(error.message, "error");
    toast("Contraseña creada. ¡Bienvenido!");
    router.replace("/admin");
  };

  return (
    <div className="grid min-h-dvh place-items-center p-6">
      <form onSubmit={submit} className="w-full max-w-sm space-y-4 rounded-3xl bg-white p-6 shadow-xl">
        <h1 className="text-2xl font-bold">Crear nueva contraseña</h1>
        {!loading && !session ? (
          <p className="text-sm text-stone-600">El enlace expiró o ya fue usado. Vuelva al panel y solicite uno nuevo.</p>
        ) : (
          <>
            <Field label="Nueva contraseña" hint="Mínimo 10 caracteres.">
              <input className={inputCls} type="password" autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} />
            </Field>
            <Button type="submit" loading={busy} className="w-full">Guardar contraseña</Button>
          </>
        )}
      </form>
    </div>
  );
}
