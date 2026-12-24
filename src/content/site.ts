/**
 * Datos generales del sitio y textos del relato de la home.
 * Todo lo que se muestra en la interfaz sale de acá.
 */
export const site = {
  name: "Cefe Herrera",
  firstName: "Cefe",
  monogram: "CH",
  lastName: "Herrera",
  role: "Desarrollador de software",
  location: "Salta, Argentina",
  coordinates: "24.79°S · 65.41°O",
  year: 2026,
  url: "https://cefeherrera.dev",
  description:
    "Desarrollador de software independiente en Salta, Argentina. Proyectos y decisiones de ingeniería en hotelería, salud y finanzas.",
  stack: ["TypeScript", "Angular", "React / Next.js", "Node.js", "Java · Spring Boot", "SQL", "GCP · AWS", "Docker"],
} as const;

export type StoryPhoto = {
  src: string;
  alt: string;
  width: number;
  height: number;
  /** Ej. "Salta, 2025". */
  caption?: string;
};

export type Glyph = "orbit" | "writing" | "aperture" | "lights";

export type CuriosityItem = {
  topic: string;
  text: string;
  mark: string;
  glyph: Glyph;
  plate?: { src: string; alt: string; caption: string };
};

/**
 * Stack, agrupado por capa. Frontend y Backend salen de cefe-herrera.vercel.app;
 * "Datos y despliegue" sale de las tecnologías que ese sitio lista en la experiencia.
 */
export const stack = {
  title: ["Con qué", "construyo"],
  note: "Las herramientas van cambiando. Estas son las que más usé hasta ahora, de la pantalla al despliegue.",
  plate: {
    src: "/images/lamina-tecnologia.webp",
    alt: "Dos programadoras operan los paneles de la computadora ENIAC en 1946",
    caption: "ENIAC, 1946",
  },
  groups: [
    {
      name: "Frontend",
      items: ["Angular", "React", "Next.js", "TypeScript", "JavaScript", "Tailwind CSS", "Bootstrap", "Sass", "HTML5", "CSS3", "AngularJS"],
    },
    {
      name: "Backend",
      items: ["Java", "Spring Boot", "Node.js", "Express.js", "Nest.js", "PHP", "Laravel", "Python", "Supabase"],
    },
    {
      name: "Datos y despliegue",
      items: ["Oracle DB", "MongoDB", "Redis", "Docker", "OpenShift", "Jenkins", "AWS"],
    },
  ],
};

/**
 * Relato de la home, en el orden en que se lee:
 * presentación → lo que construye → cómo trabaja → lo que le da curiosidad → cierre.
 */
