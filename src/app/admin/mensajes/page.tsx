"use client";
import { useCallback, useEffect, useState } from "react";
import { Archive, CalendarDays, Check, Mail, Phone, Trash2, Users } from "lucide-react";
import { useAdmin } from "@/components/admin/admin-context";
import { Badge, Empty, PageHeader, Spinner } from "@/components/admin/ui";
import { WhatsAppIcon } from "@/components/ui/brand-icons";
import { formatDate, waHref } from "@/lib/format";
import type { Message } from "@/lib/types";

const KIND = { contacto: { label: "Contacto", tone: "stone" }, reserva: { label: "Reserva", tone: "blue" }, evento: { label: "Cotización de evento", tone: "amber" } } as const;
const STATUS = { nuevo: { label: "Nuevo", tone: "red" }, leido: { label: "Leído", tone: "stone" }, respondido: { label: "Respondido", tone: "green" }, archivado: { label: "Archivado", tone: "stone" } } as const;
const FILTERS = [
  { id: "pendientes", label: "Pendientes" },
  { id: "respondido", label: "Respondidos" },
  { id: "archivado", label: "Archivados" },
  { id: "todos", label: "Todos" },
];

export default function MensajesAdmin() {
  const { sb, toast } = useAdmin();
  const [rows, setRows] = useState<Message[] | null>(null);
  const [filter, setFilter] = useState("pendientes");

  const load = useCallback(async () => {
    let q = sb.from("messages").select("*").order("created_at", { ascending: false }).limit(300);
    if (filter === "pendientes") q = q.in("status", ["nuevo", "leido"]);
    else if (filter !== "todos") q = q.eq("status", filter);
    const { data, error } = await q;
    if (error) toast(error.message, "error");
    setRows((data as Message[]) ?? []);
  }, [sb, filter, toast]);

  useEffect(() => {
    load();
  }, [load]);

  const setStatus = async (m: Message, status: Message["status"]) => {
    const { error } = await sb.from("messages").update({ status }).eq("id", m.id);
    if (error) return toast(error.message, "error");
    load();
  };
  const remove = async (m: Message) => {
    if (!confirm(`¿Eliminar el mensaje de ${m.name}?`)) return;
    const { error } = await sb.from("messages").delete().eq("id", m.id);
    if (error) return toast(error.message, "error");
    toast("Mensaje eliminado");
    load();
  };

  return (
    <div>
      <PageHeader title="Mensajes" description="Solicitudes que llegan desde los formularios del sitio: contacto y cotizaciones de eventos." />
      <div className="no-scrollbar -mx-1 mb-5 flex gap-2 overflow-x-auto px-1">
        {FILTERS.map((f) => (
          <button key={f.id} type="button" onClick={() => setFilter(f.id)} className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium ${filter === f.id ? "bg-stone-900 text-white" : "bg-white text-stone-600 ring-1 ring-stone-200"}`}>{f.label}</button>
        ))}
      </div>
      {!rows ? (
        <Spinner />
      ) : rows.length === 0 ? (
        <Empty title="No hay mensajes aquí">Cuando alguien escriba desde el sitio, aparecerá en esta lista.</Empty>
      ) : (
        <ul className="space-y-3">
          {rows.map((m) => (
            <li key={m.id} className={`rounded-2xl border bg-white p-4 shadow-sm sm:p-5 ${m.status === "nuevo" ? "border-amber-300" : "border-stone-200"}`} onClick={() => m.status === "nuevo" && setStatus(m, "leido")}>
              <div className="flex flex-wrap items-center gap-2">
                <p className="mr-auto text-lg font-semibold">{m.name}</p>
                <Badge tone={KIND[m.kind].tone}>{KIND[m.kind].label}</Badge>
                <Badge tone={STATUS[m.status].tone}>{STATUS[m.status].label}</Badge>
              </div>
              <p className="mt-1 text-xs text-stone-500">{new Date(m.created_at).toLocaleString("es-NI", { dateStyle: "medium", timeStyle: "short", timeZone: "America/Managua" })}</p>
              <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-stone-600">
                {m.phone && <a href={`tel:${m.phone.replace(/\D/g, "")}`} className="flex items-center gap-1.5 hover:text-stone-900"><Phone className="size-4" />{m.phone}</a>}
                {m.email && <a href={`mailto:${m.email}`} className="flex items-center gap-1.5 break-all hover:text-stone-900"><Mail className="size-4" />{m.email}</a>}
                {m.event_date && <span className="flex items-center gap-1.5"><CalendarDays className="size-4" />{formatDate(m.event_date)}</span>}
                {m.guests && <span className="flex items-center gap-1.5"><Users className="size-4" />{m.guests} personas</span>}
              </div>
              {m.message && <p className="mt-3 whitespace-pre-line rounded-xl bg-stone-50 p-3 text-[15px] text-stone-800">{m.message}</p>}
              <div className="mt-4 flex flex-wrap gap-2">
                {m.phone && (
                  <a href={waHref(m.phone, `Hola ${m.name.split(" ")[0]}, le saludamos de Restaurante Mi Choza.`)} target="_blank" rel="noopener" onClick={() => setStatus(m, "respondido")} className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-[#25d366] px-4 text-sm font-semibold text-[#06210f]">
                    <WhatsAppIcon className="size-4" /> Responder por WhatsApp
                  </a>
                )}
                {m.status !== "respondido" && <button type="button" onClick={() => setStatus(m, "respondido")} className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-stone-300 bg-white px-4 text-sm font-semibold"><Check className="size-4" /> Marcar respondido</button>}
                {m.status !== "archivado" && <button type="button" onClick={() => setStatus(m, "archivado")} className="inline-flex min-h-10 items-center gap-2 rounded-xl px-3 text-sm font-semibold text-stone-600 hover:bg-stone-100"><Archive className="size-4" /> Archivar</button>}
                <button type="button" onClick={() => remove(m)} className="ml-auto inline-flex min-h-10 items-center gap-2 rounded-xl px-3 text-sm font-semibold text-red-600 hover:bg-red-50"><Trash2 className="size-4" /> Eliminar</button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
