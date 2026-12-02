"use client";

import Lenis from "lenis";
import { useEffect } from "react";
import { gsap, MQ, registerGsap, ScrollTrigger } from "@/lib/motion";
import { lenisStore } from "@/lib/lenis";

/**
 * Suavizado de la rueda del mouse con Lenis.
 * - Usa el scroll nativo del documento: teclado, anclas e historial siguen funcionando.
 * - No suaviza el tacto (syncTouch desactivado) ni se activa con movimiento reducido.
 * - No intercepta anclas: el salto nativo conserva el foco secuencial.
 */
export function SmoothScroll() {
  useEffect(() => {
    registerGsap();
    const mq = window.matchMedia(MQ.motion);
    let lenis: Lenis | null = null;
    let tick: ((time: number) => void) | null = null;

    const enable = () => {
      if (lenis) return;
      lenis = new Lenis({ duration: 1.05, smoothWheel: true, syncTouch: false, anchors: false });
      lenis.on("scroll", ScrollTrigger.update);
      tick = (time: number) => lenis?.raf(time * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
      lenisStore.current = lenis;
    };
    const disable = () => {
      if (tick) gsap.ticker.remove(tick);
      lenis?.destroy();
      lenis = null;
      tick = null;
      lenisStore.current = null;
    };
    const sync = () => (mq.matches ? enable() : disable());
    sync();
    mq.addEventListener("change", sync);
    return () => {
      mq.removeEventListener("change", sync);
      disable();
    };
  }, []);

  return null;
}
