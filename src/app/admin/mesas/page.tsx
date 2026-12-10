"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import QRCode from "qrcode";
import { Copy, ExternalLink, Pencil, Plus, Printer, RefreshCw, Trash2 } from "lucide-react";
import { useAdmin, useSaver } from "@/components/admin/admin-context";
import { Badge, Button, Empty, Field, Modal, PageHeader, Spinner, Toggle, inputCls } from "@/components/admin/ui";
import { AREAS, tableUrl, type DiningTable } from "@/lib/orders";
import type { Menu } from "@/lib/types";

type Draft = Partial<DiningTable>;
type OrderSettings = { ordering_enabled: boolean; order_confirm: "todos" | "primero" | "ninguno"; ordering_note: string | null };

function Qr({ value, size = 180 }: { value: string; size?: number }) {
  const [svg, setSvg] = useState("");
  useEffect(() => {
    QRCode.toString(value, { type: "svg", margin: 1, errorCorrectionLevel: "M", color: { dark: "#0f172a", light: "#ffffff" } }).then(setSvg).catch(() => setSvg(""));
  }, [value]);
  // eslint-disable-next-line react/no-danger
  return <div style={{ width: size, height: size }} className="[&>svg]:h-full [&>svg]:w-full" dangerouslySetInnerHTML={{ __html: svg }} />;
}

