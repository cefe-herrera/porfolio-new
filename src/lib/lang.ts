"use client";

import { useEffect, useSyncExternalStore } from "react";
import { content, type Content } from "@/content";
import { LANG_KEY, type Lang } from "@/content/lang";

/**
 * Idioma del sitio: una sola página, cambia el texto.
 * Se guarda en el navegador; el HTML del servidor sale siempre en español.
 */
let current: Lang | null = null;
const listeners = new Set<() => void>();

export function readLang(): Lang {
  if (current === null) {
    try {
      current = localStorage.getItem(LANG_KEY) === "en" ? "en" : "es";
    } catch {
      current = "es"; // almacenamiento bloqueado: el cambio dura hasta recargar
    }
  }
  return current;
}

export function setLang(lang: Lang) {
  current = lang;
  try {
    localStorage.setItem(LANG_KEY, lang);
  } catch {}
  listeners.forEach((l) => l());
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export const useLang = (): Lang => useSyncExternalStore(subscribe, readLang, () => "es");

/** Todo el contenido en el idioma activo. */
export const useContent = (): Content => content[useLang()];

/** Título de la pestaña en el idioma activo. Sin argumento, el de la home. */
export function usePageTitle(title?: string) {
  const { site } = useContent();
  const full = title ? `${title} — ${site.name}` : `${site.name} — ${site.role}`;
  useEffect(() => {
    const apply = () => {
      if (document.title !== full) document.title = full;
    };
    apply();
    // Al navegar, Next inserta después el título en español de `metadata`.
    const observer = new MutationObserver(apply);
    observer.observe(document.head, { childList: true, subtree: true, characterData: true });
    return () => observer.disconnect();
  }, [full]);
}
