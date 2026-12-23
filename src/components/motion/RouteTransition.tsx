"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  type ComponentProps,
  type ReactNode,
} from "react";
import { ContourLayers } from "./ContourLayers";
import { DUR, gsap, prefersReducedMotion } from "@/lib/motion";
import { lenisStore } from "@/lib/lenis";

type Phase = "idle" | "covering" | "covered";
/** Portada de la que parte la transición, si el enlace tiene una. */
type Cover = Element | null | undefined;
type Ctx = { start: (href: string, cover?: Cover) => void };

const RouteTransitionContext = createContext<Ctx | null>(null);

const LAYERS = [
  { fill: "var(--p-dark-3)" },
  { fill: "var(--p-field)", stroke: "var(--p-field-ink)" },
  { fill: "var(--p-dark)", stroke: "color-mix(in srgb, var(--p-light) 35%, transparent)" },
];

/** Solo los elementos visibles: Next conserva ocultas (display: none) las páginas anteriores. */
const visible = (selector: string) =>
  Array.from(document.querySelectorAll<HTMLElement>(selector)).filter((el) => el.getClientRects().length > 0);

/** Copia fija de la portada, en el mismo lugar que la original. */
function floatCover(source: Element, parent: HTMLElement) {
  const { left, top, width, height } = source.getBoundingClientRect();
  const copy = source.cloneNode(true) as HTMLElement;
  Object.assign(copy.style, {
    position: "fixed",
    left: `${left}px`,
    top: `${top}px`,
    width: `${width}px`,
    height: `${height}px`,
    zIndex: "2",
  });
  parent.append(copy);
  return copy;
}

/**
 * Transición corta entre rutas. Dos variantes:
 * - Con portada (filas de proyectos): el resto se apaga y la portada viaja hasta su lugar en el caso.
 * - Sin portada: el motivo de franjas.
 * Al llegar, los bloques `[data-route-intro]` de la página nueva entran en cadena;
 * en una carga directa se ven desde el principio.
 *
 * 1. Un <Link> real dispara onNavigate → se cubre la pantalla.
 * 2. Con la pantalla cubierta se ejecuta la navegación real (router.push).
 * 3. Cuando cambia la ruta (nuevo contenido ya montado) se descubre.
 * Atrás/Adelante no pasan por acá: la navegación es inmediata.
 */
