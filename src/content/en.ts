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
    body: "To understand an organization, I like to follow a task from end to end. Who starts it? What does the next person need to know? That curiosity about how things work also draws me to science.",
    code: "end to end",
    accent: "science",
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
      "I'm an independent software developer based in Salta. Before I write code, I want to understand how the people who will use it work.",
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
  closing: {
    title: ["Something", "in mind?", "Let's talk."],
    note: "I enjoy meeting people and talking about projects, even when they're still just an idea.",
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
  Integraciones: "Integrations",
  "Salud digital": "Digital health",
  "Datos y conciliación": "Data and reconciliation",
  Infraestructura: "Infrastructure",
};

type ProjectText = Pick<
  Project,
  "title" | "role" | "scope" | "summary" | "problem" | "participation" | "decisions" | "tradeoffs" | "results"
> & {
  caption: string;
} & Partial<Pick<Project, "client" | "period" | "stack" | "metrics" | "cover" | "gallery" | "links">>;

export const projectsEn: Record<string, ProjectText> = {
  "gateway-cloudbeds": {
    title: "Cloudbeds Gateway",
    client: "Hotel operations · Cloudbeds",
    role: "End-to-end design and development",
    scope: ["Product", "Interface", "Integrations", "Backend", "Deployment"],
    summary:
      "Managing a booking meant opening Cloudbeds. I designed an integration so other systems could check availability, get quotes and book a stay.",
    caption: "Availability → booking",
    // BORRADOR: traduce un texto por revisar
    problem:
      "A booking can go through before its confirmation arrives. The challenge was to distinguish a pending request from a failed one before deciding whether to try again.",
    participation: [
      "Product: I defined what the gateway had to expose and how it would be operated day to day.",
      "Backend: the service and its REST contract (availability, quotes, bookings and cancellation), with role-based permissions and API keys scoped by operation and by property.",
      "Interface: the admin panel, with monitoring, operation log, properties, bookings, API keys, users and auditing.",
      "I deployed the service and its administration panel.",
    ],
    decisions: [
      {
        title: "A single process for the API and the panel",
        body: "Fastify serves the REST contract and the admin panel. The panel is HTML, CSS and JavaScript with no build step, with a strict content security policy and no third-party resources.",
      },
      {
        title: "Writes protected by switches",
        body: "Creating or cancelling a booking depends on a global switch and one per property. Actions with consequences ask for confirmation and state which property they act on.",
      },
      {
        title: "An uncertain result is also a state",
        body: "A write that doesn't confirm its result is logged and treated as a case of its own, instead of being blindly retried and duplicating a booking.",
      },
      {
        title: "Actual state over assumed state",
        body: "The panel distinguishes the gateway's availability from the Cloudbeds session and never shows data the backend didn't report.",
      },
    ],
    tradeoffs: [
      {
        choice: "Serialized operations, one at a time",
        cost: "Lowers maximum throughput, in exchange for predictable behavior against a slow, concurrency-sensitive system.",
      },
      {
        choice: "A panel without a framework",
        cost: "Fewer reusable components, in exchange for zero frontend dependencies and a strict CSP that is simple to audit.",
      },
    ],
    results: [
      "A REST API to check availability, get quotes, and create and cancel bookings.",
      "A panel that shows at a glance whether the gateway is healthy and which operation needs attention.",
      "Write switches, global and per property, and an audit trail of what each user does.",
    ],
  },
  "telemedicina-salud-com": {
    title: "Telemedicine and electronic prescribing",
    role: "Full-stack developer",
    scope: [],
    summary:
      "A remote consultation can end with a prescription. At salud.com I worked on connecting those two parts of patient care.",
    stack: ["TypeScript", "REST", "Electronic prescriptions"],
    caption: "Consultation → prescription",
    // BORRADOR: traduce un texto por revisar
    problem:
      "Practitioners needed to issue a prescription linked to the consultation and the patient’s details.",
    participation: [
      "I developed consultation flows for practitioners and patients.",
      "I integrated the electronic prescription process with the consultation.",
      "I did maintenance and resolved production incidents.",
    ],
    decisions: [
      {
        title: "The prescription starts in the consultation",
        body: "The prescription stays linked to the consultation it came from, so the whole path can be audited end to end.",
      },
      {
        title: "Explicit consultation states",
        body: "The consultation is modeled as a sequence of states (scheduled, in progress, finished, with prescription) so the interface and the notifications follow a single criterion.",
      },
    ],
    tradeoffs: [
      {
        choice: "Strict validation before issuing",
        cost: "Adds steps for the practitioner, in exchange for complete and consistent prescriptions.",
      },
    ],
    results: [],
  },
  "naic-vision2": {
    title: "NAIC Vision2",
    role: "Full-stack developer",
    scope: ["Backend", "Integration tests"],
    summary:
      "During the annual close in NAIC Vision2, changing a rule could affect which records matched. I worked on those rules and their integration tests.",
    stack: ["Integration tests", "SQL"],
    caption: "Annual close · 12 periods",
    // BORRADOR: traduce un texto por revisar
    problem:
      "When a rule changed, we needed to distinguish records that should still match from those where a different outcome was expected.",
    participation: [
      "I developed and fixed rules in the annual reconciliation process.",
      "I designed integration tests with representative data.",
      "I documented the edge cases and the expected result for each one.",
    ],
    decisions: [
      {
        title: "Integration tests against known scenarios",
        body: "Each scenario pins down inputs and expected results, so a change in the rules shows precisely which cases it affects.",
      },
      {
        title: "Isolated, named rules",
        body: "The reconciliation rules are split into named units so they can be tested, reviewed and explained separately.",
      },
    ],
    tradeoffs: [
      {
        choice: "Slower tests, but close to production",
        cost: "The suite takes longer than unit tests, in exchange for catching errors that only appear with real data.",
      },
    ],
    results: [],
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
