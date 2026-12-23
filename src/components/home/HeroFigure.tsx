"use client";

import { useEffect, useRef, type RefObject } from "react";
import { WORLD_H, WORLD_W, worldMask } from "@/content/world";
import { MQ } from "@/lib/motion";

/** Estado que el hero puede animar desde afuera (0 = luz desde la izquierda, 1 = desde la derecha). */
export type FigureState = { light: number };

const CELL = 5; // lado de cada píxel del globo (px CSS)
const STEP = CELL + 2;
const RAD = Math.PI / 180;

/** Salta, en grados */
const SALTA = { lat: -24.79, lon: -65.41 };
/** Hacia dónde mira el globo al asentarse: Sudamérica, con Salta apenas a la izquierda del centro */
const VIEW = { lat: -14, lon: -52 };

const hash = (a: number, b: number) => {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const smooth = (t: number) => {
  const x = clamp(t);
  return x * x * (3 - 2 * x);
};
const easeOut = (t: number) => 1 - Math.pow(1 - clamp(t), 3);

let mask: Uint8Array | null = null;
const isLand = (lat: number, lon: number) => {
  if (!mask) mask = Uint8Array.from(atob(worldMask), (c) => c.charCodeAt(0));
  const x = ((Math.floor(lon + 180) % WORLD_W) + WORLD_W) % WORLD_W;
  const y = Math.min(WORLD_H - 1, Math.max(0, Math.floor(90 - lat)));
  const k = y * WORLD_W + x;
  return (mask[k >> 3] >> (k & 7)) & 1;
};

/**
 * Figura del hero: el mundo en píxeles, con Salta marcada en verde.
 * - La tierra sale de Natural Earth (content/world.ts); el océano es una trama tenue
 *   con meridianos y paralelos, y el borde del globo se insinúa apenas.
 * - Hasta que carga el JavaScript se ve una imagen fija (.hero-globe en globals.css) en la pose
 *   inicial. Desde ahí el globo gira hasta dejar a Salta a la vista;
 *   después se mece despacio. La luz cambia de lado con el scroll (state.light).
 * Canvas 2D. Solo se redibuja mientras está en pantalla; con movimiento reducido
 * se dibuja una vez, ya asentado.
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
      draw(performance.now());
    };

    const draw = (now: number) => {
      if (w < STEP * 4 || h < STEP * 4) return;
      const t = animate ? (now - start) / 1000 : 99;
      ctx.clearRect(0, 0, w, h);

      // Globo centrado en la figura, alineado a la grilla de píxeles
      const zoom = animate ? smooth((state.current.light - 0.18) / 0.82) : 0;
      // Las curvas de nivel entran recién en el tramo final: antes se ve el mundo acercándose
      const relief = smooth((zoom - 0.6) / 0.4);
      const R = Math.min(w * 0.46, h * 0.44) * (1 + zoom * 1.6);
      const cx = Math.round(w / 2 / STEP) * STEP;
      const cy = Math.round((h * 0.5) / STEP) * STEP;

      // Giro de entrada y vaivén lento
      const spin = animate ? 1 - easeOut((t - 0.1) / 2.6) : 0;
      const initialLon = VIEW.lon - spin * 150 + (animate ? Math.sin(t * 0.18) * 7 * smooth((t - 2.4) / 2) : 0);
      const lon0 = initialLon + (SALTA.lon - initialLon) * zoom;
      const lat0 = VIEW.lat + (SALTA.lat - VIEW.lat) * zoom;
      const s0 = Math.sin(lat0 * RAD);
      const c0 = Math.cos(lat0 * RAD);

      // Luz desde arriba, de la izquierda a la derecha según el scroll
      const dir = (state.current?.light ?? 0) * 2 - 1;
      const lx = dir * 0.62;
      const ly = 0.45;
      const lz = 0.65;
      const ln = Math.hypot(lx, ly, lz);

      const scan = animate ? ((t * 0.07) % 1.3) - 0.15 : -1; // barrido lento de arriba hacia abajo
      ctx.fillStyle = light;

      const cols = Math.ceil(w / STEP);
      const rows = Math.ceil(h / STEP);

      // Salta: dónde cae en la grilla y si está del lado visible
      const dl = (SALTA.lon - lon0) * RAD;
      const sp = Math.sin(SALTA.lat * RAD);
      const cp = Math.cos(SALTA.lat * RAD);
      const front = s0 * sp + c0 * cp * Math.cos(dl); // > 0: del lado visible
      const shown = (animate ? smooth((t - 2.3) / 0.5) : 1) * smooth(front / 0.25);
      const mi = Math.round((cx + R * cp * Math.sin(dl) - CELL / 2) / STEP);
      const mj = Math.round((cy - R * (c0 * sp - s0 * cp * Math.cos(dl)) - CELL / 2) / STEP);

      for (let j = 0; j < rows; j++) {
        const sy = j * STEP + CELL / 2;
        const py = (cy - sy) / R;
        for (let i = 0; i < cols; i++) {
          const sx = i * STEP + CELL / 2;
          const px = (sx - cx) / R;
          const rho2 = px * px + py * py;
          let b: number;

          if (rho2 > 1) {
            // fuera del globo: pocas estrellas tenues
            if (hash(i, j) < 0.992 || rho2 < 1.08) continue;
            b = 0.14 + 0.2 * hash(j, i) * (animate ? 0.6 + 0.4 * Math.sin(t * 1.3 + i * 0.7 + j) : 1);
          } else {
            const rho = Math.sqrt(rho2);
            const z = Math.sqrt(1 - rho2);
            const lat = Math.asin(clamp(z * s0 + py * c0, -1, 1)) / RAD;
            const lon = lon0 + Math.atan2(px, z * c0 - py * s0) / RAD;
            const shade = clamp((px * lx + py * ly + z * lz) / ln);
            const limb = smooth((1 - rho) / 0.35); // se apaga hacia el borde

            if (isLand(lat, lon)) {
              b = 0.12 + 0.62 * shade;
              b *= 0.55 + 0.45 * limb;
              if (hash(i * 3, j * 7) > 0.93) b += 0.12; // textura
            } else {
              // océano: trama a cuadros, más meridianos y paralelos cada 30°
              const mLat = Math.abs(((lat + 90) % 30) - 15) > 14.2;
              const mLon = Math.abs(((((lon + 180) % 30) + 30) % 30) - 15) > 14.2;
              if (mLat || mLon) b = 0.07 + 0.1 * shade;
              else if ((i + j) % 2 === 0) b = 0.035 + 0.05 * shade;
              else continue;
              b *= 0.6 + 0.4 * limb;
            }
            if (rho > 0.965) b = Math.max(b, 0.16); // contorno
          }

          if (scan >= 0 && Math.abs(sy / h - scan) < 0.02) b *= 1.5;
          if (animate) b *= 0.93 + 0.07 * hash(i * 13 + Math.floor(t * 4), j);
          // Alrededor de Salta la tierra se aparta: un foso oscuro que deja leer el punto
          if (shown > 0) {
            const dc = Math.max(Math.abs(i - mi), Math.abs(j - mj));
            if (dc <= 1) b *= 1 - shown;
            else if (dc <= 3) b *= 1 - 0.55 * shown;
          }
          if (b < 0.03) continue;
          ctx.globalAlpha = clamp(b, 0, 0.95) * (1 - relief * 0.94);
          ctx.fillRect(i * STEP, j * STEP, CELL, CELL);
        }
      }

      // Único acento: Salta
      if (shown > 0) {
        const mx = mi * STEP + CELL / 2; // centro del punto
        const my = mj * STEP + CELL / 2;
        // Curvas de nivel ilustrativas alrededor del marcador de Salta.
        if (relief > 0) {
          ctx.save();
          ctx.translate(mx, my);
          ctx.scale(R / 600, R / 600);
          for (let k = 1; k <= 24; k++) {
            ctx.beginPath();
            for (let j = 0; j < 144; j++) {
              const a = j * Math.PI / 72;
              const r = (22 + 17 * k) * (1 + 0.17 * Math.cos(3 * a + k * 0.09)
                + 0.08 * Math.sin(5 * a - k * 0.14) + 0.035 * Math.cos(9 * a));
              ctx.lineTo(r * Math.cos(a), r * Math.sin(a) * 0.79);
            }
            ctx.closePath();
            ctx.strokeStyle = k === 6 ? accent : light;
            ctx.globalAlpha = relief * (1 - k / 25) * (k % 6 ? 0.46 : 1);
            ctx.lineWidth = k % 6 ? 1 : 2;
            ctx.stroke();
          }
          ctx.restore();
        }
        const D = 9; // lado del punto
        ctx.fillStyle = accent;
        ctx.strokeStyle = accent;
        ctx.lineWidth = 1;

        // pulso: un cuadro que se abre y se apaga
        if (animate) {
          const p = (t * 0.55) % 1;
          const s = Math.round(D + 4 + p * 30);
          ctx.globalAlpha = shown * 0.85 * (1 - p);
          ctx.strokeRect(Math.round(mx - s / 2) + 0.5, Math.round(my - s / 2) + 0.5, s - 1, s - 1);
        }
        ctx.globalAlpha = shown;
        ctx.shadowColor = accent;
        ctx.shadowBlur = 12;
        ctx.fillRect(Math.round(mx - D / 2), Math.round(my - D / 2), D, D);
        ctx.shadowBlur = 0;

        if (w >= 520) {
          const lx0 = Math.round(mx);
          const top = Math.round(my - D / 2) - 6;
          ctx.font = `500 11px ${getComputedStyle(cv).fontFamily}`;
          const coords = cv.dataset.coordinates ?? "";
          const tw = Math.max(ctx.measureText("SALTA").width, ctx.measureText(coords).width);
          // placa oscura bajo la etiqueta y el tallo, para que no compitan con la tierra
          ctx.clearRect(lx0 - 2, top - 50, 5, 50);
          ctx.clearRect(lx0 + 4, top - 58, tw + 10, 34);
          ctx.globalAlpha = shown * 0.8;
          ctx.fillRect(lx0, top - 48, 1, 48);
          ctx.globalAlpha = shown;
          ctx.fillText("SALTA", lx0 + 9, top - 43);
          ctx.fillStyle = light;
          ctx.globalAlpha = shown * 0.75;
          ctx.fillText(coords, lx0 + 9, top - 29);
        }
      }
      ctx.globalAlpha = 1;
      if (cv.parentElement) cv.parentElement.style.backgroundImage = "none"; // ya hay dibujo: se retira la imagen fija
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
    // El contenedor lleva la imagen fija: sin JavaScript, el navegador no le da tamaño al canvas
    <div className={`hero-globe ${className ?? ""}`}>
      <canvas
        ref={canvas}
        role="img"
        aria-label={label}
        data-coordinates={coordinates} // se lee al dibujar: cambiar de idioma no reinicia la figura
        className="block h-full w-full font-mono"
      />
    </div>
  );
}
