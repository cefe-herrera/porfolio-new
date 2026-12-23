"use client";

import { useRef } from "react";
import type { LocalProject } from "@/content";
import { pad } from "@/lib/format";
import { useContent } from "@/lib/lang";
import { prefersReducedMotion } from "@/lib/motion";
import { ProjectArt } from "./ProjectArt";
import { TransitionLink } from "./motion/RouteTransition";
import { scramble, ScrambleText } from "./motion/Scramble";
import { PixelReveal } from "./scroll/PixelReveal";

/**
 * Fila de proyecto. La portada se arma en píxeles con el scroll, el título se revuelve
 * al apuntarlo y, al entrar, la portada viaja hasta su lugar en el caso (RouteTransition).
 */
export function ProjectRow({ project, number, featured = false }: {
  project: LocalProject;
  number: number;
  featured?: boolean;
}) {
  const { ui } = useContent();
  const title = useRef<HTMLSpanElement>(null);
  const cover = useRef<HTMLDivElement>(null);
  const muted = featured ? "text-ash" : "text-stone";
  const accent = featured ? "text-copper" : "text-copper-deep";
  const shuffle = () => {
    if (!prefersReducedMotion()) scramble(title.current, { stagger: 0.025, hold: 0.12, jitter: 0.12 });
  };
  return (
    <li
      onPointerEnter={(e) => e.pointerType === "mouse" && shuffle()}
      className="atlas-row group relative grid items-center gap-7 border-t border-current/25 py-10 md:grid-cols-2 md:gap-[5vw] lg:py-16"
    >
      <div className="min-w-0">
        <p className={`label-mono ${muted}`}>
          <span className={accent}>{pad(number)} / </span>
          {featured ? project.category : project.client}
        </p>
        <h3 className="display mt-5 text-[clamp(2rem,4.3vw,5rem)] [overflow-wrap:anywhere]">
          <TransitionLink
            href={`/proyectos/${project.slug}`}
            cover={() => cover.current?.firstElementChild}
            className="after:absolute after:inset-0 after:z-10 focus-visible:after:outline"
          >
            <span className="sr-only">{project.title}</span>
            <span ref={title} aria-hidden="true" className={featured ? "" : "[--scr-color:var(--p-paper-accent)]"}>
              <ScrambleText text={project.title} />
            </span>
          </TransitionLink>
        </h3>
        <p className="mt-5 max-w-[48ch]">{project.summary}</p>
        {project.stack.length > 0 && (featured ? (
          <p className="label-mono mt-5 text-ash">{project.stack.slice(0, 3).join(" · ")}</p>
        ) : (
          <dl className="label-mono mt-5 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2">
            <dt className={muted}>{ui.projects.role}</dt><dd>{project.role}</dd>
            {project.scope.length > 0 && <><dt className={muted}>{ui.projects.did}</dt><dd>{project.scope.join(" · ")}</dd></>}
            <dt className={muted}>Stack</dt><dd>{project.stack.join(" · ")}</dd>
            {project.period && <><dt className={muted}>{ui.projects.period}</dt><dd>{project.period}</dd></>}
          </dl>
        ))}
        <span aria-hidden="true" className={`label-mono mt-7 inline-flex gap-4 border-b pb-2 ${accent}`}>
          {ui.projects.viewCase} <span className="motion-safe:transition-transform group-hover:translate-x-1">→</span>
        </span>
      </div>
      <div
        ref={cover}
        className={`pointer-events-none relative ${featured && number % 2 === 0 ? "md:col-start-1 md:row-start-1" : ""}`}
      >
        <ProjectArt project={project} t={ui.art} tone={featured || number % 2 ? "dark" : "light"}
          sizes="(min-width: 768px) 44vw, 100vw" className="aspect-[10/7] w-full" />
        <PixelReveal className={featured ? "text-graphite" : "text-ivory"} />
      </div>
    </li>
  );
}
