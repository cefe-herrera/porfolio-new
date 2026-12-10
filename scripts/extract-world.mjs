// Rasteriza los continentes (Natural Earth 1:110m, dominio público) a una grilla de 1°
// y la guarda como bits en base64 para la figura del hero.
// Uso: node scripts/extract-world.mjs [ruta-a-ne_110m_land.geojson]
// Sin ruta, descarga el GeoJSON desde el repositorio de Natural Earth.
import fs from "node:fs";
import path from "node:path";

const SRC =
  "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_110m_land.geojson";
const W = 360; // longitudes, de -180 a 180
const H = 180; // latitudes, de 90 a -90

const geo = process.argv[2]
  ? JSON.parse(fs.readFileSync(process.argv[2], "utf8"))
  : await (await fetch(SRC)).json();

const polys = [];
for (const f of geo.features) {
  const g = f.geometry;
  if (g.type === "Polygon") polys.push(g.coordinates);
  else if (g.type === "MultiPolygon") polys.push(...g.coordinates);
}
// Caja de cada polígono, para descartar rápido los que no tocan el punto
const boxes = polys.map(([outer]) => {
  const xs = outer.map((p) => p[0]);
  const ys = outer.map((p) => p[1]);
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
});

const inRing = (x, y, ring) => {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
};
const isLand = (lon, lat) =>
  polys.some(([outer, ...holes], i) => {
    const [x0, y0, x1, y1] = boxes[i];
    if (lon < x0 || lon > x1 || lat < y0 || lat > y1) return false;
    return inRing(lon, lat, outer) && !holes.some((h) => inRing(lon, lat, h));
  });

// Una celda es tierra si lo es la mayoría de 3×3 muestras dentro de ella.
const bytes = new Uint8Array((W * H) / 8);
let land = 0;
for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    let hits = 0;
    for (let sy = 0; sy < 3; sy++)
      for (let sx = 0; sx < 3; sx++)
        if (isLand(-180 + x + (sx + 0.5) / 3, 90 - y - (sy + 0.5) / 3)) hits++;
    if (hits >= 4) {
      const k = y * W + x;
      bytes[k >> 3] |= 1 << (k & 7);
      land++;
    }
  }
}

const out = `// Generado por scripts/extract-world.mjs a partir de Natural Earth (1:110m, dominio público).
// Máscara de tierra: ${W}×${H} celdas de 1°, fila 0 = 90°N, columna 0 = 180°O. Un bit por celda.
export const WORLD_W = ${W};
export const WORLD_H = ${H};
export const worldMask = "${Buffer.from(bytes).toString("base64")}";
`;
fs.writeFileSync(path.resolve("src/content/world.ts"), out);
console.log(`world.ts: ${land} celdas de tierra (${((land / (W * H)) * 100).toFixed(1)}%)`);
