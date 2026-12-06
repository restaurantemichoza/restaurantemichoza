"use client";
import { useActionState } from "react";
import { CircleAlert, CircleCheck, LoaderCircle, Send } from "lucide-react";
import { sendMessage, type FormState } from "@/app/actions";

const input =
  "w-full rounded-2xl border border-cream/15 bg-night/60 px-4 py-3.5 text-base text-cream placeholder:text-sand/40 focus:border-amber focus:outline-none focus:ring-2 focus:ring-amber/25";

export function ContactForm({ kind = "contacto", showEventFields = false }: { kind?: "contacto" | "reserva" | "evento"; showEventFields?: boolean }) {
  const [state, action, pending] = useActionState<FormState, FormData>(sendMessage, null);

  if (state?.ok) {
    return (
      <div role="status" className="flex flex-col items-center gap-3 rounded-3xl border border-leaf/40 bg-leaf/10 p-10 text-center">
        <CircleCheck className="size-10 text-leaf" />
        <p className="font-display text-2xl">{state.message}</p>
      </div>
    );
  }

  return (
    <form action={action} className="grid gap-4 sm:grid-cols-2">
      <input type="hidden" name="kind" value={kind} />
      <div className="hidden" aria-hidden="true">
        <label>No llenar <input name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>
      <label className="sm:col-span-2">
        <span className="mb-1.5 block text-sm text-sand/80">Nombre completo *</span>
        <input name="name" required minLength={2} maxLength={120} autoComplete="name" className={input} placeholder="Su nombre" />
      </label>
      <label>
        <span className="mb-1.5 block text-sm text-sand/80">Teléfono / WhatsApp</span>
        <input name="phone" type="tel" inputMode="tel" maxLength={40} autoComplete="tel" className={input} placeholder="8888-8888" />
      </label>
      <label>
        <span className="mb-1.5 block text-sm text-sand/80">Correo electrónico</span>
        <input name="email" type="email" maxLength={160} autoComplete="email" className={input} placeholder="nombre@correo.com" />
      </label>
      {showEventFields && (
        <>
          <label>
            <span className="mb-1.5 block text-sm text-sand/80">Fecha del evento</span>
            <input name="event_date" type="date" className={`${input} [color-scheme:dark]`} />
          </label>
          <label>
            <span className="mb-1.5 block text-sm text-sand/80">Número de invitados</span>
            <input name="guests" type="number" min={1} max={2000} inputMode="numeric" className={input} placeholder="50" />
          </label>
        </>
      )}
      <label className="sm:col-span-2">
        <span className="mb-1.5 block text-sm text-sand/80">Mensaje</span>
        <textarea name="message" rows={4} maxLength={3000} className={input} placeholder={showEventFields ? "Tipo de evento, menú que le interesa, horario…" : "¿En qué le podemos ayudar?"} />
      </label>
      {state && !state.ok && (
        <p role="alert" className="flex items-center gap-2 text-sm text-ember sm:col-span-2"><CircleAlert className="size-4" />{state.message}</p>
      )}
      <button type="submit" disabled={pending} className="inline-flex items-center justify-center gap-2 rounded-full bg-amber px-6 py-4 font-label text-sm uppercase tracking-[0.14em] text-ink transition hover:bg-amber-2 disabled:opacity-60 sm:col-span-2">
        {pending ? <LoaderCircle className="size-4 animate-spin" /> : <Send className="size-4" />}
        {pending ? "Enviando…" : showEventFields ? "Solicitar cotización" : "Enviar mensaje"}
      </button>
      <p className="text-xs text-sand/50 sm:col-span-2">Usamos sus datos solo para responder su solicitud.</p>
    </form>
  );
}
