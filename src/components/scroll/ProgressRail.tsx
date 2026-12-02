"use client";

import { useRef, type ElementType, type ReactNode } from "react";
import { gsap, MQ, registerGsap, useIsoLayoutEffect } from "@/lib/motion";

/**
 * Riel de progreso: una línea vertical a la izquierda se llena a medida
 * que se recorre la lista. Atado al scroll, reversible.
 * Sin movimiento el riel no se muestra.
 */
export function ProgressRail({
  children,
  as: Tag = "div",
  className = "",
}: {
  children: ReactNode;
  as?: ElementType;
  className?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const rail = useRef<HTMLSpanElement>(null);

  useIsoLayoutEffect(() => {
    registerGsap();
    const el = ref.current;
    const line = rail.current;
    if (!el || !line) return;
    const mm = gsap.matchMedia();
    mm.add(MQ.motion, () => {
      gsap.set(line, { autoAlpha: 1, scaleY: 0 });
      gsap.to(line, {
        scaleY: 1,
        ease: "none",
        scrollTrigger: { trigger: el, start: "top 70%", end: "bottom 70%", scrub: 0.3 },
      });
      return () => gsap.set(line, { autoAlpha: 0 });
    });
    return () => mm.revert();
  }, []);

  return (
    <Tag ref={ref} className={`relative ${className}`}>
      <span
        ref={rail}
        aria-hidden="true"
        className="pointer-events-none invisible absolute bottom-0 left-0 top-0 z-10 w-[3px] origin-top bg-copper-deep"
      />
      {children}
    </Tag>
  );
}