export const story = {
  /** 1. Presentación (primera pantalla, junto al nombre). */
  opening: {
    body: "Antes de escribir código, sigo una tarea de punta a punta. ¿Quién la empieza? ¿Qué necesita la próxima persona?",
    /** Dos palabras tratadas dentro de la presentación: una como código (verde) y otra en cursiva (rojo). */
    code: "de punta a punta",
    accent: "próxima persona",
  },

  /** Microdatos del hero. Son datos reales y chicos, repartidos sobre la retícula. */
  hero: {
    fromLabel: "Origen",
    from: "AR",
    /** Frase partida alrededor del nombre. */
    phrase: ["Aprendí", "por mi cuenta"],
    /** Año del primer trabajo como desarrollador. */
    since: "2020'",
  },

  /** 2. Qué hago (primer scroll; el retrato se mantiene). */
  origin: {
    title: "Qué hago", // solo para lectores de pantalla: el texto reemplaza al título
    body: [
      "Soy desarrollador de software en Salta. Creo aplicaciones web y conecto servicios para proyectos de finanzas, salud y streaming.",
    ],
    /** Dejalo vacío ("") para ocultar el aviso cuando no estés disponible. */
    available: "",
    hello: "Saludame",
  },

  /** Cómo trabajo: del caos al orden (components/home/Process.tsx). */
  // BORRADOR: las frases de `board` son ejemplos; cambiarlas por situaciones reales, sin nombrar clientes.
  // Confirmar también que los pasos describen el trabajo real. Sin plazos ni precios prometidos.
  process: {
    eyebrow: "Cómo trabajo",
    title: ["Traeme", "el caos."],
    promise: "Lo ordeno con software.",
    note: "Planillas duplicadas, mensajes sueltos, pasos que solo conoce una persona. Se puede desenredar.",
    steps: [
      { title: "Lo sigo", body: "Busco la punta: quién empieza la tarea, por dónde pasa y en qué punto se traba." },
      { title: "Lo construyo", body: "Convierto cada paso en software, con avances que podés probar en el camino." },
      { title: "Lo dejo andando", body: "Publicado y en uso, con todo en un solo lugar para la próxima persona." },
    ],
    /** Solo para lectores de pantalla. */
    beforeLabel: "Antes",
    afterLabel: "Ahora",
    /** Una frase del caos y en qué se convierte. Funciona con cinco filas. */
    board: [
      { before: "¿Quién tiene la última versión?", after: "Una sola versión", status: "Al día" },
      { before: "planilla_final_v3.xlsx", after: "Datos en un lugar", status: "Guardado" },
      { before: "Te lo paso por WhatsApp", after: "Pedido registrado", status: "Recibido" },
      { before: "Eso lo sabe una persona", after: "Un paso a la vista", status: "Compartido" },
      { before: "Lo cargo a mano", after: "Carga automática", status: "Listo" },
    ],
  },

  /** 3. Lo que me da curiosidad. `mark` es la palabra que se destaca. */
  curiosity: {
    title: "Lo que me da curiosidad",
    topics: "Ciencia · Literatura · Fotografía",
    // `plate` es la lámina que acompaña cada frase; `glyph` es su animación.
    body: [
      {
        topic: "Ciencia",
        text: "Me gusta la ciencia por esa sensación de descubrir cómo funciona algo que siempre tuve delante.",
        mark: "ciencia",
        glyph: "orbit",
        plate: {
          src: "/images/lamina-ciencia.webp",
          alt: "Dibujo a tinta de dos neuronas de Purkinje con sus ramificaciones, de Santiago Ramón y Cajal",
          caption: "S. Ramón y Cajal — células de Purkinje, 1899",
        },
      },
      {
        topic: "Literatura",
        text: "Leo novelas porque me gusta pasar un rato en la cabeza de alguien que ve el mundo de otra manera.",
        mark: "novelas",
        glyph: "writing",
        plate: {
          src: "/images/lamina-arte.webp",
          alt: "Grabado de Gustave Doré: Don Quijote lee en su sillón rodeado por los personajes de sus libros",
          caption: "G. Doré — Don Quijote en su biblioteca, 1863",
        },
      },
      {
        topic: "Fotografía",
        text: "Y cuando salgo con la cámara, hasta un lugar que conozco de memoria me puede sorprender.",
        mark: "cámara",
        glyph: "aperture",
        plate: undefined, // acá va la fotografía propia (campo `photo`, más abajo)
      },
    ] as CuriosityItem[],
    /**
     * Fotografía PROPIA de Cefe (Salta, una escena callejera, un detalle cotidiano).
     * Pendiente: subirla a /public/images y completar este campo. Mientras esté en
     * `undefined`, la sección se compone solo con texto. No usar fotos de terceros acá.
     */
    photo: undefined as StoryPhoto | undefined,
  },

  /** 4. Entrada a la galería. */
  projects: {
    title: ["Últimamente", "estuve", "construyendo", "estas cosas."],
    note: "Cada caso cuenta qué quería resolver, qué parte hice yo y qué quedó andando.",
  },

  /** 5. Cierre. */
  closing: {
    title: ["¿Tenés algo", "en mente?", "Hablemos."],
    note: "Contame qué tarea se hace a mano, qué sistema quedó chico o qué idea te da vueltas. Con eso alcanza para empezar a conversar.",
    /** Botón principal: abre un correo con este asunto. */
    cta: "Contame tu proyecto",
    subject: "Tengo algo en mente",
  },
};

