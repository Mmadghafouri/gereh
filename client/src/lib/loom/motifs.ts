// The small figures every design is built from, moved from legacy/site/loom.js.
// Every number and the order of every drawing call are the demo's: the output must stay
// pixel-identical, so change nothing here without the pixel test.
import type { Palette } from './palette';

export const TAU = Math.PI * 2;

type Ctx = CanvasRenderingContext2D;
/** A point; the third value, when present, is the direction of travel there. */
type Point = [number, number, number?];

export function disc(c: Ctx, x: number, y: number, r: number, fill: string) {
  c.fillStyle = fill;
  c.beginPath();
  c.arc(x, y, r, 0, TAU);
  c.fill();
}

export interface Motifs {
  /** Rosette: n petals around a centre. */
  ros(x: number, y: number, r: number, n: number, k1: string, k2: string, k3: string): void;
  /** Bud: three petals. */
  bud(x: number, y: number, r: number, a: number, k1: string, k2: string): void;
  /** Leaf of length l, bent by b. */
  leaf(x: number, y: number, l: number, a: number, b: number, k: string): void;
  /** Shah Abbasi palmette, pointing to -y. */
  shah(x: number, y: number, r: number, a: number, k1: string, k2: string, k3: string): void;
  stroke(pts: Point[], w: number, k: string): void;
  spiral(cx: number, cy: number, r: number, a0: number, dir: number, k: string, j0: number): void;
  /** Sinuous stems with spirals branching from every bend, mirrored about x = X. */
  arabesque(X: number, Y: number, x0: number, y0: number, S: number, T: number, k: string): void;
}

