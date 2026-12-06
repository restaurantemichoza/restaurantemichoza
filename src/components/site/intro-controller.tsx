"use client";
import { useEffect } from "react";

/** Quita el overlay del DOM cuando termina la animación (o al tocar para saltarla). */
export function IntroController() {
  useEffect(() => {
    const el = document.getElementById("intro");
    if (!el || document.documentElement.classList.contains("intro-seen")) return;
    const done = () => el.remove();
    const skip = () => {
      el.style.animation = "intro-out .5s cubic-bezier(.16,1,.3,1) forwards";
      setTimeout(done, 520);
    };
    el.addEventListener("click", skip, { once: true });
    const t = setTimeout(done, 3600);
    return () => clearTimeout(t);
  }, []);
  return null;
}
