"use client";
import { useCallback, useEffect, useState } from "react";
import { ChefHat, ClipboardList, KeyRound, Plus, ShieldCheck, Trash2, UserRound, Wallet, Wine } from "lucide-react";
import { useAdmin } from "@/components/admin/admin-context";
import { Badge, Button, Empty, Field, Modal, PageHeader, Spinner, inputCls } from "@/components/admin/ui";
import { ROLE_LABEL, type StaffRole } from "@/lib/orders";

type Staff = { user_id: string; full_name: string | null; email: string | null; role: StaffRole; active: boolean; created_at: string };

const ROLES: { id: Exclude<StaffRole, "owner">; Icon: typeof UserRound; desc: string }[] = [
  { id: "mesero", Icon: ClipboardList, desc: "Comandas: confirma pedidos, atiende llamadas, toma pedidos y cobra." },
  { id: "cocina", Icon: ChefHat, desc: "Solo la pantalla de cocina y los platos agotados." },
  { id: "bar", Icon: Wine, desc: "Solo la pantalla de bar y las bebidas agotadas." },
  { id: "caja", Icon: Wallet, desc: "Caja y comandas: cobra y cierra las mesas." },
  { id: "editor", Icon: UserRound, desc: "Edita menús, fotos, promociones y eventos del sitio." },
  { id: "admin", Icon: ShieldCheck, desc: "Acceso completo, incluido personal y ventas." },
];

