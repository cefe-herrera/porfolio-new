import Image from "next/image";
import { clients } from "@/content/site";
import type { Content, LocalProject } from "@/content";

type ArtText = Content["ui"]["art"];

/**
 * Portada del proyecto, logo del cliente o ilustración de respaldo.
 */
export function ProjectArt({
  project,
  t,
  tone = "dark",
  className = "",
  sizes = "(min-width: 1024px) 60vw, 100vw",
  priority = false,
}: {
  project: Pick<LocalProject, "art" | "cover" | "client">;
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
          preload={priority}
          className="object-cover"
        />
      </div>
    );
  }

  const logo = clients.items.find(({ name }) => name === project.client)?.logo;
  if (logo) {
    return (
      <div
        className={`relative grid place-items-center overflow-hidden ring-1 ring-inset ring-current/15 ${className}`}
        style={{ backgroundColor: logo.background ?? "var(--p-dark-2)" }}
      >
        <Image
          src={logo.src}
          width={logo.width}
          height={logo.height}
          alt={project.client}
          preload={priority}
          sizes={sizes}
          className="absolute h-[48%] w-[72%] max-w-[38rem] object-contain motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105 motion-safe:group-focus-within:scale-105"
        />
      </div>
    );
  }

  return (
    <div
      role="img"
      aria-label={`${t.label}: ${project.art.caption}`}
      data-motif={project.art.motif}
      className={`pa ${tone === "dark" ? "pa-dark" : "pa-light"} relative overflow-hidden ${className}`}
      style={{ background: "var(--pa-bg)" }}
    >
      <svg viewBox="0 0 800 560" preserveAspectRatio="xMidYMid meet" className="absolute inset-0 h-full w-full">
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
      </p>
    </div>
  );
}

function Motif({ motif, t }: { motif: LocalProject["art"]["motif"]; t: ArtText }) {
  switch (motif) {
    case "property":
      return (
        <g fill="none" strokeWidth="2" data-s="ink">
          <path d="M150 425V225L400 90L650 225V425H150ZM150 225H650M400 90V425M150 325H650" />
          <path d="M400 225H650V325H400Z" data-f="accent" fillOpacity=".18" data-s="accent" />
          {[180, 255, 330, 435, 510, 585].map(x => (
            <path key={x} d={`M${x} 250h40v50h-40z M${x} 350h40v50h-40z`} />
          ))}
        </g>
      );
    case "rooms":
      return (
        <g fill="none" strokeWidth="3" data-s="ink">
          <path d="M120 100H680V450H120ZM120 250H380M420 250H680M300 100V250M500 100V250M300 310V450M500 310V450M120 310H255M545 310H680" />
          {[145, 325, 525].map(x => (
            <path key={x} d={`M${x} 120h85v105h-85z m0 26h85`} />
          ))}
          <circle cx="400" cy="365" r="49" data-s="accent" />
          {[0, 90, 180, 270].map(a => (
            <rect key={a} x="382" y="294" width="36" height="14" transform={`rotate(${a} 400 365)`} data-f="accent" stroke="none" />
          ))}
        </g>
      );
    case "pulse":
      return (
        <g fill="none" strokeWidth="4">
          <path d="M330 100H470V210H580V350H470V460H330V350H220V210H330Z" data-s="ink" />
          <path className="trace" pathLength="100" d="M90 280H310L345 247L378 330L420 175L460 310L490 280H710" data-s="accent" />
        </g>
      );
    case "broadcast":
      return (
        <g fill="none" strokeWidth="3">
          {[130, 280, 430].map(y => (
            <g key={y}>
              <path d={`M300 280C450 280 450 ${y} 585 ${y}`} strokeDasharray="6 7" data-s="accent" />
              <circle cx="625" cy={y} r="40" data-s="ink" />
              <circle cx="625" cy={y} r="10" data-f="accent" />
            </g>
          ))}
          <circle cx="200" cy="280" r="100" data-s="ink" />
          <path d="M175 230L255 280L175 330Z" data-f="accent" />
        </g>
      );
    case "layers": {
      // Capas de despliegue: build → imagen → servicio.
      return (
        <g fontFamily="var(--font-mono)" fontSize="17">
          {t.layers.map((l, i) => (
            <g key={l} transform={`translate(${190 + i * 26}, ${120 + i * 86})`}>
              <path className="deploy-plane" style={{ animationDelay: `${i * 160}ms` }} d="M0,40 L210,0 L420,40 L210,80 Z" data-f={i === 0 ? "accent" : "bg"} data-s={"ink"} strokeWidth="1.3" />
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
