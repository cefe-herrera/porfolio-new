"use client";

import { useContent } from "@/lib/lang";

export function SkipLink() {
  const { ui } = useContent();
  return (
    <a
      href="#main"
      className="label-mono fixed left-4 top-4 z-[100] -translate-y-24 bg-copper px-4 py-3 text-graphite focus:translate-y-0"
    >
      {ui.skip}
    </a>
  );
}
