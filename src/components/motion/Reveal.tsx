"use client";

import { useRef, type ElementType, type ReactNode } from "react";
import { DUR, gsap, MQ, registerGsap, useIsoLayoutEffect } from "@/lib/motion";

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
      const from = lines.length ? { yPercent: 130 } : { y: 24, autoAlpha: 0 };
      const to = lines.length ? { yPercent: 0 } : { y: 0, autoAlpha: 1 };
      gsap.set(targets, from);
      gsap.to(targets, {
        ...to,
        duration: DUR.reveal,
        ease: "power3.out",
        stagger,
        delay,
        scrollTrigger: { trigger: el, start: "top 88%", once: true },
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
