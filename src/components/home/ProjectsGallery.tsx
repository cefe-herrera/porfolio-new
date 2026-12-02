"use client";

import { useRef } from "react";
import { Lines } from "@/components/Lines";
import { ProjectArt } from "@/components/ProjectArt";
import { TransitionLink } from "@/components/motion/RouteTransition";
import { pad } from "@/lib/format";
import { useContent } from "@/lib/lang";
import { DUR, gsap, MQ, registerGsap, ScrollTrigger, useIsoLayoutEffect } from "@/lib/motion";

/**
 * Galería de proyectos.
 * - Escritorio con movimiento: se fija y el scroll vertical la desplaza en horizontal.
 *   El recorrido termina exactamente al exponer la última tarjeta.
 * - Móvil o movimiento reducido: lista vertical con la misma jerarquía.
 */
export function ProjectsGallery() {
  const { ui, story, projects } = useContent();
  const t = ui.projects;
  const intro = story.projects;
  const root = useRef<HTMLElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const counter = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLSpanElement>(null);

  useIsoLayoutEffect(() => {
    registerGsap();
    const el = root.current;
    const trackEl = track.current;
    if (!el || !trackEl || !pin.current) return;
    const mm = gsap.matchMedia();

    mm.add(`${MQ.motion} and ${MQ.desktop}`, () => {
      el.dataset.enhanced = "true";
      const distance = () => Math.max(0, trackEl.scrollWidth - window.innerWidth);
      const cards = gsap.utils.toArray<HTMLElement>(".gallery-card", trackEl);

      gsap.to(trackEl, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: {
          trigger: pin.current,
          start: "top top",
          end: () => `+=${distance()}`,
          pin: true,
          scrub: 0.6,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            if (bar.current) bar.current.style.transform = `scaleX(${self.progress})`;
            if (counter.current) {
              const i = Math.min(cards.length - 1, Math.floor(self.progress * cards.length));
              counter.current.textContent = pad(i + 1);
            }
          },
        },
      });
      ScrollTrigger.refresh();

      return () => {
        delete el.dataset.enhanced;
      };
    });

    // Móvil: revelados breves por tarjeta
    mm.add(`${MQ.motion} and (max-width: 1023.98px), ${MQ.motion} and (max-height: 599.98px)`, () => {
      gsap.utils.toArray<HTMLElement>(".gallery-card", trackEl).forEach((card) => {
        if (card.getBoundingClientRect().top < window.innerHeight) return;
        gsap.from(card, {
          y: 32,
          autoAlpha: 0,
          duration: DUR.reveal,
          ease: "power3.out",
          scrollTrigger: { trigger: card, start: "top 90%", once: true },
        });
      });
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      ref={root}
      id="proyectos"
      aria-labelledby="proyectos-titulo"
      className="gallery on-field relative bg-ivory text-graphite"
    >
      <div ref={pin} className="gallery-pin relative">
        <div ref={track} className="gallery-track w-full px-[var(--gutter)] pb-20 pt-10 lg:pt-16">
          <div className="gallery-intro flex flex-col">
            <p className="label-mono mb-4 text-stone">02 — {t.eyebrow}</p>
            <h2 id="proyectos-titulo" className="display text-[clamp(2.75rem,3.9vw,4.25rem)] text-copper-deep">
              <Lines lines={intro.title} />
            </h2>
            <p className="mt-6 max-w-[30ch] text-stone">
              {intro.note}
            </p>
            <div className="mt-8 lg:mt-auto">
              <TransitionLink href="/proyectos" className="btn border-graphite hover:bg-graphite hover:text-ivory">
                {t.index} <span className="btn-arrow" aria-hidden="true">→</span>
              </TransitionLink>
              <p className="gallery-progress label-mono mt-6 hidden items-center gap-3 text-stone" aria-hidden="true">
                <span ref={counter}>01</span>
                <span className="relative h-px w-28 bg-graphite/20">
                  <span
                    ref={bar}
                    className="absolute inset-0 origin-left bg-copper-deep"
                    style={{ transform: "scaleX(0)" }}
                  />
                </span>
                <span>{pad(projects.length)}</span>
              </p>
            </div>
          </div>

          {projects.map((p, i) => (
            <article
              key={p.slug}
              className="gallery-card group relative flex flex-col border-t border-graphite pt-3"
            >
              <div className="label-mono mb-3 flex justify-between gap-4 text-stone">
                <span>
                  {pad(i + 1)} / {p.category}
                </span>
                {p.period ? <span>{p.period}</span> : null}
              </div>
              <ProjectArt
                project={p}
                t={ui.art}
                tone={i % 2 === 0 ? "dark" : "light"}
                className="card-art aspect-[4/3] w-full transition-transform duration-700 ease-[var(--ease-out-expo)]"
                sizes="(min-width: 1024px) 44vw, 100vw"
              />
              <div className="mt-4 grid gap-x-6 gap-y-3 sm:grid-cols-[1fr_auto] sm:items-end">
                <div>
                  <h3 className="display text-[clamp(2.25rem,3.4vw,3.5rem)]">
                    <TransitionLink
                      href={`/proyectos/${p.slug}`}
                      className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-copper"
                    >
                      {p.title}
                    </TransitionLink>
                  </h3>
                  <p className="mt-2 max-w-[52ch] text-[1.1rem] leading-relaxed text-stone">{p.summary}</p>
                </div>
                <span
                  aria-hidden="true"
                  className="label-mono inline-flex items-center gap-2 self-end whitespace-nowrap border-b border-copper-deep pb-1 text-copper-deep"
                >
                  {t.viewCase}
                  <span className="transition-transform duration-300 group-hover:translate-x-1">→</span>
                </span>
              </div>
              {p.scope.length > 0 && (
                <p className="label-mono mt-4 text-[0.8125rem]">
                  <span className="text-stone">{t.did}: </span>
                  {p.scope.join(" · ")}
                </p>
              )}
              <ul className="mt-3 flex flex-wrap gap-2" aria-label={t.technologies}>
                {p.stack.map((s) => (
                  <li key={s} className="label-mono border border-graphite/25 px-2 py-1 text-[0.8125rem] text-stone">
                    {s}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
