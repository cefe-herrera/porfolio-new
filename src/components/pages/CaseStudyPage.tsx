"use client";

import Image from "next/image";
import type { ReactNode } from "react";
import { Lines } from "@/components/Lines";
import { ProjectArt } from "@/components/ProjectArt";
import { Reveal } from "@/components/motion/Reveal";
import { TransitionLink } from "@/components/motion/RouteTransition";
import { pad } from "@/lib/format";
import { useContent, usePageTitle } from "@/lib/lang";

/** Parte el título en líneas de hasta ~14 caracteres para la máscara. */
function titleLines(title: string) {
  const words = title.split(" ");
  const lines: string[] = [];
  for (const w of words) {
    const last = lines[lines.length - 1];
    if (last && (last + " " + w).length <= 14) lines[lines.length - 1] = last + " " + w;
    else lines.push(w);
  }
  return lines;
}

export function CaseStudyPage({ slug }: { slug: string }) {
  const { ui, projects } = useContent();
  const t = ui.caseStudy;
  const i = projects.findIndex((x) => x.slug === slug);
  const p = projects[i]; // la ruta ya validó el slug
  usePageTitle(p.title);
  const next = projects[(i + 1) % projects.length];

  // Secciones: las vacías no se renderizan y la numeración se ajusta sola.
  const sections: { id: string; title: string; body: ReactNode }[] = [];
  if (p.problem)
    sections.push({
      id: "problema",
      title: t.problem,
      body: <p className="max-w-[58ch] text-xl leading-relaxed md:text-2xl md:leading-snug">{p.problem}</p>,
    });
  if (p.participation.length)
    sections.push({
      id: "participacion",
      title: t.participation,
      body: (
        <ul className="max-w-[62ch] space-y-3 text-lg">
          {p.participation.map((x, k) => (
            <li key={k} className="relative border-b border-ivory/15 pb-3 pl-6">
              <span aria-hidden="true" className="absolute left-0 top-[0.75em] h-px w-3 bg-copper" />
              {x}
            </li>
          ))}
        </ul>
      ),
    });
  if (p.decisions.length)
    sections.push({
      id: "arquitectura",
      title: t.decisions,
      body: (
        <ol className="grid gap-x-8 gap-y-10 md:grid-cols-2">
          {p.decisions.map((d, k) => (
            <li key={k} className="border-t border-ivory/25 pt-4">
              <p className="label-mono mb-3 text-copper">D{pad(k + 1)}</p>
              <h3 className="font-display text-3xl font-normal uppercase leading-none">{d.title}</h3>
              <p className="mt-3 text-ivory/75">{d.body}</p>
            </li>
          ))}
        </ol>
      ),
    });
  if (p.tradeoffs.length)
    sections.push({
      id: "tradeoffs",
      title: t.tradeoffs,
      body: (
        <div className="border-t border-ivory/25">
          <div className="label-mono hidden grid-cols-2 gap-8 border-b border-ivory/15 py-3 text-ash md:grid">
            <span>{t.chose}</span>
            <span>{t.cost}</span>
          </div>
          {p.tradeoffs.map((x, k) => (
            <div key={k} className="grid gap-2 border-b border-ivory/15 py-5 md:grid-cols-2 md:gap-8">
              <p className="text-lg">
                <span className="label-mono mr-2 text-ash md:hidden">{t.chose}</span>
                {x.choice}
              </p>
              <p className="text-ivory/70">
                <span className="label-mono mr-2 text-ash md:hidden">{t.cost}</span>
                {x.cost}
              </p>
            </div>
          ))}
        </div>
      ),
    });
  if (p.results.length || p.metrics.length)
    sections.push({
      id: "resultados",
      title: t.results,
      body: (
        <div className="space-y-10">
          {p.metrics.length > 0 && (
            <dl className="grid grid-cols-2 gap-6 md:grid-cols-4">
              {p.metrics.map((m, k) => (
                <div key={k} className="border-t border-copper pt-3">
                  <dd className="display text-6xl text-copper">{m.value}</dd>
                  <dt className="mt-2 text-ivory/75">{m.label}</dt>
                </div>
              ))}
            </dl>
          )}
          {p.results.length > 0 && (
            <ul className="max-w-[62ch] space-y-3 text-lg">
              {p.results.map((r, k) => (
                <li key={k} className="relative border-b border-ivory/15 pb-3 pl-6">
                  <span aria-hidden="true" className="absolute left-0 top-[0.75em] h-px w-3 bg-copper" />
                  {r}
                </li>
              ))}
            </ul>
          )}
        </div>
      ),
    });
  if (p.gallery.length)
    sections.push({
      id: "capturas",
      title: t.gallery,
      body: (
        <div className="grid gap-6 md:grid-cols-2">
          {p.gallery.map((img) => (
            <Image
              key={img.src}
              src={img.src}
              alt={img.alt}
              width={img.width}
              height={img.height}
              sizes="(min-width: 768px) 45vw, 100vw"
              className="h-auto w-full"
            />
          ))}
        </div>
      ),
    });

  return (
    <article className="bg-graphite text-ivory">
      <header className="grain relative">
        <div className="shell grid-editorial gap-y-10 pb-12 pt-[calc(var(--header-h)+2.5rem)]">
          <div data-route-intro className="col-span-12 flex flex-wrap items-baseline justify-between gap-4 border-t border-ivory/20 pt-3">
            <TransitionLink href="/proyectos" className="label-mono link-rule text-ash hover:text-ivory">
              ← {ui.projects.index}
            </TransitionLink>
            <p className="label-mono text-ash">
              {t.case} {pad(i + 1)} / {pad(projects.length)} · {p.category}
            </p>
          </div>
          <h1 data-route-intro className="display col-span-12 text-[max(min(14.5vw,3.5rem),min(11vw,11rem))] lg:col-span-10">
            <Lines lines={titleLines(p.title)} />
          </h1>
          <p data-route-intro className="col-span-12 max-w-[46ch] text-xl leading-snug text-ivory/85 md:text-2xl lg:col-span-6">
            {p.summary}
          </p>
          <dl data-route-intro className="label-mono col-span-12 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 self-end border-t border-ivory/20 pt-3 lg:col-span-5 lg:col-start-8">
            <dt className="text-ash">{ui.projects.client}</dt>
            <dd>{p.client}</dd>
            {p.role && <><dt className="text-ash">{ui.projects.role}</dt><dd>{p.role}</dd></>}
            {p.scope.length > 0 ? (
              <>
                <dt className="text-ash">{ui.projects.did}</dt>
                <dd>{p.scope.join(" · ")}</dd>
              </>
            ) : null}
            {p.period ? (
              <>
                <dt className="text-ash">{ui.projects.period}</dt>
                <dd>{p.period}</dd>
              </>
            ) : null}
            {p.stack.length > 0 && <><dt className="text-ash">Stack</dt><dd>{p.stack.join(" · ")}</dd></>}
          </dl>
        </div>
        <div data-case-cover className="shell pb-6">
          <ProjectArt project={p} t={ui.art} tone="dark" priority className="aspect-[4/3] w-full md:aspect-[2/1]" sizes="100vw" />
        </div>
      </header>

      {sections.length > 0 && (
        <nav aria-label={t.sectionsLabel} className="shell">
          <ul className="label-mono flex flex-wrap gap-x-6 gap-y-2 border-y border-ivory/15 py-4 text-ash">
            {sections.map((s, k) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className="hover:text-copper">
                  {pad(k + 1)} {s.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}

      <div className="shell pb-24">
        {sections.map((s, k) => (
          <section
            key={s.id}
            id={s.id}
            aria-labelledby={`${s.id}-t`}
            className="grid-editorial gap-y-6 border-b border-ivory/10 py-16 md:py-24"
          >
            <div className="col-span-12 lg:col-span-4">
              <p className="label-mono mb-3 text-copper">{pad(k + 1)}</p>
              <Reveal as="h2" id={`${s.id}-t`} className="display text-[clamp(2.5rem,4.4vw,4.25rem)]">
                <Lines lines={[s.title]} />
              </Reveal>
            </div>
            <Reveal className="col-span-12 lg:col-span-8">{s.body}</Reveal>
          </section>
        ))}

        {p.links.length > 0 && (
          <ul className="flex flex-wrap gap-3 pt-12">
            {p.links.map((l) => (
              <li key={l.href}>
                <a href={l.href} target="_blank" rel="noreferrer" className="btn btn-ghost">
                  {l.label} <span aria-hidden="true">↗</span>
                  <span className="sr-only">{ui.newTab}</span>
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>

      <nav aria-label={t.next} className="border-t border-ivory/15 bg-graphite-2">
        <TransitionLink href={`/proyectos/${next.slug}`} className="group shell block py-16 md:py-24">
          <span className="label-mono text-ash">{t.next} · {next.category}</span>
          <span className="display mt-4 flex items-end justify-between gap-6 text-[max(min(11.5vw,2.75rem),min(8vw,8rem))] transition-colors duration-300 group-hover:text-copper">
            {next.title}
            <span aria-hidden="true" className="shrink-0 transition-transform duration-500 group-hover:translate-x-2">
              →
            </span>
          </span>
        </TransitionLink>
      </nav>
    </article>
  );
}
