"use client";
import { useCallback, useEffect, useState } from "react";
import {
  ChefHat, ClipboardList, KeyRound, Lock, MonitorSmartphone, Plus, RefreshCw, ShieldCheck, Trash2, UserRound, Wallet, Wine,
} from "lucide-react";
import { useAdmin } from "@/components/admin/admin-context";
import { Badge, Button, Empty, Field, Modal, PageHeader, Spinner, inputCls } from "@/components/admin/ui";
import { ROLE_LABEL, type StaffRole } from "@/lib/orders";
import { DEFAULT_MODULES, MODULES, effectiveModules, forgetDevice, getDevice, registerThisDevice, staffFn, type Device, type Module } from "@/lib/pos";

type Staff = { user_id: string; full_name: string | null; email: string | null; role: StaffRole; active: boolean; created_at: string; modules: string[] | null; has_pin: boolean };
type PosDevice = { id: string; name: string; active: boolean; last_used_at: string | null; last_user: string | null; created_at: string };
type EditableRole = Exclude<StaffRole, "owner">;

const ROLES: { id: EditableRole; Icon: typeof UserRound; desc: string }[] = [
  { id: "mesero", Icon: ClipboardList, desc: "Comandas y caja: confirma pedidos, atiende mesas, toma pedidos y cobra." },
  { id: "cocina", Icon: ChefHat, desc: "Solo la pantalla de cocina y los platos agotados." },
  { id: "bar", Icon: Wine, desc: "Solo la pantalla de bar y las bebidas agotadas." },
  { id: "caja", Icon: Wallet, desc: "Caja y comandas: cobra y cierra las mesas." },
  { id: "editor", Icon: UserRound, desc: "Edita el sitio web: menús, fotos, promociones y eventos." },
  { id: "admin", Icon: ShieldCheck, desc: "Acceso a todo, incluido personal, mesas y ventas." },
];

const MODULE_ICON: Record<Module, typeof UserRound> = { comandas: ClipboardList, cocina: ChefHat, bar: Wine, caja: Wallet };
const randomPin = () => String(Math.floor(1000 + Math.random() * 9000));
const fixedModules = (role: StaffRole) => role === "owner" || role === "admin";

type Draft = { full_name: string; role: EditableRole; pin: string; modules: Module[]; withEmail: boolean; email: string; password: string };

