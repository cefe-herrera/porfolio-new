"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useLayoutEffect } from "react";

let registered = false;
export function registerGsap() {
  if (registered || typeof window === "undefined") return;
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
  registered = true;
}

export const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

export const MQ = {
  motion: "(prefers-reduced-motion: no-preference)",
  reduce: "(prefers-reduced-motion: reduce)",
  /** Galería horizontal: escritorio con altura suficiente */
  desktop: "(min-width: 1024px) and (min-height: 600px)",
  /** Transformación del hero: cualquier pantalla con alto razonable */
  tall: "(min-height: 520px)",
};

/** Duraciones base (segundos). */
export const DUR = { reveal: 0.55, stagger: 0.055, route: 0.42 };
export const EASE = { mask: "power3.out", inOut: "power3.inOut" };

/** Pantalla angosta (teléfono): los revelados viajan más y duran más para que se lleguen a ver. */
export function isNarrow() {
  return typeof window !== "undefined" && window.innerWidth < 768;
}

export function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia(MQ.reduce).matches;
}

export { gsap, ScrollTrigger };
