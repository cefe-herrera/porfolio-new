"use client";

import Image from "next/image";
import { useRef } from "react";
import { Lines } from "@/components/Lines";
import { Drift } from "@/components/scroll/Drift";
import { FloodLayer, useFloodCut } from "@/components/scroll/FloodCut";
import { useContent } from "@/lib/lang";

/**
 * Contacto: solo enlaces reales configurados en content/site.ts.
 * Scroll: deriva. Las líneas del título entran desde lados opuestos.
 */
export function Contact() {
  const { ui, contact, site, story } = useContent();
  const root = useRef<HTMLElement>(null);
  useFloodCut(root);
  return (
    <section
      ref={root}
      id="contacto"
      aria-labelledby="contacto-titulo"
      className="grain flood overflow-hidden bg-graphite"
    >
      <FloodLayer />
      {/* Foto de fondo: misma capa que el corte pero después en el DOM, así queda encima de él */}
      <div data-flood-part className="absolute inset-0 -z-[1]">
        <Image
          src="/images/salta-ciudad.webp"
          alt=""
          fill
          sizes="100vw"
          className="object-cover opacity-45"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-graphite via-graphite/55 to-graphite" />
      </div>

      <div className="shell grid-editorial gap-y-12 pb-20 pt-28 md:pt-40">
        <div data-flood-part className="col-span-12 lg:col-span-7">
          <p className="label-mono mb-4 text-ash">05 — {ui.contact.eyebrow}</p>
          <Drift as="h2" className="display text-[clamp(3rem,8vw,8rem)]" id="contacto-titulo">
            <Lines lines={story.closing.title} accentLast />
          </Drift>
          <p className="mt-8 max-w-[44ch] text-lg text-ivory/80">{story.closing.note}</p>
        </div>

        {contact.length > 0 && (
          <ul data-flood-part className="col-span-12 self-end border-t border-ivory/20 lg:col-span-5">
            {contact.map((c) => {
              const external = c.href.startsWith("http");
              return (
                <li key={c.label} className="border-b border-ivory/20">
                  <a
                    href={c.href}
                    {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
                    className="group flex items-baseline justify-between gap-4 py-5"
                  >
                    <span className="label-mono text-ash">{c.label}</span>
                    <span className="flex items-baseline gap-3 text-right text-lg transition-colors duration-300 group-hover:text-copper sm:text-xl">
                      {c.display}
                      <span aria-hidden="true" className="text-copper">
                        {external ? "↗" : "→"}
                      </span>
                      {external ? <span className="sr-only">{ui.newTab}</span> : null}
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
        )}

        <p className="label-mono col-span-12 text-ash">
          Fig. 07 — {ui.contact.photo} · {site.coordinates}
        </p>
      </div>
    </section>
  );
}