export function makeMotifs(c: Ctx, p: Palette): Motifs {
  const M: Motifs = {
    ros(x, y, r, n, k1, k2, k3) {
      const pr = r * 0.64 * Math.sin(Math.PI / n) * 1.08;
      const R = r * 0.66;
      let i: number, a: number;
      disc(c, x, y, r * 0.75, p.line);
      for (i = 0; i < n; i++) {
        a = ((i + 0.5) / n) * TAU;
        disc(c, x + Math.cos(a) * R, y + Math.sin(a) * R, pr + 1.5, p.line);
      }
      for (i = 0; i < n; i++) {
        a = ((i + 0.5) / n) * TAU;
        disc(c, x + Math.cos(a) * R, y + Math.sin(a) * R, pr, k1);
      }
      if (r > 9)
        for (i = 0; i < n; i++) {
          a = ((i + 0.5) / n) * TAU;
          disc(c, x + Math.cos(a) * R, y + Math.sin(a) * R, pr * 0.5, k2);
        }
      disc(c, x, y, r * 0.44, p.line);
      disc(c, x, y, r * 0.35, k3);
      if (r > 9) disc(c, x, y, r * 0.14, p.line);
    },

    bud(x, y, r, a, k1, k2) {
      c.save();
      c.translate(x, y);
      c.rotate(a);
      // First the dark outline, slightly larger, then the petals in their colors.
      for (const outline of [p.line, '']) {
        [-0.7, 0.7, 0].forEach((t, i) => {
          c.fillStyle = outline || (i === 2 ? k2 : k1);
          c.beginPath();
          c.ellipse(
            Math.cos(t) * r * 0.7,
            Math.sin(t) * r * 0.7,
            r * 0.62 + (outline ? 1.2 : 0),
            r * 0.3 + (outline ? 1.2 : 0),
            t,
            0,
            TAU,
          );
          c.fill();
        });
      }
      c.restore();
    },

    leaf(x, y, l, a, b, k) {
      c.save();
      c.translate(x, y);
      c.rotate(a);
      const w = l * 0.23;
      c.beginPath();
      c.moveTo(0, 0);
      c.quadraticCurveTo(l * 0.45, -l * b - w, l, 0);
      c.quadraticCurveTo(l * 0.5, -l * b + w, 0, 0);
      c.strokeStyle = p.line;
      c.lineWidth = 2.4;
      c.lineJoin = 'round';
      c.stroke();
      c.fillStyle = k;
      c.fill();
      if (l > 20) {
        c.lineWidth = 1.1;
        c.beginPath();
        c.moveTo(l * 0.1, -l * b * 0.15);
        c.quadraticCurveTo(l * 0.5, -l * b * 0.75, l * 0.86, -l * b * 0.12);
        c.stroke();
      }
      c.restore();
    },

    shah(x, y, r, a, k1, k2, k3) {
      c.save();
      c.translate(x, y);
      c.rotate(a);
      [-1, 1].forEach((s) => {
        c.save();
        c.scale(s, 1);
        M.leaf(r * 0.1, r * 0.72, r * 0.95, -0.15, 0.32, p.green);
        c.restore();
      });
      const n = 9;
      const pos: Point[] = [];
      for (let i = 0; i < n; i++) {
        const t = Math.PI * (1.16 - (1.32 * i) / (n - 1));
        pos.push([Math.cos(t) * r * 0.74, -Math.sin(t) * r * 0.8]);
      }
      pos.forEach((q) => disc(c, q[0], q[1], r * 0.25 + 1.5, p.line));
      c.fillStyle = p.line;
      c.beginPath();
      c.ellipse(0, 0, r * 0.76, r * 0.8, 0, 0, TAU);
      c.fill();
      pos.forEach((q) => disc(c, q[0], q[1], r * 0.24, k1));
      if (r > 14) pos.forEach((q) => disc(c, q[0] * 1.04, q[1] * 1.04, r * 0.1, k2));
      const drop = (s: number, f: string) => {
        c.fillStyle = f;
        c.beginPath();
        c.moveTo(0, -r * 0.95 * s);
        c.bezierCurveTo(r * 0.62 * s, -r * 0.55 * s, r * 0.8 * s, r * 0.5 * s, 0, r * 0.82 * s);
        c.bezierCurveTo(-r * 0.8 * s, r * 0.5 * s, -r * 0.62 * s, -r * 0.55 * s, 0, -r * 0.95 * s);
        c.fill();
      };
      drop(0.78, p.line);
      drop(0.7, k2);
      drop(0.5, p.line);
      drop(0.43, k3);
      drop(0.2, p.line);
      disc(c, 0, r * 0.78, r * 0.2, p.line);
      disc(c, 0, r * 0.78, r * 0.14, p.gold);
      c.restore();
    },

    stroke(pts, w, k) {
      c.strokeStyle = k;
      c.lineWidth = w;
      c.lineCap = 'round';
      c.beginPath();
      pts.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])));
      c.stroke();
    },

    spiral(cx, cy, r, a0, dir, k, j0) {
      const N = 64;
      const pts: Point[] = [];
      let i: number, t: number, a: number, q: number;
      for (i = 0; i <= N; i++) {
        t = i / N;
        a = a0 + dir * t * TAU * 1.45;
        q = r * (1 - 0.8 * t);
        pts.push([cx + Math.cos(a) * q, cy + Math.sin(a) * q, a]);
      }
      M.stroke(pts, 1.9, k);
      for (i = 5; i < N - 9; i += 5) {
        const pt = pts[i]!;
        a = pt[2]! + (dir * Math.PI) / 2;
        const s = ((i / 5) | 0) % 4;
        const o = 1 - (i / N) * 0.45;
        if (s === 0) {
          M.leaf(pt[0], pt[1], r * 0.34 * o, a + 0.7, 0.16, p.green);
          M.leaf(pt[0], pt[1], r * 0.34 * o, a - 0.7, -0.16, p.sky);
        } else if (s === 1) M.bud(pt[0], pt[1], r * 0.17 * o, a - 0.9 * dir, p.rose, p.ivory);
        else if (s === 2) M.ros(pt[0], pt[1], r * 0.17 * o + 1.5, 6, p.ivory, p.rose, p.gold);
        else M.leaf(pt[0], pt[1], r * 0.3 * o, a + 0.9 * dir, 0.2 * dir, p.gold);
      }
      if (j0 % 2) M.ros(cx, cy, r * 0.33, 8, p.ivory, p.rose, p.gold);
      else M.shah(cx, cy, r * 0.34, a0, p.rose, p.ivory, p.gold);
    },

    arabesque(X, Y, x0, y0, S, T, k) {
      const cols = Math.ceil((X - x0) / S) + 1;
      const rows = Math.ceil((Y - y0) / T) + 1;
      const A = S * 0.4;
      let i: number, j: number, xc: number;
      for (i = 0; i < cols; i++) {
        xc = X - (i + 0.5) * S;
        const pts: Point[] = [];
        for (j = 0; j <= rows * 24; j++)
          pts.push([xc + A * Math.sin((j / 24) * Math.PI) * (i % 2 ? 1 : -1), Y - (j / 24) * T]);
        M.stroke(pts, 2.3, k);
      }
      for (i = 0; i < cols; i++)
        for (j = 0; j < rows; j++) {
          xc = X - (i + 0.5) * S;
          const s = (j + i) % 2 ? 1 : -1;
          const r = A * 0.98;
          M.spiral(
            xc + s * (A - r),
            Y - (j + 0.5) * T,
            r,
            s > 0 ? 0 : Math.PI,
            s > 0 ? 1 : -1,
            k,
            i + j,
          );
        }
      for (i = 0; i <= cols; i++)
        for (j = 0; j <= rows; j++) {
          if ((i + j) % 2) M.ros(X - i * S, Y - j * T, 9, 8, p.sky, p.ivory, p.gold);
          else M.shah(X - i * S, Y - j * T, 14, j % 2 ? Math.PI : 0, p.ivory, p.rose, p.sky);
        }
    },
  };
  return M;
}
