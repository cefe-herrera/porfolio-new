"use client";

import { useRef, type ReactNode } from "react";
import { gsap, MQ, registerGsap, useIsoLayoutEffect } from "@/lib/motion";

/**
 * Lista que se enciende: cada elemento `[data-fill]` pasa de tenue a pleno
 * a medida que cruza la zona de lectura. Atado al scroll, reversible.
 * Sin movimiento todo queda a opacidad plena.
 */
export function TextFill({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useIsoLayoutEffect(() => {
    registerGsap();
    const el = ref.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add(MQ.motion, () => {
      el.querySelectorAll<HTMLElement>("[data-fill]").forEach((item) => {
        gsap.fromTo(
          item,
          { opacity: 0.22 },
          { opacity: 1, ease: "none", scrollTrigger: { trigger: item, start: "top 82%", end: "top 58%", scrub: true } }
        );
      });
    });
    return () => mm.revert();
  }, []);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
