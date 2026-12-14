import type { LocalProject } from "@/content";
import { pad } from "@/lib/format";
import { useContent } from "@/lib/lang";
import { ProjectArt } from "./ProjectArt";
import { TransitionLink } from "./motion/RouteTransition";

export function ProjectRow({ project, number, featured = false }: {
  project: LocalProject;
  number: number;
  featured?: boolean;
}) {
  const { ui } = useContent();
  const muted = featured ? "text-ash" : "text-stone";
  const accent = featured ? "text-copper" : "text-copper-deep";
  return (
    <li className="atlas-row group relative grid items-center gap-7 border-t border-current/25 py-10 md:grid-cols-2 md:gap-[5vw] lg:py-16">
      <div className="min-w-0">
        <p className={`label-mono ${muted}`}>
          <span className={accent}>{pad(number)} / </span>
          {featured ? project.category : project.client}
        </p>
        <h3 className="display mt-5 text-[clamp(2rem,4.3vw,5rem)] [overflow-wrap:anywhere]">
          <TransitionLink href={`/proyectos/${project.slug}`} className="after:absolute after:inset-0 after:z-10 focus-visible:after:outline">
            {project.title}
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
      <ProjectArt project={project} t={ui.art} tone={featured || number % 2 ? "dark" : "light"}
        sizes="(min-width: 768px) 44vw, 100vw"
        className={`pointer-events-none aspect-[10/7] w-full ${featured && number % 2 === 0 ? "md:col-start-1 md:row-start-1" : ""}`} />
    </li>
  );
}
