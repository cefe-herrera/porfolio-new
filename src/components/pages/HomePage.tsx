"use client";

import { homeSections } from "@/components/home/sections";
import { usePageTitle } from "@/lib/lang";

export function HomePage() {
  usePageTitle();
  return (
    <>
      {homeSections.map(({ key, Component }) => (
        <Component key={key} />
      ))}
    </>
  );
}
