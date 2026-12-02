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

export type Category = "Integraciones" | "Salud digital" | "Datos y conciliación" | "Infraestructura";

export const categories: Category[] = ["Integraciones", "Salud digital", "Datos y conciliación", "Infraestructura"];

/** Composición gráfica que reemplaza a la captura mientras no exista. */
export type ArtMotif = "ledger" | "pulse" | "ledger-annual" | "layers";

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

export const projects: Project[] = [
  {
    slug: "gateway-cloudbeds",
    title: "Gateway de Cloudbeds",
    client: "Operación hotelera · Cloudbeds",
    category: "Integraciones",
    role: "Diseño y desarrollo de punta a punta",
    scope: ["Producto", "Interfaz", "Integraciones", "Backend", "Despliegue"],
    period: "",
    summary:
      "Quería que otros servicios pudieran consultar disponibilidad, cotizar y cargar reservas en Cloudbeds sin que alguien tuviera que entrar a la web. Armé el servicio, su API y el panel para operarlo.",
    stack: ["TypeScript", "Node.js", "Fastify", "PostgreSQL", "Docker"],
    art: { motif: "ledger", caption: "Reservas ↔ pagos" },
    // BORRADOR basado en el producto real: revisar antes de publicar
    problem:
      "Las reservas de varias propiedades se manejan en Cloudbeds y todo pasaba por su interfaz web. Yo quería que otros servicios pudieran consultar disponibilidad, cotizar, reservar y cancelar por API. El detalle: cada operación tarda entre 1 y 30 segundos, van de a una y del otro lado hay huéspedes reales.",
    participation: [
      "Producto: definí qué tenía que exponer el gateway y cómo se iba a operar todos los días.",
      "Backend: el servicio y su contrato REST (disponibilidad, cotización, reservas y cancelación), con permisos por perfil y API keys con alcance por operación y por propiedad.",
      "Interfaz: el panel de administración, con monitoreo, registro de operaciones, propiedades, reservas, API keys, usuarios y auditoría.",
      "Despliegue: lo puse a correr en un VPS, detrás de HTTPS.",
    ],
    decisions: [
      {
        title: "Un solo proceso para la API y el panel",
        body: "Fastify sirve el contrato REST y el panel de administración. El panel es HTML, CSS y JavaScript sin paso de compilación, con una política de seguridad de contenido estricta y sin recursos de terceros.",
      },
      {
        title: "Escrituras protegidas por interruptores",
        body: "Crear o cancelar una reserva depende de un interruptor general y de uno por propiedad. Las acciones con consecuencias se confirman e indican sobre qué propiedad actúan.",
      },
      {
        title: "El resultado incierto también es un estado",
        body: "Una escritura que no confirma su resultado se registra y se trata como un caso propio, en lugar de reintentarse a ciegas y duplicar una reserva.",
      },
      {
        title: "Estado real antes que estado supuesto",
        body: "El panel diferencia la disponibilidad del gateway de la sesión con Cloudbeds y nunca muestra datos que el backend no informó.",
      },
    ],
    tradeoffs: [
      {
        choice: "Operaciones serializadas, de a una por vez",
        cost: "Reduce el rendimiento máximo, a cambio de un comportamiento predecible frente a un sistema lento y sensible a la concurrencia.",
      },
      {
        choice: "Panel sin framework",
        cost: "Menos componentes reutilizables, a cambio de cero dependencias de frontend y una CSP estricta y simple de auditar.",
      },
    ],
    results: [
      "Una API REST para consultar disponibilidad, cotizar, crear y cancelar reservas.",
      "Un panel donde se ve de un vistazo si el gateway está sano y qué operación necesita atención.",
      "Interruptores de escritura, general y por propiedad, y auditoría de lo que hace cada usuario.",
    ],
    metrics: [],
    gallery: [],
    links: [],
  },
  {
    slug: "telemedicina-salud-com",
    title: "Telemedicina y recetas electrónicas",
    client: "salud.com",
    category: "Salud digital",
    role: "Desarrollador full-stack",
    scope: [], // pendiente: marcar qué capas hiciste
    period: "",
    summary:
      "Trabajé en la plataforma de telemedicina de salud.com: consultas a distancia y recetas electrónicas, conectadas entre sí.",
    stack: ["TypeScript", "REST", "Receta electrónica"],
    art: { motif: "pulse", caption: "Consulta → receta" },
    // BORRADOR: redactado sin datos del proyecto. Revisar todo antes de publicar.
    problem:
      "Había que conectar la consulta, los datos del paciente y la receta sin pasos manuales en el medio, y cumpliendo lo que exige una receta electrónica.",
    participation: [
      "Desarrollé flujos de consulta para profesionales y pacientes.",
      "Integré el circuito de la receta electrónica con la consulta.",
      "Hice mantenimiento y resolví incidentes en producción.",
    ],
    decisions: [
      {
        title: "La receta nace de la consulta",
        body: "La prescripción queda vinculada a la consulta que la originó, para que el recorrido se pueda auditar de punta a punta.",
      },
      {
        title: "Estados explícitos en la consulta",
        body: "La consulta se modela como una secuencia de estados (agendada, en curso, finalizada, con receta) para que la interfaz y las notificaciones respondan a un único criterio.",
      },
    ],
    tradeoffs: [
      {
        choice: "Validaciones estrictas antes de emitir",
        cost: "Agrega pasos para el profesional, a cambio de recetas completas y consistentes.",
      },
    ],
    results: [],
    metrics: [],
    gallery: [],
    links: [],
  },
  {
    slug: "naic-vision2",
    title: "NAIC Vision2",
    client: "NAIC",
    category: "Datos y conciliación",
    role: "Desarrollador full-stack",
    scope: ["Backend", "Pruebas de integración"],
    period: "",
    summary:
      "Trabajé sobre la reconciliación anual de NAIC Vision2 y armé pruebas de integración para poder tocar las reglas sin cruzar los dedos.",
    stack: ["Pruebas de integración", "SQL"],
    art: { motif: "ledger-annual", caption: "Cierre anual · 12 períodos" },
    // BORRADOR: redactado sin datos del proyecto. Revisar todo antes de publicar.
    problem:
      "La reconciliación anual cruza muchísimos registros con reglas que cambian poco, pero que no perdonan errores. Para validar un cambio había que correr el proceso completo y revisar los resultados a mano.",
    participation: [
      "Desarrollé y corregí reglas del proceso de reconciliación anual.",
      "Diseñé pruebas de integración con datos representativos.",
      "Documenté los casos límite y qué resultado se espera en cada uno.",
    ],
    decisions: [
      {
        title: "Pruebas de integración contra escenarios conocidos",
        body: "Cada escenario fija entradas y resultados esperados, de modo que un cambio en las reglas muestra con precisión qué casos modifica.",
      },
      {
        title: "Reglas aisladas y nombradas",
        body: "Las reglas de reconciliación se separan en unidades con nombre propio para poder probarlas, revisarlas y explicarlas por separado.",
      },
    ],
    tradeoffs: [
      {
        choice: "Pruebas más lentas pero cercanas a producción",
        cost: "La suite tarda más que las pruebas unitarias, a cambio de detectar errores que solo aparecen con datos reales.",
      },
    ],
    results: [],
    metrics: [],
    gallery: [],
    links: [],
  },
  {
    slug: "poncho-capital",
    title: "Poncho Capital",
    client: "Poncho Capital",
    category: "Infraestructura",
    role: "Desarrollador full-stack",
    scope: ["Infraestructura", "Despliegue"],
    period: "",
    summary:
      "Me ocupé de la infraestructura de Poncho Capital en GCP y de cómo fue cambiando el despliegue: de pasos manuales a entregas que salen igual cada vez.",
    stack: ["GCP", "Docker", "CI/CD"],
    art: { motif: "layers", caption: "Build → imagen → servicio" },
    // BORRADOR: redactado sin datos del proyecto. Revisar todo antes de publicar.
    problem:
      "Los despliegues dependían de pasos manuales y de cosas que sabían pocas personas. Cada entrega era más lenta de lo necesario y difícil de volver atrás.",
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
];
