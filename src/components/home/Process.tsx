"use client";

import { useRef } from "react";
import { Lines } from "@/components/Lines";
import { FloodLayer, useFloodCut } from "@/components/scroll/FloodCut";
import { useContent } from "@/lib/lang";
import { gsap, MQ, registerGsap, ScrollTrigger, useIsoLayoutEffect } from "@/lib/motion";
import { drawThread, type ThreadLayout, type ThreadScene } from "@/lib/thread";

const PIN_MQ = `${MQ.motion} and (min-width: 1024px) and (min-height: 600px)`;
const FLOW_MQ = `${MQ.motion} and (max-width: 1023.98px), ${MQ.motion} and (max-height: 599.98px)`;

/** Dónde queda atrapada cada frase, en radios desde el centro del ovillo, y su giro en grados. */
const SCATTER = [
  { x: -0.55, y: -0.8, r: -7 },
  { x: 0.6, y: -0.42, r: 5 },
  { x: -0.7, y: -0.02, r: 4 },
  { x: 0.5, y: 0.36, r: -5 },
  { x: -0.35, y: 0.82, r: 6 },
];

/** Posición de un elemento en la página según el layout, sin contar los transforms. */
function place(el: HTMLElement) {
  let x = 0;
  let y = 0;
  for (let n: HTMLElement | null = el; n; n = n.offsetParent as HTMLElement | null) {
    x += n.offsetLeft;
    y += n.offsetTop;
  }
  return { x, y };
}

/**
 * Cómo trabajo: del caos al orden.
 * Un hilo hecho un ovillo tiene frases de todos los días atrapadas. Con el scroll se tira de la
 * punta: el hilo se afloja, se desenreda y queda tenso como eje de una lista, donde cada frase
 * cae ya resuelta. Los tres pasos se van reemplazando al costado.
 * En escritorio la sección queda fija; en móvil la escena avanza al cruzar la pantalla y los pasos
 * se leen debajo. Sin JS o con movimiento reducido se ve directamente el final, con todo el texto.
 */
