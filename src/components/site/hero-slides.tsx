"use client";
import Image from "next/image";
import { useEffect, useState } from "react";

export function HeroSlides({ images }: { images: string[] }) {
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
      <div className="absolute inset-0 bg-gradient-to-b from-night/70 via-night/45 to-night" />
      <div className="absolute inset-0 bg-[radial-gradient(70%_60%_at_20%_60%,rgb(18_10_6/0.75),transparent)]" />
      {images.length > 1 && (
        <div className="absolute bottom-28 right-6 z-10 hidden gap-2 sm:flex">
          {images.map((src, idx) => (
            <span key={src} className={`h-1 rounded-full transition-all duration-700 ${idx === i ? "w-8 bg-amber" : "w-3 bg-cream/40"}`} />
          ))}
        </div>
      )}
    </div>
  );
}
