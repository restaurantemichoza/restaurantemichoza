"use client";
import Image from "next/image";
import { useEffect, useState } from "react";

/** overlay: "left" degradado para texto a la izquierda, "center" para texto centrado, "soft" casi sin oscurecer. */
export function HeroSlides({ images, overlay = "left", dots = true }: { images: string[]; overlay?: "left" | "center" | "soft"; dots?: boolean }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (images.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setI((v) => (v + 1) % images.length), 6500);
    return () => clearInterval(t);
  }, [images.length]);

  return (
    <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
      {images.map((src, idx) => (
        <div key={src} className={`absolute inset-0 transition-opacity duration-[1600ms] ease-in-out ${idx === i ? "opacity-100" : "opacity-0"}`}>
          <Image
            src={src}
            alt=""
            fill
            priority={idx === 0}
            sizes="100vw"
            quality={70}
            className="animate-kenburns object-cover"
          />
        </div>
      ))}
      {overlay === "left" && (
        <>
          <div className="absolute inset-0 bg-gradient-to-b from-night/70 via-night/45 to-night" />
          <div className="absolute inset-0 bg-[radial-gradient(70%_60%_at_20%_60%,rgb(18_10_6/0.75),transparent)]" />
        </>
      )}
      {overlay === "center" && (
        <>
          <div className="absolute inset-0 bg-night/55" />
          <div className="absolute inset-0 bg-[radial-gradient(60%_55%_at_50%_50%,rgb(10_6_4/0.55),transparent)]" />
          <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-night to-transparent" />
        </>
      )}
      {overlay === "soft" && <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-black/10" />}
      {dots && images.length > 1 && (
        <div className="absolute bottom-28 right-6 z-10 hidden gap-2 sm:flex">
          {images.map((src, idx) => (
            <span key={src} className={`h-1 rounded-full transition-all duration-700 ${idx === i ? "w-8 bg-amber" : "w-3 bg-cream/40"}`} />
          ))}
        </div>
      )}
    </div>
  );
}
