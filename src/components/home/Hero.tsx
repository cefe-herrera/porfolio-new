"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { HeroFigure, type FigureState } from "./HeroFigure";
import { TransitionLink } from "@/components/motion/RouteTransition";
import { ScrambleText, scramble } from "@/components/motion/Scramble";
import { useContent } from "@/lib/lang";
import { gsap, MQ, registerGsap, ScrollTrigger, useIsoLayoutEffect } from "@/lib/motion";

/** El hero se fija solo si hay lugar para leer los dos momentos con calma. */
const PIN_MQ = `${MQ.motion} and (min-width: 768px) and (min-height: 640px)`;
/** Con movimiento pero sin lugar para fijar (móvil): revelados breves en flujo. */
const FLOW_MQ = `${MQ.motion} and (max-width: 767.98px), ${MQ.motion} and (max-height: 639.98px)`;

/** Presentación con dos palabras tratadas: una como código (verde) y otra en cursiva (rojo). */
function Tokens({ text, code, accent }: { text: string; code: string; accent: string }) {
  const parts: ReactNode[] = [];
  let rest = text;
  const cut = (mark: string, render: (m: string) => ReactNode) => {
    const i = rest.indexOf(mark);
    if (i < 0) return;
    parts.push(rest.slice(0, i), render(mark));
    rest = rest.slice(i + mark.length);
  };
  const first = text.indexOf(code) < text.indexOf(accent) ? "code" : "accent";
  const doCode = () =>
    cut(code, (m) => (
      <span key="code" className="hero-code">
        <span aria-hidden="true">&lt;</span>
        {m}
        <span aria-hidden="true">/&gt;</span>
      </span>
    ));
  const doAccent = () =>
    cut(accent, (m) => (
      <em key="accent" className="hero-accent">
        {m}
      </em>
    ));
  if (first === "code") {
    doCode();
    doAccent();
  } else {
    doAccent();
    doCode();
  }
  parts.push(rest);
  return <>{parts}</>;
}

/** Hora local de Salta. Se completa en el cliente para no fijarla en el HTML estático. */
function SaltaTime() {
  const [time, setTime] = useState("--:--");
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("es-AR", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      timeZone: "America/Argentina/Salta",
    });
    const tick = () => setTime(fmt.format(new Date()));
    tick();
    const id = window.setInterval(tick, 30_000);
    return () => window.clearInterval(id);
  }, []);
  return <span suppressHydrationWarning>{time}</span>;
}

/**
 * Portada: una sola escena negra sobre una retícula asimétrica, poblada de datos chicos.
 * - Nombre arriba a la izquierda, en dos líneas escalonadas: es lo primero que se lee.
 * - Debajo, la presentación con sangría. Al pie, contacto, una frase partida y el año.
 * - A la derecha, el mundo en píxeles, con Salta marcada en verde.
 *
 * Al cargar, la presentación ya está visible; el nombre entra con una máscara corta y la
 * figura se construye de abajo hacia arriba. En el primer scroll (escritorio) la figura y
 * el nombre quedan como ancla y la presentación da paso al texto sobre lo que hago, mientras
 * la luz sobre el globo cambia de lado. Todo sigue el scroll y se revierte al volver.
 * En móvil, sin JS o con movimiento reducido, se lee en flujo vertical.
 */
