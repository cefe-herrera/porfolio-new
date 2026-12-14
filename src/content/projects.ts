/**
 * Proyectos y casos de estudio, contados en primera persona.
 *
 * Cada caso responde tres preguntas:
 *   - `problem`        → qué quería construir o resolver
 *   - `participation`  → qué partes hice yo
 *   - `results`        → qué quedó funcionando (solo hechos confirmados)
 *
 * Reglas de edición:
 * - Todo campo opcional vacío ("", [] o undefined) se oculta en la interfaz.
 * - `scope` marca el alcance real en ese proyecto (Producto, Interfaz, Integraciones,
 *   Backend, Despliegue…). Poné solo lo que efectivamente hiciste.
 * - `metrics`, `period`, `cover`, `gallery` y `links` quedan pendientes hasta tener datos reales.
 * - Los textos marcados como BORRADOR hay que revisarlos antes de publicar.
 */

export const categories = ["Finanzas", "Propiedades", "Alojamiento", "Salud digital", "Streaming"] as const;
export type Category = (typeof categories)[number];

export type ArtMotif = "property" | "rooms" | "pulse" | "broadcast" | "layers";

export type Image = { src: string; alt: string; width: number; height: number };

export type Project = {
  slug: string;
  title: string;
  /** Cliente, producto o contexto público. */
  client: string;
  category: Category;
  role: string;
  /** Alcance real: qué capas hice yo en este proyecto. */
  scope: string[];
  /** Ej. "2024 — 2025". Pendiente: se oculta si está vacío. */
  period?: string;
  summary: string;
  stack: string[];
  /** Composición gráfica provisoria. */
  art: { motif: ArtMotif; caption: string };

  /** Qué quería construir o resolver. */
  problem: string;
  /** Qué hice yo. */
  participation: string[];
  decisions: { title: string; body: string }[];
  tradeoffs: { choice: string; cost: string }[];
  /** Qué quedó funcionando. Solo hechos confirmados. */
  results: string[];
  /** Ej. { value: "−40 %", label: "tiempo de conciliación" }. Pendiente. */
  metrics: { value: string; label: string }[];
  /** Captura principal (reemplaza la composición gráfica). Pendiente. */
  cover?: Image;
  gallery: Image[];
  links: { label: string; href: string }[];
};

function profile(slug: string, title: string, category: Category, motif: ArtMotif, summary: string): Project {
  return {
    slug, title, category, client: title, summary, art: { motif, caption: category },
    role: "", scope: [], stack: [], problem: "", participation: [], decisions: [],
    tradeoffs: [], results: [], metrics: [], gallery: [], links: [],
  };
}

export const projects: Project[] = [
  {
    slug: "poncho-capital",
    title: "Poncho Capital",
    client: "Poncho Capital",
    category: "Finanzas",
    role: "Desarrollador full-stack",
    scope: ["Infraestructura", "Despliegue"],
    period: "",
    summary:
      "Publicar una nueva versión de Poncho Capital requería varios pasos manuales. Trabajé en la infraestructura y en la automatización de esas entregas.",
    stack: ["GCP", "Docker", "CI/CD"],
    art: { motif: "layers", caption: "Build → imagen → servicio" },
    // BORRADOR: redactado sin datos del proyecto. Revisar todo antes de publicar.
    problem:
      "El equipo necesitaba poder repetir una entrega e identificar qué versión estaba desplegada en cada entorno.",
    participation: [
      "Puse los servicios en contenedores y definí los entornos.",
      "Automaticé el build y el despliegue en GCP.",
      "Documenté cómo se hace una entrega.",
    ],
    decisions: [
      {
        title: "Imágenes inmutables por versión",
        body: "Cada versión produce una imagen identificable, lo que permite desplegar y revertir sin reconstruir.",
      },
      {
        title: "Servicios administrados antes que servidores propios",
        body: "Se priorizan servicios administrados de GCP para reducir el mantenimiento operativo del equipo.",
      },
    ],
    tradeoffs: [
      {
        choice: "Servicios administrados",
        cost: "Menos control fino sobre el entorno de ejecución, a cambio de menos mantenimiento y escalado automático.",
      },
    ],
    results: [],
    metrics: [],
    gallery: [],
    links: [],
  },
  profile("lupaprop", "LupaProp", "Propiedades", "property", "Proyecto para el sector inmobiliario."),
  profile("fma-coliving", "FMA Coliving", "Alojamiento", "rooms", "Proyecto de alojamiento y espacios compartidos."),
  profile("drvirtual", "DrVirtual", "Salud digital", "pulse", "Proyecto de salud digital y atención a distancia."),
  {
    ...profile("streann-media", "Streann Media", "Streaming", "broadcast",
      "Desarrollé funciones para Streann Studio e integraciones para distribuir contenido en Meta, Twitch y YouTube."),
    role: "Desarrollador full-stack",
    period: "Oct 2021 — Ene 2023",
    scope: ["Streaming", "Integraciones", "Monetización"],
    stack: ["Angular", "Node.js", "WebRTC", "WebSockets", "Express", "MongoDB", "AWS EC2", "S3"],
    participation: [
      "Diseñé e implementé funcionalidades para Streann Studio.",
      "Integré las APIs de Meta, Twitch y YouTube para distribuir contenido.",
      "Diseñé e implementé una plataforma de monetización de contenido.",
    ],
  },
];
