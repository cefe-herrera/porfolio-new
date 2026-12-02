"use client";

import { Lines } from "@/components/Lines";
import { ProjectArt } from "@/components/ProjectArt";
import { TransitionLink } from "@/components/motion/RouteTransition";
import { Reveal } from "@/components/motion/Reveal";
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
          <h1 className="display text-[clamp(3.25rem,10.5vw,10rem)]">
            <Lines lines={[t.title]} />
          </h1>
        </div>
        <nav aria-label={t.categories} className="col-span-12 self-end lg:col-span-4 lg:col-start-9">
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
            <div className="mb-6 flex items-baseline justify-between border-b border-graphite pb-3">
              <h2 id={`${g.id}-t`} className="label-mono text-[0.9375rem]">
                {g.category}
              </h2>
              <span className="label-mono text-stone">{pad(g.items.length)}</span>
            </div>
            <ul className="grid gap-x-6 gap-y-12 md:grid-cols-2 xl:grid-cols-3">
              {g.items.map((p) => {
                const n = projects.indexOf(p) + 1;
                return (
                  <Reveal as="li" key={p.slug} className="group relative flex flex-col">
                    <ProjectArt
                      project={p}
                      t={ui.art}
                      tone={n % 2 ? "dark" : "light"}
                      className="aspect-[4/3] w-full"
                      sizes="(min-width: 1280px) 30vw, (min-width: 768px) 46vw, 100vw"
                    />
                    <div className="label-mono mt-4 flex justify-between gap-4 text-stone">
                      <span>{pad(n)}</span>
                      <span>{p.client}</span>
                    </div>
                    <h3 className="display mt-2 text-[clamp(2rem,3vw,2.75rem)]">
                      <TransitionLink
                        href={`/proyectos/${p.slug}`}
                        className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-copper"
                      >
                        {p.title}
                      </TransitionLink>
                    </h3>
                    <p className="mt-2 text-stone">{p.summary}</p>
                    <dl className="label-mono mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 border-t border-graphite/20 pt-3 text-[0.8125rem]">
                      <dt className="text-stone">{ui.projects.role}</dt>
                      <dd>{p.role}</dd>
                      {p.scope.length > 0 ? (
                        <>
                          <dt className="text-stone">{ui.projects.did}</dt>
                          <dd>{p.scope.join(" · ")}</dd>
                        </>
                      ) : null}
                      <dt className="text-stone">Stack</dt>
                      <dd>{p.stack.join(" · ")}</dd>
                      {p.period ? (
                        <>
                          <dt className="text-stone">{ui.projects.period}</dt>
                          <dd>{p.period}</dd>
                        </>
                      ) : null}
                    </dl>
                    <span
                      aria-hidden="true"
                      className="label-mono mt-4 inline-flex w-fit items-center gap-2 border-b border-copper-deep pb-1 text-copper-deep"
                    >
                      {ui.projects.viewCase} <span className="transition-transform duration-300 group-hover:translate-x-1">→</span>
                    </span>
                  </Reveal>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
