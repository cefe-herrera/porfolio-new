/**
 * Un hilo que pasa de ovillo a línea vertical recta. Solo geometría y dibujo (canvas 2D);
 * quién lo mueve y cuándo está en components/home/Process.tsx.
 */
export type Point = { x: number; y: number };

export type ThreadScene = {
  /** 0 = ovillo completo, 1 = hilo recto. */
  pull: number;
  /** Cuánto se afloja el ovillo antes de soltarse (0 a 1). */
  loose: number;
  /** Aparición de cada nudo de la lista (0 a 1). */
  knots: number[];
  /** Amplitud de la vibración, en px. */
  twang: number;
};

export type ThreadLayout = {
  width: number;
  /** Centro y radio del ovillo. */
  ball: Point;
  radius: number;
  /** Eje final: x fijo, de arriba del lienzo hasta `bottom`. */
  spine: number;
  bottom: number;
  /** Altura de cada fila de la lista. */
  rows: number[];
};

const TAU = Math.PI * 2;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => t * t * (3 - 2 * t);

/** Punto `u` del ovillo: un círculo que va girando sobre dos ejes, como al ovillar lana, con desorden. */
function wound(u: number, turns: number, time: number): Point {
  const a = TAU * turns * u;
  const r = 0.8 + 0.2 * Math.sin(a * 0.37 + 2);
  const tilt = 1.15 * Math.sin(TAU * 1.7 * u + 1) + time * 0.09;
  const turn = TAU * 2.3 * u + time * 0.14;
  const y = Math.sin(a) * r;
  return {
    x: (Math.cos(a) * r * Math.cos(turn) + y * Math.sin(tilt) * Math.sin(turn)) * 1.18 + 0.13 * Math.sin(u * 47),
    y: y * Math.cos(tilt) + 0.13 * Math.cos(u * 39),
  };
}

function bezier(out: Point[], a: Point, b: Point, c: Point, d: Point, steps: number) {
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const m = 1 - t;
    const k = [m * m * m, 3 * m * m * t, 3 * m * t * t, t * t * t];
    out.push({
      x: k[0] * a.x + k[1] * b.x + k[2] * c.x + k[3] * d.x,
      y: k[0] * a.y + k[1] * b.y + k[2] * c.y + k[3] * d.y,
    });
  }
}

export function drawThread(
  ctx: CanvasRenderingContext2D,
  scene: ThreadScene,
  { width, ball, radius, spine, bottom, rows }: ThreadLayout,
  time: number,
  colors: { ink: string; ground: string; tip: string }
) {
  const left = 1 - scene.pull; // hilo que todavía está en el ovillo
  const turns = width < 640 ? 13 : 21;
  const settle = smooth(scene.pull);
  const center = { x: lerp(ball.x, spine, settle), y: ball.y };
  const R = radius * Math.pow(left, 0.45) * (1 + 0.14 * scene.loose);
  const at = (u: number) => {
    const p = wound(u, turns, time);
    return { x: center.x + p.x * R, y: center.y + p.y * R };
  };
  /** Prolongación del hilo en `u`, para que las puntas salgan del ovillo sin quiebre. */
  const heading = (u: number, sign: number) => {
    const a = at(u);
    const b = at(u + 0.002 * sign);
    const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    return { x: a.x + ((b.x - a.x) / len) * R * 0.9, y: a.y + ((b.y - a.y) / len) * R * 0.9 };
  };

  const top = { x: spine, y: -30 };
  const tip = {
    x: lerp(ball.x + radius * 0.25, spine, settle),
    y: lerp(Math.min(ball.y + radius * 1.3, bottom), bottom, settle),
  };
  const first = at(0);
  const last = at(left);
  const points: Point[] = [top];
  bezier(points, top, { x: spine, y: lerp(top.y, first.y, 0.55) }, heading(0, -1), first, 44);
  const count = Math.ceil(turns * 46 * left);
  for (let i = 1; i <= count; i++) points.push(at((left * i) / count));
  bezier(points, last, heading(left, 1), { x: tip.x, y: lerp(tip.y, last.y, 0.45) }, tip, 44);

  if (scene.twang > 0.2) {
    const span = bottom - top.y;
    for (const p of points) {
      p.x += scene.twang * Math.sin((Math.PI * (p.y - top.y)) / span) * Math.sin(time * 46);
    }
  }

  // Cada tramo borra un borde a su alrededor antes de dibujarse: se ve pasar por encima del anterior
  const thick = Math.max(3, Math.min(6, width * 0.0036));
  const stroke = (from: number, to: number) => {
    ctx.beginPath();
    ctx.moveTo(points[from].x, points[from].y);
    for (let i = from + 1; i <= to; i++) ctx.lineTo(points[i].x, points[i].y);
    ctx.stroke();
  };
  ctx.lineJoin = "round";
  ctx.lineCap = "butt";
  const step = 12;
  for (let i = 0; i < points.length - 1; i += step) {
    const end = Math.min(points.length - 1, i + step);
    ctx.strokeStyle = colors.ground;
    ctx.lineWidth = thick * 2.5;
    stroke(i, end);
    ctx.strokeStyle = colors.ink;
    ctx.lineWidth = thick;
    stroke(Math.max(0, i - 2), end);
  }

  const dot = (x: number, y: number, r: number, color: string) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
  };
  rows.forEach((y, i) => {
    const k = scene.knots[i] ?? 0;
    if (k <= 0) return;
    dot(spine, y, thick * 2.3 * k, colors.ink);
    dot(spine, y, thick * 0.9 * k, colors.ground);
  });
  dot(tip.x, tip.y, thick * 2.4, colors.tip);
}
