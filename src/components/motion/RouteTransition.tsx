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
type Ctx = { start: (href: string) => void };

const RouteTransitionContext = createContext<Ctx | null>(null);

const LAYERS = [
  { fill: "var(--p-dark-3)" },
  { fill: "var(--p-field)", stroke: "var(--p-field-ink)" },
  { fill: "var(--p-dark)", stroke: "color-mix(in srgb, var(--p-light) 35%, transparent)" },
];

/**
 * Transición corta entre rutas con el motivo de franjas.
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
  const safety = useRef<number | undefined>(undefined);
  const tl = useRef<gsap.core.Timeline | null>(null);
  const setLayer = useCallback((el: HTMLDivElement | null, i: number) => {
    layers.current[i] = el;
  }, []);

  const reveal = useCallback(() => {
    window.clearTimeout(safety.current);
    const els = layers.current.filter(Boolean) as HTMLDivElement[];
    tl.current?.kill();
    tl.current = gsap
      .timeline({
        onComplete: () => {
          phase.current = "idle";
          if (overlay.current) overlay.current.style.visibility = "hidden";
          lenisStore.current?.start();
        },
      })
      .to(label.current, { autoAlpha: 0, duration: 0.15 })
      .to([...els].reverse(), {
        yPercent: -110,
        duration: DUR.route,
        ease: "power3.inOut",
        stagger: 0.06,
      });
  }, []);

  const start = useCallback(
    (href: string) => {
      if (phase.current !== "idle" || prefersReducedMotion()) {
        router.push(href);
        return;
      }
      phase.current = "covering";
      const els = layers.current.filter(Boolean) as HTMLDivElement[];
      if (overlay.current) overlay.current.style.visibility = "visible";
      if (label.current) label.current.textContent = href.split("#")[0] || "/";
      lenisStore.current?.stop();
      tl.current?.kill();
      tl.current = gsap
        .timeline({
          onComplete: () => {
            phase.current = "covered";
            router.push(href);
            // Si la navegación no cambia la ruta (o falla), no dejamos la pantalla tapada.
            safety.current = window.setTimeout(reveal, 2500);
          },
        })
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
        reveal();
      });
    }
  }, [pathname, reveal]);

  useEffect(() => () => window.clearTimeout(safety.current), []);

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
        <p ref={label} className="label-mono absolute bottom-8 left-[var(--gutter)] z-10 text-ivory opacity-0" />
      </div>
    </RouteTransitionContext.Provider>
  );
}

type TransitionLinkProps = ComponentProps<typeof Link>;

/**
 * Enlace interno con transición. Sigue siendo un <a href> real: abre en pestaña nueva
 * con Ctrl/Cmd/medio, se puede copiar y registra el historial normalmente.
 */
export function TransitionLink({ href, onNavigate, ...rest }: TransitionLinkProps) {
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
        ctx.start(url);
      }}
    />
  );
}
