// Extrae el perfil real de los cerros (Quebrada de las Conchas) de assets-src/quebrada.jpg
// y lo guarda como una lista de alturas normalizadas para la figura del hero.
// Uso: node scripts/extract-skyline.mjs
import sharp from "sharp";
import fs from "node:fs";
import path from "node:path";

const N = 160; // columnas del perfil
const { data, info } = await sharp(path.resolve("assets-src/quebrada.jpg"))
  .resize(N * 4, null)
  .raw()
  .toBuffer({ resolveWithObject: true });
const { width: W, height: H, channels: C } = info;

// El cielo es azul limpio: un píxel es cielo si el azul domina claramente al rojo.
const isSky = (x, y) => {
  const i = (y * W + x) * C;
  return data[i + 2] - data[i] > 45 && data[i + 2] > 110;
};

const raw = [];
for (let c = 0; c < N; c++) {
  const ys = [];
  for (let dx = 0; dx < 4; dx++) {
    const x = c * 4 + dx;
    let y = 0;
    // primera fila con 6 píxeles seguidos que ya no son cielo
    for (; y < H - 6; y++) {
      let solid = true;
      for (let k = 0; k < 6; k++) if (isSky(x, y + k)) { solid = false; break; }
      if (solid) break;
    }
    ys.push(y);
  }
  ys.sort((a, b) => a - b);
  raw.push(ys[1]);
}
// Suavizado leve y normalización: 0 = cresta más alta, 1 = punto más bajo del perfil
const sm = raw.map((_, i) => {
  const a = raw.slice(Math.max(0, i - 1), i + 2);
  return a.reduce((s, v) => s + v, 0) / a.length;
});
const min = Math.min(...sm);
const max = Math.max(...sm);
const out = sm.map((v) => +((v - min) / (max - min)).toFixed(3));

fs.writeFileSync(
  path.resolve("src/content/skyline.ts"),
  `// Generado por scripts/extract-skyline.mjs a partir de la foto de la Quebrada de las Conchas.
// Perfil de los cerros: ${N} valores, 0 = cresta más alta, 1 = punto más bajo.
export const skyline: number[] = ${JSON.stringify(out)};
`
);
console.log("skyline", out.length, "min idx", out.indexOf(0), "sample", out.filter((_, i) => i % 16 === 0).join(" "));
