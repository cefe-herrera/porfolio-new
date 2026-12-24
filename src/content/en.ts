/**
 * Traducción al inglés del contenido.
 * La estructura (slugs, stacks, imágenes, enlaces) sale de site.ts, projects.ts y
 * experience.ts; acá van solo los textos. Si cambiás un texto en español, actualizá
 * también el de acá. El build falla si a un proyecto, experiencia o cliente le falta traducción.
 */
import type { Category, Project } from "./projects";
import type { Experience } from "./experience";
import type { clients, contact, photoCredits, site, stack, story } from "./site";

type Widen<T> = T extends string ? string : T extends readonly (infer U)[] ? Widen<U>[] : T;

export const siteEn: Partial<{ [K in keyof typeof site]: Widen<(typeof site)[K]> }> = {
  role: "Software developer",
  coordinates: "24.79°S · 65.41°W",
  description:
    "Independent software developer in Salta, Argentina. Projects and engineering decisions in hospitality, healthcare and finance.",
};

export const stackEn: typeof stack = {
  title: ["What I", "build with"],
  note: "Tools keep changing. These are the ones I've used most so far, from the screen to deployment.",
  plate: {
    src: "/images/lamina-tecnologia.webp",
    alt: "Two programmers operate the panels of the ENIAC computer in 1946",
    caption: "ENIAC, 1946",
  },
  groups: [], // se arma en index.ts: solo cambia el nombre de cada grupo
};

export const stackGroupsEn: Record<string, string> = { "Datos y despliegue": "Data and deployment" };

export const storyEn: typeof story = {
  opening: {
    body: "Before writing code, I follow a task from end to end. Who starts it? What does the next person need?",
    code: "end to end",
    accent: "next person",
  },
  hero: {
    fromLabel: "From",
    from: "AR",
    phrase: ["I learned", "on my own"],
    since: "2020'",
  },
  origin: {
    title: "What I do",
    body: [
      "I’m a software developer based in Salta. I build web applications and connect services, for finance, healthcare and streaming projects.",
    ],
    available: "",
    hello: "Say hello",
  },
  curiosity: {
    title: "What sparks my curiosity",
    topics: "Science · Literature · Photography",
    body: [
      {
        topic: "Science",
        text: "I like science for that feeling of discovering how something that was always in front of me works.",
        mark: "science",
        glyph: "orbit",
        plate: {
          src: "/images/lamina-ciencia.webp",
          alt: "Ink drawing of two Purkinje neurons and their branches, by Santiago Ramón y Cajal",
          caption: "S. Ramón y Cajal — Purkinje cells, 1899",
        },
      },
      {
        topic: "Literature",
        text: "I read novels because I like spending a while inside the head of someone who sees the world differently.",
        mark: "novels",
        glyph: "writing",
        plate: {
          src: "/images/lamina-arte.webp",
          alt: "Engraving by Gustave Doré: Don Quixote reads in his armchair, surrounded by the characters from his books",
          caption: "G. Doré — Don Quixote in his library, 1863",
        },
      },
      {
        topic: "Photography",
        text: "And when I go out with my camera, even a place I know by heart can surprise me.",
        mark: "camera",
        glyph: "aperture",
        plate: undefined,
      },
    ],
    /** Misma foto que en site.ts, con `alt` y `caption` en inglés. */
    photo: undefined,
  },
  projects: {
    title: ["Lately", "I've been", "building", "these things."],
    note: "Each case covers what I wanted to solve, which part I did and what ended up working.",
  },
  process: {
    eyebrow: "How I work",
    title: ["Bring me", "the chaos."],
    promise: "I sort it out with software.",
    note: "Duplicate spreadsheets, scattered messages, steps only one person knows. It can be untangled.",
    steps: [
      { title: "I follow it", body: "I look for the loose end: who starts the task, where it goes and where it gets stuck." },
      { title: "I build it", body: "I turn each step into software, with progress you can try along the way." },
      { title: "I get it running", body: "Live and in use, with everything in one place for the next person." },
    ],
    beforeLabel: "Before",
    afterLabel: "Now",
    board: [
      { before: "Who has the latest version?", after: "One single version", status: "Up to date" },
      { before: "spreadsheet_final_v3.xlsx", after: "Data in one place", status: "Saved" },
      { before: "I'll send it on WhatsApp", after: "Order on record", status: "Received" },
      { before: "Only one person knows that", after: "A step in plain sight", status: "Shared" },
      { before: "I type it in by hand", after: "Automatic entry", status: "Done" },
    ],
  },
  closing: {
    title: ["Something", "in mind?", "Let's talk."],
    note: "Tell me which task is still done by hand, which system you've outgrown or which idea keeps coming back. That's enough to start talking.",
    cta: "Tell me about your project",
    subject: "I have something in mind",
  },
};

export const clientsEn: Pick<typeof clients, "title"> & {
  items: Record<string, { tag: string }>;
} = {
  title: "Who I've worked with",
  items: {
    "Poncho Capital": { tag: "Finance" },
    DrVirtual: { tag: "Digital health" },
    LupaProp: { tag: "Real estate" },
    "Streann Media": { tag: "Streaming" },
    "FMA Coliving": { tag: "Accommodation" },
  },
};

/** Textos visibles que cambian, por etiqueta del enlace. */
export const contactEn: Record<string, Partial<(typeof contact)[number]>> = {
  "CV (PDF)": { display: "Download" },
};

export const photoCreditsEn: Record<
  (typeof photoCredits)[number]["source"],
  { title: string; author?: string; license?: string }
