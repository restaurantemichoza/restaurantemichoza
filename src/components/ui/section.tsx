import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function Eyebrow({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <p className={`eyebrow flex items-center gap-3 font-label text-xs uppercase tracking-[0.3em] text-amber ${className}`}>
      <span className="h-px w-8 bg-amber/60" />
      {children}
    </p>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  intro,
  action,
  align = "left",
}: {
  eyebrow: string;
  title: React.ReactNode;
  intro?: React.ReactNode;
  action?: { href: string; label: string };
  align?: "left" | "center";
}) {
  return (
    <div className={`sh reveal flex flex-col gap-6 ${align === "center" ? "items-center text-center" : "md:flex-row md:items-end md:justify-between"}`}>
      <div className={align === "center" ? "max-w-2xl" : "max-w-2xl"}>
        <Eyebrow className={align === "center" ? "justify-center" : ""}>{eyebrow}</Eyebrow>
        <h2 className="mt-4 font-display text-4xl leading-[1.05] font-semibold tracking-tight text-balance sm:text-5xl">{title}</h2>
        {intro && <p className="mt-4 text-base leading-relaxed text-pretty text-sand/80 sm:text-lg">{intro}</p>}
      </div>
      {action && (
        <Link href={action.href} className="group inline-flex shrink-0 items-center gap-2 font-label text-sm uppercase tracking-[0.15em] text-amber">
          {action.label}
          <ArrowRight className="size-4 transition group-hover:translate-x-1" />
        </Link>
      )}
    </div>
  );
}

export const btn = {
  primary:
    "inline-flex items-center justify-center gap-2 rounded-full bg-amber px-6 py-3.5 font-label text-sm uppercase tracking-[0.14em] text-ink shadow-lg shadow-amber/25 transition hover:-translate-y-0.5 hover:bg-amber-2 active:translate-y-0",
  ghost:
    "inline-flex items-center justify-center gap-2 rounded-full border border-cream/25 bg-cream/5 px-6 py-3.5 font-label text-sm uppercase tracking-[0.14em] text-cream backdrop-blur transition hover:border-amber hover:text-amber",
  whatsapp:
    "inline-flex items-center justify-center gap-2 rounded-full bg-[#25d366] px-6 py-3.5 font-label text-sm uppercase tracking-[0.14em] text-[#06210f] shadow-lg shadow-[#25d366]/20 transition hover:-translate-y-0.5 hover:brightness-105",
};
