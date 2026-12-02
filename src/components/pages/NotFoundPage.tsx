"use client";

import { TransitionLink } from "@/components/motion/RouteTransition";
import { useContent, usePageTitle } from "@/lib/lang";

export function NotFoundPage() {
  const t = useContent().ui.notFound;
  usePageTitle(t.title);
  return (
    <div className="shell flex min-h-[80svh] flex-col justify-end pb-20 pt-[calc(var(--header-h)+3rem)]">
      <p className="label-mono mb-4 text-ash">{t.error}</p>
      <h1 className="display text-[clamp(3.5rem,12vw,10rem)]">{t.title}</h1>
      <TransitionLink href="/" className="btn btn-ghost mt-10 w-fit">
        {t.back} <span aria-hidden="true">→</span>
      </TransitionLink>
    </div>
  );
}
