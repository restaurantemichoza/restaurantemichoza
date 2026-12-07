import Image from "next/image";
import { Eyebrow } from "@/components/ui/section";

export function PageHero({ eyebrow, title, intro, image }: { eyebrow: string; title: string; intro?: string; image?: string }) {
  return (
    <section className="page-hero relative isolate overflow-hidden pb-12 pt-14 sm:pb-16 sm:pt-20">
      {image && <Image src={image} alt="" fill priority sizes="100vw" className="-z-10 object-cover opacity-35" />}
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-night/50 via-night/85 to-night" />
      <div className="page-hero-in mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Eyebrow>{eyebrow}</Eyebrow>
        <h1 className="page-title mt-4 font-display text-5xl leading-none font-semibold tracking-tight text-balance sm:text-7xl">{title}</h1>
        {intro && <p className="mt-5 max-w-2xl text-lg leading-relaxed text-pretty text-sand/85">{intro}</p>}
      </div>
    </section>
  );
}
