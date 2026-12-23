"use client";

import { Lines } from "@/components/Lines";
import { ProjectRow } from "@/components/ProjectRow";
import { categories as categoryNames } from "@/content/projects";
import { pad } from "@/lib/format";
import { useContent, usePageTitle } from "@/lib/lang";

const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-");

export function ProjectsPage() {
  const { ui, categories, projects } = useContent();
  const t = ui.projectsPage;
  usePageTitle(t.title);
  const groups = categories
    .map((c, i) => ({ id: slugify(categoryNames[i]), category: c, items: projects.filter((p) => p.category === c) }))
    .filter((g) => g.items.length > 0);

  return (
    <div className="bg-ivory text-graphite">
      <header className="shell grid-editorial gap-y-8 pb-14 pt-[calc(var(--header-h)+3rem)] md:pb-20">
        <div className="col-span-12 border-t border-graphite pt-3 lg:col-span-7">
          <p className="label-mono mb-6 text-stone">{t.index} · {pad(projects.length)} {t.cases}</p>
          <h1 data-route-intro className="display text-[clamp(3.25rem,10.5vw,10rem)]">
            <Lines lines={[t.title]} />
          </h1>
        </div>
        <nav data-route-intro aria-label={t.categories} className="col-span-12 self-end lg:col-span-4 lg:col-start-9">
          <ul className="border-t border-graphite">
            {groups.map((g) => (
              <li key={g.id} className="border-b border-graphite/25">
                <a
                  href={`#${g.id}`}
                  className="flex items-baseline justify-between gap-4 py-3 transition-colors hover:text-copper-deep"
                >
                  <span className="text-lg">{g.category}</span>
                  <span className="label-mono text-stone">{pad(g.items.length)}</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      <div className="shell space-y-20 pb-28">
        {groups.map((g) => (
          <section key={g.id} id={g.id} aria-labelledby={`${g.id}-t`}>
            <div className="flex items-baseline justify-between pb-3">
              <h2 id={`${g.id}-t`} className="label-mono text-[0.9375rem]">
                {g.category}
              </h2>
              <span className="label-mono text-stone">{pad(g.items.length)}</span>
            </div>
            <ul>
              {g.items.map((project) => (
                <ProjectRow key={project.slug} project={project} number={projects.indexOf(project) + 1} />
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