export type Client = {
  name: string;
  /** Rubro, en una palabra. */
  tag: string;
  logo?: { src: string; width: number; height: number; background?: string };
};

/** Marcas compartidas por la portada, el índice y los casos. */
export const clients: { title: string; items: Client[] } = {
  title: "Con quién trabajé",
  items: [
    {
      name: "Poncho Capital",
      tag: "Finanzas",
      logo: { src: "/images/clients/poncho-logo.png", width: 943, height: 238 },
    },
    {
      name: "DrVirtual",
      tag: "Salud digital",
      logo: { src: "/images/clients/drvirtual-logo.png", width: 572, height: 135, background: "#f5f0eb" },
    },
    {
      name: "LupaProp",
      tag: "Propiedades",
      logo: { src: "/images/clients/lupa-logo.png", width: 1200, height: 406, background: "#9684b7" },
    },
    {
      name: "Streann Media",
      tag: "Streaming",
      logo: { src: "/images/clients/streann-logo.png", width: 964, height: 328 },
    },
    {
      name: "FMA Coliving",
      tag: "Alojamiento",
      logo: { src: "/images/clients/fma-logo.png", width: 599, height: 385 },
    },
  ],
};

/** Menú principal. Las etiquetas están en ui.ts (`menu.items`). */
export const nav = [
  { key: "home", href: "/" },
  { key: "projects", href: "/proyectos" },
  { key: "process", href: "/#como-trabajo" },
  { key: "experience", href: "/#experiencia" },
  { key: "stack", href: "/#stack" },
  { key: "contact", href: "/#contacto" },
] as const;

export type ContactLink = { label: string; href: string; display: string };

/**
 * Enlaces de contacto. Dejá `href` vacío para ocultar uno.
 */
const contactLinks: ContactLink[] = [
  { label: "Email", href: "mailto:armandoher01@gmail.com", display: "armandoher01@gmail.com" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/c3f3-herrera/", display: "in/c3f3-herrera" },
  { label: "GitHub", href: "https://github.com/cefe-herrera", display: "cefe-herrera" },
  { label: "CV (PDF)", href: "", display: "Descargar" }, // pendiente: subir a /public y completar
];

export const contact = contactLinks.filter((l) => l.href.trim() !== "");

/** Créditos de fotografías de terceros (requeridos por las licencias CC BY-SA). */
export const photoCredits = [
  {
    title: "Salta desde el cerro San Bernardo",
    author: "Nicolás Solop",
    license: "CC BY-SA 3.0",
    source: "https://commons.wikimedia.org/wiki/File:Salta_Desde_El_Cerro_San_Bernardo_(242638079)_(cropped).jpeg",
  },
  {
    title: "Quebrada de las Conchas",
    author: "Mikh Luna",
    license: "CC BY-SA 4.0",
    source: "https://commons.wikimedia.org/wiki/File:Quebrada_de_las_Conchas_mountains.jpg",
  },
  {
    title: "Células de Purkinje",
    author: "Santiago Ramón y Cajal",
    license: "dominio público",
    source: "https://commons.wikimedia.org/wiki/File:PurkinjeCell.jpg",
  },
  {
    title: "Don Quijote en su biblioteca",
    author: "Gustave Doré",
    license: "dominio público",
    source: "https://commons.wikimedia.org/wiki/File:Don_Quixote_1.jpg",
  },
  {
    title: "Programadoras de la ENIAC",
    author: "Ejército de EE. UU.",
    license: "dominio público",
    source: "https://commons.wikimedia.org/wiki/File:Two_women_operating_ENIAC_(full_resolution).jpg",
  },
] as const;