export function Process() {
  const { story } = useContent();
  const t = story.process;
  const root = useRef<HTMLElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  useFloodCut(root);

  useIsoLayoutEffect(() => {
    registerGsap();
    const el = root.current;
    const cv = canvas.current;
    const ctx = cv?.getContext("2d");
    if (!el || !cv || !ctx || !pin.current) return;
    const q = gsap.utils.selector(el);
    const stage = q("[data-stage]")[0] as HTMLElement;
    const rows = q("[data-row]") as HTMLElement[];
    const before = q("[data-before]") as HTMLElement[];
    const css = getComputedStyle(document.documentElement);
    const token = (name: string) => css.getPropertyValue(name).trim();
    const colors = { ink: token("--p-field-ink"), ground: token("--p-field"), tip: token("--p-field-accent") };

    const scene: ThreadScene = { pull: 1, loose: 0, knots: rows.map(() => 1), twang: 0 };
    let layout: ThreadLayout | null = null;
    let height = 0;

    /** Posición de layout de un elemento respecto del lienzo. */
    const within = (node: HTMLElement) => {
      const a = place(node);
      const b = place(cv);
      return { x: a.x - b.x, y: a.y - b.y };
    };
    const measure = () => {
      const width = cv.offsetWidth;
      height = cv.offsetHeight;
      if (!width || !height) return;
      const s = within(stage);
      const spine = within(rows[0]).x;
      const centers = rows.map((row) => within(row).y + row.offsetHeight / 2);
      const narrow = width < 640;
      layout = {
        width,
        ball: { x: s.x + stage.offsetWidth * 0.5, y: s.y + stage.offsetHeight * 0.5 },
        radius: Math.min(stage.offsetWidth * (narrow ? 0.37 : 0.4), stage.offsetHeight * 0.41),
        spine: spine + 14,
        bottom: Math.min(height - 16, centers[centers.length - 1] + rows[0].offsetHeight * 0.5),
        rows: centers,
      };
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      if (cv.width !== Math.round(width * dpr) || cv.height !== Math.round(height * dpr)) {
        cv.width = Math.round(width * dpr);
        cv.height = Math.round(height * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const render = (time: number) => {
      if (!layout) return;
      ctx.clearRect(0, 0, layout.width, height);
      drawThread(ctx, scene, layout, time, colors);
    };

    const ro = new ResizeObserver(() => {
      measure();
      render(gsap.ticker.time);
    });
    ro.observe(cv);

    const mm = gsap.matchMedia();
    const play = (pinned: boolean) => {
      if (pinned) el.dataset.enhanced = "true";
      measure();
      Object.assign(scene, { pull: 0, loose: 0, twang: 0, knots: rows.map(() => 0) });

      // Desplazamiento de cada frase desde su fila hasta el ovillo, sin salirse de la pantalla
      const scale = pinned ? 1.3 : 1.05;
      const offset = (i: number) => {
        if (!layout) return { x: 0, y: 0 };
        const label = before[i];
        const home = within(label);
        const wide = label.offsetWidth * scale;
        const spot = SCATTER[i % SCATTER.length];
        const x = gsap.utils.clamp(
          layout.spine - 10,
          layout.width - wide - 20,
          layout.ball.x + spot.x * layout.radius - wide / 2
        );
        return { x: x - home.x, y: layout.ball.y + spot.y * layout.radius - home.y - label.offsetHeight / 2 };
      };

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: pinned
          ? {
              trigger: pin.current,
              start: "top top",
              end: () => `+=${window.innerHeight * 2.6}`,
              pin: true,
              scrub: 0.6,
              anticipatePin: 1,
              invalidateOnRefresh: true,
              onRefreshInit: measure,
            }
          : {
              trigger: stage,
              start: "top 62%",
              end: "top 8%",
              scrub: 0.5,
              invalidateOnRefresh: true,
              onRefreshInit: measure,
            },
      });

      // 1. Aflojar · 2. Desenredar: cada frase se suelta y cae en su fila · 3. Hilo tenso
      // fromTo y no to: al recalcular, GSAP no devuelve los objetos comunes a su valor inicial
      const later = { immediateRender: false };
      tl.fromTo(scene, { loose: 0 }, { loose: 1, duration: 2.4, ease: "sine.inOut", ...later }, 1)
        .fromTo(scene, { pull: 0 }, { pull: 0.12, duration: 1.8, ease: "sine.in", ...later }, 1.8)
        .fromTo(scene, { pull: 0.12 }, { pull: 1, duration: 4.4, ease: "sine.inOut", ...later }, 3.6);
      before.forEach((label, i) => {
        const when = 3.7 + i * 0.72;
        tl.fromTo(
          label,
          { x: () => offset(i).x, y: () => offset(i).y, rotation: SCATTER[i % SCATTER.length].r, scale },
          { x: 0, y: 0, rotation: 0, scale: 1, duration: 1.7, ease: "power2.inOut" },
          when
        )
          .fromTo(
            label,
            { backgroundColor: colors.ink, color: token("--p-light") },
            { backgroundColor: "rgba(7,2,16,0)", color: token("--p-field-muted"), duration: 0.5 },
            when + 1.3
          )
          .fromTo(label.querySelector("[data-strike]"), { scaleX: 0 }, { scaleX: 1, duration: 0.5 }, when + 1.5)
          .fromTo(
            rows[i].querySelectorAll("[data-after]"),
            { opacity: 0, x: 26 },
            { opacity: 1, x: 0, duration: 0.8, ease: "power2.out" },
            when + 1.4
          )
          .fromTo(scene.knots, { [i]: 0 }, { [i]: 1, duration: 0.5, ease: "power2.out", ...later }, when + 1.5);
      });

      if (pinned) {
        const beats = q("[data-beat]");
        gsap.set(beats.slice(1), { autoAlpha: 0, y: 26 });
        [1.5, 4.1, 8].forEach((when, k) => {
          tl.to(beats[k], { autoAlpha: 0, y: -26, duration: 0.45 }, when).to(
            beats[k + 1],
            { autoAlpha: 1, y: 0, duration: 0.55, ease: "power2.out" },
            when + 0.4
          );
        });
      }
      tl.to({}, { duration: Math.max(0.1, 10 - tl.duration()) }); // pausa para leer el final

      // El hilo vibra al tensarse y cuando el mouse lo cruza
      let tense = false;
      const tick = (time: number) => {
        const straight = scene.pull > 0.995;
        if (straight && !tense) scene.twang = 13;
        tense = straight;
        scene.twang = straight ? scene.twang * 0.94 : 0;
        render(time);
      };
      let lastX = 0;
      const pluck = (e: PointerEvent) => {
        if (!layout) return;
        const x = e.clientX - cv.getBoundingClientRect().left;
        if (tense && (lastX - layout.spine) * (x - layout.spine) < 0) scene.twang = 10;
        lastX = x;
      };
      el.addEventListener("pointermove", pluck);

      // Solo se dibuja mientras la sección está en pantalla
      let running = false;
      const io = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting === running) return;
        running = entry.isIntersecting;
        if (running) gsap.ticker.add(tick);
        else gsap.ticker.remove(tick);
      });
      io.observe(cv);

      return () => {
        io.disconnect();
        gsap.ticker.remove(tick);
        el.removeEventListener("pointermove", pluck);
        delete el.dataset.enhanced;
        Object.assign(scene, { pull: 1, loose: 0, twang: 0, knots: rows.map(() => 1) });
        measure();
        render(0);
      };
    };
    mm.add(PIN_MQ, () => play(true));
    mm.add(FLOW_MQ, () => play(false));

    // El ancho de las frases cambia al cargar la fuente
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
    return () => {
      ro.disconnect();
      mm.revert();
    };
  }, []);

  return (
    <section
      ref={root}
      id="como-trabajo"
      aria-labelledby="como-trabajo-titulo"
      className="process on-field flood bg-ivory text-graphite"
    >
      <FloodLayer />
      <div ref={pin} className="process-pin relative overflow-hidden">
        <div className="shell process-grid grid-editorial gap-y-10 py-20 md:py-28">
          <div data-flood-part className="process-text relative z-[2] col-span-12 lg:col-span-5">
            <p className="label-mono mb-4">02 — {t.eyebrow}</p>
            <h2 id="como-trabajo-titulo" className="display text-[clamp(3.5rem,8vw,8.5rem)]">
              <Lines lines={t.title} />
            </h2>
            <p className="mt-5 font-display text-[clamp(1.6rem,2.5vw,2.6rem)] font-medium leading-none text-copper-deep">
              {t.promise}
            </p>
            <div className="process-beats mt-8">
              <p data-beat className="max-w-[36ch] text-lg lg:text-xl">{t.note}</p>
              {/* En móvil los pasos van después de la escena (más abajo) */}
              <ol className="process-steps-side">
                {t.steps.map((step, i) => (
                  <li key={i} data-beat className="mt-8">
                    <Step {...step} />
                  </li>
                ))}
              </ol>
            </div>
          </div>

          <div data-stage className="process-stage relative col-span-12 lg:col-span-6 lg:col-start-7">
            <canvas data-flood-part ref={canvas} aria-hidden="true" className="process-thread pointer-events-none absolute" />
            <ul data-flood-part className="process-board relative z-[1]">
              {t.board.map((row, i) => (
                <li key={i} data-row className="relative flex min-h-[6.25rem] items-center pl-11 md:pl-14">
                  <div className="w-full">
                    <span className="sr-only">{t.beforeLabel}: </span>
                    <span
                      data-before
                      className="relative -ml-2 inline-block whitespace-nowrap px-2 py-1 font-mono text-[0.8125rem] leading-tight text-stone md:text-sm"
                    >
                      {row.before}
                      <span
                        data-strike
                        aria-hidden="true"
                        className="absolute inset-x-2 top-1/2 h-px origin-left bg-current"
                      />
                    </span>
                    <span className="sr-only">. {t.afterLabel}: </span>
                    <span data-after className="flex items-baseline justify-between gap-4">
                      <span className="font-display text-[clamp(1.5rem,2.3vw,2.3rem)] font-medium leading-none">{row.after}</span>
                      <span className="label-mono shrink-0 bg-graphite px-2 py-1 text-ivory">{row.status}</span>
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <ol className="process-steps-below col-span-12 grid gap-8 border-t-2 border-graphite pt-8 md:grid-cols-3">
            {t.steps.map((step, i) => (
              <li key={i}>
                <Step {...step} />
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

function Step({ title, body }: { title: string; body: string }) {
  return (
    <>
      <h3 className="display text-[clamp(2.25rem,3.4vw,3.5rem)]">{title}</h3>
      <p className="mt-3 max-w-[34ch] text-lg lg:text-xl">{body}</p>
    </>
  );
}
