"use client";

import Image from "next/image";
import { useRef } from "react";
import { Lines } from "@/components/Lines";
import { Reveal } from "@/components/motion/Reveal";
import { FloodLayer, useFloodCut } from "@/components/scroll/FloodCut";
import { ProgressRail } from "@/components/scroll/ProgressRail";
import { useContent } from "@/lib/lang";

/**
 * Experiencia en filas expandibles (<details> nativo: teclado y lectores incluidos).
 * Scroll: riel de progreso. Una línea se llena a la izquierda a medida que se recorre la lista.
 */
export function Experience() {
  const { ui, experience } = useContent();
  const t = ui.experience;
  const root = useRef<HTMLElement>(null);
  useFloodCut(root);
  return (
    <section ref={root} id="experiencia" aria-labelledby="experiencia-titulo" className="flood bg-ivory text-graphite">
      <FloodLayer />
      {/* Banda fotográfica: estratos de la Quebrada de las Conchas */}
      <figure data-flood-part className="relative">
        <div className="relative aspect-[16/7] w-full overflow-hidden sm:aspect-[16/5]">
          <Image
            src="/images/quebrada-estratos.webp"
            alt={t.photoAlt}
            fill
            sizes="100vw"
            className="object-cover mix-blend-multiply"
          />
        </div>
        <figcaption className="shell label-mono flex justify-between gap-4 pt-2 text-stone">
          <span>Quebrada de las Conchas, Salta</span>
          <span>Fig. 06</span>
        </figcaption>
      </figure>

      <div className="shell grid-editorial gap-y-10 pb-28 pt-20 md:pt-28">
        <div data-flood-part className="col-span-12 lg:col-span-4">
          <p className="label-mono mb-4 text-stone">04 — {t.eyebrow}</p>
          <Reveal as="h2" className="display text-[clamp(3rem,6vw,6rem)]" id="experiencia-titulo">
            <Lines lines={t.title} />
          </Reveal>
          <p className="mt-6 max-w-[34ch] text-stone">
            {t.note}
          </p>
        </div>

        <ProgressRail as="ol" className="col-span-12 border-t border-graphite lg:col-span-8">
          {experience.map((x, i) => (
            <li
              key={x.company}
              data-flood-part={i === 0 ? "" : undefined}
              id={`exp-${x.company.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
              className="border-b border-graphite/25 pl-5"
            >
              <details className="xp-row group">
                <summary className="grid grid-cols-[2.5rem_1fr_auto] items-baseline gap-x-4 gap-y-1 py-5 transition-colors duration-300 hover:text-copper-deep md:grid-cols-[3rem_1.4fr_1fr_auto]">
                  <span className="label-mono text-stone">{String(i + 1).padStart(2, "0")}</span>
                  <span>
                    <span className="block font-display text-[clamp(1.75rem,2.6vw,2.4rem)] font-normal uppercase leading-none">
                      {x.company}
                    </span>
                    {x.project ? <span className="mt-1 block text-sm text-stone">{x.project}</span> : null}
                  </span>
                  <span className="label-mono col-start-2 row-start-2 text-stone md:col-start-3 md:row-start-1">
                    {x.role}
                    <br />
                    {x.period}
                  </span>
                  <span
                    aria-hidden="true"
                    className="col-start-3 row-start-1 flex h-9 w-9 items-center justify-center border border-graphite/30 text-xl md:col-start-4"
                  >
                    <span className="xp-icon block leading-none">+</span>
                  </span>
                </summary>
                <div className="grid gap-6 pb-8 pl-[calc(2.5rem+1rem)] md:grid-cols-[1.4fr_1fr] md:pl-[calc(3rem+1rem)]">
                  <div>
                    <p className="text-lg leading-snug">{x.summary}</p>
                    <ul className="mt-4 space-y-2 text-stone">
                      {x.responsibilities.map((r, k) => (
                        <li key={k} className="relative pl-5">
                          <span aria-hidden="true" className="absolute left-0 top-[0.7em] h-px w-3 bg-copper-deep" />
                          {r}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <ul className="flex flex-wrap content-start gap-2" aria-label={ui.projects.technologies}>
                    {x.stack.map((s) => (
                      <li key={s} className="label-mono border border-graphite/25 px-2 py-1 text-[0.8125rem] text-stone">
                        {s}
                      </li>
                    ))}
                  </ul>
                </div>
              </details>
            </li>
          ))}
        </ProgressRail>
      </div>
    </section>
  );
}
