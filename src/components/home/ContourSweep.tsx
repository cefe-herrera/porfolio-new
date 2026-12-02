"use client";

import { useCallback, useRef } from "react";
import { ContourLayers } from "@/components/motion/ContourLayers";
import { gsap, MQ, registerGsap, useIsoLayoutEffect } from "@/lib/motion";

const LAYERS = [
  { fill: "var(--p-dark)" },
  { fill: "var(--p-field-2)", stroke: "var(--p-field-ink)" },
  { fill: "var(--p-field)" },
];

/**
 * Entrada a los proyectos, la transición más marcada de la home: del papel al campo de color,: capas con borde de curva de nivel
 * que suben escalonadas, atadas al scroll.
 */
export function ContourSweep() {
  const root = useRef<HTMLDivElement>(null);
  const layers = useRef<(HTMLDivElement | null)[]>([]);
  const setLayer = useCallback((el: HTMLDivElement | null, i: number) => {
    layers.current[i] = el;
  }, []);

  useIsoLayoutEffect(() => {
    registerGsap();
    const el = root.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add(MQ.motion, () => {
      el.dataset.enhanced = "true";
      const els = layers.current.filter(Boolean) as HTMLDivElement[];
      gsap.fromTo(
        els,
        { yPercent: 100 },
        {
          yPercent: 0,
          ease: "none",
          stagger: 0.18,
          scrollTrigger: { trigger: el, start: "top 95%", end: "bottom 45%", scrub: 0.4 },
        }
      );
      return () => {
        delete el.dataset.enhanced;
      };
    });
    return () => mm.revert();
  }, []);

  return (
    <div
      ref={root}
      aria-hidden="true"
      className="sweep relative z-10 h-16 overflow-hidden data-[enhanced]:-mb-20 data-[enhanced]:h-20"
    >
      <ContourLayers layers={LAYERS} layerRef={setLayer} />
    </div>
  );
}
