"use client";
import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";

/** Script que se ejecuta antes de pintar: aplica el tema guardado (claro por defecto). */
export const THEME_SCRIPT = `try{if(localStorage.getItem("tema")==="oscuro")document.documentElement.classList.add("dark")}catch(e){}`;

export function ThemeToggle({ className = "" }: { className?: string }) {
  const [dark, setDark] = useState<boolean | null>(null);
  useEffect(() => setDark(document.documentElement.classList.contains("dark")), []);

  const toggle = () => {
    const next = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("tema", next ? "oscuro" : "claro");
    } catch {}
    setDark(next);
  };

  const label = dark ? "Cambiar a modo claro" : "Cambiar a modo oscuro";
  return (
    <button type="button" onClick={toggle} aria-label={label} title={label} className={`grid size-11 place-items-center rounded-full border border-cream/15 text-cream transition hover:border-amber/50 hover:text-amber ${className}`}>
      {dark ? <Sun className="size-5" /> : <Moon className="size-5" />}
    </button>
  );
}
