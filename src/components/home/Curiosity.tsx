"use client";

import Image from "next/image";
import { useRef } from "react";
import { Glyph } from "@/components/Glyph";
import { InView } from "@/components/motion/InView";
import { Reveal } from "@/components/motion/Reveal";
import { Parallax } from "@/components/scroll/Parallax";
import type { CuriosityItem } from "@/content/site";
import { pad } from "@/lib/format";
import { gsap, MQ, registerGsap, useIsoLayoutEffect } from "@/lib/motion";
import { FloodLayer, useFloodCut } from "@/components/scroll/FloodCut";
import { useContent } from "@/lib/lang";

/** Destaca la palabra `mark` dentro de la frase. */
function Marked({ text, mark }: { text: string; mark: string }) {
  const i = text.indexOf(mark);
  if (i < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, i)}
      <span className="editorial-mark text-copper-deep">{mark}</span>
      {text.slice(i + mark.length)}
    </>
  );
}

/**
 * Lámina de cada tema: imagen en tinta sobre el papel + una animación pequeña.
 * Fotografía no usa imágenes de terceros: muestra la foto propia si existe
 * (story.curiosity.photo) o, mientras tanto, el diafragma animado.
 */
function Plate({ item, n }: { item: CuriosityItem; n: number }) {
  const { ui, site, story } = useContent();
  const own = item.glyph === "aperture" ? story.curiosity.photo : undefined;
  const fig = `Fig. ${pad(n)}`;

  if (own) {
    return (
      <InView as="figure">
        <div className="relative overflow-hidden">
          <Image
            src={own.src}
            alt={own.alt}
            width={own.width}
            height={own.height}
            sizes="(min-width: 1024px) 40vw, 100vw"
            className="h-auto w-full"
          />
          <Glyph name="aperture" className="plate-badge bg-copper-deep text-ivory" />
        </div>
        <figcaption className="label-mono mt-2 flex justify-between gap-4 text-stone">
          <span>
            {fig} — {own.caption ?? ui.curiosity.photography}
          </span>
          <span>{ui.curiosity.photoBy}: {site.name}</span>
        </figcaption>
      </InView>
    );
  }

  if (!item.plate) {
    // Sin foto propia todavía: el diafragma ocupa la lámina.
    return (
      <InView as="figure">
        <div className="viewfinder relative flex aspect-[4/5] items-center justify-center bg-graphite text-copper">
          <Glyph name={item.glyph} className="w-[62%]" />
        </div>
        <figcaption className="label-mono mt-2 text-stone">
          {fig} — {item.topic}
        </figcaption>
      </InView>
    );
  }

  return (
    <InView as="figure">
      <div className="relative aspect-[4/5] overflow-hidden bg-ivory-2">
        {/* El fondo va en el wrapper: la imagen se mezcla (multiply) contra él */}
        <Parallax className="absolute inset-x-0 -inset-y-[8%] bg-ivory-2">
          <Image
            src={item.plate.src}
            alt={item.plate.alt}
            fill
            sizes="(min-width: 1024px) 40vw, 100vw"
            className="object-cover mix-blend-multiply"
          />
        </Parallax>
        <Glyph name={item.glyph} className="plate-badge bg-copper-deep text-ivory" />
      </div>
      <figcaption className="label-mono mt-2 text-stone">
        {fig} — {item.plate.caption}
      </figcaption>
    </InView>
  );
}

/**
 * Lo que me da curiosidad: la persona detrás del trabajo, justo antes del contacto.
 * Tres frases, cada una con su lámina.
 * Scroll (escritorio): la sección queda fija y cada tema reemplaza al anterior en el
 * mismo lugar: la lámina se cierra y se abre como un telón y la frase se funde.
 * En móvil o con movimiento reducido, las tres se leen una debajo de la otra.
 */
