"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowDown, ArrowUp, Eye, EyeOff, Pencil, Plus, Search, Star, Trash2 } from "lucide-react";
import { useAdmin, useSaver } from "@/components/admin/admin-context";
import { ImageField } from "@/components/admin/image-field";
import { Badge, Button, Empty, Field, Modal, PageHeader, Spinner, Toggle, inputCls } from "@/components/admin/ui";
import { formatPrice, mediaUrl, slugify } from "@/lib/format";
import type { Menu, MenuCategory, MenuItem } from "@/lib/types";

type Cat = MenuCategory;
type ItemDraft = Partial<MenuItem> & { category_id: string };
type CatDraft = Partial<Cat> & { menu_id: string };
type MenuDraft = Partial<Menu>;

export default function MenusAdmin() {
  const { sb, toast } = useAdmin();
  const save = useSaver();
  const [menus, setMenus] = useState<Menu[] | null>(null);
  const [menuId, setMenuId] = useState<string | null>(null);
  const [cats, setCats] = useState<Cat[] | null>(null);
  const [q, setQ] = useState("");
  const [item, setItem] = useState<ItemDraft | null>(null);
  const [cat, setCat] = useState<CatDraft | null>(null);
  const [menu, setMenu] = useState<MenuDraft | null>(null);
  const [busy, setBusy] = useState(false);

  const loadMenus = useCallback(async () => {
    const { data, error } = await sb.from("menus").select("*").order("sort");
    if (error) toast(error.message, "error");
    const list = (data as Menu[]) ?? [];
    setMenus(list);
    setMenuId((cur) => (cur && list.some((m) => m.id === cur) ? cur : (list[0]?.id ?? null)));
  }, [sb, toast]);

  const loadCats = useCallback(async () => {
    if (!menuId) return setCats([]);
    const { data, error } = await sb
      .from("menu_categories")
      .select("*, menu_items(*)")
      .eq("menu_id", menuId)
      .order("sort")
      .order("sort", { referencedTable: "menu_items" });
    if (error) toast(error.message, "error");
    setCats((data as Cat[]) ?? []);
  }, [sb, menuId, toast]);

  useEffect(() => { loadMenus(); }, [loadMenus]);
  useEffect(() => { setCats(null); loadCats(); }, [loadCats]);

  const current = menus?.find((m) => m.id === menuId) ?? null;
  const shownCats = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t || !cats) return cats;
    return cats.map((c) => ({ ...c, menu_items: c.menu_items.filter((i) => i.name.toLowerCase().includes(t)) })).filter((c) => c.menu_items.length);
  }, [cats, q]);

  /* ---------- Reordenar ---------- */
  const reorder = async (table: "menu_categories" | "menu_items", list: { id: string; sort: number }[], idx: number, dir: -1 | 1) => {
    const j = idx + dir;
    if (j < 0 || j >= list.length) return;
    const next = [...list];
    [next[idx], next[j]] = [next[j], next[idx]];
    await Promise.all(next.map((r, i) => (r.sort !== i ? sb.from(table).update({ sort: i }).eq("id", r.id) : null)));
    await save(async () => ({ error: null }), "Orden actualizado");
    loadCats();
  };

  /* ---------- Platos ---------- */
  const saveItem = async () => {
    if (!item) return;
    if (!item.name?.trim()) return toast("Escriba el nombre del plato.", "error");
    const price = item.price === null || item.price === undefined || String(item.price) === "" ? null : Number(item.price);
    if (price !== null && (Number.isNaN(price) || price < 0)) return toast("El precio no es válido.", "error");
    setBusy(true);
    const payload = {
      category_id: item.category_id,
      name: item.name.trim(),
      description: item.description?.trim() || null,
      price,
      price_label: item.price_label?.trim() || null,
      image: item.image ?? null,
      is_featured: !!item.is_featured,
      is_available: item.is_available ?? true,
    };
    const ok = await save(() =>
      item.id
        ? sb.from("menu_items").update(payload).eq("id", item.id)
        : sb.from("menu_items").insert({ ...payload, sort: cats?.find((c) => c.id === item.category_id)?.menu_items.length ?? 0 }),
    );
    setBusy(false);
    if (ok) { setItem(null); loadCats(); }
  };
  const quickItem = async (i: MenuItem, patch: Partial<MenuItem>, msg: string) => {
    if (await save(() => sb.from("menu_items").update(patch).eq("id", i.id), msg)) loadCats();
  };
  const deleteItem = async (i: MenuItem) => {
    if (!confirm(`¿Eliminar “${i.name}” del menú?`)) return;
    if (await save(() => sb.from("menu_items").delete().eq("id", i.id), "Plato eliminado")) loadCats();
  };

  /* ---------- Categorías ---------- */
  const saveCat = async () => {
    if (!cat?.name?.trim()) return toast("Escriba el nombre de la categoría.", "error");
    setBusy(true);
    const payload = { menu_id: cat.menu_id, name: cat.name.trim(), note: cat.note?.trim() || null, active: cat.active ?? true };
    const ok = await save(() => (cat.id ? sb.from("menu_categories").update(payload).eq("id", cat.id) : sb.from("menu_categories").insert({ ...payload, sort: cats?.length ?? 0 })));
    setBusy(false);
    if (ok) { setCat(null); loadCats(); }
  };
  const deleteCat = async (c: Cat) => {
    if (!confirm(`¿Eliminar la categoría “${c.name}” y sus ${c.menu_items.length} platos?`)) return;
    if (await save(() => sb.from("menu_categories").delete().eq("id", c.id), "Categoría eliminada")) loadCats();
  };

  /* ---------- Menús ---------- */
  const saveMenu = async () => {
    if (!menu?.name?.trim()) return toast("Escriba el nombre del menú.", "error");
    const slug = slugify(menu.slug?.trim() || menu.name);
    setBusy(true);
    const payload = { name: menu.name.trim(), slug, subtitle: menu.subtitle || null, description: menu.description || null, info: menu.info || null, cover_image: menu.cover_image ?? null, active: menu.active ?? true };
    const ok = await save(() => (menu.id ? sb.from("menus").update(payload).eq("id", menu.id) : sb.from("menus").insert({ ...payload, sort: menus?.length ?? 0 })));
    setBusy(false);
    if (ok) { setMenu(null); loadMenus(); }
  };
  const deleteMenu = async (m: Menu) => {
    if (!confirm(`¿Eliminar el menú completo “${m.name}” con todas sus categorías y platos? Esta acción no se puede deshacer.`)) return;
    if (await save(() => sb.from("menus").delete().eq("id", m.id), "Menú eliminado")) { setMenuId(null); loadMenus(); }
  };

  if (!menus) return <Spinner />;

  return (
    <div>
      <PageHeader
        title="Menús y platos"
        description="Cambie precios, marque platos agotados o recomendados, y agregue nuevos. Los cambios se publican al guardar."
        actions={<Button variant="secondary" onClick={() => setMenu({ active: true })}><Plus className="size-4" /> Nuevo menú</Button>}
      />

      {/* Pestañas de menús */}
      <div className="no-scrollbar -mx-1 mb-5 flex gap-2 overflow-x-auto px-1">
        {menus.map((m) => (
          <button key={m.id} type="button" onClick={() => setMenuId(m.id)} className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold ${m.id === menuId ? "bg-stone-900 text-white" : "bg-white text-stone-600 ring-1 ring-stone-200"} ${m.active ? "" : "opacity-60"}`}>
            {m.name}
          </button>
        ))}
      </div>

      {current && (
        <div className="mb-6 flex flex-col gap-4 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center">
          <div className="size-16 shrink-0 overflow-hidden rounded-xl bg-stone-100">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {current.cover_image && <img src={mediaUrl(current.cover_image)} alt="" className="size-full object-cover" />}
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-semibold">{current.name} {!current.active && <Badge>Oculto</Badge>}</p>
            <p className="truncate text-sm text-stone-500">/menu/{current.slug} · {current.subtitle}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <a href={`/menu/${current.slug}`} target="_blank" className="inline-flex min-h-10 items-center rounded-xl px-3 text-sm font-semibold text-stone-600 hover:bg-stone-100">Ver en el sitio</a>
            <Button variant="secondary" onClick={() => setMenu(current)}><Pencil className="size-4" /> Datos del menú</Button>
            <Button variant="ghost" className="text-red-600" onClick={() => deleteMenu(current)}><Trash2 className="size-4" /></Button>
          </div>
        </div>
      )}

      {current && (
        <div className="mb-5 flex flex-col gap-3 sm:flex-row">
          <label className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-stone-400" />
            <input className={`${inputCls} pl-9`} placeholder="Buscar plato en este menú…" value={q} onChange={(e) => setQ(e.target.value)} />
          </label>
          <Button onClick={() => setCat({ menu_id: current.id, active: true })}><Plus className="size-4" /> Nueva categoría</Button>
        </div>
      )}

      {!shownCats ? (
        <Spinner />
      ) : shownCats.length === 0 ? (
        <Empty title={q ? "Sin resultados" : "Este menú aún no tiene categorías"}>{q ? "Pruebe con otro nombre." : "Cree una categoría (por ejemplo “Entradas”) y luego agregue platos."}</Empty>
      ) : (
        <div className="space-y-5">
          {shownCats.map((c, ci) => (
            <section key={c.id} className={`overflow-hidden rounded-2xl border bg-white shadow-sm ${c.active ? "border-stone-200" : "border-dashed border-stone-300"}`}>
              <header className="flex flex-wrap items-center gap-2 border-b border-stone-100 bg-stone-50/80 px-4 py-3">
                {!q && (
                  <div className="flex">
                    <button type="button" disabled={ci === 0} onClick={() => reorder("menu_categories", cats!, ci, -1)} className="grid size-8 place-items-center rounded-lg text-stone-500 hover:bg-stone-200 disabled:opacity-25" aria-label="Subir categoría"><ArrowUp className="size-4" /></button>
                    <button type="button" disabled={ci === cats!.length - 1} onClick={() => reorder("menu_categories", cats!, ci, 1)} className="grid size-8 place-items-center rounded-lg text-stone-500 hover:bg-stone-200 disabled:opacity-25" aria-label="Bajar categoría"><ArrowDown className="size-4" /></button>
                  </div>
                )}
                <div className="mr-auto min-w-0">
                  <h2 className="font-bold text-stone-900">{c.name} <span className="font-normal text-stone-400">({c.menu_items.length})</span> {!c.active && <Badge>Oculta</Badge>}</h2>
                  {c.note && <p className="truncate text-xs text-stone-500">{c.note}</p>}
                </div>
                <button type="button" onClick={() => setCat(c)} className="grid size-9 place-items-center rounded-lg hover:bg-stone-200" aria-label="Editar categoría"><Pencil className="size-4" /></button>
                <button type="button" onClick={() => deleteCat(c)} className="grid size-9 place-items-center rounded-lg text-red-600 hover:bg-red-50" aria-label="Eliminar categoría"><Trash2 className="size-4" /></button>
                <Button variant="secondary" className="!min-h-9 text-xs" onClick={() => setItem({ category_id: c.id, is_available: true })}><Plus className="size-4" /> Plato</Button>
              </header>
              <ul className="divide-y divide-stone-100">
                {c.menu_items.map((i, ii) => (
                  <li key={i.id} className={`flex items-center gap-3 px-3 py-2.5 sm:px-4 ${i.is_available ? "" : "bg-red-50/40"}`}>
                    {!q && (
                      <div className="hidden flex-col sm:flex">
                        <button type="button" disabled={ii === 0} onClick={() => reorder("menu_items", c.menu_items, ii, -1)} className="grid size-6 place-items-center rounded text-stone-400 hover:bg-stone-100 disabled:opacity-25" aria-label="Subir"><ArrowUp className="size-3.5" /></button>
                        <button type="button" disabled={ii === c.menu_items.length - 1} onClick={() => reorder("menu_items", c.menu_items, ii, 1)} className="grid size-6 place-items-center rounded text-stone-400 hover:bg-stone-100 disabled:opacity-25" aria-label="Bajar"><ArrowDown className="size-3.5" /></button>
                      </div>
                    )}
                    <button type="button" onClick={() => setItem(i)} className="flex min-w-0 flex-1 items-center gap-3 text-left">
                      <div className="size-12 shrink-0 overflow-hidden rounded-lg bg-stone-100">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        {i.image && <img src={mediaUrl(i.image)} alt="" loading="lazy" className="size-full object-cover" />}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-medium text-stone-900">{i.name}</p>
                        <p className="text-sm text-stone-500">
                          {formatPrice(i.price, i.price_label) ?? "Sin precio"}
                          {!i.is_available && <span className="ml-2 font-semibold text-red-600">· Agotado</span>}
                        </p>
                      </div>
                    </button>
                    <button type="button" onClick={() => quickItem(i, { is_featured: !i.is_featured }, i.is_featured ? "Ya no es recomendado" : "Marcado como recomendado")} className={`grid size-10 place-items-center rounded-xl ${i.is_featured ? "text-amber-500" : "text-stone-300 hover:text-stone-500"}`} aria-label="Recomendado" title="Recomendado (aparece en inicio)">
                      <Star className={`size-5 ${i.is_featured ? "fill-amber-400" : ""}`} />
                    </button>
                    <button type="button" onClick={() => quickItem(i, { is_available: !i.is_available }, i.is_available ? "Marcado como agotado" : "Disponible de nuevo")} className={`grid size-10 place-items-center rounded-xl ${i.is_available ? "text-emerald-600" : "text-red-500"}`} aria-label={i.is_available ? "Marcar agotado" : "Marcar disponible"} title={i.is_available ? "Disponible (toque para marcar agotado)" : "Agotado (toque para marcar disponible)"}>
                      {i.is_available ? <Eye className="size-5" /> : <EyeOff className="size-5" />}
                    </button>
                    <button type="button" onClick={() => deleteItem(i)} className="hidden size-10 place-items-center rounded-xl text-red-500 hover:bg-red-50 sm:grid" aria-label="Eliminar plato"><Trash2 className="size-5" /></button>
                  </li>
                ))}
                {c.menu_items.length === 0 && <li className="px-4 py-6 text-center text-sm text-stone-500">Sin platos todavía.</li>}
              </ul>
            </section>
          ))}
        </div>
      )}

      {/* Modal de plato */}
      <Modal
        open={!!item}
        onClose={() => setItem(null)}
        title={item?.id ? "Editar plato" : "Nuevo plato"}
        footer={
          <>
            {item?.id && <Button variant="ghost" className="text-red-600 sm:mr-auto" onClick={() => { deleteItem(item as MenuItem); setItem(null); }}><Trash2 className="size-4" /> Eliminar</Button>}
            <Button variant="secondary" onClick={() => setItem(null)}>Cancelar</Button>
            <Button onClick={saveItem} loading={busy}>Guardar y publicar</Button>
          </>
        }
      >
        {item && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Nombre del plato *" className="sm:col-span-2">
              <input className={inputCls} value={item.name ?? ""} onChange={(e) => setItem({ ...item, name: e.target.value })} placeholder="Ej.: Churrasco" />
            </Field>
            <Field label="Descripción" className="sm:col-span-2">
              <textarea className={inputCls} rows={3} value={item.description ?? ""} onChange={(e) => setItem({ ...item, description: e.target.value })} placeholder="Ingredientes y acompañamientos" />
            </Field>
            <Field label="Precio (C$)" hint="Déjelo vacío si el precio varía.">
              <input className={inputCls} type="number" inputMode="decimal" min={0} step="0.01" value={item.price ?? ""} onChange={(e) => setItem({ ...item, price: e.target.value === "" ? null : Number(e.target.value) })} placeholder="285" />
            </Field>
            <Field label="Texto si no hay precio" hint="Ej.: Según peso, Consulte precio">
              <input className={inputCls} value={item.price_label ?? ""} onChange={(e) => setItem({ ...item, price_label: e.target.value })} />
            </Field>
            <Field label="Categoría" className="sm:col-span-2">
              <select className={inputCls} value={item.category_id} onChange={(e) => setItem({ ...item, category_id: e.target.value })}>
                {cats?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </Field>
            <div className="sm:col-span-2"><ImageField label="Foto del plato (opcional)" folder="dishes" aspect="aspect-square max-w-[14rem]" value={item.image ?? null} onChange={(p) => setItem({ ...item, image: p })} /></div>
            <div className="sm:col-span-2"><Toggle label="Disponible" description="Desactívelo cuando se agote: se mostrará como “Agotado por hoy”." checked={item.is_available ?? true} onChange={(v) => setItem({ ...item, is_available: v })} /></div>
            <div className="sm:col-span-2"><Toggle label="Recomendado de la casa" description="Aparece en “Platos estrella” de la página de inicio (mejor si tiene foto)." checked={!!item.is_featured} onChange={(v) => setItem({ ...item, is_featured: v })} /></div>
          </div>
        )}
      </Modal>

      {/* Modal de categoría */}
      <Modal open={!!cat} onClose={() => setCat(null)} title={cat?.id ? "Editar categoría" : "Nueva categoría"} footer={<><Button variant="secondary" onClick={() => setCat(null)}>Cancelar</Button><Button onClick={saveCat} loading={busy}>Guardar y publicar</Button></>}>
        {cat && (
          <div className="space-y-4">
            <Field label="Nombre *"><input className={inputCls} value={cat.name ?? ""} onChange={(e) => setCat({ ...cat, name: e.target.value })} placeholder="Ej.: Mariscos" /></Field>
            <Field label="Nota (opcional)" hint="Se muestra debajo del título. Ej.: Incluye dos acompañamientos."><textarea className={inputCls} rows={2} value={cat.note ?? ""} onChange={(e) => setCat({ ...cat, note: e.target.value })} /></Field>
            <Toggle label="Visible en el sitio" checked={cat.active ?? true} onChange={(v) => setCat({ ...cat, active: v })} />
          </div>
        )}
      </Modal>

      {/* Modal de menú */}
      <Modal open={!!menu} onClose={() => setMenu(null)} title={menu?.id ? "Datos del menú" : "Nuevo menú"} footer={<><Button variant="secondary" onClick={() => setMenu(null)}>Cancelar</Button><Button onClick={saveMenu} loading={busy}>Guardar y publicar</Button></>}>
        {menu && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Nombre *"><input className={inputCls} value={menu.name ?? ""} onChange={(e) => setMenu({ ...menu, name: e.target.value })} /></Field>
            <Field label="Dirección web" hint={`michozarestaurante.com/menu/${slugify(menu.slug || menu.name || "") || "…"}`}><input className={inputCls} value={menu.slug ?? ""} onChange={(e) => setMenu({ ...menu, slug: e.target.value })} placeholder="se genera del nombre" /></Field>
            <Field label="Subtítulo" className="sm:col-span-2"><input className={inputCls} value={menu.subtitle ?? ""} onChange={(e) => setMenu({ ...menu, subtitle: e.target.value })} /></Field>
            <Field label="Descripción" className="sm:col-span-2"><textarea className={inputCls} rows={2} value={menu.description ?? ""} onChange={(e) => setMenu({ ...menu, description: e.target.value })} /></Field>
            <Field label="Aviso importante" hint="Horarios, dirección, delivery… Se muestra resaltado." className="sm:col-span-2"><textarea className={inputCls} rows={2} value={menu.info ?? ""} onChange={(e) => setMenu({ ...menu, info: e.target.value })} /></Field>
            <div className="sm:col-span-2"><ImageField label="Foto de portada" folder="dishes" value={menu.cover_image ?? null} onChange={(p) => setMenu({ ...menu, cover_image: p })} /></div>
            <div className="sm:col-span-2"><Toggle label="Visible en el sitio" checked={menu.active ?? true} onChange={(v) => setMenu({ ...menu, active: v })} /></div>
          </div>
        )}
      </Modal>
    </div>
  );
}
