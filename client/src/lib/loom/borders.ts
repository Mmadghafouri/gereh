// The border rings around every design, moved from legacy/site/loom.js. Keep every number and
// call order: the pixel test compares this output with the demo's.
import type { CarpetId } from '@gereh/shared';
import type { Motifs } from './motifs';
import type { Palette } from './palette';

type Ctx = CanvasRenderingContext2D;
type Point = [number, number];

/** Draws the borders of the quarter cartoon and returns B, where the field starts. */
export function borders(c: Ctx, p: Palette, M: Motifs, U: number, kind: CarpetId): number {
  let t = 0;
  /** A ring of width w, inset to t; the next ring starts inside it. */
  function ring(w: number, f: string) {
    c.fillStyle = f;
    c.fillRect(t, t, 1000, 2 * U);
    t += w;
  }
  /**
   * Runs fn along both sides of a band centred at mid, in a local frame where s runs from the
   * centre line to the corner and v across the border (inward +). L is the side's length.
   */
  function sides(mid: number, fn: (L: number) => void) {
    c.save();
    c.transform(-1, 0, 0, 1, 500, mid);
    fn(500 - mid);
    c.restore();
    c.save();
    c.transform(0, -1, 1, 0, mid, U);
    fn(U - mid);
    c.restore();
  }
  /** A narrow guard stripe: a wavy stem with leaves, rosettes and buds. */
  function guard(w: number, bg: string, k1: string, k2: string) {
    const m = t + w / 2;
    ring(w, bg);
    sides(m, (L) => {
      const n = 2 * Math.round(L / 34);
      const d = L / n;
      let i: number;
      const pts: Point[] = [];
      for (i = 0; i <= n * 8; i++) pts.push([(i / 8) * d, Math.sin((i / 8) * Math.PI) * w * 0.27]);
      M.stroke(pts, 1.8, p.line);
      for (i = 0; i < n; i++) {
        const s = i % 2 ? -1 : 1;
        M.leaf((i + 0.5) * d, s * w * 0.26, 9, i % 2 ? 0.6 : -0.6, s * 0.1, p.green);
      }
      for (i = 0; i <= n; i++)
        if (i % 2) M.bud(i * d, 0, w * 0.2, Math.PI / 2, k2, p.ivory);
        else M.ros(i * d, 0, w * 0.36, 8, k1, k2, p.gold);
    });
  }
  function lines() {
    ring(2.6, p.line);
    ring(3.4, p.ivory);
    ring(2.6, p.line);
  }

  ring(7, p.line);
  ring(9, p.field);
  ring(2.4, p.line);
  guard(26, p.guard, p.ivory, p.field === p.guard ? p.ground : p.field);
  lines();

  // The main border: two crossing stems with leaves, rosettes and palmettes.
  const T = kind === 'heriz' ? 100 : 90;
  const mid = t + T / 2;
  ring(T, p.ground);
  sides(mid, (L) => {
    const n = 2 * Math.round(L / 96);
    const d = L / n;
    let i: number;
    const pts: Point[] = [];
    const pt2: Point[] = [];
    for (i = 0; i <= n * 12; i++) {
      const v = Math.sin((i / 12) * Math.PI) * T * 0.27;
      pts.push([(i / 12) * d, v]);
      pt2.push([(i / 12) * d, -v]);
    }
    M.stroke(pts, 2.2, p.gold);
    M.stroke(pt2, 2.2, p.green);
    for (i = 0; i < n; i++) {
      const x = (i + 0.5) * d;
      const s = i % 2 ? -1 : 1;
      [-1, 1].forEach((q) => {
        M.leaf(x, q * T * 0.27, 17, q * 0.35, q * 0.2, p.rose);
        M.leaf(x, q * T * 0.27, 17, Math.PI - q * 0.35, -q * 0.2, p.sky);
        M.ros(x, q * T * 0.27, 5.5, 6, p.ivory, p.rose, p.gold);
      });
      M.leaf(x - d * 0.22, 0, d * 0.44, 0, s * 0.22, s > 0 ? p.rose : p.sky);
    }
    for (i = 0; i <= n; i++)
      if (i % 2) M.ros(i * d, 0, T * 0.2, 10, p.ivory, p.rose, p.gold);
      else M.shah(i * d, 0, T * 0.27, (i / 2) % 2 ? Math.PI : 0, p.rose, p.ivory, p.sky);
  });
  M.ros(mid, mid, T * 0.36, 16, p.ivory, p.rose, p.gold);

  lines();
  guard(24, p.alt === p.field ? p.field : p.alt, p.ivory, p.sky);
  ring(2.4, p.line);

  // Medakhil: a band of reciprocal trefoils.
  const mw = 12;
  const mm = t;
  ring(mw, p.ivory);
  sides(mm, (L) => {
    const n = Math.round(L / 12);
    const d = L / n;
    c.fillStyle = p.ground;
    for (let i = 0; i <= n; i++) {
      c.beginPath();
      c.moveTo(i * d - d * 0.36, 0);
      c.lineTo(i * d - d * 0.14, mw * 0.45);
      c.lineTo(i * d - d * 0.3, mw * 0.6);
      c.lineTo(i * d, mw);
      c.lineTo(i * d + d * 0.3, mw * 0.6);
      c.lineTo(i * d + d * 0.14, mw * 0.45);
      c.lineTo(i * d + d * 0.36, 0);
      c.fill();
    }
  });
  ring(2.6, p.line);
  c.fillStyle = p.field;
  c.fillRect(t, t, 1000, 2 * U);
  return t;
}