export function Curiosity() {
  const { story } = useContent();
  const { title, body } = story.curiosity;
  const root = useRef<HTMLElement>(null);
  const pin = useRef<HTMLDivElement>(null);

  useFloodCut(root);
  useIsoLayoutEffect(() => {
    registerGsap();
    const el = root.current;
    if (!el || !pin.current) return;
    const mm = gsap.matchMedia();

    mm.add(`${MQ.motion} and ${MQ.desktop}`, () => {
      el.dataset.enhanced = "true";
      const q = gsap.utils.selector(el);
      const plates = q("[data-plate]");
      const texts = q("[data-text]");
      const topics = q("[data-topic]");
      const n = plates.length;
      if (n < 2) return;

      const CLOSED_UP = "inset(0% 0% 100% 0%)";
      const CLOSED_DOWN = "inset(100% 0% 0% 0%)";
      const OPEN = "inset(0% 0% 0% 0%)";
      gsap.set(plates.slice(1), { clipPath: CLOSED_DOWN });
      // El epígrafe entra después que su lámina y sale antes: nunca queda suelto.
      const captions = plates.map((p) => p.querySelector("figcaption"));
      gsap.set(captions.slice(1), { opacity: 0 });
      gsap.set(texts.slice(1), { opacity: 0, y: 28 });
      gsap.set(topics.slice(1), { opacity: 0.35 });

      // Cada cambio ocupa casi una pantalla de scroll (TRAVEL), con una pausa corta entre cambios.
      // Para hacerlo más lento o más rápido, cambiar TRAVEL.
      const TRAVEL = 1.5;
      const tl = gsap.timeline({
        defaults: { ease: "power1.inOut" },
        scrollTrigger: {
          trigger: pin.current,
          start: "top top",
          end: () => `+=${(n - 1) * window.innerHeight * TRAVEL}`,
          pin: true,
          scrub: 1,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });
      for (let k = 1; k < n; k++) {
        const t = (k - 1) * 2 + 0.5;
        // Una lámina se cierra mientras la otra se abre: la pantalla nunca queda vacía.
        tl.to(plates[k - 1], { clipPath: CLOSED_UP, duration: 1.3 }, t)
          .to(plates[k], { clipPath: OPEN, duration: 1.3 }, t)
          .to(captions[k - 1], { opacity: 0, duration: 0.3 }, t)
          .to(captions[k], { opacity: 1, duration: 0.3 }, t + 1.0)
          .to(texts[k - 1], { opacity: 0, y: -28, duration: 0.6 }, t)
          .to(texts[k], { opacity: 1, y: 0, duration: 0.6 }, t + 0.7)
          .to(topics[k - 1], { opacity: 0.35, duration: 0.6 }, t)
          .to(topics[k], { opacity: 1, duration: 0.6 }, t + 0.7);
      }
      tl.to({}, { duration: 0.7 }); // pausa final para leer el último

      return () => {
        delete el.dataset.enhanced;
      };
    });

    // Teléfono y tablet: las láminas van apiladas; cada una abre su telón al entrar.
    mm.add(`${MQ.motion} and (max-width: 1023.98px), ${MQ.motion} and (max-height: 599.98px)`, () => {
      const q = gsap.utils.selector(el);
      q("[data-plate]").slice(1).forEach((plate) => {
        if (plate.getBoundingClientRect().top < window.innerHeight * 0.9) return;
        const frame = plate.querySelector("figure > div");
        const caption = plate.querySelector("figcaption");
        const tl = gsap.timeline({ scrollTrigger: { trigger: plate, start: "top 78%", once: true } });
        tl.fromTo(
          frame,
          { clipPath: "inset(100% 0% 0% 0%)" },
          { clipPath: "inset(0% 0% 0% 0%)", duration: 1.1, ease: "power3.inOut", clearProps: "clipPath" }
        ).from(caption, { autoAlpha: 0, y: 12, duration: 0.5, ease: "power2.out" }, "-=0.35");
      });
    });
    return () => mm.revert();
  }, []);

  return (
    <section
      ref={root}
      id="curiosidad"
      aria-labelledby="curiosidad-titulo"
      className="curiosity flood bg-ivory text-graphite"
    >
      <FloodLayer />
      <div ref={pin} className="cur-pin shell pb-28 pt-10 md:pb-40 md:pt-16">
        <div data-flood-part className="cur-head flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-t border-graphite pt-3">
          <h2 id="curiosidad-titulo" className="label-mono">
            05 — {title}
          </h2>
          <p className="label-mono text-stone">
            {body.map((item, i) => (
              <span key={item.glyph}>
                {i > 0 ? " · " : null}
                <span data-topic>{item.topic}</span>
              </span>
            ))}
          </p>
        </div>

        <div className="cur-slides mt-8 space-y-20 md:mt-12 md:space-y-28">
          {body.map((item, i) => {
            const flip = i % 2 === 1;
            return (
              <div
                key={item.glyph}
                data-flood-part={i === 0 ? "" : undefined}
                className="cur-slide grid-editorial items-center gap-y-8"
              >
                <div
                  data-plate
                  className={`cur-plate col-span-12 sm:col-span-8 lg:col-span-4 ${flip ? "lg:col-start-8 lg:row-start-1" : "lg:col-start-2"}`}
                >
                  <Plate item={item} n={i + 3} />
                </div>
                <div
                  data-text
                  className={`cur-text col-span-12 lg:col-span-5 ${flip ? "lg:col-start-2 lg:row-start-1" : "lg:col-start-7"}`}
                >
                  <p className="label-mono mb-4 text-stone">{item.topic}</p>
                  <Reveal as="p" className="max-w-[24ch] text-[clamp(1.6rem,2.7vw,2.5rem)] leading-[1.18] tracking-[-0.01em]">
                    <Marked text={item.text} mark={item.mark} />
                  </Reveal>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
