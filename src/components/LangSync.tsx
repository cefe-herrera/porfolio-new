"use client";

import { useRef } from "react";
import { htmlLang } from "@/content/lang";
import { readLang, useLang } from "@/lib/lang";
import { registerGsap, ScrollTrigger, useIsoLayoutEffect } from "@/lib/motion";

/**
 * Mantiene <html lang> al día y recalcula el scroll cuando el cambio de texto
 * altera las alturas. También muestra la página si el script del layout la
 * ocultó a la espera del inglés.
 */
export function LangSync() {
  const lang = useLang();
  const shown = useRef("es");

  useIsoLayoutEffect(() => {
    // Durante la hidratación el idioma todavía es el del servidor.
    if (lang !== readLang()) return;
    const html = document.documentElement;
    html.lang = htmlLang[lang];
    delete html.dataset.langPending;
    if (shown.current === lang) return;
    shown.current = lang;
    registerGsap();
    const raf = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(raf);
  }, [lang]);

  return null;
}
