"use client";

import { useRef } from "react";
import { ScrambleText } from "@/components/motion/Scramble";
import { gsap, MQ, registerGsap, useIsoLayoutEffect } from "@/lib/motion";

/**
 * Título de una línea cuyas letras suben una por una desde su máscara.
 * Atado al scroll, reversible. El texto completo queda en un nodo para lectores de pantalla.
 */
export function RiseLetters({ text }: { text: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useIsoLayoutEffect(() => {
    registerGsap();
    const el = ref.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add(MQ.motion, () => {
      gsap.fromTo(
        el.querySelectorAll(".scr"),
        { yPercent: 125, y: 0 },
        {
          yPercent: 0,
          y: 0, // explícito: al remontar, GSAP leería el transform previo como px
          ease: "power2.out",
          stagger: 0.12,
          scrollTrigger: { trigger: el, start: "top 98%", end: "top 58%", scrub: 0.4 },
        }
      );
    });
    return () => mm.revert();
  }, [text]);

  return (
    <>
      <span className="sr-only">{text}</span>
      <span ref={ref} aria-hidden="true" className="line-mask !inline-block align-bottom">
        <ScrambleText text={text} />
      </span>
    </>
  );
}
