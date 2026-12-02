"use client";

import { useRef, type ReactNode } from "react";
import { gsap, MQ, registerGsap, useIsoLayoutEffect } from "@/lib/motion";

/**
 * Parallax: el contenido se desplaza más lento que la página dentro de su marco.
 * Va dentro de un contenedor con `overflow-hidden`; este wrapper debe exceder
 * el marco en vertical (por ejemplo `absolute inset-x-0 -inset-y-[8%]`).
 * Sin movimiento queda quieto, como un recorte apenas más amplio.
 */
export function Parallax({
  children,
  className,
  amount = 7,
}: {
  children: ReactNode;
  className?: string;
  /** Recorrido en % de la altura del wrapper, hacia cada lado. */
  amount?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useIsoLayoutEffect(() => {
    registerGsap();
    const el = ref.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add(MQ.motion, () => {
      gsap.fromTo(
        el,
        { yPercent: -amount },
        {
          yPercent: amount,
          ease: "none",
          scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true },
        }
      );
    });
    return () => mm.revert();
  }, [amount]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
