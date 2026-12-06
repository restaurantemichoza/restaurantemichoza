"use client";
import { useCallback, useEffect, useState } from "react";
import { ArrowDown, ArrowUp, Eye, EyeOff, Pencil, Plus, Trash2 } from "lucide-react";
import { useAdmin, useSaver } from "./admin-context";
import { ImageField } from "./image-field";
import { Badge, Button, Empty, Field, Modal, PageHeader, Spinner, Toggle, inputCls } from "./ui";
import { mediaUrl } from "@/lib/format";

export type FieldDef =
  | { name: string; label: string; type: "text" | "textarea" | "number" | "date" | "datetime" | "url"; hint?: string; required?: boolean; placeholder?: string; full?: boolean }
  | { name: string; label: string; type: "select"; options: { value: string; label: string }[]; hint?: string; full?: boolean }
  | { name: string; label: string; type: "image"; folder: string; aspect?: string; full?: boolean }
  | { name: string; label: string; type: "toggle"; description?: string; full?: boolean };

type Row = Record<string, unknown> & { id: string };

/** Convierte ISO → valor de <input type="datetime-local"> en hora local. */
const toLocalInput = (iso: unknown) => {
  if (!iso || typeof iso !== "string") return "";
  const d = new Date(iso);
  const off = d.getTimezoneOffset();
  return new Date(d.getTime() - off * 60000).toISOString().slice(0, 16);
};

