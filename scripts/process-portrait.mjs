// Retrato del hero. Parte de la foto original (assets-src/retrato.jpg), aísla la figura,
// funde el fondo con el negro de la página y aplica un tramado monocromo fino.
// - Cara: se conserva luz y detalle (tono continuo + trama fina).
// - Pelo, ropa y hombros: se funden gradualmente con el negro.
// - Bordes: negro puro, para que no se vea ningún rectángulo.
// No se modifica la cara, la expresión ni la pose: solo se enmascara y se trama.
// Uso: node scripts/process-portrait.mjs
import sharp from "sharp";
import path from "node:path";

const SRC = path.resolve("assets-src/retrato.jpg");
const OUT = path.resolve("public/images/retrato-cefe.png");

// Recorte sobre la foto original (697×524) y salida al doble de tamaño.
const CROP = { left: 130, top: 0, width: 480, height: 524 };
const W = 960;
const H = 1048;

// Geometría de la figura en coordenadas de salida
const HEAD = { cx: 486, cy: 362, rx: 200, ry: 300 }; // cabeza y pelo, con margen
const FACE = { cx: 486, cy: 395, rx: 168, ry: 285 }; // cara y cuello: siempre se conserva
const TORSO = { top: 500, cx: 486, halfTop: 215, slope: 0.95, halfMax: 500 };

const { data } = await sharp(SRC)
  .extract(CROP)
  .resize(W, H, { kernel: "lanczos3" })
  .grayscale()
  .normalise()
  .raw()
  .toBuffer({ resolveWithObject: true });

const smooth = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
const ell = (x, y, e) => Math.hypot((x - e.cx) / e.rx, (y - e.cy) / e.ry);

// 1. Tono enmascarado: la figura sobre negro
const tone = new Float32Array(W * H);
const faceMask = new Float32Array(W * H);
for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    const i = y * W + x;
    const lum = data[i] / 255;

    const head = smooth((1 - ell(x, y, HEAD)) / 0.34 + 0.5);
    const half = Math.min(TORSO.halfMax, TORSO.halfTop + Math.max(0, y - TORSO.top) * TORSO.slope);
    const torso = smooth((half - Math.abs(x - TORSO.cx)) / 110) * smooth((y - TORSO.top + 40) / 90);
    const figure = Math.max(head, torso);

    const face = smooth((1 - ell(x, y, FACE)) / 0.22 + 0.5);
    faceMask[i] = face;
    // Fuera de la cara, lo claro es fondo (pared, pantallas, brazos): se descarta.
    const keepDark = 1 - smooth((lum - 0.42) / 0.26);
    const alpha = figure * Math.max(face, keepDark);

    // Bordes a negro puro; la ropa se apaga hacia abajo.
    const edges = smooth(x / 110) * smooth((W - x) / 110) * smooth(y / 70);
    const fall = 1 - 0.8 * smooth((y - 720) / 300);

    const lifted = Math.min(1, Math.pow(lum, 0.86) * 1.08); // un poco más de luz en la piel
    tone[i] = lifted * alpha * edges * fall;
  }
}

// 2. Trama fina de puntos (rotada 45°) sobre el tono ya enmascarado
function halftone(src, cell) {
  const out = new Float32Array(W * H);
  const k = Math.SQRT1_2;
  const span = Math.ceil(Math.hypot(W, H) / cell) + 2;
  for (let gy = -span; gy <= span; gy++) {
    for (let gx = -span; gx <= span; gx++) {
      const cx = (gx - gy) * cell * k + W / 2;
      const cy = (gx + gy) * cell * k + H / 2;
      if (cx < -cell || cy < -cell || cx > W + cell || cy > H + cell) continue;
      let sum = 0;
      let n = 0;
      for (let y = Math.floor(cy - cell / 2); y < cy + cell / 2; y++) {
        for (let x = Math.floor(cx - cell / 2); x < cx + cell / 2; x++) {
          if (x < 0 || y < 0 || x >= W || y >= H) continue;
          sum += src[y * W + x];
          n++;
        }
      }
      if (!n) continue;
      const r = Math.sqrt(sum / n) * cell * 0.64;
      if (r < 0.28) continue;
      const x0 = Math.max(0, Math.floor(cx - r - 1));
      const x1 = Math.min(W - 1, Math.ceil(cx + r + 1));
      const y0 = Math.max(0, Math.floor(cy - r - 1));
      const y1 = Math.min(H - 1, Math.ceil(cy + r + 1));
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const a = Math.max(0, Math.min(1, r - Math.hypot(x + 0.5 - cx, y + 0.5 - cy) + 0.5));
          if (a > out[y * W + x]) out[y * W + x] = a;
        }
      }
    }
  }
  return out;
}
const dots = halftone(tone, 4);

// 3. Mezcla: en la cara pesa más el tono continuo, para no perder ojos, frente y pómulos
const px = Buffer.alloc(W * H);
for (let i = 0; i < W * H; i++) {
  const m = faceMask[i];
  const mixed = dots[i] * (1 - 0.62 * m) + tone[i] * 0.62 * m;
  px[i] = Math.round(255 * Math.min(1, mixed));
}

await sharp(px, { raw: { width: W, height: H, channels: 1 } }).png({ compressionLevel: 9 }).toFile(OUT);
console.log("retrato-cefe.png", `${W}x${H}`);
