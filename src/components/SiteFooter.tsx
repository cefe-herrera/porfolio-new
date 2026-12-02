"use client";

import { useContent } from "@/lib/lang";

export function SiteFooter() {
  const { ui, photoCredits, site } = useContent();
  return (
    <footer className="border-t border-ivory/10 bg-graphite text-ash">
      <div className="shell grid-editorial gap-y-6 py-10">
        <p className="label-mono col-span-12 md:col-span-4">
          © {site.year} {site.name} · {site.location}
        </p>
        <div className="col-span-12 md:col-span-8">
          <p className="label-mono mb-2">{ui.footer.images}</p>
          <ul className="space-y-1 text-sm">
            {photoCredits.map((c) => (
              <li key={c.source}>
                <a href={c.source} className="hover:text-ivory" target="_blank" rel="noreferrer">
                  {c.title}
                </a>{" "}
                — {c.author}, {c.license}.
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
