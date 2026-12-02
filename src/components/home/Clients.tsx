"use client";

import Image from "next/image";
import { Curtain } from "@/components/scroll/Curtain";
import { TransitionLink } from "@/components/motion/RouteTransition";
import type { Client } from "@/content/site";
import { pad } from "@/lib/format";
import { useContent } from "@/lib/lang";

function Cell({ client, n }: { client: Client; n: number }) {
  const inner = (
    <>
      <span className="label-mono flex justify-between gap-4 text-ash transition-colors duration-300 group-hover:text-graphite">
        <span>
          {pad(n)} / {client.tag}
        </span>
        {/* cruz de registro */}
        <span aria-hidden="true">+</span>
      </span>
      <span className="flex flex-1 items-center justify-center px-4 py-8">
        <Image
          src={client.logo.src}
          alt={client.name}
          width={client.logo.width}
          height={client.logo.height}
          sizes="(min-width: 768px) 22vw, 60vw"
          className="client-logo h-auto max-h-16 w-auto max-w-[min(15rem,70%)]"
        />
      </span>
      <span className="label-mono flex min-h-[1.4em] items-center justify-end gap-2 text-copper transition-colors duration-300 group-hover:text-graphite">
        {client.href ? (
          <>
            {client.cta}
            <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">
              →
            </span>
          </>
        ) : null}
      </span>
    </>
  );

  const base = "group flex min-h-[13rem] flex-col p-4 transition-colors duration-300 md:min-h-[15rem]";
  if (!client.href) return <div className={base}>{inner}</div>;

  const cls = `${base} client-link hover:bg-copper focus-visible:bg-copper`;
  // Ancla dentro de la home: enlace nativo. Otra ruta: enlace con transición.
  return client.href.startsWith("#") ? (
    <a href={client.href} className={cls}>
      {inner}
    </a>
  ) : (
    <TransitionLink href={client.href} className={cls}>
      {inner}
    </TransitionLink>
  );
}

/**
 * Con quién trabajé: franja de logos que abre el tramo de experiencia.
 * Scroll: telón. Las celdas se descubren en cadena, una sola vez.
 */
export function Clients() {
  const { clients } = useContent();
  if (clients.items.length === 0) return null;
  return (
    <section aria-labelledby="clientes-titulo" className="bg-graphite text-ivory">
      <div className="shell pb-24 md:pb-32">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-t border-ivory/25 pt-3">
          <h2 id="clientes-titulo" className="label-mono text-copper">
            {clients.title}
          </h2>
          <p className="label-mono text-ash">{clients.note}</p>
        </div>
        <Curtain as="ul" className="mt-8 grid border-l border-t border-ivory/20 md:grid-cols-3">
          {clients.items.map((c, i) => (
            <li key={c.name} data-curtain className="border-b border-r border-ivory/20">
              <Cell client={c} n={i + 1} />
            </li>
          ))}
        </Curtain>
      </div>
    </section>
  );
}