> = {
  "https://commons.wikimedia.org/wiki/File:Salta_Desde_El_Cerro_San_Bernardo_(242638079)_(cropped).jpeg": {
    title: "Salta from San Bernardo Hill",
  },
  "https://commons.wikimedia.org/wiki/File:Quebrada_de_las_Conchas_mountains.jpg": { title: "Quebrada de las Conchas" },
  "https://commons.wikimedia.org/wiki/File:PurkinjeCell.jpg": { title: "Purkinje cells", license: "public domain" },
  "https://commons.wikimedia.org/wiki/File:Don_Quixote_1.jpg": {
    title: "Don Quixote in his library",
    license: "public domain",
  },
  "https://commons.wikimedia.org/wiki/File:Two_women_operating_ENIAC_(full_resolution).jpg": {
    title: "ENIAC programmers",
    author: "U.S. Army",
    license: "public domain",
  },
};

export const categoriesEn: Record<Category, string> = {
  Finanzas: "Finance",
  Propiedades: "Real estate",
  Alojamiento: "Accommodation",
  "Salud digital": "Digital health",
  Streaming: "Streaming",
};

type ProjectText = Pick<Project, "summary"> & Partial<Pick<
  Project,
  "title" | "role" | "scope" | "summary" | "problem" | "participation" | "decisions" | "tradeoffs" | "results"
>> & {
  caption: string;
} & Partial<Pick<Project, "client" | "period" | "stack" | "metrics" | "cover" | "gallery" | "links">>;

export const projectsEn: Record<string, ProjectText> = {
  lupaprop: { caption: "Real estate", summary: "A project for the real estate sector." },
  "fma-coliving": { caption: "Accommodation", summary: "A project focused on accommodation and shared living spaces." },
  drvirtual: { caption: "Digital health", summary: "A project focused on digital health and remote care." },
  "streann-media": {
    caption: "Streaming",
    summary: "I built features for Streann Studio and integrations for distributing content to Meta, Twitch and YouTube.",
    role: "Full-stack developer",
    period: "Oct 2021 — Jan 2023",
    scope: ["Streaming", "Integrations", "Monetization"],
    participation: [
      "I designed and built features for Streann Studio.",
      "I integrated the Meta, Twitch and YouTube APIs for content distribution.",
      "I designed and built a content monetization platform.",
    ],
  },
  "poncho-capital": {
    title: "Poncho Capital",
    role: "Full-stack developer",
    scope: ["Infrastructure", "Deployment"],
    summary:
      "Releasing a new version at Poncho Capital involved several manual steps. I worked on the infrastructure and automated the release process.",
    caption: "Build → image → service",
    // BORRADOR: traduce un texto por revisar
    problem:
      "The team needed a repeatable way to release software and identify which version was deployed in each environment.",
    participation: [
      "I containerized the services and defined the environments.",
      "I automated the build and the deployment on GCP.",
      "I documented how a release is done.",
    ],
    decisions: [
      {
        title: "Immutable images per version",
        body: "Each version produces an identifiable image, which makes it possible to deploy and roll back without rebuilding.",
      },
      {
        title: "Managed services over self-run servers",
        body: "GCP managed services are preferred, to reduce the team's operational maintenance.",
      },
    ],
    tradeoffs: [
      {
        choice: "Managed services",
        cost: "Less fine-grained control over the runtime environment, in exchange for less maintenance and automatic scaling.",
      },
    ],
    results: [],
  },
};

type ExperienceText = Pick<Experience, "role" | "period" | "summary" | "responsibilities">;

export const experienceEn: Record<string, ExperienceText> = {
  RHT: {
    role: "Full-stack developer",
    period: "Dec 2024 — Present",
    summary: "I develop features for a document management platform, from the interface to the services behind it.",
    responsibilities: [
      "Development and maintenance of REST services for the document platform.",
      "End-to-end implementation of new features, from the frontend to the services.",
    ],
  },
  "Aditi Latam": {
    role: "Full-stack developer",
    period: "Dec 2023 — Nov 2024",
    summary: "Migration of a programming schedule management platform for an entertainment company.",
    responsibilities: [
      "Migration of modules of the programming platform to a cloud architecture.",
      "Frontend and backend development on AWS managed services.",
    ],
  },
  "Sancor Salud": {
    role: "Full-stack developer",
    period: "Nov 2023 — May 2024",
    summary: "Commission settlement and pre-settlement platform for sales advisors.",
    responsibilities: [
      "Development of new features and ongoing maintenance.",
      "Work on commission calculation rules and how they are presented for daily operations.",
    ],
  },
  "Resolvit International": {
    role: "Full-stack developer",
    period: "Mar 2022 — Nov 2023",
    summary: "Migration of a customer service platform, a contracts module and a block explorer.",
    responsibilities: [
      "Migration of a customer service platform for a telecommunications company.",
      "Frontend and backend maintenance of a contract creation and management module (content types, amortization, networks).",
      "Development of a block explorer for a blockchain.",
    ],
  },
  "Streann Media": {
    role: "Full-stack developer",
    period: "Oct 2021 — Jan 2023",
    summary: "Streaming platform, third-party content distribution and monetization.",
    responsibilities: [
      "Design and implementation of features for Streann Studio.",
      "Content distribution to multiple platforms through integrations with external APIs (Meta, Twitch, YouTube).",
      "Design and implementation of a content monetization platform.",
      "Incident management, performance optimization, prioritization and team coordination.",
    ],
  },
  IPersof: {
    role: "Full-stack developer",
    period: "Dec 2020 — Oct 2021",
    summary: "Web modules for a healthcare client and a hybrid mobile app for a banking client.",
    responsibilities: [
      "Development and maintenance of modules of a web application in the healthcare sector.",
      "Frontend and backend development of a hybrid mobile app for a bank.",
    ],
  },
};
