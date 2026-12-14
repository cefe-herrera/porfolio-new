import Image from "next/image";
import type { Content, LocalProject } from "@/content";

type ArtText = Content["ui"]["art"];

/**
 * Visual de un proyecto: la captura real si existe (project.cover),
 * o una composición gráfica editable según `project.art.motif`.
 */
export function ProjectArt({
  project,
  t,
  tone = "dark",
  className = "",
  sizes = "(min-width: 1024px) 60vw, 100vw",
  priority = false,
}: {
  project: Pick<LocalProject, "art" | "cover">;
  t: ArtText;
  tone?: "dark" | "light";
  className?: string;
  sizes?: string;
  priority?: boolean;
}) {
  if (project.cover) {
    return (
      <div className={`relative overflow-hidden ${className}`}>
        <Image
          src={project.cover.src}
          alt={project.cover.alt}
          fill
          sizes={sizes}
          priority={priority}
          className="object-cover"
        />
      </div>
    );
  }

  return (
    <div
      role="img"
      aria-label={`${t.label}: ${project.art.caption}`}
      className={`pa ${tone === "dark" ? "pa-dark" : "pa-light"} relative overflow-hidden ${className}`}
      style={{ background: "var(--pa-bg)" }}
    >
      <svg viewBox="0 0 800 560" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
        {/* grilla técnica */}
        {Array.from({ length: 9 }).map((_, i) => (
          <line key={`v${i}`} x1={i * 100} y1="0" x2={i * 100} y2="560" data-s={"line"} strokeWidth="1" />
        ))}
        {Array.from({ length: 7 }).map((_, i) => (
          <line key={`h${i}`} x1="0" y1={i * 80 + 40} x2="800" y2={i * 80 + 40} data-s={"line"} strokeWidth="1" />
        ))}
        <Motif motif={project.art.motif} t={t} />
      </svg>
      <p
        className="label-mono absolute bottom-3 left-3 right-3 flex justify-between gap-4"
        style={{ color: "var(--pa-soft)" }}
        aria-hidden="true"
      >
        <span>{project.art.caption}</span>
        <span>{t.placeholder}</span>
      </p>
    </div>
  );
}

function Motif({ motif, t }: { motif: LocalProject["art"]["motif"]; t: ArtText }) {
  switch (motif) {
    case "ledger": {
      // Dos columnas (reservas / disponibilidad) con enlaces de conciliación.
      const rows = [0, 1, 2, 3, 4, 5];
      const match = [0, 2, 1, 3, 5, 4];
      return (
        <g fontFamily="var(--font-mono)" fontSize="13">
          <text x="120" y="92" data-f={"soft"}>{t.bookings}</text>
          <text x="520" y="92" data-f={"soft"}>{t.availability}</text>
          {rows.map((r) => (
            <g key={r}>
              <rect x="120" y={112 + r * 58} width="170" height="34" fill="none" data-s={"ink"} strokeWidth="1.2" />
              <rect x={120 + 6} y={112 + r * 58 + 14} width={60 + ((r * 37) % 70)} height="6" data-f={"soft"} />
              <rect
                x="520"
                y={112 + match[r] * 58}
                width="170"
                height="34"
                data-f={r === 4 ? "accent" : "none"}
                data-s={"ink"}
                strokeWidth="1.2"
              />
              <path
                d={`M290,${129 + r * 58} C400,${129 + r * 58} 410,${129 + match[r] * 58} 520,${129 + match[r] * 58}`}
                fill="none"
                data-s={r === 4 ? "accent" : "ink"}
                strokeWidth={r === 4 ? 2 : 1}
                strokeDasharray={r === 4 ? "5 5" : undefined}
              />
            </g>
          ))}
        </g>
      );
    }
    case "pulse": {
      // Trazo de signo vital que desemboca en un documento (receta).
      return (
        <g>
          <path
            d="M40,300 L180,300 L210,250 L240,360 L275,190 L310,330 L340,300 L470,300"
            fill="none"
            data-s={"ink"}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <circle cx="470" cy="300" r="7" data-f={"accent"} />
          <rect x="500" y="150" width="230" height="300" fill="none" data-s={"ink"} strokeWidth="1.5" />
          <text x="522" y="196" data-f={"accent"} fontFamily="var(--font-display)" fontSize="44" fontWeight="600">
            Rp/
          </text>
          {[0, 1, 2, 3, 4].map((i) => (
            <rect key={i} x="522" y={230 + i * 34} width={180 - (i % 3) * 40} height="6" data-f={"soft"} />
          ))}
          <path d="M600,420 l18,14 l40,-44" fill="none" data-s={"accent"} strokeWidth="3" />
        </g>
      );
    }
    case "ledger-annual": {
      // 12 períodos y una línea de conciliación anual.
      const h = [120, 150, 135, 170, 160, 190, 175, 210, 200, 185, 230, 250];
      return (
        <g fontFamily="var(--font-mono)" fontSize="12">
          {h.map((v, i) => (
            <g key={i}>
              <rect
                x={80 + i * 55}
                y={460 - v}
                width="34"
                height={v}
                data-f={i === 7 ? "accent" : "none"}
                data-s={"ink"}
                strokeWidth="1.2"
              />
              <text x={80 + i * 55 + 8} y="488" data-f={"soft"}>
                {String(i + 1).padStart(2, "0")}
              </text>
            </g>
          ))}
          <line x1="70" y1="190" x2="740" y2="190" data-s={"ink"} strokeWidth="1" strokeDasharray="4 6" />
          <text x="70" y="176" data-f={"soft"}>{t.balance}</text>
        </g>
      );
    }
    case "layers": {
      // Capas de despliegue: build → imagen → servicio.
      return (
        <g fontFamily="var(--font-mono)" fontSize="13">
          {t.layers.map((l, i) => (
            <g key={l} transform={`translate(${190 + i * 26}, ${120 + i * 86})`}>
              <path d="M0,40 L210,0 L420,40 L210,80 Z" data-f={i === 0 ? "accent" : "bg"} data-s={"ink"} strokeWidth="1.3" />
              <text x="440" y="46" data-f={"soft"}>
                {l}
              </text>
            </g>
          ))}
          <path d="M120,470 L120,140" data-s={"ink"} strokeWidth="1" />
          <path d="M112,152 L120,136 L128,152" fill="none" data-s={"ink"} strokeWidth="1" />
        </g>
      );
    }
  }
}
