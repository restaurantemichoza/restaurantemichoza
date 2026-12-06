"use client";
import { useEffect } from "react";

/**
 * Oculta el overlay cuando termina la animación (o al tocar para saltarla).
 * Se oculta en vez de borrarlo del DOM: React es quien lo administra, y borrarlo
 * a mano rompía la navegación hacia el panel administrativo.
 */
export function IntroController() {
  useEffect(() => {
    const el = document.getElementById("intro");
    if (!el || document.documentElement.classList.contains("intro-seen")) return;
    const done = () => {
      el.style.display = "none";
    };
    const skip = () => {
      el.style.animation = "intro-out .5s cubic-bezier(.16,1,.3,1) forwards";
      setTimeout(done, 520);
    };
    el.addEventListener("click", skip, { once: true });
    const t = setTimeout(done, 3600);
    return () => {
      clearTimeout(t);
      el.removeEventListener("click", skip);
    };
  }, []);
  return null;
}
