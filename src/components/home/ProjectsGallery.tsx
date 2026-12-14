"use client";

import { useRef } from "react";
import Image from "next/image";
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
  const { ui, clients } = useContent();
  const t = ui.projects;

  const root = useRef<HTMLElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLUListElement>(null);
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
      if (!horizontal) return;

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
      <div ref={pin} className="gallery-pin relative py-20">
        <header data-flood-part className="shell mb-8 md:mb-12">
          <div className="mb-5 flex items-center justify-between gap-4 border-t border-graphite/35 pt-3">
            <p className="label-mono text-stone">02 — {t.eyebrow}</p>
            <TransitionLink href="/proyectos" className="label-mono link-rule py-2">
              {t.index} <span aria-hidden="true">↗</span>
            </TransitionLink>
          </div>
          <h2 id="proyectos-titulo" className="display text-[clamp(3rem,8vw,8rem)]">{clients.title}</h2>
        </header>
        <ul ref={track} className="gallery-track">
          {clients.items.map((client, i) => (
            <li key={client.name} data-flood-part className="gallery-card">
              <span className="label-mono self-start text-ash">{client.tag}</span>
              {client.logo ? (
                <Image src={client.logo.src} width={client.logo.width} height={client.logo.height}
                  alt={client.name} sizes="(min-width: 768px) 19rem, 52vw" className="gallery-logo" />
              ) : (
                <span className="font-display text-[clamp(2.5rem,5vw,5rem)] font-medium leading-none">{client.name}</span>
              )}
              <span aria-hidden="true" className="label-mono self-end text-ash">{pad(i + 1)} / {pad(clients.items.length)}</span>
            </li>
          ))}
        </ul>
        <div aria-hidden="true" className="gallery-progress shell mt-7 items-center gap-4 label-mono text-stone">
          <span ref={counter}>01</span>
          <span className="h-px w-28 bg-graphite/20"><span ref={bar} className="block h-full origin-left scale-x-0 bg-copper-deep" /></span>
          <span>{pad(clients.items.length)}</span>
        </div>
      </div>
    </section>
  );
}
