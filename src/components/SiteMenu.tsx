"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { TransitionLink } from "./motion/RouteTransition";
import { htmlLang } from "@/content/lang";
import { nav } from "@/content/site";
import { pad } from "@/lib/format";
import { setLang, useContent, useLang } from "@/lib/lang";
import { startScroll, stopScroll } from "@/lib/lenis";

function jumpTo(id: string) {
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      const target = document.getElementById(id);
      if (!target) return;
      history.pushState(null, "", `#${id}`);
      target.scrollIntoView();
      target.focus({ preventScroll: true });
    })
  );
}

function isActive(href: string, pathname: string) {
  if (href.includes("#")) return false;
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(href + "/");
}

/**
 * Encabezado fijo + menú a pantalla completa, accesible.
 * - Diálogo modal: el resto de la página queda `inert` mientras está abierto.
 * - Escape cierra, el foco queda atrapado en el panel y vuelve al botón al cerrar.
 * - La ruta activa se marca con aria-current y un filete cobre.
 */
export function SiteMenu() {
  const other = useLang() === "es" ? "en" : "es";
  const { ui, site, contact, projects } = useContent();
  const { menu: t, switchLang } = ui;
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [lastPath, setLastPath] = useState(pathname);
  const panel = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const titleId = useId();

  // Cerrar al cambiar de ruta (ajuste de estado durante el render, sin efecto).
  if (lastPath !== pathname) {
    setLastPath(pathname);
    if (open) setOpen(false);
  }

  const close = useCallback((restoreFocus = true) => {
    setOpen(false);
    if (restoreFocus) requestAnimationFrame(() => toggle.current?.focus());
  }, []);

  useEffect(() => {
    const content = document.getElementById("page-content");
    if (open) {
      content?.setAttribute("inert", "");
      stopScroll();
      document.documentElement.style.overflow = "hidden";
      // Foco al primer enlace del panel
      requestAnimationFrame(() => panel.current?.querySelector<HTMLElement>("a, button")?.focus());
    } else {
      content?.removeAttribute("inert");
      startScroll();
      document.documentElement.style.overflow = "";
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close();
        return;
      }
      if (e.key !== "Tab" || !panel.current) return;
      const focusables = Array.from(
        panel.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')
      );
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, close]);

  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-0 z-50">
        <div className="shell flex h-[var(--header-h)] items-center justify-between">
          <TransitionLink
            href="/"
            className="pointer-events-auto flex h-10 items-center border border-ivory/20 bg-graphite px-3 text-ivory"
            aria-label={`${site.name}, ${t.home}`}
          >
            <span className="label-mono flex items-center gap-2">
              <span className="text-copper">{site.monogram}</span>
              <span aria-hidden="true" className="hidden text-ash sm:inline">/</span>
              <span className="hidden sm:inline">{site.name}</span>
            </span>
          </TransitionLink>
          <div className="flex gap-2">
            {/* Cambia el texto en el lugar: misma página, misma posición */}
            <button
              type="button"
              onClick={() => setLang(other)}
              lang={htmlLang[other]}
              aria-label={switchLang.label}
              className="label-mono pointer-events-auto flex h-10 min-w-10 items-center justify-center border border-ivory/20 bg-graphite px-3 text-ivory transition-colors hover:bg-copper hover:text-graphite"
            >
              {switchLang.code}
            </button>
            <button
              ref={toggle}
              type="button"
              onClick={() => setOpen(true)}
              aria-haspopup="dialog"
              aria-expanded={open}
              className="label-mono pointer-events-auto flex h-10 items-center gap-3 border border-ivory/20 bg-graphite px-3 text-ivory transition-colors hover:bg-copper hover:text-graphite"
            >
              <span>{t.open}</span>
              <span aria-hidden="true" className="flex w-6 flex-col gap-[5px]">
                <span className="h-px w-full bg-current" />
                <span className="h-px w-2/3 self-end bg-current" />
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Menú a pantalla completa sobre el verde de campo; entra como una cortina desde arriba */}
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={`on-field fixed inset-0 z-[70] flex flex-col overflow-y-auto bg-ivory text-graphite transition-[clip-path,visibility] duration-700 ease-[var(--ease-mask)] ${
          open ? "visible [clip-path:inset(0_0_0_0)]" : "invisible [clip-path:inset(0_0_100%_0)]"
        }`}
      >
        <h2 id={titleId} className="sr-only">
          {t.title}
        </h2>
        {/* Misma barra que el encabezado: el monograma y los botones no se mueven al abrir */}
        <div className="shell flex h-[var(--header-h)] w-full shrink-0 items-center justify-between">
          <TransitionLink
            href="/"
            className="flex h-10 items-center border border-graphite px-3 transition-colors hover:bg-graphite hover:text-ivory"
            aria-label={`${site.name}, ${t.home}`}
          >
            <span className="label-mono flex items-center gap-2">
              <span>{site.monogram}</span>
              <span aria-hidden="true" className="hidden opacity-50 sm:inline">/</span>
              <span className="hidden sm:inline">{site.name}</span>
            </span>
          </TransitionLink>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setLang(other)}
              lang={htmlLang[other]}
              aria-label={switchLang.label}
              className="label-mono flex h-10 min-w-10 items-center justify-center border border-graphite px-3 transition-colors hover:bg-graphite hover:text-ivory"
            >
              {switchLang.code}
            </button>
            <button
              type="button"
              onClick={() => close()}
              className="label-mono flex h-10 items-center gap-3 bg-graphite px-3 text-ivory transition-colors hover:bg-copper-deep"
            >
              {t.close} <span aria-hidden="true" className="w-6 text-center text-lg leading-none">×</span>
              <span className="sr-only">{t.closeHint}</span>
            </button>
          </div>
        </div>

        {/* Dos columnas que arrancan en la misma línea y llenan el alto disponible */}
        <div className="shell grid w-full flex-1 gap-x-16 gap-y-10 pb-[var(--gutter)] pt-6 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] lg:pt-10">
          <nav aria-label={t.navLabel} className="flex flex-col">
            <ul className="flex flex-1 flex-col border-t border-graphite">
              {nav.map((item, i) => {
                const active = isActive(item.href, pathname);
                return (
                  <li
                    key={item.href}
                    className={`flex flex-1 flex-col justify-center border-b border-graphite/25 transition-[opacity,translate] duration-700 ease-[var(--ease-out-expo)] ${
                      open ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
                    }`}
                    style={{ transitionDelay: open ? `${180 + i * 60}ms` : "0ms" }}
                  >
                    <TransitionLink
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      onClick={(e) => {
                        if (!item.href.includes("#") || pathname !== "/") return;
                        // Ancla en la misma página: cerramos el panel y luego saltamos.
                        e.preventDefault();
                        const id = item.href.split("#")[1];
                        close(false);
                        jumpTo(id);
                      }}
                      className="group relative flex items-baseline justify-between gap-4 py-3 pl-5 lg:py-4"
                    >
                      <span
                        aria-hidden="true"
                        className={`absolute left-0 top-1/2 h-[60%] w-[4px] -translate-y-1/2 bg-graphite transition-transform duration-300 ${
                          active ? "scale-y-100" : "scale-y-0"
                        }`}
                      />
                      <span className="min-w-0 font-display text-[clamp(2.25rem,min(9vh,11.5vw),6.5rem)] font-normal uppercase leading-[0.9] transition-[color,translate] duration-300 group-hover:translate-x-2 group-hover:text-copper-deep">
                        {t.items[item.key]}
                      </span>
                      <span className="label-mono text-stone">{active ? t.here : pad(i + 1)}</span>
                    </TransitionLink>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div
            className={`grid content-start gap-8 border-t border-graphite pt-5 transition-opacity duration-700 sm:grid-cols-2 lg:grid-cols-1 lg:grid-rows-[auto_auto_1fr] ${open ? "opacity-100" : "opacity-0"}`}
            style={{ transitionDelay: open ? "500ms" : "0ms" }}
          >
            <div>
              <p className="label-mono mb-3 text-stone">{t.cases}</p>
              <ul className="space-y-2">
                {projects.map((p) => {
                  const href = `/proyectos/${p.slug}`;
                  const active = pathname === href;
                  return (
                    <li key={p.slug}>
                      <TransitionLink
                        href={href}
                        aria-current={active ? "page" : undefined}
                        className={`text-[1.1rem] font-medium hover:text-copper-deep ${active ? "text-copper-deep" : ""}`}
                      >
                        {p.title}
                      </TransitionLink>
                    </li>
                  );
                })}
              </ul>
            </div>
            {contact.length > 0 && (
              <div>
                <p className="label-mono mb-3 text-stone">{t.contact}</p>
                <ul className="space-y-2">
                  {contact.map((c) => (
                    <li key={c.label}>
                      <a
                        href={c.href}
                        className="text-[1.1rem] font-medium hover:text-copper-deep"
                        {...(c.href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}
                      >
                        {c.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <p className="label-mono self-end text-stone sm:col-span-2 lg:col-span-1">
              {site.location} · {site.coordinates}
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
