"use client";

import { useRef } from "react";
import Image from "next/image";
import { Lines } from "@/components/Lines";
import { ProjectArt } from "@/components/ProjectArt";
import { TransitionLink } from "@/components/motion/RouteTransition";
import { pad } from "@/lib/format";
import { FloodLayer, useFloodCut } from "@/components/scroll/FloodCut";
import { useContent } from "@/lib/lang";
import { gsap, MQ, registerGsap, ScrollTrigger, useIsoLayoutEffect } from "@/lib/motion";

/**
 * Galería de proyectos.
 * - Con movimiento (escritorio y teléfono en vertical): se fija y el scroll vertical la
 *   desplaza en horizontal. El recorrido termina exactamente al exponer la última tarjeta.
 * - Teléfono apaisado o movimiento reducido: lista vertical con la misma jerarquía.
 */
/** Recorrido horizontal: escritorio, y teléfono o tablet en vertical con alto suficiente. */
const HORIZONTAL_MQ = `${MQ.desktop}, (max-width: 1023.98px) and (min-height: 500px) and (orientation: portrait)`;

export function ProjectsGallery() {
  const { ui, story, projects, clients } = useContent();
  const t = ui.projects;
  const intro = story.projects;
  const root = useRef<HTMLElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const counter = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLSpanElement>(null);

  useFloodCut(root);
  useIsoLayoutEffect(() => {
    registerGsap();
    const el = root.current;
    const trackEl = track.current;
    if (!el || !trackEl || !pin.current) return;
    const mm = gsap.matchMedia();

    mm.add({ motion: MQ.motion, horizontal: HORIZONTAL_MQ }, (ctx) => {
      const { motion, horizontal } = ctx.conditions as { motion: boolean; horizontal: boolean };
      if (!motion) return;
      if (!horizontal) return stacked(trackEl);

      el.dataset.enhanced = "true";
      const distance = () => Math.max(0, trackEl.scrollWidth - window.innerWidth);
      // La pista empieza a moverse al llegar y termina mientras la sección siguiente asoma.
      const overlap = () => Math.min(window.innerHeight * 0.12, distance() / 4);
      const cards = gsap.utils.toArray<HTMLElement>(".gallery-card", trackEl);

      ScrollTrigger.create({
        trigger: pin.current,
        start: "top top",
        end: () => `+=${distance() - 2 * overlap()}`,
        pin: true,
        anticipatePin: 1,
      });

      gsap.to(trackEl, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: {
          trigger: el,
          start: () => `top ${overlap()}px`,
          end: () => `+=${distance()}`,
          scrub: true,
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

    // Sin alto para fijar (teléfono apaisado): lista vertical con revelados por tarjeta
    function stacked(trackEl: HTMLElement) {
      gsap.utils.toArray<HTMLElement>(".gallery-card", trackEl).forEach((card) => {
        if (card.getBoundingClientRect().top < window.innerHeight) return;
        const art = card.querySelector<HTMLElement>(".card-art");
        const rest = Array.from(card.children).filter((c) => c !== art);
        // La imagen abre como telón y el texto sube detrás, en cadena.
        const tl = gsap.timeline({
          defaults: { ease: "power3.out" },
          scrollTrigger: { trigger: card, start: "top 80%", once: true },
        });
        tl.from(rest, { y: 40, autoAlpha: 0, duration: 0.8, stagger: 0.09 }, 0.15);
        if (art) {
          tl.fromTo(
            art,
            { clipPath: "inset(100% 0% 0% 0%)" },
            { clipPath: "inset(0% 0% 0% 0%)", duration: 1, ease: "power3.inOut", clearProps: "clipPath" },
            0
          );
          // Y sigue el scroll: el arte se desliza apenas dentro de su marco.
          const inner = art.firstElementChild;
          if (inner) {
            gsap.fromTo(
              inner,
              { scale: 1.12, yPercent: -4 },
              {
                scale: 1.12,
                yPercent: 4,
                ease: "none",
                scrollTrigger: { trigger: art, start: "top bottom", end: "bottom top", scrub: true },
              }
            );
          }
        }
      });
    };

    return () => mm.revert();
  }, []);

  return (
    <section
      ref={root}
      id="proyectos"
      aria-labelledby="proyectos-titulo"
      className="gallery on-field flood bg-ivory text-graphite"
    >
      <FloodLayer />
      <div ref={pin} className="gallery-pin relative">
        <div ref={track} className="gallery-track w-full px-[var(--gutter)] pb-20 pt-10 lg:pt-16">
          <div data-flood-part className="gallery-intro flex flex-col">
            <p className="label-mono mb-4 text-stone">02 — {t.eyebrow}</p>
            <h2 id="proyectos-titulo" className="display text-[clamp(2.75rem,3.9vw,4.25rem)] text-copper-deep">
              <Lines lines={intro.title} />
            </h2>
            <p className="mt-6 max-w-[30ch] text-stone">
              {intro.note}
            </p>
            {clients.items.length > 0 && (
              <div className="gallery-clients mt-8">
                <h3 className="label-mono text-stone">{clients.title}</h3>
                <ul className="mt-3 flex flex-wrap items-center gap-x-7 gap-y-3">
                  {clients.items.map((c) => (
                    <li key={c.name}>
                      <Image
                        src={c.logo.src}
                        alt={c.name}
                        width={c.logo.width}
                        height={c.logo.height}
                        sizes="8rem"
                        className="client-logo h-6 w-auto max-w-[8rem] object-contain object-left"
                      />
                    </li>
                  ))}
                </ul>
              </div>
            )}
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
              data-flood-part={i === 0 ? "" : undefined}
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
                  <p className="card-summary mt-2 max-w-[52ch] text-[1.1rem] leading-relaxed text-stone">{p.summary}</p>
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
                <p className="card-scope label-mono mt-4 text-[0.8125rem]">
                  <span className="text-stone">{t.did}: </span>
                  {p.scope.join(" · ")}
                </p>
              )}
              <ul className="card-stack mt-3 flex flex-wrap gap-2" aria-label={t.technologies}>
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
