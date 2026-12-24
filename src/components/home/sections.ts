import type { ComponentType } from "react";
import { Contact } from "./Contact";
import { Curiosity } from "./Curiosity";
import { Experience } from "./Experience";
import { Hero } from "./Hero";
import { Process } from "./Process";
import { ProjectsGallery } from "./ProjectsGallery";
import { Stack } from "./Stack";

/**
 * Secciones de la home, en orden de lectura.
 * Cada una es un módulo independiente con su propio tipo de scroll;
 * para reordenar, quitar o sumar una sección alcanza con editar esta lista.
 * Los comportamientos reutilizables viven en src/components/scroll.
 */
export type HomeSection = {
  key: string;
  /** Qué cuenta la sección. */
  label: string;
  /** Tipo de scroll (con movimiento reducido todas quedan en flujo normal). */
  scroll: string;
  Component: ComponentType;
};

export const homeSections: HomeSection[] = [
  { key: "presentacion", label: "La persona", scroll: "Fijado con cambio de estado", Component: Hero },
  { key: "proyectos", label: "Proyectos", scroll: "Casos en flujo vertical", Component: ProjectsGallery },
  { key: "proceso", label: "Cómo trabajo", scroll: "Fijado: un ovillo se desenreda y ordena la lista", Component: Process },
  { key: "experiencia", label: "Dónde trabajé", scroll: "Riel de progreso", Component: Experience },
  { key: "stack", label: "Con qué construyo", scroll: "Columna pegajosa + lista que se enciende", Component: Stack },
  { key: "curiosidad", label: "Lo que me da curiosidad", scroll: "Fijado: cada tema reemplaza al anterior", Component: Curiosity },
  { key: "contacto", label: "Cierre", scroll: "Flujo natural", Component: Contact },
];
