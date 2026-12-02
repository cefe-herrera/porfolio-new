import type { Glyph as GlyphName } from "@/content/site";

/**
 * Animaciones pequeñas en SVG + CSS (ver ".motif" en globals.css).
 * Decorativas: no llevan texto y quedan ocultas a lectores de pantalla.
 * Solo corren mientras su contenedor <InView> está en pantalla.
 */
export function Glyph({ name, className = "" }: { name: GlyphName; className?: string }) {
  return (
    <svg
      viewBox="0 0 120 120"
      aria-hidden="true"
      className={`motif motif-${name} ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
    >
      {name === "orbit" && <Orbit />}
      {name === "writing" && <Writing />}
      {name === "aperture" && <Aperture />}
      {name === "lights" && <Lights />}
    </svg>
  );
}

/** Ciencia: tres órbitas con un electrón cada una. */
function Orbit() {
  return (
    <>
      <circle cx="60" cy="60" r="5" fill="currentColor" stroke="none" />
      {[0, 60, 120].map((deg, i) => (
        <g key={deg} transform={`rotate(${deg} 60 60)`}>
          <ellipse cx="60" cy="60" rx="50" ry="18" opacity="0.55" />
          <circle r="3.5" fill="currentColor" stroke="none" className="motif-electron" style={{ animationDelay: `${-i * 1.3}s` }} />
        </g>
      ))}
    </>
  );
}

/** Literatura: renglones que se escriben. */
function Writing() {
  const rows = [84, 96, 70, 90, 58, 78];
  return (
    <>
      {rows.map((w, i) => (
        <line
          key={i}
          x1="14"
          x2={14 + w}
          y1={24 + i * 14.5}
          y2={24 + i * 14.5}
          pathLength={100}
          className="motif-line"
          style={{ animationDelay: `${i * 0.45}s` }}
        />
      ))}
      <line x1="14" x2="14" y1="14" y2="106" opacity="0.35" />
    </>
  );
}

/** Fotografía: diafragma de seis hojas que abre y cierra. */
function Aperture() {
  const pt = (r: number, deg: number) => {
    const a = (deg * Math.PI) / 180;
    return `${(60 + r * Math.cos(a)).toFixed(2)},${(60 + r * Math.sin(a)).toFixed(2)}`;
  };
  return (
    <>
      <circle cx="60" cy="60" r="52" />
      <g className="motif-blades">
        {[0, 60, 120, 180, 240, 300].map((d) => (
          <line key={d} x1={pt(52, d).split(",")[0]} y1={pt(52, d).split(",")[1]} x2={pt(22, d + 95).split(",")[0]} y2={pt(22, d + 95).split(",")[1]} />
        ))}
      </g>
      <polygon
        className="motif-iris"
        points={[0, 60, 120, 180, 240, 300].map((d) => pt(20, d + 35)).join(" ")}
        fill="currentColor"
        stroke="none"
      />
    </>
  );
}

/** Tecnología: panel de luces que parpadean. */
function Lights() {
  const cells = [];
  for (let r = 0; r < 6; r++)
    for (let c = 0; c < 8; c++) {
      const n = (r * 8 + c) * 37;
      cells.push(
        <rect
          key={`${r}-${c}`}
          x={12 + c * 12.4}
          y={18 + r * 14.4}
          width="8"
          height="8"
          fill="currentColor"
          stroke="none"
          className="motif-light"
          style={{ animationDelay: `${-((n % 29) / 7).toFixed(2)}s`, animationDuration: `${2.2 + (n % 5) * 0.6}s` }}
        />
      );
    }
  return <>{cells}</>;
}
