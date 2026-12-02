import type { CSSProperties } from "react";

/**
 * Motivo de franjas escalonadas inspirado en curvas de nivel.
 * Cada capa es un plano con borde superior ondulado; al subir en secuencia
 * dibujan un barrido estratificado. Se usa en la home y en la transición de rutas.
 */
const WAVES = [
  "M0,38 C120,22 240,46 380,30 C520,14 640,40 780,28 C920,16 1040,36 1200,24 L1200,60 L0,60 Z",
  "M0,30 C140,44 260,18 420,32 C560,44 700,16 840,30 C980,42 1080,22 1200,34 L1200,60 L0,60 Z",
  "M0,26 C160,14 300,40 460,28 C600,18 720,42 880,26 C1020,12 1120,34 1200,22 L1200,60 L0,60 Z",
  "M0,34 C110,22 230,40 360,26 C500,12 660,38 800,24 C940,12 1060,40 1200,28 L1200,60 L0,60 Z",
  "M0,28 C150,40 290,16 440,30 C590,42 730,18 870,32 C1010,44 1110,20 1200,30 L1200,60 L0,60 Z",
];

export type ContourLayer = { fill: string; stroke?: string };

export function ContourLayers({
  layers,
  layerRef,
  className = "",
  style,
  initialTransform,
}: {
  layers: ContourLayer[];
  layerRef?: (el: HTMLDivElement | null, i: number) => void;
  className?: string;
  style?: CSSProperties;
  /** Transform inicial de cada capa (luego lo controla GSAP). */
  initialTransform?: string;
}) {
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-0 ${className}`} style={style}>
      {layers.map((layer, i) => (
        <div
          key={i}
          ref={layerRef ? (el) => layerRef(el, i) : undefined}
          className="contour-layer absolute inset-0"
          style={{ background: layer.fill, zIndex: i, transform: initialTransform }}
        >
          <svg
            className="absolute left-0 w-full"
            style={{ bottom: "calc(100% - 1px)", height: "clamp(28px, 6vh, 64px)" }}
            viewBox="0 0 1200 60"
            preserveAspectRatio="none"
          >
            <path d={WAVES[i % WAVES.length]} style={{ fill: layer.fill }} />
            {layer.stroke ? (
              <path
                d={WAVES[i % WAVES.length].split(" L1200,60")[0]}
                style={{ fill: "none", stroke: layer.stroke }}
                strokeWidth="1"
                vectorEffect="non-scaling-stroke"
              />
            ) : null}
          </svg>
        </div>
      ))}
    </div>
  );
}
