"use client";

import { ProjectRow } from "@/components/ProjectRow";
import { TransitionLink } from "@/components/motion/RouteTransition";
import { RiseLetters } from "@/components/scroll/RiseLetters";
import { useContent } from "@/lib/lang";
import { pad } from "@/lib/format";

export function ProjectsGallery() {
  const { ui, projects } = useContent();
  return (
    <section id="proyectos" aria-labelledby="proyectos-titulo" className="bg-graphite text-ivory">
      <div className="shell pb-24 pt-12 md:pb-36">
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-copper pt-4">
          <p className="label-mono text-copper">01 — {ui.projects.eyebrow}</p>
          <TransitionLink href="/proyectos" className="label-mono link-rule py-2">
            {ui.projects.index} ↗
          </TransitionLink>
        </div>
        <h2 id="proyectos-titulo" className="display my-10 text-[clamp(3.25rem,11vw,11rem)]">
          <RiseLetters text={ui.projectsPage.title} /> <sup className="label-mono align-top text-copper">({pad(projects.length)})</sup>
        </h2>
        <ul>
          {projects.map((project, i) => (
            <ProjectRow key={project.slug} project={project} number={i + 1} featured />
          ))}
        </ul>
      </div>
    </section>
  );
}
