// Genera las imágenes tratadas del sitio a partir de /assets-src.
// Uso: node scripts/process-images.mjs
// - El retrato del hero se genera aparte: scripts/process-portrait.mjs
// - Fotografías de Salta: monocromo con leve virado cálido, en WebP.
import sharp from "sharp";
import path from "node:path";

const SRC = path.resolve("assets-src");
const OUT = path.resolve("public/images");

async function monoPhoto(file, out, opts = {}) {
  let img = sharp(path.join(SRC, file));
  if (opts.extract) img = img.extract(opts.extract);
  await img
    .resize(opts.width ?? 1920)
    .grayscale()
    .linear(opts.contrast ?? 1.1, opts.offset ?? -10)
    .tint({ r: 233, g: 222, b: 205 })
    .webp({ quality: 74 })
    .toFile(path.join(OUT, out));
}

// El retrato del hero se genera con scripts/process-portrait.mjs
// Ciudad de Salta desde el cerro San Bernardo
await monoPhoto("salta-ciudad.jpg", "salta-ciudad.webp", {
  extract: { left: 0, top: 300, width: 1920, height: 665 },
});
// Estratos de la Quebrada de las Conchas
await monoPhoto("quebrada.jpg", "quebrada-estratos.webp", {
  extract: { left: 0, top: 380, width: 1800, height: 560 },
  contrast: 1.25,
  offset: -20,
});
const metas = await Promise.all(
  ["salta-ciudad.webp", "quebrada-estratos.webp"].map(
    async (f) => [f, await sharp(path.join(OUT, f)).metadata()]
  )
);
for (const [f, m] of metas) console.log(f, m.width + "x" + m.height, m.size ?? "");
