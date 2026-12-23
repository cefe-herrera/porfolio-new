/**
 * Texto que se puede "revolver": cada letra va en su propia celda y, mientras se revuelve,
 * muestra glifos al azar encima (uno pleno y otro fantasma, corrido) sin mover el layout.
 * La letra real queda en su lugar, transparente, y fija el ancho de la celda.
 * Uso: <ScrambleText text="..." /> y luego scramble(contenedor) para dispararlo.
 */

import { Fragment } from "react";

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const pick = () => GLYPHS[(Math.random() * GLYPHS.length) | 0];

export function ScrambleText({ text }: { text: string }) {
  return (
    <>
      {text.split(" ").map((word, w) => (
        <Fragment key={w}>
          {w > 0 ? " " : null}
          {/* Cada palabra es un bloque: la línea nunca corta entre dos letras */}
          <span className="inline-block whitespace-nowrap">
            {Array.from(word).map((ch, i) => (
              <span key={i} className="scr">
                {ch}
              </span>
            ))}
          </span>
        </Fragment>
      ))}
    </>
  );
}

const running = new WeakMap<Element, () => void>();

/**
 * Revuelve las letras de `root` y las va asentando de izquierda a derecha.
 * Si ya estaba corriendo sobre el mismo contenedor, vuelve a empezar.
 */
export function scramble(root: Element | null, { stagger = 0.045, hold = 0.32, jitter = 0.28 } = {}) {
  if (!root) return;
  running.get(root)?.();

  const cells = Array.from(root.querySelectorAll<HTMLElement>(".scr"));
  // Todas se revuelven casi a la vez (ola rápida) y se asientan en ola lenta, de izquierda a derecha
  const plan = cells.map((_, k) => ({
    from: k * 14,
    to: (hold + k * stagger + Math.random() * jitter) * 1000,
    next: 0,
  }));
  const start = performance.now();
  let raf = 0;

  const stop = () => {
    cancelAnimationFrame(raf);
    cells.forEach((c) => c.classList.remove("is-scr"));
    running.delete(root);
  };

  const tick = (now: number) => {
    const t = now - start;
    let pending = false;
    cells.forEach((c, k) => {
      const p = plan[k];
      if (t >= p.to) {
        c.classList.remove("is-scr");
        return;
      }
      pending = true;
      if (t < p.from || now < p.next) return;
      p.next = now + 55; // cambia de glifo cada ~55 ms
      c.classList.add("is-scr");
      c.dataset.g = pick();
      c.dataset.g2 = Math.random() < 0.6 ? pick() : "";
    });
    if (pending) raf = requestAnimationFrame(tick);
    else stop();
  };

  running.set(root, stop);
  raf = requestAnimationFrame(tick);
}
