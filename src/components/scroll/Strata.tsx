"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, MQ, registerGsap, useIsoLayoutEffect } from "@/lib/motion";

/** Altura de cada capa, en % de la foto: desparejas, como los estratos. */
const BANDS = [14, 21, 11, 24, 13, 17];

/**
 * Foto cortada en capas horizontales que se deslizan hasta encajar, como estratos.
 * Atado al scroll, reversible. Va dentro de un marco `relative overflow-hidden`.
 * Solo la primera capa lleva el texto alternativo.
 */
export function Strata({ src, alt }: { src: string; alt: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useIsoLayoutEffect(() => {
    registerGsap();
    const el = ref.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add(MQ.motion, () => {
      gsap.fromTo(
        el.children,
        { x: 0, xPercent: (i: number) => (i % 2 ? 1 : -1) * (10 + ((i * 7) % 5) * 5) },
        {
          x: 0,
          xPercent: 0,
          ease: "power2.out",
          stagger: { each: 0.06, from: "end" }, // se asientan desde la capa de abajo
          scrollTrigger: { trigger: el, start: "top 65%", end: "top 8%", scrub: 0.4 },
        }
      );
    });
    return () => mm.revert();
  }, []);

  return (
    <div ref={ref} className="absolute inset-0">
      {BANDS.map((height, i) => {
        const top = BANDS.slice(0, i).reduce((a, b) => a + b, 0);
        // Medio punto de solape: sin costuras cuando las capas encajan
        const bottom = i === BANDS.length - 1 ? 0 : 100 - top - height - 0.5;
        return (
          <div key={i} className="absolute inset-0 bg-ivory" style={{ clipPath: `inset(${top}% 0% ${bottom}% 0%)` }}>
            <Image src={src} alt={i === 0 ? alt : ""} fill sizes="100vw" className="object-cover mix-blend-multiply" />
          </div>
        );
      })}
    </div>
  );
}
