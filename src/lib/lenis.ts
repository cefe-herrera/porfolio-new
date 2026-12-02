import type Lenis from "lenis";

/** Instancia compartida de Lenis (null si está desactivado). */
export const lenisStore: { current: Lenis | null } = { current: null };

export function stopScroll() {
  lenisStore.current?.stop();
}
export function startScroll() {
  lenisStore.current?.start();
}
