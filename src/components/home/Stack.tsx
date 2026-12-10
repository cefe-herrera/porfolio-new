"use client";

import Image from "next/image";
import { useRef } from "react";
import { Glyph } from "@/components/Glyph";
import { Lines } from "@/components/Lines";
import { InView } from "@/components/motion/InView";
import { FloodLayer, useFloodCut } from "@/components/scroll/FloodCut";
import { TextFill } from "@/components/scroll/TextFill";
import { pad } from "@/lib/format";
import { useContent } from "@/lib/lang";

/**
 * Con qué construyo.
 * Scroll: columna pegajosa + lista que se enciende. El título y la lámina
 * quedan fijos (CSS sticky) mientras el stack pasa al lado y cada tecnología
 * se enciende al cruzar la zona de lectura.
 */
export function Stack() {
  const { ui, stack } = useContent();
  const root = useRef<HTMLElement>(null);
  useFloodCut(root);
  return (
    <section ref={root} id="stack" aria-labelledby="stack-titulo" className="grain flood bg-graphite text-ivory">
      <FloodLayer />
      <div className="shell grid-editorial gap-y-14 py-24 md:py-36">
        <div data-flood-part className="col-span-12 lg:sticky lg:top-[calc(var(--header-h)+1.5rem)] lg:col-span-5 lg:self-start">
          <p className="label-mono mb-4 text-ash">03 — Stack</p>
          <h2 id="stack-titulo" className="display text-[clamp(3rem,6vw,6rem)]">
            <Lines lines={stack.title} />
          </h2>
          <p className="mt-6 max-w-[36ch] text-ivory/80">{stack.note}</p>

          <InView as="figure" className="mt-10 max-w-[34rem]">
            <div className="duo duo-accent relative aspect-[16/10] overflow-hidden">
              <Image
                src={stack.plate.src}
                alt={stack.plate.alt}
                fill
                sizes="(min-width: 1024px) 40vw, 100vw"
                className="object-cover"
              />
              <Glyph name="lights" className="plate-badge bg-graphite text-copper" />
            </div>
            <figcaption className="label-mono mt-2 flex justify-between gap-4 text-ash">
              <span>Fig. 05 — {stack.plate.caption}</span>
              <span>{ui.stack.technology}</span>
            </figcaption>
          </InView>
        </div>

        <TextFill className="col-span-12 space-y-14 lg:col-span-6 lg:col-start-7">
          {stack.groups.map((g, i) => (
            <div key={i} data-flood-part={i === 0 ? "" : undefined}>
              <div className="flex items-baseline justify-between border-t border-ivory/25 pt-3">
                <h3 className="label-mono text-copper">{g.name}</h3>
                <span className="label-mono text-ash">{pad(g.items.length)}</span>
              </div>
              <ul className="mt-5 grid grid-cols-2 gap-x-6 font-display text-[clamp(1.7rem,3.4vw,3.25rem)] font-normal uppercase leading-[1.08] lg:grid-cols-1">
                {g.items.map((t) => (
                  <li key={t} data-fill>
                    {t}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </TextFill>
      </div>
    </section>
  );
}
