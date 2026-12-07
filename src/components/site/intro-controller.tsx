"use client";
import { useEffect } from "react";

const EXIT = new Set(["intro-out", "intro-fade", "intro-hide", "intro-zoom-out"]);

/**
 * Oculta el overlay cuando termina su animación de salida (o al tocar para saltarla).
 * Se oculta en vez de borrarlo del DOM: React es quien lo administra.
 */
export function IntroController() {
  useEffect(() => {
    const el = document.getElementById("intro");
    if (!el || document.documentElement.classList.contains("intro-seen")) return;
    const done = () => {
      el.style.display = "none";
    };
    const onEnd = (e: AnimationEvent) => {
      if (e.target === el && EXIT.has(e.animationName)) done();
    };
    const skip = () => {
      el.style.animation = "intro-fade .45s ease forwards";
      setTimeout(done, 480);
    };
    el.addEventListener("animationend", onEnd);
    el.addEventListener("click", skip, { once: true });
    // Respaldo por si el navegador no avisa del final
    const t = setTimeout(done, 6500);
    return () => {
      clearTimeout(t);
      el.removeEventListener("animationend", onEnd);
      el.removeEventListener("click", skip);
    };
  }, []);
  return null;
}
