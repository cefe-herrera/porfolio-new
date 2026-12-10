"use client";

import type { RefObject } from "react";
import { gsap, MQ, registerGsap, ScrollTrigger, useIsoLayoutEffect } from "@/lib/motion";

/**
 * Corte entre secciones: el fondo cambia de golpe a pantalla completa y después el
 * contenido aparece de a poco.
 *
 * Uso: la sección lleva la clase `flood`, un <FloodLayer /> como primer hijo, y
 * `data-flood-part` en los bloques que entran después del corte (en orden).
 *
 * Estados (data-flood en la sección):
 * - off: antes del corte. La sección toma el color de la anterior y su contenido está oculto,
 *   así que la anterior parece seguir de largo.
 * - on: corte hecho. Una capa fija con el color propio tiñe toda la pantalla.
 * - done: la sección ya llena la pantalla; la capa se apaga sin que se note.
 * Al volver hacia arriba el corte se revierte igual de seco y se repite al bajar.
 * Sin JS o con movimiento reducido no hay corte: cada sección se ve con su fondo.
 */
export function FloodLayer() {
  return <div aria-hidden="true" className="flood-layer" />;
}

/** Color de fondo propio de un elemento, sin el estado del corte. */
function ownBackground(node: HTMLElement) {
  const state = node.dataset.flood;
  if (state) delete node.dataset.flood;
  const bg = getComputedStyle(node).backgroundColor;
  if (state) node.dataset.flood = state;
  return bg;
}

/** Color con el que termina la sección anterior (la primera hermana con fondo opaco). */
function previousBackground(el: HTMLElement) {
  for (let n = el.previousElementSibling; n; n = n.previousElementSibling) {
    if (!(n instanceof HTMLElement)) continue;
    const bg = ownBackground(n);
    if (bg && bg !== "transparent" && !/^rgba\(.*,\s*0\)$/.test(bg)) return bg;
  }
  return getComputedStyle(document.body).backgroundColor;
}

export function useFloodCut(ref: RefObject<HTMLElement | null>) {
  useIsoLayoutEffect(() => {
    registerGsap();
    const el = ref.current;
    if (!el) return;
    const mm = gsap.matchMedia();

    mm.add(MQ.motion, () => {
      const parts = Array.from(el.querySelectorAll<HTMLElement>("[data-flood-part]"));
      el.style.setProperty("--flood-prev", previousBackground(el));
      const hide = () => gsap.set(parts, { autoAlpha: 0, y: 32 });

      let intro: gsap.core.Tween | null = null;
      const reveal = () => {
        intro?.kill();
        intro = gsap.to(parts, {
          autoAlpha: 1,
          y: 0,
          duration: 0.9,
          ease: "power3.out",
          stagger: 0.18,
          delay: 0.2, // un instante de color pleno antes del contenido
        });
      };

      const st = ScrollTrigger.create({
        trigger: el,
        start: "top 60%", // el corte: cuando la sección asoma un poco menos de media pantalla
        end: "bottom bottom",
        refreshPriority: -1, // después de los fijados de la página, que cambian las alturas
        onEnter: () => {
          el.dataset.flood = "on";
          reveal();
        },
        onLeave: () => {
          el.dataset.flood = "done";
        },
        onEnterBack: () => {
          el.dataset.flood = "on";
        },
        onLeaveBack: () => {
          intro?.kill();
          el.dataset.flood = "off";
          hide();
        },
      });

      // Estado inicial según dónde cargó la página
      const y = window.scrollY;
      if (y < st.start) {
        el.dataset.flood = "off";
        hide();
      } else {
        el.dataset.flood = st.isActive ? "on" : "done";
      }

      return () => {
        intro?.kill();
        delete el.dataset.flood;
        el.style.removeProperty("--flood-prev");
      };
    });

    return () => mm.revert();
  }, []);
}
