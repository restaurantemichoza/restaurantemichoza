"use client";
import { Plus, Trash2, X } from "lucide-react";
import { inputCls } from "./ui";
import type { OptionGroup } from "@/lib/orders";

const PRESETS: OptionGroup[] = [
  { name: "Término de la carne", required: true, max: 1, choices: [{ name: "Rojo" }, { name: "Medio" }, { name: "Tres cuartos" }, { name: "Bien cocido" }] },
  { name: "Salsa", required: true, max: 1, choices: [{ name: "Criolla" }, { name: "De ajo" }, { name: "Diabla" }] },
  { name: "Acompañante", required: true, max: 1, choices: [{ name: "Tostones" }, { name: "Papas fritas" }, { name: "Arroz" }, { name: "Ensalada" }] },
  { name: "Extras", required: false, max: 3, choices: [{ name: "Queso extra", price: 40 }, { name: "Aguacate", price: 50 }] },
];

/**
 * Editor de opciones de un plato: grupos (término, salsa…) con sus elecciones y precio extra.
 * El cliente las elige al pedir y llegan escritas a la comanda.
 */
export function OptionsEditor({ value, onChange }: { value: OptionGroup[]; onChange: (v: OptionGroup[]) => void }) {
  const set = (i: number, g: Partial<OptionGroup>) => onChange(value.map((x, n) => (n === i ? { ...x, ...g } : x)));
  const remove = (i: number) => onChange(value.filter((_, n) => n !== i));

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-sm font-medium text-slate-700">Opciones al pedir</p>
          <p className="text-xs text-slate-500">Por ejemplo el término de la carne o la salsa. Llegan escritas a la cocina.</p>
        </div>
      </div>

      {value.map((g, i) => (
        <div key={i} className="rounded-2xl bg-white p-3 ring-1 ring-slate-200">
          <div className="flex flex-wrap items-center gap-2">
            <input className={`${inputCls} !w-auto flex-1`} value={g.name} placeholder="Nombre del grupo" maxLength={40} onChange={(e) => set(i, { name: e.target.value })} />
            <label className="flex items-center gap-1.5 text-sm text-slate-600"><input type="checkbox" className="size-4 accent-[var(--color-brand)]" checked={!!g.required} onChange={(e) => set(i, { required: e.target.checked })} /> Obligatorio</label>
            <label className="flex items-center gap-1.5 text-sm text-slate-600">Máx. <input type="number" min={1} max={10} className={`${inputCls} !w-16 !py-1.5`} value={g.max ?? 1} onChange={(e) => set(i, { max: Math.max(1, Number(e.target.value) || 1) })} /></label>
            <button type="button" onClick={() => remove(i)} className="grid size-9 place-items-center rounded-lg text-rose-500 hover:bg-rose-50" aria-label="Quitar grupo"><Trash2 className="size-4" /></button>
          </div>
          <ul className="mt-2 space-y-1.5">
            {g.choices.map((c, ci) => (
              <li key={ci} className="flex items-center gap-2">
                <input className={`${inputCls} !py-1.5`} value={c.name} placeholder="Opción" maxLength={40} onChange={(e) => set(i, { choices: g.choices.map((x, n) => (n === ci ? { ...x, name: e.target.value } : x)) })} />
                <span className="text-xs text-slate-400">+C$</span>
                <input type="number" min={0} className={`${inputCls} !w-24 !py-1.5`} value={c.price ?? 0} onChange={(e) => set(i, { choices: g.choices.map((x, n) => (n === ci ? { ...x, price: Math.max(0, Number(e.target.value) || 0) } : x)) })} />
                <button type="button" onClick={() => set(i, { choices: g.choices.filter((_, n) => n !== ci) })} className="grid size-8 shrink-0 place-items-center rounded-lg text-slate-400 hover:bg-slate-100" aria-label="Quitar opción"><X className="size-4" /></button>
              </li>
            ))}
          </ul>
          <button type="button" onClick={() => set(i, { choices: [...g.choices, { name: "", price: 0 }] })} className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-brand-700"><Plus className="size-4" /> Opción</button>
        </div>
      ))}

      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => onChange([...value, { name: "", required: false, max: 1, choices: [{ name: "", price: 0 }] }])} className="inline-flex min-h-9 items-center gap-1 rounded-full bg-slate-900 px-3 text-xs font-semibold text-white"><Plus className="size-3.5" /> Grupo vacío</button>
        {PRESETS.filter((p) => !value.some((v) => v.name === p.name)).map((p) => (
          <button key={p.name} type="button" onClick={() => onChange([...value, structuredClone(p)])} className="inline-flex min-h-9 items-center gap-1 rounded-full bg-white px-3 text-xs font-semibold text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50"><Plus className="size-3.5" /> {p.name}</button>
        ))}
      </div>
    </div>
  );
}

/** Limpia grupos y opciones vacíos antes de guardar */
export function cleanOptions(v: OptionGroup[] | undefined): OptionGroup[] {
  return (v ?? [])
    .map((g) => ({ name: g.name.trim(), required: !!g.required, max: Math.max(1, g.max ?? 1), choices: g.choices.filter((c) => c.name.trim()).map((c) => ({ name: c.name.trim(), price: Number(c.price ?? 0) })) }))
    .filter((g) => g.name && g.choices.length);
}
