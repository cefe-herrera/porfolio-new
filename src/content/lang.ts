export type Lang = "es" | "en";

export const htmlLang: Record<Lang, string> = { es: "es-AR", en: "en" };

/** Clave de localStorage donde se recuerda el idioma elegido. */
export const LANG_KEY = "lang";
