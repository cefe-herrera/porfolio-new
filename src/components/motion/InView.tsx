"use client";

import { useEffect, useRef, type ElementType, type ReactNode } from "react";

/**
 * Marca `data-inview` mientras el elemento está en pantalla.
 * Las animaciones continuas (.motif) solo corren en ese tramo.
 */
export function InView({
  children,
  as: Tag = "div",
  className,
}: {
  children: ReactNode;
  as?: ElementType;
  className?: string;
}) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        el.dataset.inview = String(entry.isIntersecting);
      },
      { rootMargin: "0px 0px -8% 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <Tag ref={ref} className={className}>
      {children}
    </Tag>
  );
}
