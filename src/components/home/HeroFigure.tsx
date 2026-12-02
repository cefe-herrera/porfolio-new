"use client";

import { useEffect, useRef, type RefObject } from "react";
import { skyline } from "@/content/skyline";
import { MQ } from "@/lib/motion";

/** Estado que el hero puede animar desde afuera (0 = luz de la mañana, 1 = luz de la tarde). */
export type FigureState = { light: number };

const CELL_W = 5; // ancho de cada columna de luz (px CSS)
const CELL_H = 3;
const GAP_X = 3;
const GAP_Y = 2;

const hash = (a: number, b: number) => {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const smooth = (t: number) => {
  const x = clamp(t);
  return x * x * (3 - 2 * x);
};
/** Ruido suave en una dimensión */
const noise = (x: number, seed: number) => {
  const i = Math.floor(x);
  const f = x - i;
  return hash(i, seed) * (1 - smooth(f)) + hash(i + 1, seed) * smooth(f);
};
/** Perfil real de los cerros, interpolado (u en 0..1) */
const ridge = (u: number) => {
  const p = clamp(u) * (skyline.length - 1);
  const i = Math.floor(p);
  const f = p - i;
  return skyline[i] * (1 - f) + skyline[Math.min(skyline.length - 1, i + 1)] * f;
};

/**
 * Figura del hero: los cerros de Salta dibujados con columnas de luz.
 * - El perfil del fondo es el real de la Quebrada de las Conchas (content/skyline.ts);
 *   los planos más cercanos y los estratos se generan a partir de él.
 * - Al cargar, las columnas suben de abajo hacia arriba: la figura se construye.
 * - Sin borde: se apaga hacia los costados y hacia abajo hasta fundirse con el negro.
 * Canvas 2D. Solo se redibuja mientras está en pantalla; con movimiento reducido
 * se dibuja una vez, ya terminada.
 */
export function HeroFigure({
  state,
  label,
  coordinates,
  className,
}: {
  state: RefObject<FigureState>;
  /** Descripción para lectores de pantalla. */
  label: string;
  /** Texto junto al punto que marca Salta. */
  coordinates: string;
  className?: string;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = canvas.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx) return;

    const css = getComputedStyle(document.documentElement);
    const light = css.getPropertyValue("--p-light").trim() || "#f5f0eb";
    const accent = css.getPropertyValue("--p-accent").trim() || "#9df133";
    const animate = window.matchMedia(MQ.motion).matches;

    let w = 0;
    let h = 0;
    let cols = 0;
    let rows = 0;
    let raf = 0;
    let visible = false;
    let start = 0;
    let last = 0;

    const resize = () => {
      const r = cv.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      w = r.width;
      h = r.height;
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.floor(w / (CELL_W + GAP_X));
      rows = Math.floor(h / (CELL_H + GAP_Y));
      draw(performance.now());
    };

    const draw = (now: number) => {
      if (!cols || !rows) return;
      const t = animate ? (now - start) / 1000 : 99;
      const dir = (state.current?.light ?? 0) * 2 - 1; // -1 luz desde la izquierda, 1 desde la derecha
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = light;
      const scan = animate ? ((t * 0.07) % 1.3) - 0.15 : -1; // barrido lento de arriba hacia abajo

      for (let i = 0; i < cols; i++) {
        const u = i / (cols - 1);
        // Tres planos: el perfil real al fondo y dos más cercanos derivados de él
        const r0 = 0.1 + ridge(u) * 0.34;
        const r1 = r0 + 0.13 + (noise(u * 5, 3) - 0.5) * 0.12 + ridge(1 - u * 0.7) * 0.06;
        const r2 = r1 + 0.16 + (noise(u * 3 + 9, 7) - 0.5) * 0.14;
        const s0 = (ridge(u + 0.012) - ridge(u - 0.012)) * 9; // pendiente del perfil
        const s1 = (noise((u + 0.01) * 5, 3) - noise((u - 0.01) * 5, 3)) * 5;
        const side = smooth((u - 0.02) / 0.3) * smooth((1 - u) / 0.16); // se apaga hacia los costados
        // La figura se construye: cada columna sube, de izquierda a derecha
        const grow = animate ? smooth((t - 0.15 - u * 0.9) / 0.75) : 1;
        const x = i * (CELL_W + GAP_X);

        for (let j = 0; j < rows; j++) {
          const v = j / (rows - 1);
          if (1 - v > grow) continue;
          let b: number;
          if (v < r0) {
            // cielo: pocas estrellas tenues
            if (hash(i, j) < 0.988) continue;
            b = 0.16 + 0.22 * hash(j, i) * (animate ? 0.6 + 0.4 * Math.sin(t * 1.3 + i * 0.7 + j) : 1);
          } else if (v < r1) {
            const d = (v - r0) / (r1 - r0);
            b = 0.07 + 0.13 * clamp(0.5 - s0 * dir) + 0.05 * (1 - d);
            if (v - r0 < 0.014) b += 0.42; // la cresta
          } else if (v < r2) {
            const d = v - r1;
            // estratos inclinados de roca
            const band = Math.sin((d * 70 + u * 16 + noise(u * 8, 5) * 2.5) * 1.0);
            b = 0.13 + 0.3 * clamp(0.5 - s1 * dir) + (band > 0.25 ? 0.24 : -0.07);
            b *= 1 - smooth(d / 0.2) * 0.45; // la ladera se oscurece al bajar
            if (d < 0.014) b += 0.3;
          } else {
            const d = v - r2;
            b = 0.05 + (Math.sin(d * 46 - u * 9) > 0.55 ? 0.09 : 0);
            if (d < 0.012) b += 0.2;
          }
          // se apaga hacia abajo y hacia los costados
          b *= side * (1 - smooth((v - 0.5) / 0.42));
          if (scan >= 0 && Math.abs(v - scan) < 0.02) b *= 1.5;
          if (animate) b *= 0.93 + 0.07 * hash(i * 13 + Math.floor(t * 4), j);
          if (b < 0.035) continue;
          ctx.globalAlpha = clamp(b, 0, 0.95);
          ctx.fillRect(x, j * (CELL_H + GAP_Y), CELL_W, CELL_H);
        }
      }

      // Único acento: un punto sobre la cresta, donde está Salta en este relato
      const mu = 0.34;
      const mi = Math.round(mu * (cols - 1));
      const my = (0.1 + ridge(mu) * 0.34) * h;
      const shown = animate ? smooth((t - 1.5) / 0.5) : 1;
      if (shown > 0) {
        ctx.globalAlpha = shown;
        ctx.fillStyle = accent;
        const mx = mi * (CELL_W + GAP_X);
        ctx.fillRect(mx - 1, my - 9, CELL_W + 2, CELL_W + 2);
        if (w >= 520) {
        ctx.globalAlpha = shown * 0.55;
        ctx.fillRect(mx + 2, my - 9 - 46, 1, 44);
        ctx.globalAlpha = shown * 0.9;
        ctx.font = `500 10px ${getComputedStyle(cv).fontFamily}`;
        ctx.fillText("SALTA", mx + 8, my - 9 - 38);
        ctx.fillStyle = light;
        ctx.globalAlpha = shown * 0.5;
        ctx.fillText(cv.dataset.coordinates ?? "", mx + 8, my - 9 - 25);
        }
      }
      ctx.globalAlpha = 1;
    };

    const loop = (now: number) => {
      raf = 0;
      if (!visible) return;
      if (now - last > 60) {
        last = now;
        draw(now);
      }
      raf = requestAnimationFrame(loop);
    };

    start = performance.now();
    const ro = new ResizeObserver(resize);
    ro.observe(cv);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && animate && !raf) raf = requestAnimationFrame(loop);
    });
    io.observe(cv);

    return () => {
      ro.disconnect();
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [state]);

  return (
    <canvas
      ref={canvas}
      role="img"
      aria-label={label}
      data-coordinates={coordinates} // se lee al dibujar: cambiar de idioma no reinicia la figura
      className={`font-mono ${className ?? ""}`}
    />
  );
}
