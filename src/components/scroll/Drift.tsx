"use client";

import { useRef, type ElementType, type ReactNode } from "react";
import { gsap, MQ, registerGsap, useIsoLayoutEffect } from "@/lib/motion";

/**
 * Deriva: las líneas del título (`.line-mask`) entran desde lados opuestos
 * y se encuentran en su lugar. Atado al scroll, reversible.
 * El contenedor de la sección debe tener `overflow-hidden`.
 */
export function Drift({
  children,
  as: Tag = "div",
  className,
  id,
}: {
  children: ReactNode;
  as?: ElementType;
  className?: string;
  id?: string;
}) {
  const ref = useRef<HTMLElement>(null);

  useIsoLayoutEffect(() => {
    registerGsap();
    const el = ref.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add(MQ.motion, () => {
      const lines = el.querySelectorAll<HTMLElement>(".line-mask");
      gsap.fromTo(
        lines,
        // En pantallas angostas el 9% del ancho no se percibe: se asegura un recorrido mínimo.
        { x: (i) => (i % 2 ? 1 : -1) * Math.max(window.innerWidth * 0.09, 120), opacity: 0.15 },
        {
          x: 0,
          opacity: 1,
          ease: "none",
          stagger: 0.08,
          scrollTrigger: { trigger: el, start: "top 96%", end: "top 42%", scrub: 0.4, invalidateOnRefresh: true },
        }
      );
    });
    return () => mm.revert();
  }, []);

  return (
    <Tag ref={ref} className={className} id={id}>
      {children}
    </Tag>
  );
}