export function ResourceManager({
  table,
  title,
  description,
  singular,
  fields,
  order = { column: "sort", ascending: true },
  sortable = true,
  defaults = {},
  renderMeta,
  layout = "list",
}: {
  table: string;
  title: string;
  description?: string;
  singular: string;
  fields: FieldDef[];
  order?: { column: string; ascending: boolean };
  sortable?: boolean;
  defaults?: Record<string, unknown>;
  renderMeta?: (row: Row) => React.ReactNode;
  layout?: "list" | "grid";
}) {
  const { sb, toast } = useAdmin();
  const save = useSaver();
  const [rows, setRows] = useState<Row[] | null>(null);
  const [editing, setEditing] = useState<Row | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    const { data, error } = await sb.from(table).select("*").order(order.column, { ascending: order.ascending });
    if (error) toast(error.message, "error");
    setRows((data as Row[]) ?? []);
  }, [sb, table, order.column, order.ascending, toast]);

  useEffect(() => {
    load();
  }, [load]);

  const openNew = () => {
    const blank: Row = { id: "", active: true, ...defaults };
    if (sortable) blank.sort = (rows?.length ?? 0) + 1;
    setEditing(blank);
    setIsNew(true);
  };

  const submit = async () => {
    if (!editing) return;
    for (const f of fields) {
      if ("required" in f && f.required && !String(editing[f.name] ?? "").trim()) {
        toast(`Complete el campo “${f.label}”.`, "error");
        return;
      }
    }
    setSaving(true);
    const payload: Record<string, unknown> = {};
    for (const f of fields) {
      let v = editing[f.name];
      if (v === "" && f.type !== "toggle") v = null;
      if (f.type === "number" && v !== null && v !== undefined) v = Number(v);
      if (f.type === "datetime" && v) v = new Date(String(v)).toISOString();
      payload[f.name] = v ?? (f.type === "toggle" ? false : null);
    }
    if (sortable) payload.sort = editing.sort ?? 0;
    const ok = await save(() => (isNew ? sb.from(table).insert(payload) : sb.from(table).update(payload).eq("id", editing.id)));
    setSaving(false);
    if (ok) {
      setEditing(null);
      load();
    }
  };

  const remove = async (row: Row) => {
    if (!confirm(`¿Eliminar “${String(row.title ?? row.name ?? row.caption ?? singular)}”? Esta acción no se puede deshacer.`)) return;
    if (await save(() => sb.from(table).delete().eq("id", row.id), "Eliminado")) load();
  };

  const toggleActive = async (row: Row) => {
    if (await save(() => sb.from(table).update({ active: !row.active }).eq("id", row.id), row.active ? "Ahora está oculto en el sitio" : "Ahora es visible en el sitio")) load();
  };

  const move = async (idx: number, dir: -1 | 1) => {
    if (!rows) return;
    const j = idx + dir;
    if (j < 0 || j >= rows.length) return;
    const a = rows[idx];
    const b = rows[j];
    const next = [...rows];
    next[idx] = b;
    next[j] = a;
    setRows(next);
    await Promise.all(next.map((r, i) => (r.sort !== i ? sb.from(table).update({ sort: i }).eq("id", r.id) : null)));
    await save(async () => ({ error: null }), "Orden actualizado");
    load();
  };

  const set = (name: string, value: unknown) => setEditing((e) => (e ? { ...e, [name]: value } : e));
  const imgField = fields.find((f) => f.type === "image");
  const titleField = fields.find((f) => f.type === "text")!;

  return (
    <div>
      <PageHeader title={title} description={description} actions={<Button onClick={openNew}><Plus className="size-4" /> Agregar {singular}</Button>} />

      {!rows ? (
        <Spinner />
      ) : rows.length === 0 ? (
        <Empty title={`Aún no hay ${title.toLowerCase()}`}>Use el botón “Agregar {singular}” para crear el primero.</Empty>
      ) : (
        <ul className={layout === "grid" ? "grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5" : "space-y-3"}>
          {rows.map((row, idx) =>
            layout === "grid" ? (
              <li key={row.id} className={`overflow-hidden rounded-2xl border bg-white shadow-sm ${row.active ? "border-stone-200" : "border-dashed border-stone-300 opacity-60"}`}>
                <button type="button" onClick={() => { setEditing(row); setIsNew(false); }} className="block aspect-square w-full bg-stone-100">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {imgField && <img src={mediaUrl(row[imgField.name] as string)} alt="" loading="lazy" className="size-full object-cover" />}
                </button>
                <div className="flex items-center justify-between gap-1 p-2">
                  <p className="truncate text-xs text-stone-600">{String(row[titleField.name] ?? "")}</p>
                  <div className="flex shrink-0">
                    <button type="button" onClick={() => toggleActive(row)} className="grid size-8 place-items-center rounded-lg hover:bg-stone-100" aria-label={row.active ? "Ocultar" : "Mostrar"}>
                      {row.active ? <Eye className="size-4" /> : <EyeOff className="size-4" />}
                    </button>
                    <button type="button" onClick={() => remove(row)} className="grid size-8 place-items-center rounded-lg text-red-600 hover:bg-red-50" aria-label="Eliminar"><Trash2 className="size-4" /></button>
                  </div>
                </div>
              </li>
            ) : (
              <li key={row.id} className={`flex items-center gap-3 rounded-2xl border bg-white p-3 shadow-sm sm:gap-4 ${row.active ? "border-stone-200" : "border-dashed border-stone-300"}`}>
                {sortable && (
                  <div className="flex flex-col">
                    <button type="button" disabled={idx === 0} onClick={() => move(idx, -1)} className="grid size-7 place-items-center rounded-lg text-stone-500 hover:bg-stone-100 disabled:opacity-25" aria-label="Subir"><ArrowUp className="size-4" /></button>
                    <button type="button" disabled={idx === rows.length - 1} onClick={() => move(idx, 1)} className="grid size-7 place-items-center rounded-lg text-stone-500 hover:bg-stone-100 disabled:opacity-25" aria-label="Bajar"><ArrowDown className="size-4" /></button>
                  </div>
                )}
                {imgField && (
                  <div className="size-16 shrink-0 overflow-hidden rounded-xl bg-stone-100 sm:size-20">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {row[imgField.name] ? <img src={mediaUrl(row[imgField.name] as string)} alt="" loading="lazy" className="size-full object-cover" /> : null}
                  </div>
                )}
                <div className={`min-w-0 flex-1 ${row.active ? "" : "opacity-60"}`}>
                  <p className="truncate font-semibold text-stone-900">{String(row[titleField.name] ?? "")}</p>
                  <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-stone-500">
                    {!row.active && <Badge>Oculto</Badge>}
                    {renderMeta?.(row)}
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <button type="button" onClick={() => toggleActive(row)} className="hidden size-10 place-items-center rounded-xl text-stone-500 hover:bg-stone-100 sm:grid" aria-label={row.active ? "Ocultar" : "Mostrar"} title={row.active ? "Ocultar del sitio" : "Mostrar en el sitio"}>
                    {row.active ? <Eye className="size-5" /> : <EyeOff className="size-5" />}
                  </button>
                  <button type="button" onClick={() => { setEditing(row); setIsNew(false); }} className="grid size-10 place-items-center rounded-xl text-stone-700 hover:bg-stone-100" aria-label="Editar"><Pencil className="size-5" /></button>
                  <button type="button" onClick={() => remove(row)} className="grid size-10 place-items-center rounded-xl text-red-600 hover:bg-red-50" aria-label="Eliminar"><Trash2 className="size-5" /></button>
                </div>
              </li>
            ),
          )}
        </ul>
      )}

      <Modal
        open={!!editing}
        onClose={() => setEditing(null)}
        title={isNew ? `Agregar ${singular}` : `Editar ${singular}`}
        footer={
          <>
            <Button variant="secondary" onClick={() => setEditing(null)}>Cancelar</Button>
            <Button onClick={submit} loading={saving}>Guardar y publicar</Button>
          </>
        }
      >
        {editing && (
          <div className="grid gap-4 sm:grid-cols-2">
            {fields.map((f) => {
              const v = editing[f.name];
              const full = f.full || f.type === "textarea" || f.type === "image" || f.type === "toggle";
              const wrap = full ? "sm:col-span-2" : "";
              switch (f.type) {
                case "image":
                  return <div key={f.name} className={wrap}><ImageField label={f.label} value={(v as string) ?? null} folder={f.folder} aspect={f.aspect} onChange={(p) => set(f.name, p)} /></div>;
                case "toggle":
                  return <div key={f.name} className={wrap}><Toggle label={f.label} description={f.description} checked={!!v} onChange={(x) => set(f.name, x)} /></div>;
                case "select":
                  return (
                    <Field key={f.name} label={f.label} hint={f.hint} className={wrap}>
                      <select className={inputCls} value={(v as string) ?? ""} onChange={(e) => set(f.name, e.target.value)}>
                        {f.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                      </select>
                    </Field>
                  );
                case "textarea":
                  return (
                    <Field key={f.name} label={f.label} hint={f.hint} className={wrap}>
                      <textarea className={inputCls} rows={4} value={(v as string) ?? ""} placeholder={f.placeholder} onChange={(e) => set(f.name, e.target.value)} />
                    </Field>
                  );
                default:
                  return (
                    <Field key={f.name} label={f.label + (f.required ? " *" : "")} hint={f.hint} className={wrap}>
                      <input
                        className={inputCls}
                        type={f.type === "datetime" ? "datetime-local" : f.type}
                        inputMode={f.type === "number" ? "decimal" : undefined}
                        value={f.type === "datetime" ? toLocalInput(v) : ((v as string | number | undefined) ?? "")}
                        placeholder={f.placeholder}
                        onChange={(e) => set(f.name, e.target.value)}
                      />
                    </Field>
                  );
              }
            })}
            {"active" in editing && (
              <div className="sm:col-span-2">
                <Toggle label="Visible en el sitio" description="Si lo desactiva, se oculta sin borrarlo." checked={!!editing.active} onChange={(x) => set("active", x)} />
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
