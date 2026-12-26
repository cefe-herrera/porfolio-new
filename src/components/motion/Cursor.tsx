"use client";

import { useEffect, useRef } from "react";
import { gsap, MQ } from "@/lib/motion";

/** Solo con mouse o trackpad: en táctil no hay puntero que reemplazar. */
const FINE = "(hover: hover) and (pointer: fine)";
/** Lo que la mira encuadra. `data-cursor` permite sumar elementos a mano. */
const TARGETS = 'a[href], button:not(:disabled), summary, [role="button"], label[for], [data-cursor]';

const IDLE = 22; // lado de la mira en reposo (px)
const PAD = 6; // aire entre el elemento y las esquinas
const EDGE = 4; // margen mínimo contra el borde de la ventana
const FOLLOW_MS = 60; // constante de tiempo del seguimiento

/**
 * Puntero de mira: cuatro esquinas que siguen al mouse y, sobre un elemento
 * interactivo, se abren hasta encuadrarlo. El punto central marca la posición exacta.
 * - Se mueve solo con transform, desde el ticker de GSAP.
 * - Con movimiento reducido no hay inercia: las esquinas saltan a su lugar.
 */
export function Cursor() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const [tl, tr, br, bl, dot] = Array.from(el.children) as HTMLElement[];
    const html = document.documentElement;
    const fine = window.matchMedia(FINE);
    const reduce = window.matchMedia(MQ.reduce);

    let mx = 0;
    let my = 0;
    let box = { l: 0, t: 0, r: 0, b: 0 };
    let target: Element | null = null;
    let seen = false;
    let shown = false;
    let pressed = false;
    let dirty = false;
    let lastScroll = 0;

    const show = (on: boolean) => {
      if (shown === on) return;
      shown = on;
      el.classList.toggle("is-on", on);
    };

    const find = (node: EventTarget | null) => (node instanceof Element ? node.closest(TARGETS) : null);

    const goal = () => {
      if (target) {
        const r = target.getBoundingClientRect();
        if (r.width > 0 && r.height > 0) {
          const pad = pressed ? PAD - 4 : PAD;
          return {
            l: Math.max(EDGE, r.left - pad),
            t: Math.max(EDGE, r.top - pad),
            r: Math.min(html.clientWidth - EDGE, r.right + pad),
            b: Math.min(html.clientHeight - EDGE, r.bottom + pad),
          };
        }
      }
      const half = (pressed ? IDLE * 0.65 : IDLE) / 2;
      return { l: mx - half, t: my - half, r: mx + half, b: my + half };
    };

    const paint = () => {
      const { l, t, r, b } = box;
      tl.style.transform = `translate3d(${l}px,${t}px,0)`;
      tr.style.transform = `translate3d(${r}px,${t}px,0) translate(-100%,0)`;
      br.style.transform = `translate3d(${r}px,${b}px,0) translate(-100%,-100%)`;
      bl.style.transform = `translate3d(${l}px,${b}px,0) translate(0,-100%)`;
      dot.style.transform = `translate3d(${mx}px,${my}px,0) translate(-50%,-50%)`;
    };

    const tick = (_time: number, delta: number) => {
      if (!seen) return;
      // Al hacer scroll sin mover el mouse cambia lo que hay debajo del puntero.
      if (window.scrollY !== lastScroll) {
        lastScroll = window.scrollY;
        target = find(document.elementFromPoint(mx, my));
        dirty = true;
      }
      if (target && !target.isConnected) {
        target = null;
        dirty = true;
      }
      // Sobre un elemento se sigue midiendo: puede moverse por su propia animación.
      if (!dirty && !target) return;

      const g = goal();
      const k = reduce.matches ? 1 : 1 - Math.exp(-delta / FOLLOW_MS);
      const dl = g.l - box.l;
      const dt = g.t - box.t;
      const dr = g.r - box.r;
      const db = g.b - box.b;
      const settled = Math.abs(dl) + Math.abs(dt) + Math.abs(dr) + Math.abs(db) < 0.2;
      box = settled ? g : { l: box.l + dl * k, t: box.t + dt * k, r: box.r + dr * k, b: box.b + db * k };
      if (settled) dirty = false;
      el.toggleAttribute("data-active", !!target);
      paint();
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") {
        show(false);
        return;
      }
      mx = e.clientX;
      my = e.clientY;
      target = find(e.target);
      dirty = true;
      if (!seen) {
        seen = true;
        lastScroll = window.scrollY;
        box = goal();
        paint();
      }
      show(true);
    };
    const onDown = () => {
      pressed = true;
      dirty = true;
    };
    const onUp = () => {
      pressed = false;
      dirty = true;
    };
    const onLeave = () => show(false);

    let active = false;
    const enable = () => {
      if (active) return;
      active = true;
      html.classList.add("has-cursor");
      window.addEventListener("pointermove", onMove, { passive: true });
      window.addEventListener("pointerdown", onDown, { passive: true });
      window.addEventListener("pointerup", onUp, { passive: true });
      html.addEventListener("mouseleave", onLeave);
      gsap.ticker.add(tick);
    };
    const disable = () => {
      if (!active) return;
      active = false;
      html.classList.remove("has-cursor");
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      html.removeEventListener("mouseleave", onLeave);
      gsap.ticker.remove(tick);
      seen = false;
      show(false);
    };
    const sync = () => (fine.matches ? enable() : disable());
    sync();
    fine.addEventListener("change", sync);
    return () => {
      fine.removeEventListener("change", sync);
      disable();
    };
  }, []);

  return (
    <div ref={root} className="cursor" aria-hidden="true">
      <i className="cursor-corner" data-c="tl" />
      <i className="cursor-corner" data-c="tr" />
      <i className="cursor-corner" data-c="br" />
      <i className="cursor-corner" data-c="bl" />
      <i className="cursor-dot" />
    </div>
  );
}