export function RouteTransitionProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const overlay = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLParagraphElement>(null);
  const layers = useRef<(HTMLDivElement | null)[]>([]);
  const phase = useRef<Phase>("idle");
  const veil = useRef<HTMLDivElement>(null);
  const flying = useRef<HTMLElement | null>(null);
  const safety = useRef<number | undefined>(undefined);
  const tl = useRef<gsap.core.Timeline | null>(null);
  const setLayer = useCallback((el: HTMLDivElement | null, i: number) => {
    layers.current[i] = el;
  }, []);

  const reveal = useCallback((arrived = false) => {
    window.clearTimeout(safety.current);
    // Montar la página nueva puede trabar algún cuadro: la animación se demora en vez de saltear.
    // Fuera de la transición queda en 0, como pide Lenis (SmoothScroll.tsx).
    gsap.ticker.lagSmoothing(80, 16);
    const copy = flying.current;
    const target = arrived && copy ? visible("[data-case-cover] > *")[0] : undefined;
    const els = layers.current.filter(Boolean) as HTMLDivElement[];
    tl.current?.kill();
    tl.current = gsap
      .timeline({
        onComplete: () => {
          phase.current = "idle";
          gsap.ticker.lagSmoothing(0);
          if (target) target.style.visibility = "";
          copy?.remove();
          flying.current = null;
          if (overlay.current) {
            overlay.current.style.visibility = "hidden";
            overlay.current.style.pointerEvents = "";
          }
          lenisStore.current?.start();
        },
      });
    if (copy) {
      tl.current.to(veil.current, { autoAlpha: 0, duration: 0.45, ease: "power1.out" }, 0);
      if (target) {
        const { left, top, width, height } = target.getBoundingClientRect();
        target.style.visibility = "hidden"; // la copia ocupa su lugar hasta llegar
        // Ancho y alto, no escala: el logo conserva su proporción mientras cambia el marco
        tl.current.to(copy, { left, top, width, height, duration: 0.8, ease: "expo.inOut" }, 0);
      } else {
        tl.current.to(copy, { autoAlpha: 0, duration: 0.3 }, 0);
      }
    } else {
      tl.current.to(label.current, { autoAlpha: 0, duration: 0.15 }).to([...els].reverse(), {
        yPercent: -110,
        duration: DUR.route,
        ease: "power3.inOut",
        stagger: 0.06,
      });
    }
    if (arrived) {
      visible("[data-route-intro]").forEach((block, i) => {
        const lines = block.querySelectorAll(".line-inner");
        tl.current?.from(
          lines.length ? lines : block,
          {
            ...(lines.length ? { yPercent: 130 } : { y: 24, autoAlpha: 0 }),
            duration: 0.7,
            ease: "expo.out",
            stagger: 0.07,
            clearProps: "transform,opacity,visibility",
          },
          0.3 + i * 0.07
        );
      });
    }
  }, []);

  const start = useCallback(
    (href: string, cover?: Cover) => {
      if (phase.current !== "idle" || prefersReducedMotion()) {
        router.push(href);
        return;
      }
      phase.current = "covering";
      const els = layers.current.filter(Boolean) as HTMLDivElement[];
      if (overlay.current) overlay.current.style.visibility = "visible";
      const pushCovered = () => {
        phase.current = "covered";
        router.push(href);
        // Si la navegación no cambia la ruta (o falla), no dejamos la pantalla tapada.
        safety.current = window.setTimeout(() => reveal(), 2500);
      };
      if (cover && overlay.current) {
        // No se frena Lenis: quitaría la barra de scroll y correría las medidas del destino.
        // El scroll lo retiene la capa mientras recibe el puntero.
        overlay.current.style.pointerEvents = "auto";
        tl.current?.kill();
        flying.current = floatCover(cover, overlay.current);
        tl.current = gsap
          .timeline({ onComplete: pushCovered })
          .fromTo(veil.current, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3, ease: "power1.inOut" });
        return;
      }
      if (label.current) label.current.textContent = href.split("#")[0] || "/";
      lenisStore.current?.stop();
      tl.current?.kill();
      tl.current = gsap
        .timeline({ onComplete: pushCovered })
        .fromTo(els, { yPercent: 110, y: 0 }, { yPercent: 0, y: 0, duration: DUR.route, ease: "power3.inOut", stagger: 0.06 })
        .fromTo(label.current, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2 }, "-=0.15");
    },
    [reveal, router]
  );

  // La ruta cambió: el contenido nuevo ya está en el DOM.
  useEffect(() => {
    if (phase.current === "covered") {
      requestAnimationFrame(() => {
        window.scrollTo(0, 0);
        lenisStore.current?.scrollTo(0, { immediate: true, force: true });
        document.getElementById("main")?.focus({ preventScroll: true });
        reveal(true);
      });
    }
  }, [pathname, reveal]);

  useEffect(() => () => window.clearTimeout(safety.current), []);

  // Solo recibe eventos durante el viaje de una portada (pointer-events: auto).
  useEffect(() => {
    const el = overlay.current;
    if (!el) return;
    const hold = (e: Event) => {
      e.preventDefault();
      e.stopPropagation();
    };
    el.addEventListener("wheel", hold, { passive: false });
    el.addEventListener("touchmove", hold, { passive: false });
    return () => {
      el.removeEventListener("wheel", hold);
      el.removeEventListener("touchmove", hold);
    };
  }, []);

  return (
    <RouteTransitionContext.Provider value={{ start }}>
      {children}
      <div
        ref={overlay}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[90] overflow-hidden"
        style={{ visibility: "hidden" }}
      >
        <ContourLayers
          layers={LAYERS}
          layerRef={setLayer}
          initialTransform="translateY(110%)"
        />
        <div ref={veil} className="invisible absolute inset-0 z-[1] bg-graphite" />
        <p ref={label} className="label-mono absolute bottom-8 left-[var(--gutter)] z-10 text-ivory opacity-0" />
      </div>
    </RouteTransitionContext.Provider>
  );
}

type TransitionLinkProps = ComponentProps<typeof Link> & {
  /** Portada que viaja a la página siguiente. Se lee al navegar. */
  cover?: () => Cover;
};

/**
 * Enlace interno con transición. Sigue siendo un <a href> real: abre en pestaña nueva
 * con Ctrl/Cmd/medio, se puede copiar y registra el historial normalmente.
 */
export function TransitionLink({ href, onNavigate, cover, ...rest }: TransitionLinkProps) {
  const ctx = useContext(RouteTransitionContext);
  const pathname = usePathname();
  const url = typeof href === "string" ? href : (href.pathname ?? "/") + (href.hash ? `#${href.hash}` : "");

  return (
    <Link
      href={href}
      {...rest}
      onNavigate={(e) => {
        onNavigate?.(e);
        const path = url.split("#")[0] || pathname;
        // Misma ruta (ancla en la página actual): navegación normal.
        if (!ctx || path === pathname || prefersReducedMotion()) return;
        e.preventDefault();
        ctx.start(url, cover?.());
      }}
    />
  );
}