export function Hero() {
  const { ui, site, contact, story } = useContent();
  const t = ui.hero;
  const root = useRef<HTMLElement>(null);
  const pinEl = useRef<HTMLDivElement>(null);
  const figure = useRef<FigureState>({ light: 0 });

  useIsoLayoutEffect(() => {
    registerGsap();
    const el = root.current;
    if (!el) return;
    const q = gsap.utils.selector(el);
    const mm = gsap.matchMedia();
    // Al cruzar al segundo momento (y al volver), el nombre y la etiqueta se revuelven
    const shuffle = () => {
      scramble(q("[data-name]")[0]);
      scramble(q(".hero-tag")[0], { stagger: 0.025, hold: 0.2, jitter: 0.2 });
    };

    // Entrada del nombre: desplazamiento corto con máscara suave
    mm.add(MQ.motion, () => {
      gsap.from(q("[data-name] .line-inner"), {
        yPercent: 70,
        autoAlpha: 0,
        duration: 0.8,
        ease: "power3.out",
        stagger: 0.09,
        delay: 0.1,
      });
    });

    mm.add(PIN_MQ, () => {
      el.dataset.enhanced = "true";
      const origin = q("[data-origin-fade]");
      gsap.set(origin, { autoAlpha: 0, y: 20 });
      let inSecond = false;

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          // Se fija un hijo propio (no el <section>) para que React pueda desmontar la página.
          trigger: pinEl.current,
          start: "top top",
          end: "+=100%",
          pin: true,
          scrub: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const second = self.progress > 0.22; // donde entra el segundo texto
            if (second !== inSecond) {
              inSecond = second;
              shuffle();
            }
          },
        },
      });

      // La presentación sale y enseguida entra el segundo texto: sin superponerse y sin hueco.
      tl.to(q("[data-intro]"), { autoAlpha: 0, y: -16, duration: 0.24 }, 0.04)
        .to(origin, { autoAlpha: 1, y: 0, duration: 0.24, stagger: 0.08, ease: "power2.out" }, 0.27)
        .to(figure.current, { light: 1, duration: 0.8 }, 0.05);

      return () => {
        delete el.dataset.enhanced;
        figure.current.light = 0;
      };
    });

    mm.add(FLOW_MQ, () => {
      // Entrada: la presentación sube detrás del nombre.
      gsap.from(q("[data-intro]"), { y: 36, autoAlpha: 0, duration: 0.9, ease: "power3.out", delay: 0.55 });

      // La luz sobre el globo cambia de lado mientras la figura cruza la pantalla.
      gsap.to(figure.current, {
        light: 1,
        ease: "none",
        scrollTrigger: { trigger: q(".hero-figure")[0], start: "top 30%", end: "bottom top", scrub: 0.4 },
      });
      // El nombre se va más lento que la página y se apaga.
      gsap.to(q("[data-name]"), {
        yPercent: 35,
        opacity: 0.2,
        ease: "none",
        scrollTrigger: { trigger: el, start: "top top", end: () => `+=${window.innerHeight * 0.6}`, scrub: true },
      });

      // Al dejar atrás el nombre, se revuelve (y otra vez al volver)
      ScrollTrigger.create({
        trigger: el,
        start: () => `top+=${window.innerHeight * 0.2} top`,
        onEnter: shuffle,
        onLeaveBack: shuffle,
      });

      // Segundo momento: cada párrafo se enciende y sube al cruzar la zona de lectura.
      q("[data-origin-fade]").forEach((item) => {
        if (item.getBoundingClientRect().top < window.innerHeight * 0.92) return;
        gsap.fromTo(
          item,
          { y: 44, autoAlpha: 0 },
          {
            y: 0,
            autoAlpha: 1,
            ease: "power2.out",
            scrollTrigger: { trigger: item, start: "top 96%", end: "top 66%", scrub: true },
          }
        );
      });

      return () => {
        figure.current.light = 0;
      };
    });

    // Recalcular cuando cargan las fuentes (cambian las métricas del nombre).
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
    return () => mm.revert();
  }, []);

  const github = contact.find((c) => c.label === "GitHub");
  const email = contact.find((c) => c.label === "Email");
  const [emailUser, emailHost] = (email?.display ?? "").split("@");
  const { hero } = story;

  return (
    <section ref={root} aria-label={t.label} className="hero relative isolate bg-graphite text-ivory">
      <div ref={pinEl} className="relative">
        {/* Guías verticales de la retícula, con marcas */}
        <div aria-hidden="true" className="hero-guides shell pointer-events-none absolute inset-0">
          <div className="relative h-full">
            <span style={{ left: 0 }} />
            <span style={{ left: "var(--g2)" }} />
            <span style={{ left: "var(--g3)" }} />
            <span style={{ left: "var(--g4)" }} />
            <span style={{ left: "100%" }} />
            <i style={{ left: "var(--g4)", top: "72%" }} />
            <i style={{ left: "var(--g3)", top: "51%" }} />
            <i style={{ left: "100%", top: "30%" }} />
          </div>
        </div>

        <div className="hero-stage shell relative">
          <div className="hero-grid relative flex flex-col md:block md:h-full">
            {/* Microdatos sobre la retícula (solo escritorio) */}
            <p className="hero-place hero-micro">
              <span>Salta, AR</span>
              <SaltaTime />
            </p>
            <p className="hero-coords hero-micro" aria-hidden="true">
              <span>{t.coordinates[0]}</span>
              <span>{t.coordinates[1]}</span>
            </p>
            <p className="hero-from" aria-hidden="true">
              <span className="hero-micro">{hero.fromLabel}</span>
              <span className="hero-from-big">{hero.from}</span>
            </p>
            <p className="hero-scroll hero-micro" aria-hidden="true">
              Scroll
            </p>

            {/* Nombre: dos líneas escalonadas. Etiqueta en el hueco del escalón. */}
            <div className="hero-id">
              <div className="hero-meta">
                <p className="hero-tag">
                  <span className="sr-only">{site.role}</span>
                  <span aria-hidden="true">
                    <ScrambleText text={site.role} />
                  </span>
                </p>
              </div>
              <h1 data-name className="hero-name" aria-label={site.name}>
                <span aria-hidden="true" className="line-mask hero-name-1">
                  <span className="line-inner">
                    <ScrambleText text={site.firstName} />
                  </span>
                </span>
                <span aria-hidden="true" className="line-mask">
                  <span className="line-inner">
                    <ScrambleText text={site.lastName} />
                  </span>
                </span>
              </h1>
            </div>

            {/* Figura: el mundo en píxeles, con Salta marcada */}
            <div className="hero-figure pointer-events-none">
              <HeroFigure
                state={figure}
                label={t.figure}
                coordinates={site.coordinates.replace(" · ", " ")}
                className="h-full w-full"
              />
            </div>

            {/* Presentación: visible desde la primera carga */}
            <div data-intro className="hero-intro hero-text">
              <h2 className="sr-only">{story.origin.title}</h2>
              {story.origin.body.map((p, i) => (
                <p key={i} className={i === 0 ? "text-ivory" : "text-ivory/65"}>
                  {p}
                </p>
              ))}
              <TransitionLink href="/proyectos" className="hero-cta label-mono mt-4 inline-flex min-h-11 items-center gap-2 text-[0.9375rem]">
                <span className="link-rule pb-1">{t.cta}</span>
                <span aria-hidden="true" className="hero-cta-arrow text-copper">
                  ↗
                </span>
              </TransitionLink>
            </div>

            {/* Pie: contacto, frase partida y año, cada uno sobre su guía (solo escritorio) */}
            {(github || email) && (
              <ul className="hero-links hero-micro">
                {github && (
                  <li>
                    <a href={github.href} target="_blank" rel="noreferrer">
                      <span>GitHub</span>
                      <span>{github.display}</span>
                    </a>
                  </li>
                )}
                {email && (
                  <li>
                    <a href={email.href}>
                      <span>{emailUser}</span>
                      <span>@{emailHost}</span>
                    </a>
                  </li>
                )}
              </ul>
            )}
            <p className="hero-phrase-a hero-micro">{hero.phrase[0]}</p>
            <p className="hero-phrase-b hero-micro">{hero.phrase[1]}</p>
            <p className="hero-since" aria-hidden="true">
              {hero.since}
            </p>
          </div>
        </div>

        {/* Segundo momento: ocupa el lugar de la presentación cuando el hero está fijado */}
        <div data-origin className="hero-origin shell">
          <div className="hero-grid relative">
            <div className="hero-text">
              <p data-origin-fade className="text-ivory/65">
                <Tokens text={story.opening.body} code={story.opening.code} accent={story.opening.accent} />
              </p>
              <div data-origin-fade className="pointer-events-auto mt-6 flex flex-wrap items-center gap-x-6 gap-y-4 md:max-lg:mt-4 md:max-lg:gap-y-1.5">
                <a href="#contacto" className="btn btn-hello">
                  {story.origin.hello}
                  <span className="btn-arrow" aria-hidden="true">
                    →
                  </span>
                </a>
                {story.origin.available ? (
                  <span className="flex items-center gap-3 text-lg font-medium text-ivory">
                    <span aria-hidden="true" className="available-dot" />
                    {story.origin.available}
                  </span>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
