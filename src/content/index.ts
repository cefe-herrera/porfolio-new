import type { Lang } from "./lang";
import {
  categoriesEn,
  clientsEn,
  contactEn,
  experienceEn,
  photoCreditsEn,
  projectsEn,
  siteEn,
  stackEn,
  stackGroupsEn,
  storyEn,
} from "./en";
import { experience, type Experience } from "./experience";
import { categories, projects, type Project } from "./projects";
import { clients, contact, photoCredits, site, stack, story } from "./site";
import { ui } from "./ui";

/** Proyecto ya traducido: la categoría es el texto que se muestra. */
export type LocalProject = Omit<Project, "category"> & { category: string };

const es = {
  ui: ui.es,
  site: { ...site, role: site.role as string, coordinates: site.coordinates as string, description: site.description as string },
  stack,
  story,
  clients,
  contact,
  photoCredits: photoCredits.map((c) => ({ ...c, title: c.title as string, author: c.author as string, license: c.license as string })),
  categories: categories as string[],
  projects: projects as LocalProject[],
  experience: experience as Experience[],
};

export type Content = typeof es;

/** Corta el build si falta una traducción, en vez de mostrar español en la versión en inglés. */
function must<T>(map: Record<string, T>, key: string): T {
  const value = map[key];
  if (!value) throw new Error(`Falta la traducción al inglés de "${key}" en src/content/en.ts`);
  return value;
}

const en: Content = {
  ui: ui.en,
  site: { ...es.site, ...siteEn } as Content["site"],
  stack: { ...stackEn, groups: stack.groups.map((g) => ({ ...g, name: stackGroupsEn[g.name] ?? g.name })) },
  story: storyEn,
  clients: {
    title: clientsEn.title,
    note: clientsEn.note,
    items: clients.items.map((c) => ({ ...c, ...must(clientsEn.items, c.name) })),
  },
  contact: contact.map((c) => ({ ...c, ...contactEn[c.label] })),
  photoCredits: es.photoCredits.map((c) => ({ ...c, ...must(photoCreditsEn, c.source) })),
  categories: categories.map((c) => categoriesEn[c]),
  projects: projects.map((p) => {
    const { caption, ...text } = must(projectsEn, p.slug);
    return { ...p, ...text, category: categoriesEn[p.category], art: { ...p.art, caption } };
  }),
  experience: experience.map((x) => ({ ...x, ...must(experienceEn, x.company) })),
};

/** Todo el contenido, por idioma. En componentes cliente usar useContent() (src/lib/lang.ts). */
export const content: Record<Lang, Content> = { es, en };