const fnUrl = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/personal`;

export default function PersonalPage() {
  const { sb, toast, session } = useAdmin();
  const [list, setList] = useState<Staff[] | null>(null);
  const [draft, setDraft] = useState<{ full_name: string; email: string; password: string; role: Exclude<StaffRole, "owner"> } | null>(null);
  const [pwd, setPwd] = useState<{ user: Staff; password: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const { data, error } = await sb.from("admins").select("*").order("created_at");
    if (error) toast(error.message, "error");
    setList((data as Staff[]) ?? []);
  }, [sb, toast]);
  useEffect(() => { load(); }, [load]);

  const call = async (body: Record<string, unknown>) => {
    const { data } = await sb.auth.getSession();
    const res = await fetch(fnUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${data.session?.access_token ?? ""}`, apikey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY! },
      body: JSON.stringify(body),
    }).catch(() => null);
    if (!res) return { error: "Sin conexión. Intente de nuevo." };
    const json = await res.json().catch(() => ({}));
    return res.ok ? { error: null } : { error: (json as { error?: string }).error ?? "No se pudo completar." };
  };

  const create = async () => {
    if (!draft) return;
    if (!draft.full_name.trim()) return toast("Escriba el nombre.", "error");
    setBusy(true);
    const { error } = await call({ action: "create", ...draft });
    setBusy(false);
    if (error) return toast(error, "error");
    toast(`Cuenta creada para ${draft.full_name}`);
    setDraft(null);
    load();
  };

  const update = async (s: Staff, patch: Partial<Staff>) => {
    const { error } = await sb.from("admins").update(patch).eq("user_id", s.user_id);
    if (error) return toast(error.message, "error");
    toast("Cambios guardados");
    load();
  };

  const remove = async (s: Staff) => {
    if (!confirm(`¿Eliminar la cuenta de ${s.full_name ?? s.email}? Ya no podrá entrar al panel.`)) return;
    const { error } = await call({ action: "delete", user_id: s.user_id });
    if (error) return toast(error, "error");
    toast("Cuenta eliminada");
    load();
  };

  const changePwd = async () => {
    if (!pwd) return;
    setBusy(true);
    const { error } = await call({ action: "password", user_id: pwd.user.user_id, password: pwd.password });
    setBusy(false);
    if (error) return toast(error, "error");
    toast("Contraseña actualizada");
    setPwd(null);
  };

  if (!list) return <Spinner />;

  return (
    <div>
      <PageHeader
        title="Personal"
        description="Cree una cuenta para cada persona o tableta. Cada rol ve solo su pantalla."
        actions={<Button onClick={() => setDraft({ full_name: "", email: "", password: "", role: "mesero" })}><Plus className="size-4" /> Nueva cuenta</Button>}
      />

      <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {ROLES.slice(0, 4).map(({ id, Icon, desc }) => (
          <div key={id} className="flex gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand"><Icon className="size-5" /></span>
            <span><span className="block font-semibold">{ROLE_LABEL[id]}</span><span className="block text-sm text-slate-500">{desc}</span></span>
          </div>
        ))}
        <div className="rounded-2xl bg-mint-50 p-4 text-sm text-teal-900 ring-1 ring-teal-200 sm:col-span-2 lg:col-span-2">
          <b>Consejo para tabletas:</b> cree una cuenta “Cocina” y otra “Bar” (por ejemplo, cocina@michoza.com) e inicie sesión una sola vez en cada tableta. La sesión se mantiene abierta.
        </div>
      </div>

      {list.length === 0 ? (
        <Empty title="Sin personal todavía" />
      ) : (
        <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
          <ul className="divide-y divide-slate-100">
            {list.map((s) => {
              const me = s.user_id === session?.user.id;
              return (
                <li key={s.user_id} className={`flex flex-col gap-3 p-4 sm:flex-row sm:items-center ${s.active ? "" : "opacity-60"}`}>
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <span className="grid size-10 shrink-0 place-items-center rounded-full bg-slate-100 font-bold text-slate-600">{(s.full_name ?? s.email ?? "?").slice(0, 1).toUpperCase()}</span>
                    <div className="min-w-0">
                      <p className="truncate font-semibold">{s.full_name ?? "Sin nombre"} {me && <Badge tone="mint">Usted</Badge>} {!s.active && <Badge tone="red">Desactivada</Badge>}</p>
                      <p className="truncate text-sm text-slate-500">{s.email ?? (me ? session?.user.email : "")}</p>
                    </div>
                  </div>
                  {s.role === "owner" ? (
                    <Badge tone="brand">Dueño</Badge>
                  ) : (
                    <div className="flex flex-wrap items-center gap-2">
                      <select className={`${inputCls} !w-auto !py-2`} value={s.role} onChange={(e) => update(s, { role: e.target.value as StaffRole })} aria-label="Rol">
                        {ROLES.map((r) => <option key={r.id} value={r.id}>{ROLE_LABEL[r.id]}</option>)}
                      </select>
                      <Button variant="secondary" className="!min-h-10" onClick={() => update(s, { active: !s.active })}>{s.active ? "Desactivar" : "Activar"}</Button>
                      <button type="button" title="Cambiar contraseña" onClick={() => setPwd({ user: s, password: "" })} className="grid size-10 place-items-center rounded-xl text-slate-500 hover:bg-slate-100"><KeyRound className="size-4" /></button>
                      <button type="button" title="Eliminar" onClick={() => remove(s)} className="grid size-10 place-items-center rounded-xl text-rose-500 hover:bg-rose-50"><Trash2 className="size-4" /></button>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      )}

      <Modal open={!!draft} onClose={() => setDraft(null)} title="Nueva cuenta del personal" footer={<><Button variant="secondary" onClick={() => setDraft(null)}>Cancelar</Button><Button loading={busy} onClick={create}>Crear cuenta</Button></>}>
        {draft && (
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Nombre *"><input className={inputCls} value={draft.full_name} maxLength={80} onChange={(e) => setDraft({ ...draft, full_name: e.target.value })} placeholder="Ej.: María López o Tableta cocina" /></Field>
              <Field label="Correo para entrar *"><input className={inputCls} type="email" autoComplete="off" value={draft.email} onChange={(e) => setDraft({ ...draft, email: e.target.value })} placeholder="maria@michoza.com" /></Field>
              <Field label="Contraseña *" hint="Mínimo 8 caracteres. Entréguela a la persona." className="sm:col-span-2"><input className={inputCls} type="text" autoComplete="new-password" value={draft.password} onChange={(e) => setDraft({ ...draft, password: e.target.value })} /></Field>
            </div>
            <div>
              <p className="mb-2 text-sm font-medium text-slate-700">Rol</p>
              <div className="grid gap-2 sm:grid-cols-2">
                {ROLES.map(({ id, Icon, desc }) => (
                  <label key={id} className={`flex cursor-pointer gap-3 rounded-xl p-3 ring-1 ${draft.role === id ? "bg-brand-50 ring-brand-200" : "ring-slate-200 hover:bg-slate-50"}`}>
                    <input type="radio" name="role" className="sr-only" checked={draft.role === id} onChange={() => setDraft({ ...draft, role: id })} />
                    <Icon className={`mt-0.5 size-5 shrink-0 ${draft.role === id ? "text-brand" : "text-slate-400"}`} />
                    <span><span className="block text-sm font-semibold">{ROLE_LABEL[id]}</span><span className="block text-xs text-slate-500">{desc}</span></span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>

      <Modal open={!!pwd} onClose={() => setPwd(null)} title={`Contraseña de ${pwd?.user.full_name ?? ""}`} footer={<><Button variant="secondary" onClick={() => setPwd(null)}>Cancelar</Button><Button loading={busy} onClick={changePwd}>Guardar</Button></>}>
        {pwd && <Field label="Nueva contraseña" hint="Mínimo 8 caracteres."><input className={inputCls} type="text" autoComplete="new-password" value={pwd.password} onChange={(e) => setPwd({ ...pwd, password: e.target.value })} /></Field>}
      </Modal>
    </div>
  );
}