export default function MesasPage() {
  const { sb, toast } = useAdmin();
  const save = useSaver();
  const [tables, setTables] = useState<DiningTable[] | null>(null);
  const [menus, setMenus] = useState<Menu[]>([]);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [bulk, setBulk] = useState<{ area: string; from: number; to: number; prefix: string; menu_id: string | null } | null>(null);
  const [cfg, setCfg] = useState<OrderSettings | null>(null);
  const [printing, setPrinting] = useState<DiningTable[] | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const [t, m, s] = await Promise.all([
      sb.from("dining_tables").select("*").order("area").order("sort").order("label"),
      sb.from("menus").select("*").order("sort"),
      sb.from("site_settings").select("ordering_enabled, order_confirm, ordering_note").eq("id", 1).single(),
    ]);
    if (t.error) toast(t.error.message, "error");
    setTables((t.data as DiningTable[]) ?? []);
    setMenus((m.data as Menu[]) ?? []);
    if (s.data) setCfg(s.data as OrderSettings);
  }, [sb, toast]);
  useEffect(() => { load(); }, [load]);

  const areas = useMemo(() => [...new Set([...(tables ?? []).map((t) => t.area)])], [tables]);
  const menuName = (id: string | null) => menus.find((m) => m.id === id)?.name ?? "Todos los menús";

  const saveTable = async () => {
    if (!draft?.label?.trim()) return toast("Escriba el número o nombre de la mesa.", "error");
    setBusy(true);
    const payload = { label: draft.label.trim(), area: draft.area?.trim() || "Restaurante", menu_id: draft.menu_id || null, seats: draft.seats || null, active: draft.active ?? true };
    const ok = await save(() => (draft.id ? sb.from("dining_tables").update(payload).eq("id", draft.id) : sb.from("dining_tables").insert({ ...payload, sort: tables?.length ?? 0 })), "Mesa guardada");
    setBusy(false);
    if (ok) { setDraft(null); load(); }
  };

  const createBulk = async () => {
    if (!bulk) return;
    const n = bulk.to - bulk.from + 1;
    if (n < 1 || n > 80) return toast("Indique un rango válido (máximo 80 mesas).", "error");
    setBusy(true);
    const rows = Array.from({ length: n }, (_, i) => ({ label: `${bulk.prefix}${bulk.from + i}`, area: bulk.area.trim() || "Restaurante", menu_id: bulk.menu_id || null, sort: bulk.from + i }));
    const ok = await save(() => sb.from("dining_tables").insert(rows), `${n} mesas creadas`);
    setBusy(false);
    if (ok) { setBulk(null); load(); }
  };

  const regen = async (t: DiningTable) => {
    if (!confirm(`¿Cambiar el código QR de la mesa ${t.label}? El QR impreso anterior dejará de funcionar y deberá imprimir uno nuevo.`)) return;
    const token = Array.from(crypto.getRandomValues(new Uint8Array(9)), (b) => b.toString(16).padStart(2, "0")).join("");
    if (await save(() => sb.from("dining_tables").update({ token }).eq("id", t.id), "Código nuevo generado")) load();
  };

  const remove = async (t: DiningTable) => {
    if (!confirm(`¿Eliminar la mesa ${t.label}? También se borra su historial de pedidos. Si solo quiere dejar de usarla, desactívela.`)) return;
    if (await save(() => sb.from("dining_tables").delete().eq("id", t.id), "Mesa eliminada")) load();
  };

  const saveCfg = async (patch: Partial<OrderSettings>) => {
    const next = { ...cfg!, ...patch };
    setCfg(next);
    await save(() => sb.from("site_settings").update(patch).eq("id", 1), "Configuración guardada");
  };

  const doPrint = (list: DiningTable[]) => {
    setPrinting(list);
    setTimeout(() => window.print(), 400);
  };
  useEffect(() => {
    const after = () => setPrinting(null);
    window.addEventListener("afterprint", after);
    return () => window.removeEventListener("afterprint", after);
  }, []);

  if (!tables) return <Spinner />;

  return (
    <div>
      <div className="print:hidden">
        <PageHeader
          title="Mesas y códigos QR"
          description="Cada mesa tiene su propio código. El cliente lo escanea, ve el menú y pide; el pedido llega a comandas, cocina y bar al instante."
          actions={<>
            <Button variant="secondary" onClick={() => setBulk({ area: "Restaurante", from: 1, to: 10, prefix: "", menu_id: null })}><Plus className="size-4" /> Varias mesas</Button>
            <Button onClick={() => setDraft({ area: areas[0] ?? "Restaurante", active: true })}><Plus className="size-4" /> Nueva mesa</Button>
          </>}
        />

        {/* Configuración de pedidos */}
        {cfg && (
          <section className="mb-8 grid gap-4 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 lg:grid-cols-2">
            <div className="space-y-3">
              <h2 className="font-bold">Pedidos desde el celular</h2>
              <Toggle label="Recibir pedidos por QR" description="Si lo apaga, el cliente solo ve el menú y puede llamar al mesero." checked={cfg.ordering_enabled} onChange={(v) => saveCfg({ ordering_enabled: v })} />
              <Field label="Aviso en el menú del cliente (opcional)" hint="Ej.: La cocina cierra a las 11 p. m. Se guarda al salir del campo.">
                <input className={inputCls} defaultValue={cfg.ordering_note ?? ""} maxLength={200} onBlur={(e) => e.target.value !== (cfg.ordering_note ?? "") && saveCfg({ ordering_note: e.target.value.trim() || null })} />
              </Field>
            </div>
            <div>
              <h2 className="mb-3 font-bold">¿Quién confirma los pedidos?</h2>
              <div className="space-y-2">
                {([
                  ["primero", "Solo el primero de cada mesa", "Recomendado. Comandas acepta el primer pedido; los siguientes van directo a cocina y bar."],
                  ["todos", "Todos los pedidos", "Máximo control: cada pedido espera la confirmación de comandas."],
                  ["ninguno", "Ninguno", "Más rápido: todo va directo a cocina y bar."],
                ] as const).map(([id, t, d]) => (
                  <label key={id} className={`flex cursor-pointer gap-3 rounded-xl p-3 ring-1 transition ${cfg.order_confirm === id ? "bg-brand-50 ring-brand-200" : "ring-slate-200 hover:bg-slate-50"}`}>
                    <input type="radio" name="confirm" className="mt-1 accent-[var(--color-brand)]" checked={cfg.order_confirm === id} onChange={() => saveCfg({ order_confirm: id })} />
                    <span><span className="block text-sm font-semibold">{t}</span><span className="block text-xs text-slate-500">{d}</span></span>
                  </label>
                ))}
              </div>
            </div>
          </section>
        )}

        {tables.length === 0 ? (
          <Empty title="Aún no hay mesas">Use “Varias mesas” para crear, por ejemplo, las mesas 1 a 15 de la terraza de una sola vez.</Empty>
        ) : (
          <div className="space-y-8">
            {areas.map((a) => {
              const list = tables.filter((t) => t.area === a);
              return (
                <section key={a}>
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <h2 className="text-lg font-bold">{a} <span className="font-normal text-slate-400">({list.length})</span></h2>
                    <Button variant="secondary" onClick={() => doPrint(list.filter((t) => t.active))}><Printer className="size-4" /> Imprimir QR de {a}</Button>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {list.map((t) => (
                      <article key={t.id} className={`flex flex-col items-center rounded-2xl bg-white p-4 text-center shadow-sm ring-1 ring-slate-200 ${t.active ? "" : "opacity-60"}`}>
                        <Qr value={tableUrl(t.token)} size={140} />
                        <p className="mt-2 text-xl font-extrabold">Mesa {t.label}</p>
                        <p className="text-xs text-slate-500">{menuName(t.menu_id)}{t.seats ? ` · ${t.seats} personas` : ""}</p>
                        {!t.active && <Badge>Inactiva</Badge>}
                        <div className="mt-3 flex flex-wrap justify-center gap-1">
                          <IconBtn label="Editar" onClick={() => setDraft(t)}><Pencil className="size-4" /></IconBtn>
                          <IconBtn label="Copiar enlace" onClick={() => navigator.clipboard.writeText(tableUrl(t.token)).then(() => toast("Enlace copiado"))}><Copy className="size-4" /></IconBtn>
                          <a href={tableUrl(t.token)} target="_blank" rel="noreferrer" title="Abrir menú de la mesa" className="grid size-9 place-items-center rounded-lg text-slate-500 hover:bg-slate-100"><ExternalLink className="size-4" /></a>
                          <IconBtn label="Imprimir" onClick={() => doPrint([t])}><Printer className="size-4" /></IconBtn>
                          <IconBtn label="Cambiar código" onClick={() => regen(t)}><RefreshCw className="size-4" /></IconBtn>
                          <IconBtn label="Eliminar" danger onClick={() => remove(t)}><Trash2 className="size-4" /></IconBtn>
                        </div>
                      </article>
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </div>

      {/* Hoja de impresión: un QR grande por mesa */}
      {printing && (
        <div className="fixed inset-0 z-[100] overflow-auto bg-white print:static print:overflow-visible">
          <div className="grid grid-cols-2 gap-6 p-6 print:gap-4 print:p-0">
            {printing.map((t) => (
              <div key={t.id} className="flex break-inside-avoid flex-col items-center rounded-3xl border-2 border-slate-900 p-6 text-center">
                <p className="text-sm font-semibold tracking-wide text-slate-500">RESTAURANTE MI CHOZA</p>
                <p className="mt-1 text-4xl font-extrabold">Mesa {t.label}</p>
                <div className="my-4"><Qr value={tableUrl(t.token)} size={220} /></div>
                <p className="text-lg font-bold">Escanee para ver el menú y pedir</p>
                <p className="text-sm text-slate-500">Abra la cámara de su celular y apunte al código</p>
              </div>
            ))}
          </div>
          <div className="fixed bottom-4 right-4 print:hidden"><Button onClick={() => setPrinting(null)}>Cerrar vista de impresión</Button></div>
        </div>
      )}

      <Modal open={!!draft} onClose={() => setDraft(null)} title={draft?.id ? `Mesa ${draft.label}` : "Nueva mesa"} footer={<><Button variant="secondary" onClick={() => setDraft(null)}>Cancelar</Button><Button loading={busy} onClick={saveTable}>Guardar</Button></>}>
        {draft && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Número o nombre *"><input className={inputCls} value={draft.label ?? ""} maxLength={30} onChange={(e) => setDraft({ ...draft, label: e.target.value })} placeholder="Ej.: 12 o Barra 3" /></Field>
            <Field label="Personas"><input className={inputCls} type="number" min={1} max={100} value={draft.seats ?? ""} onChange={(e) => setDraft({ ...draft, seats: e.target.value ? Number(e.target.value) : null })} /></Field>
            <Field label="Área" className="sm:col-span-2">
              <input className={inputCls} list="areas" value={draft.area ?? ""} onChange={(e) => setDraft({ ...draft, area: e.target.value })} />
              <datalist id="areas">{[...new Set([...AREAS, ...areas])].map((a) => <option key={a} value={a} />)}</datalist>
            </Field>
            <Field label="Menú que se abre primero" hint="El cliente puede cambiar a otro menú si quiere." className="sm:col-span-2">
              <select className={inputCls} value={draft.menu_id ?? ""} onChange={(e) => setDraft({ ...draft, menu_id: e.target.value || null })}>
                <option value="">El primero de la lista</option>
                {menus.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
              </select>
            </Field>
            <div className="sm:col-span-2"><Toggle label="Mesa activa" description="Si la desactiva, su QR deja de aceptar pedidos." checked={draft.active ?? true} onChange={(v) => setDraft({ ...draft, active: v })} /></div>
          </div>
        )}
      </Modal>

      <Modal open={!!bulk} onClose={() => setBulk(null)} title="Crear varias mesas" footer={<><Button variant="secondary" onClick={() => setBulk(null)}>Cancelar</Button><Button loading={busy} onClick={createBulk}>Crear mesas</Button></>}>
        {bulk && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Área" className="sm:col-span-2">
              <input className={inputCls} list="areas2" value={bulk.area} onChange={(e) => setBulk({ ...bulk, area: e.target.value })} />
              <datalist id="areas2">{[...new Set([...AREAS, ...areas])].map((a) => <option key={a} value={a} />)}</datalist>
            </Field>
            <Field label="Desde el número"><input className={inputCls} type="number" min={1} value={bulk.from} onChange={(e) => setBulk({ ...bulk, from: Number(e.target.value) })} /></Field>
            <Field label="Hasta el número"><input className={inputCls} type="number" min={1} value={bulk.to} onChange={(e) => setBulk({ ...bulk, to: Number(e.target.value) })} /></Field>
            <Field label="Prefijo (opcional)" hint="Ej.: T para T1, T2, T3…"><input className={inputCls} value={bulk.prefix} maxLength={10} onChange={(e) => setBulk({ ...bulk, prefix: e.target.value })} /></Field>
            <Field label="Menú que se abre primero">
              <select className={inputCls} value={bulk.menu_id ?? ""} onChange={(e) => setBulk({ ...bulk, menu_id: e.target.value || null })}>
                <option value="">El primero de la lista</option>
                {menus.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
              </select>
            </Field>
            <p className="text-sm text-slate-500 sm:col-span-2">Se crearán {Math.max(0, bulk.to - bulk.from + 1)} mesas: {bulk.prefix}{bulk.from} a {bulk.prefix}{bulk.to}.</p>
          </div>
        )}
      </Modal>
    </div>
  );
}

function IconBtn({ label, onClick, danger, children }: { label: string; onClick: () => void; danger?: boolean; children: React.ReactNode }) {
  return (
    <button type="button" title={label} aria-label={label} onClick={onClick} className={`grid size-9 place-items-center rounded-lg ${danger ? "text-rose-500 hover:bg-rose-50" : "text-slate-500 hover:bg-slate-100"}`}>{children}</button>
  );
}
