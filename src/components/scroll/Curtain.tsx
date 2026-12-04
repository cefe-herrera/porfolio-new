"use client";

import { useRef, type ElementType, type ReactNode } from "react";
import { gsap, isNarrow, MQ, registerGsap, useIsoLayoutEffect } from "@/lib/motion";

/**
 * Telón: los hijos `[data-curtain]` se descubren de abajo hacia arriba,
 * en cadena y una sola vez, cuando el grupo entra en pantalla.
 * Si el grupo ya está visible al cargar, no se oculta.
 */
export function Curtain({
  children,
  as: Tag = "div",
  className,
  stagger = 0.12,
}: {
  children: ReactNode;
  as?: ElementType;
  className?: string;
  stagger?: number;
}) {
  const ref = useRef<HTMLElement>(null);

  useIsoLayoutEffect(() => {
    registerGsap();
    const el = ref.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add(MQ.motion, () => {
      if (el.getBoundingClientRect().top < window.innerHeight * 0.9) return;
      const items = el.querySelectorAll<HTMLElement>("[data-curtain]");
      const narrow = isNarrow();
      if (narrow) {
        // Teléfono: las celdas van apiladas, así que cada una abre su telón al entrar.
        items.forEach((item) => {
          gsap.fromTo(
            item,
            { clipPath: "inset(100% 0% 0% 0%)" },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              duration: 0.9,
              ease: "power3.inOut",
              clearProps: "clipPath",
              scrollTrigger: { trigger: item, start: "top 85%", once: true },
            }
          );
        });
        return;
      }
      gsap.fromTo(
        items,
        { clipPath: "inset(100% 0% 0% 0%)" },
        {
          clipPath: "inset(0% 0% 0% 0%)",
          duration: 0.7,
          ease: "power3.inOut",
          stagger,
          clearProps: "clipPath",
          scrollTrigger: { trigger: el, start: "top 82%", once: true },
        }
      );
    });
    return () => mm.revert();
  }, [stagger]);

  return (
    <Tag ref={ref} className={className}>
      {children}
    </Tag>
  );
}
