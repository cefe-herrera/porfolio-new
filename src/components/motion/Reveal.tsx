"use client";

import { useRef, type ElementType, type ReactNode } from "react";
import { DUR, gsap, isNarrow, MQ, registerGsap, useIsoLayoutEffect } from "@/lib/motion";

/**
 * Revelado breve al entrar en pantalla.
 * - Si contiene `.line-inner`, revela por líneas (máscara + translateY).
 * - Si no, el bloque sube 24px y aparece.
 * Lo que ya está visible al cargar no se oculta nunca: solo se preparan
 * los elementos que están por debajo del pliegue.
 */
export function Reveal({
  children,
  as: Tag = "div",
  className,
  stagger = DUR.stagger,
  delay = 0,
  id,
}: {
  children: ReactNode;
  as?: ElementType;
  className?: string;
  stagger?: number;
  delay?: number;
  id?: string;
}) {
  const ref = useRef<HTMLElement>(null);

  useIsoLayoutEffect(() => {
    registerGsap();
    const el = ref.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add(MQ.motion, () => {
      if (el.getBoundingClientRect().top < window.innerHeight * 0.92) return;
      const lines = el.querySelectorAll<HTMLElement>(".line-inner");
      const targets = lines.length ? lines : [el];
      // En teléfono el gesto es rápido: más recorrido, más tiempo y un disparo más adentro de la pantalla.
      const narrow = isNarrow();
      // y: 0 explícito: si queda un transform previo (doble montaje en desarrollo), GSAP lo leería
      // como desplazamiento en px y la línea terminaría fuera de su máscara.
      const from = lines.length ? { yPercent: 130, y: 0 } : { y: narrow ? 48 : 24, autoAlpha: 0 };
      const to = lines.length ? { yPercent: 0 } : { y: 0, autoAlpha: 1 };
      gsap.set(targets, from);
      gsap.to(targets, {
        ...to,
        duration: narrow ? 0.9 : DUR.reveal,
        ease: "power3.out",
        stagger: narrow ? stagger * 2 : stagger,
        delay,
        scrollTrigger: { trigger: el, start: narrow ? "top 82%" : "top 88%", once: true },
      });
    });
    return () => mm.revert();
  }, [stagger, delay]);

  return (
    <Tag ref={ref} className={className} id={id}>
      {children}
    </Tag>
  );
}