export default function PersonalPage() {
  const { sb, toast, session } = useAdmin();
  const [list, setList] = useState<Staff[] | null>(null);
  const [devices, setDevices] = useState<PosDevice[]>([]);
  const [thisDevice, setThisDevice] = useState<Device | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [pinEdit, setPinEdit] = useState<{ user: Staff; pin: string } | null>(null);
  const [pwd, setPwd] = useState<{ user: Staff; password: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const [a, d] = await Promise.all([
      sb.from("admins").select("*").order("created_at"),
      sb.from("pos_devices").select("id, name, active, last_used_at, last_user, created_at").order("created_at"),
    ]);
    if (a.error) toast(a.error.message, "error");
    setList((a.data as Staff[]) ?? []);
    setDevices((d.data as PosDevice[]) ?? []);
    setThisDevice(getDevice());
  }, [sb, toast]);
  useEffect(() => { load(); }, [load]);

  const call = async (body: Record<string, unknown>) => {
    const { data } = await sb.auth.getSession();
    const r = await staffFn(body, data.session?.access_token);
    return r.ok ? { error: null } : { error: String(r.data.error ?? "No se pudo completar.") };
  };

  const create = async () => {
    if (!draft) return;
    if (!draft.full_name.trim()) return toast("Escriba el nombre.", "error");
    if (!/^[0-9]{4}$/.test(draft.pin) && !draft.withEmail) return toast("El PIN debe tener 4 números.", "error");
    setBusy(true);
    const { error } = await call({
      action: "create",
      full_name: draft.full_name,
      role: draft.role,
      pin: draft.pin || null,
      modules: fixedModules(draft.role) ? null : draft.modules,
      email: draft.withEmail ? draft.email : "",
      password: draft.withEmail ? draft.password : "",
    });
    setBusy(false);
    if (error) return toast(error, "error");
    toast(draft.pin ? `${draft.full_name} ya puede entrar con el PIN ${draft.pin}` : `Cuenta creada para ${draft.full_name}`);
    setDraft(null);
    load();
  };

  const update = async (s: Staff, patch: Partial<Staff>, ok = "Cambios guardados") => {
    const { error } = await sb.from("admins").update(patch).eq("user_id", s.user_id);
    if (error) return toast(error.message, "error");
    toast(ok);
    load();
  };

  const toggleModule = (s: Staff, m: Module) => {
    const cur = effectiveModules(s.role, s.modules);
    const next = cur.includes(m) ? cur.filter((x) => x !== m) : [...cur, m];
    update(s, { modules: next }, `${MODULES.find((x) => x.id === m)?.label} ${cur.includes(m) ? "quitado" : "habilitado"} para ${s.full_name ?? "la persona"}`);
  };

  const remove = async (s: Staff) => {
    if (!confirm(`¿Eliminar la cuenta de ${s.full_name ?? s.email}? Ya no podrá entrar al panel.`)) return;
    const { error } = await call({ action: "delete", user_id: s.user_id });
    if (error) return toast(error, "error");
    toast("Cuenta eliminada");
    load();
  };

  const savePin = async (clear = false) => {
    if (!pinEdit) return;
    if (!clear && !/^[0-9]{4}$/.test(pinEdit.pin)) return toast("El PIN debe tener 4 números.", "error");
    setBusy(true);
    const { error } = await call({ action: "set_pin", user_id: pinEdit.user.user_id, pin: clear ? null : pinEdit.pin });
    setBusy(false);
    if (error) return toast(error, "error");
    toast(clear ? "PIN quitado" : `Nuevo PIN de ${pinEdit.user.full_name ?? "la persona"}: ${pinEdit.pin}`);
    setPinEdit(null);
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

  const activateHere = async () => {
    const name = prompt("Nombre de este equipo (para reconocerlo después):", "Tableta cocina");
    if (name === null) return;
    const { data } = await sb.auth.getSession();
    const { error } = await registerThisDevice(data.session?.access_token ?? "", name.trim() || undefined);
    if (error) return toast(error, "error");
    toast("Equipo activado: aquí ya se puede entrar con PIN");
    load();
  };

  const deviceActive = async (d: PosDevice) => {
    const { error } = await sb.from("pos_devices").update({ active: !d.active }).eq("id", d.id);
    if (error) return toast(error.message, "error");
    load();
  };
  const deviceDelete = async (d: PosDevice) => {
    if (!confirm(`¿Quitar “${d.name}”? En ese equipo ya no se podrá entrar con PIN.`)) return;
    const { error } = await sb.from("pos_devices").delete().eq("id", d.id);
    if (error) return toast(error.message, "error");
    if (thisDevice?.device_id === d.id) forgetDevice();
    toast("Equipo quitado");
    load();
  };

  if (!list) return <Spinner />;
  const nameOf = (id: string | null) => list.find((s) => s.user_id === id)?.full_name ?? "—";
  const here = thisDevice && devices.find((d) => d.id === thisDevice.device_id);

  return (
    <div>
      <PageHeader
        title="Personal y accesos"
        description="Cada persona entra con su PIN de 4 números y ve solo las pantallas que usted le habilite."
        actions={<Button onClick={() => setDraft({ full_name: "", role: "mesero", pin: randomPin(), modules: DEFAULT_MODULES.mesero, withEmail: false, email: "", password: "" })}><Plus className="size-4" /> Nueva persona</Button>}
      />

      {/* Este equipo */}
      <div className={`mb-6 flex flex-col gap-3 rounded-2xl p-4 ring-1 sm:flex-row sm:items-center ${here ? "bg-mint-50 ring-teal-200" : "bg-white ring-slate-200"}`}>
        <span className={`grid size-11 shrink-0 place-items-center rounded-xl ${here ? "bg-mint text-white" : "bg-slate-100 text-slate-500"}`}><MonitorSmartphone className="size-5" /></span>
        <div className="flex-1">
          <p className="font-semibold">{here ? `Este equipo está activado: ${here.name}` : "Este equipo no está activado para PIN"}</p>
          <p className="text-sm text-slate-500">
            {here
              ? "Al cerrar sesión aquí aparece el teclado de PIN para que entre la siguiente persona."
              : "Por seguridad el PIN solo funciona en equipos que usted activa (tabletas, celulares de meseros, computadora de caja)."}
          </p>
        </div>
        {!here && <Button onClick={activateHere}><MonitorSmartphone className="size-4" /> Activar este equipo</Button>}
      </div>

      {list.length === 0 ? (
        <Empty title="Sin personal todavía" />
      ) : (
        <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
          <ul className="divide-y divide-slate-100">
            {list.map((s) => {
              const me = s.user_id === session?.user.id;
              const mods = effectiveModules(s.role, s.modules);
              const owner = s.role === "owner";
              return (
                <li key={s.user_id} className={`space-y-3 p-4 ${s.active ? "" : "opacity-60"}`}>
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <div className="flex min-w-0 flex-1 items-center gap-3">
                      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-slate-100 font-bold text-slate-600">{(s.full_name ?? s.email ?? "?").slice(0, 1).toUpperCase()}</span>
                      <div className="min-w-0">
                        <p className="flex flex-wrap items-center gap-1.5 font-semibold">
                          <span className="truncate">{s.full_name ?? "Sin nombre"}</span>
                          {me && <Badge tone="mint">Usted</Badge>}
                          {!s.active && <Badge tone="red">Desactivada</Badge>}
                          {s.has_pin ? <Badge tone="slate"><Lock className="size-3" /> PIN</Badge> : <Badge tone="amber">Sin PIN</Badge>}
                        </p>
                        <p className="truncate text-sm text-slate-500">{s.email ?? (me ? session?.user.email : "Entra solo con PIN")}</p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {owner ? (
                        <Badge tone="brand">Dueño</Badge>
                      ) : (
                        <select className={`${inputCls} !w-auto !py-2`} value={s.role} onChange={(e) => update(s, { role: e.target.value as StaffRole, modules: null })} aria-label="Rol">
                          {ROLES.map((r) => <option key={r.id} value={r.id}>{ROLE_LABEL[r.id]}</option>)}
                        </select>
                      )}
                      <Button variant="secondary" className="!min-h-10" onClick={() => setPinEdit({ user: s, pin: randomPin() })}><KeyRound className="size-4" /> PIN</Button>
                      {!owner && (
                        <>
                          <Button variant="secondary" className="!min-h-10" onClick={() => update(s, { active: !s.active })}>{s.active ? "Desactivar" : "Activar"}</Button>
                          {s.email && <button type="button" title="Cambiar contraseña" onClick={() => setPwd({ user: s, password: "" })} className="grid size-10 place-items-center rounded-xl text-slate-500 hover:bg-slate-100"><Lock className="size-4" /></button>}
                          <button type="button" title="Eliminar" onClick={() => remove(s)} className="grid size-10 place-items-center rounded-xl text-rose-500 hover:bg-rose-50"><Trash2 className="size-4" /></button>
                        </>
                      )}
                    </div>
                  </div>
                  {/* Pantallas habilitadas */}
                  <div className="flex flex-wrap items-center gap-1.5 sm:pl-[52px]" aria-label="Pantallas">
                    <span className="mr-1 text-xs font-medium text-slate-400">Pantallas:</span>
                    {MODULES.map(({ id, label }) => {
                      const on = mods.includes(id);
                      const Icon = MODULE_ICON[id];
                      return (
                        <button
                          key={id}
                          type="button"
                          disabled={fixedModules(s.role)}
                          onClick={() => toggleModule(s, id)}
                          title={fixedModules(s.role) ? "El dueño y los administradores ven todo" : on ? `Quitar ${label}` : `Habilitar ${label}`}
                          className={`inline-flex min-h-9 items-center gap-1.5 rounded-full px-3 text-xs font-semibold ring-1 transition disabled:cursor-default ${on ? "bg-brand-50 text-brand-700 ring-brand-200" : "bg-white text-slate-400 ring-slate-200 hover:text-slate-700"}`}
                        >
                          <Icon className="size-3.5" /> {label}
                        </button>
                      );
                    })}
                  </div>

                </li>
              );
            })}
          </ul>
        </div>
      )}

      {/* Equipos */}
      <h2 className="mb-3 mt-10 text-lg font-bold">Equipos autorizados <span className="font-normal text-slate-400">({devices.length})</span></h2>
      {devices.length === 0 ? (
        <p className="rounded-2xl bg-white p-4 text-sm text-slate-500 ring-1 ring-slate-200">Aún no hay equipos. Abra el panel en cada tableta o celular, entre con su correo una vez y toque “Activar este equipo”.</p>
      ) : (
        <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
          <ul className="divide-y divide-slate-100">
            {devices.map((d) => (
              <li key={d.id} className={`flex flex-wrap items-center gap-3 p-4 ${d.active ? "" : "opacity-60"}`}>
                <MonitorSmartphone className="size-5 text-slate-400" />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">{d.name} {thisDevice?.device_id === d.id && <Badge tone="mint">Este equipo</Badge>} {!d.active && <Badge tone="red">Bloqueado</Badge>}</p>
                  <p className="text-sm text-slate-500">
                    {d.last_used_at ? `Último ingreso: ${nameOf(d.last_user)} · ${new Date(d.last_used_at).toLocaleString("es-NI", { dateStyle: "short", timeStyle: "short" })}` : "Sin ingresos todavía"}
                  </p>
                </div>
                <Button variant="secondary" className="!min-h-10" onClick={() => deviceActive(d)}>{d.active ? "Bloquear" : "Desbloquear"}</Button>
                <button type="button" title="Quitar equipo" onClick={() => deviceDelete(d)} className="grid size-10 place-items-center rounded-xl text-rose-500 hover:bg-rose-50"><Trash2 className="size-4" /></button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Nueva persona */}
      <Modal open={!!draft} onClose={() => setDraft(null)} title="Nueva persona" footer={<><Button variant="secondary" onClick={() => setDraft(null)}>Cancelar</Button><Button loading={busy} onClick={create}>Crear</Button></>}>
        {draft && (
          <div className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Nombre *"><input className={inputCls} value={draft.full_name} maxLength={80} onChange={(e) => setDraft({ ...draft, full_name: e.target.value })} placeholder="Ej.: María López" /></Field>
              <Field label="PIN de 4 números *" hint="Entrégueselo a la persona.">
                <div className="flex gap-2">
                  <input className={`${inputCls} text-center font-mono text-lg tracking-[0.4em]`} inputMode="numeric" maxLength={4} value={draft.pin} onChange={(e) => setDraft({ ...draft, pin: e.target.value.replace(/\D/g, "").slice(0, 4) })} />
                  <button type="button" title="Generar otro" onClick={() => setDraft({ ...draft, pin: randomPin() })} className="grid size-11 shrink-0 place-items-center rounded-xl ring-1 ring-slate-200 hover:bg-slate-50"><RefreshCw className="size-4" /></button>
                </div>
              </Field>
            </div>
            <div>
              <p className="mb-2 text-sm font-medium text-slate-700">Rol</p>
              <div className="grid gap-2 sm:grid-cols-2">
                {ROLES.map(({ id, Icon, desc }) => (
                  <label key={id} className={`flex cursor-pointer gap-3 rounded-xl p-3 ring-1 ${draft.role === id ? "bg-brand-50 ring-brand-200" : "ring-slate-200 hover:bg-slate-50"}`}>
                    <input type="radio" name="role" className="sr-only" checked={draft.role === id} onChange={() => setDraft({ ...draft, role: id, modules: DEFAULT_MODULES[id] })} />
                    <Icon className={`mt-0.5 size-5 shrink-0 ${draft.role === id ? "text-brand" : "text-slate-400"}`} />
                    <span><span className="block text-sm font-semibold">{ROLE_LABEL[id]}</span><span className="block text-xs text-slate-500">{desc}</span></span>
                  </label>
                ))}
              </div>
            </div>
            {!fixedModules(draft.role) && (
              <div>
                <p className="mb-2 text-sm font-medium text-slate-700">Pantallas que puede usar</p>
                <div className="flex flex-wrap gap-2">
                  {MODULES.map(({ id, label }) => {
                    const on = draft.modules.includes(id);
                    const Icon = MODULE_ICON[id];
                    return (
                      <button key={id} type="button" onClick={() => setDraft({ ...draft, modules: on ? draft.modules.filter((m) => m !== id) : [...draft.modules, id] })}
                        className={`inline-flex min-h-10 items-center gap-2 rounded-full px-4 text-sm font-semibold ring-1 ${on ? "bg-brand-50 text-brand-700 ring-brand-200" : "text-slate-500 ring-slate-200 hover:bg-slate-50"}`}>
                        <Icon className="size-4" /> {label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
            <label className="flex cursor-pointer items-center gap-2 text-sm">
              <input type="checkbox" className="size-4 accent-[var(--color-brand)]" checked={draft.withEmail} onChange={(e) => setDraft({ ...draft, withEmail: e.target.checked })} />
              También puede entrar con correo y contraseña (desde cualquier equipo)
            </label>
            {draft.withEmail && (
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Correo"><input className={inputCls} type="email" autoComplete="off" value={draft.email} onChange={(e) => setDraft({ ...draft, email: e.target.value })} /></Field>
                <Field label="Contraseña" hint="Mínimo 8 caracteres."><input className={inputCls} type="text" autoComplete="new-password" value={draft.password} onChange={(e) => setDraft({ ...draft, password: e.target.value })} /></Field>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* PIN */}
      <Modal open={!!pinEdit} onClose={() => setPinEdit(null)} title={`PIN de ${pinEdit?.user.full_name ?? ""}`}
        footer={<>{pinEdit?.user.has_pin && pinEdit.user.role !== "owner" && <Button variant="secondary" className="mr-auto" onClick={() => savePin(true)}>Quitar PIN</Button>}<Button variant="secondary" onClick={() => setPinEdit(null)}>Cancelar</Button><Button loading={busy} onClick={() => savePin()}>Guardar PIN</Button></>}>
        {pinEdit && (
          <Field label="Nuevo PIN de 4 números" hint="Por seguridad no se puede ver el PIN actual; aquí se asigna uno nuevo. Cada persona debe tener un PIN distinto.">
            <div className="flex gap-2">
              <input className={`${inputCls} text-center font-mono text-2xl tracking-[0.5em]`} inputMode="numeric" maxLength={4} value={pinEdit.pin} onChange={(e) => setPinEdit({ ...pinEdit, pin: e.target.value.replace(/\D/g, "").slice(0, 4) })} />
              <button type="button" title="Generar otro" onClick={() => setPinEdit({ ...pinEdit, pin: randomPin() })} className="grid size-12 shrink-0 place-items-center rounded-xl ring-1 ring-slate-200 hover:bg-slate-50"><RefreshCw className="size-4" /></button>
            </div>
          </Field>
        )}
      </Modal>

      <Modal open={!!pwd} onClose={() => setPwd(null)} title={`Contraseña de ${pwd?.user.full_name ?? ""}`} footer={<><Button variant="secondary" onClick={() => setPwd(null)}>Cancelar</Button><Button loading={busy} onClick={changePwd}>Guardar</Button></>}>
        {pwd && <Field label="Nueva contraseña" hint="Mínimo 8 caracteres."><input className={inputCls} type="text" autoComplete="new-password" value={pwd.password} onChange={(e) => setPwd({ ...pwd, password: e.target.value })} /></Field>}
      </Modal>
    </div>
  );
}
