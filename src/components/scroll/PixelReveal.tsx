"use client";

import { useRef } from "react";
import { gsap, MQ, registerGsap, ScrollTrigger, useIsoLayoutEffect } from "@/lib/motion";

const hash = (a: number, b: number) => {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

/**
 * Armado en píxeles: tapa una imagen con celdas del color del fondo que se van apagando
 * de abajo hacia arriba, con un frente verde. Es la misma trama del globo de la portada.
 * Va como último hijo de un contenedor `relative`; las celdas toman el color de texto (`text-*`).
 * Atado al scroll, reversible. Lo que ya se ve al cargar la página no se tapa.
 * Sin JS o con movimiento reducido el canvas queda vacío y la imagen se ve entera.
 */
export function PixelReveal({
  className = "text-graphite",
  start = "top 92%",
  end = "top 38%",
  columns = 22,
  front = 1,
}: {
  className?: string;
  start?: string;
  end?: string;
  columns?: number;
  /** Opacidad del frente verde: bajarla si hay texto encima. */
  front?: number;
}) {
  const ref = useRef<HTMLCanvasElement>(null);

  useIsoLayoutEffect(() => {
    registerGsap();
    const cv = ref.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx) return;
    const mm = gsap.matchMedia();

    mm.add(MQ.motion, () => {
      const cover = getComputedStyle(cv).color;
      const accent = getComputedStyle(document.documentElement).getPropertyValue("--p-accent").trim();
      const state = { p: 0 };
      let open = false; // ya visible al cargar: no se tapa
      let w = 0;
      let h = 0;

      const draw = () => {
        ctx.clearRect(0, 0, w, h);
        if (open || state.p >= 1 || !w) return;
        const size = Math.max(14, w / columns);
        const cols = Math.ceil(w / size);
        const rows = Math.ceil(h / size);
        for (let j = 0; j < rows; j++) {
          for (let i = 0; i < cols; i++) {
            // Umbral de la celda: primero las de abajo, con desorden
            const at = 0.5 * (1 - (j + 0.5) / rows) + 0.38 * hash(i, j) + 0.02;
            const past = state.p - at;
            if (past > 0.09) continue;
            if (past > 0 && hash(j, i) < 0.4) continue;
            ctx.fillStyle = past > 0 ? accent : cover;
            ctx.globalAlpha = past > 0 ? front : 1;
            // Bordes enteros: sin costuras entre celdas vecinas
            const x = Math.round(i * size);
            const y = Math.round(j * size);
            ctx.fillRect(x, y, Math.round((i + 1) * size) - x, Math.round((j + 1) * size) - y);
          }
        }
      };

      const resize = () => {
        w = cv.width = cv.clientWidth;
        h = cv.height = cv.clientHeight;
        draw();
      };
      const ro = new ResizeObserver(resize);
      ro.observe(cv);

      const tween = gsap.to(state, {
        p: 1,
        ease: "none",
        onUpdate: draw,
        scrollTrigger: {
          trigger: cv,
          start,
          end,
          scrub: 0.35,
          onRefresh: (self: ScrollTrigger) => {
            open = self.start <= 0;
            draw();
          },
        },
      });
      resize();

      return () => {
        ro.disconnect();
        tween.kill();
        ctx.clearRect(0, 0, w, h);
      };
    });
    return () => mm.revert();
  }, [start, end, columns, front]);

  return (
    <canvas ref={ref} aria-hidden="true" className={`pointer-events-none absolute inset-0 h-full w-full ${className}`} />
  );
}
