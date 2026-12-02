// Láminas del relato (dominio público) a partir de /assets-src.
// Uso: node scripts/process-story-images.mjs
import sharp from "sharp";
import path from "node:path";

const SRC = path.resolve("assets-src");
const OUT = path.resolve("public/images");

// Ciencia: Ramón y Cajal, células de Purkinje. Se limpia el papel para que
// quede solo la tinta (se imprime en "multiply" sobre el fondo del sitio).
await sharp(path.join(SRC, "cajal-purkinje.jpg"))
  .extract({ left: 150, top: 8, width: 440, height: 550 })
  .resize(1100, 1375, { kernel: "lanczos3" })
  .grayscale()
  .normalise()
  .linear(1.9, -120)
  .webp({ quality: 80 })
  .toFile(path.join(OUT, "lamina-ciencia.webp"));

// Arte / literatura: Gustave Doré, Don Quijote en su biblioteca.
await sharp(path.join(SRC, "dore-quijote.jpg"))
  .extract({ left: 12, top: 12, width: 935, height: 1169 })
  .resize(1100, 1375)
  .grayscale()
  .linear(1.1, -6)
  .webp({ quality: 78 })
  .toFile(path.join(OUT, "lamina-arte.webp"));

// Tecnología: ENIAC, 1946 (fotografía del Ejército de EE. UU.).
await sharp(path.join(SRC, "eniac.jpg"))
  .extract({ left: 0, top: 60, width: 1920, height: 1200 })
  .resize(1600, 1000)
  .grayscale()
  .linear(1.15, -8)
  .webp({ quality: 76 })
  .toFile(path.join(OUT, "lamina-tecnologia.webp"));

for (const f of ["lamina-ciencia.webp", "lamina-arte.webp", "lamina-tecnologia.webp"]) {
  const m = await sharp(path.join(OUT, f)).metadata();
  console.log(f, m.width + "x" + m.height);
}
