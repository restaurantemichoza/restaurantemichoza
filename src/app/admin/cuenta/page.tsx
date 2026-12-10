"use client";
import { useState } from "react";
import { useAdmin } from "@/components/admin/admin-context";
import { Button, Field, PageHeader, inputCls } from "@/components/admin/ui";

export default function CuentaAdmin() {
  const { sb, session, toast } = useAdmin();
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [busy, setBusy] = useState(false);

  const change = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pw.length < 10) return toast("La contraseña debe tener al menos 10 caracteres.", "error");
    if (pw !== pw2) return toast("Las contraseñas no coinciden.", "error");
    setBusy(true);
    const { error } = await sb.auth.updateUser({ password: pw });
    setBusy(false);
    if (error) return toast(error.message, "error");
    setPw("");
    setPw2("");
    toast("Contraseña actualizada");
  };

  return (
    <div className="max-w-xl">
      <PageHeader title="Mi cuenta" description={`Sesión iniciada como ${session?.user.email}`} />
      <form onSubmit={change} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="font-semibold">Cambiar contraseña</h2>
        <Field label="Nueva contraseña" hint="Mínimo 10 caracteres. Use letras, números y símbolos.">
          <input className={inputCls} type="password" autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} />
        </Field>
        <Field label="Repita la nueva contraseña">
          <input className={inputCls} type="password" autoComplete="new-password" value={pw2} onChange={(e) => setPw2(e.target.value)} />
        </Field>
        <Button type="submit" loading={busy}>Actualizar contraseña</Button>
      </form>
    </div>
  );
}
