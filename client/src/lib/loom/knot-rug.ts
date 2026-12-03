// knotRug, moved from legacy/site/loom.js: draws a carpet knot by knot. Keep every number,
// every random number and the order of every call: the pixel test compares this output with
// the demo's, and the seeded random numbers must come out in the same sequence.
import type { Carpet } from '@gereh/shared';
import { borders } from './borders';
import { botehField, DESIGNS } from './designs';
import { makeMotifs } from './motifs';
import type { Palette } from './palette';

/** The demo's seeded random numbers (mulberry32). */
export function rng(seed: number): () => number {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hex(h: string): [number, number, number] {
  return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
}

function context(canvas: HTMLCanvasElement, options?: CanvasRenderingContext2DSettings) {
  const c = canvas.getContext('2d', options);
  if (!c) throw new Error('2D canvas is not available');
  return c;
}

/** The wool colors in the order knots are matched against them. */
const WOOLS = [
  'field',
  'ground',
  'guard',
  'alt',
  'ivory',
  'gold',
  'rose',
  'sky',
  'green',
  'line',
] as const;

export type CarpetShape = Pick<Carpet, 'id' | 'widthM' | 'lengthM'>;

/** The knots knotRug ties: knotsAcross rounded to even, and as many rows as keep the shape. */
export function knotGrid(carpet: CarpetShape, knotsAcross: number) {
  const across = 2 * Math.round(knotsAcross / 2);
  const down = 2 * Math.round((across * carpet.lengthM) / carpet.widthM / 2);
  return { across, down };
}

/** The canvas size knotRug gives a carpet, so a page can reserve the space before drawing. */
export function knottedSize(carpet: CarpetShape, knotsAcross: number, pixelsPerKnot: number) {
  const { across, down } = knotGrid(carpet, knotsAcross);
  const fringe = Math.round(across * pixelsPerKnot * 0.028);
  return { width: across * pixelsPerKnot, height: down * pixelsPerKnot + 2 * fringe };
}

/**
 * How the carpet page draws a carpet: at full detail, one pixel per knot, except the coarse
 * Setareh, which gets two so its knots show. The demo: q.k<400?2:1.
 */
export function fullDetail(carpet: Pick<Carpet, 'knotsAcross'>) {
  return { knotsAcross: carpet.knotsAcross, pixelsPerKnot: carpet.knotsAcross < 400 ? 2 : 1 };
}

/**
 * How the collection draws a carpet: 340 knots across, or 260 for one with under 400 knots at
 * full detail. The demo: q.k<400?260:340.
 */
export function collectionDetail(carpet: Pick<Carpet, 'knotsAcross'>) {
  return { knotsAcross: carpet.knotsAcross < 400 ? 260 : 340, pixelsPerKnot: 1 };
}

/**
 * How the home page's rail draws a carpet, and the scenes that hang or spread the same drawings:
 * 300 knots per meter of width, at most its full detail. The demo: Math.min(q.k,q.w*300).
 */
export function railDetail(carpet: Pick<Carpet, 'knotsAcross' | 'widthM'>) {
  return {
    knotsAcross: Math.min(carpet.knotsAcross, carpet.widthM * 300),
    pixelsPerKnot: carpet.knotsAcross < 400 ? 2 : 1,
  };
}

/**
 * Draws a carpet onto cv, knotsAcross knots wide (rounded to even) at pixelsPerKnot canvas pixels
 * per knot, with a fringe at each end. Sets the canvas's width and height.
 */
export function knotRug(
  cv: HTMLCanvasElement,
  carpet: CarpetShape,
  p: Palette,
  knotsAcross: number,
  pixelsPerKnot: number,
) {
  const s = pixelsPerKnot;
  const kx = 2 * Math.round(knotsAcross / 2);
  const ky = 2 * Math.round((kx * carpet.lengthM) / carpet.widthM / 2);
  const U = (500 * carpet.lengthM) / carpet.widthM;
  const hw = kx / 2;
  const hh = ky / 2;
  const f = hw / 500;

  // The quarter cartoon, scaled down to one pixel per knot.
  const Q = document.createElement('canvas');
  Q.width = hw;
  Q.height = hh;
  const c = context(Q);
  c.scale(f, f);
  const M = makeMotifs(c, p);
  const B = borders(c, p, M, U, carpet.id);
  c.save();
  c.beginPath();
  c.rect(B, B, 1000, 2 * U);
  c.clip();
  DESIGNS[carpet.id](c, p, M, B, U);
  c.restore();

  // The whole carpet: the quarter mirrored four ways.
  const G = document.createElement('canvas');
  G.width = kx;
  G.height = ky;
  const g = context(G, { willReadFrequently: true });
  for (const [mx, my] of [
    [1, 1],
    [-1, 1],
    [1, -1],
    [-1, -1],
  ] as const) {
    g.setTransform(mx, 0, 0, my, mx < 0 ? kx : 0, my < 0 ? ky : 0);
    g.drawImage(Q, 0, 0);
  }
  g.setTransform(f, 0, 0, f, 0, 0);
  if (carpet.id === 'boteh') {
    g.save();
    g.beginPath();
    g.rect(B, B, 1000 - 2 * B, 2 * U - 2 * B);
    g.clip();
    botehField(g, p, makeMotifs(g, p), B, U);
    g.restore();
  }

  // The wool colors, each once.
  const src = g.getImageData(0, 0, kx, ky).data;
  const cols: [number, number, number][] = [];
  const seen = new Set<string>();
  for (const wool of WOOLS) {
    if (!seen.has(p[wool])) {
      seen.add(p[wool]);
      cols.push(hex(p[wool]));
    }
  }

  // Abrash: each wool's shade drifts from row to row.
  const cache = new Int8Array(32768).fill(-1);
  const R = rng(23);
  const nC = cols.length;
  const abr: Float32Array[] = [];
  const walk = new Float32Array(nC);
  let k: number;
  for (k = 0; k < ky; k++) {
    const row = new Float32Array(nC);
    for (let j = 0; j < nC; j++) {
      walk[j] = walk[j]! * 0.992 + (R() - 0.5) * 0.016;
      if (R() < 0.004) walk[j] = walk[j]! + (R() - 0.5) * 0.09;
      row[j] = 1 + walk[j]!;
    }
    abr.push(row);
  }

  // Each knot takes the nearest wool color, its row's shade and a little noise; with more
  // than one pixel per knot, the pile shows as a 2×2 pattern of tones.
  const fr = Math.round(kx * s * 0.028);
  const W = kx * s;
  const H = ky * s + 2 * fr;
  cv.width = W;
  cv.height = H;
  const o = context(cv);
  const im = o.createImageData(W, ky * s);
  const d = im.data;
  const tone = s > 1 ? [1.05, 0.98, 0.97, 0.88] : [1];
  for (let y = 0; y < ky; y++)
    for (let x = 0; x < kx; x++) {
      const a = (y * kx + x) * 4;
      const key = ((src[a]! >> 3) << 10) | ((src[a + 1]! >> 3) << 5) | (src[a + 2]! >> 3);
      let ci = cache[key]!;
      if (ci < 0) {
        let best = 1e9;
        for (k = 0; k < nC; k++) {
          const r0 = src[a]! - cols[k]![0];
          const g0 = src[a + 1]! - cols[k]![1];
          const b0 = src[a + 2]! - cols[k]![2];
          const dd = 2 * r0 * r0 + 4 * g0 * g0 + 3 * b0 * b0;
          if (dd < best) {
            best = dd;
            ci = k;
          }
        }
        cache[key] = ci;
      }
      const lum = abr[y]![ci]! * (0.93 + R() * 0.14);
      const C0 = cols[ci]!;
      for (let v = 0; v < s; v++)
        for (let u = 0; u < s; u++) {
          const e = ((y * s + v) * W + x * s + u) * 4;
          const tn = lum * tone[s > 1 ? (v % 2) * 2 + (u % 2) : 0]!;
          d[e] = C0[0] * tn;
          d[e + 1] = C0[1] * tn;
          d[e + 2] = C0[2] * tn;
          d[e + 3] = 255;
        }
    }
  o.putImageData(im, 0, fr);

  // The fringe: loose warp ends at each end, then the band where the knotting starts.
  o.strokeStyle = '#ddd0b4';
  o.lineWidth = Math.max(1, W / 620);
  for (let z = 2; z < W; z += W / 150) {
    for (const [from, to] of [
      [fr, 0],
      [H - fr, H],
    ] as const) {
      o.beginPath();
      o.moveTo(z, from);
      o.quadraticCurveTo(
        z + ((R() - 0.5) * W) / 90,
        (from + to) / 2,
        z + ((R() - 0.5) * W) / 70,
        to + (to ? -1 : 1) * R() * fr * 0.25,
      );
      o.stroke();
    }
  }
  o.fillStyle = '#d8caac';
  o.fillRect(0, fr - 2, W, 3);
  o.fillRect(0, H - fr - 1, W, 3);
}
