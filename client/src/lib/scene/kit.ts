// The building blocks both scenes share, moved from the demo's makeYard and makeRoom in
// legacy/site/index.html. Keep every number: the scenes must look exactly as they did.
import * as T from 'three';
import { context2d, makeMotifs, newCanvas, paletteFor, rng, TAU, type AnyCanvas } from '@/lib/loom';
// Also sets three up to look as 0.128 did, before any scene is built.
import { colorMap, LIGHT_SCALE } from './legacy';

export { LIGHT_SCALE };

export type Point2 = [number, number];
type Draw = (c: CanvasRenderingContext2D, w: number, h: number) => void;

/** A texture from a canvas on the page or in a worker. */
export const canvasTexture = (cv: AnyCanvas) => new T.CanvasTexture<AnyCanvas>(cv);

/** A canvas texture in sRGB, repeating rx by ry times when given. */
export function tex(w: number, h: number, fn: Draw, rx?: number, ry?: number) {
  const q = newCanvas(w, h);
  fn(context2d(q), w, h);
  const t = canvasTexture(q);
  colorMap(t);
  t.anisotropy = 8;
  if (rx) {
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.repeat.set(rx, ry ?? rx);
  }
  return t;
}

/** A matte material: roughness 0.9 unless the options say otherwise. */
export function mat(color: T.Color | string | number, o?: T.MeshStandardMaterialParameters) {
  return new T.MeshStandardMaterial({ color, roughness: 0.9, ...o });
}

/** Adds a mesh that casts (unless noCast) and receives shadows, to par or the scene. */
export type Add = (
  g: T.BufferGeometry,
  m: T.Material,
  x: number,
  y: number,
  z: number,
  noCast?: boolean,
  par?: T.Object3D,
) => T.Mesh;

export function adder(sc: T.Scene): Add {
  return (g, m, x, y, z, noCast, par) => {
    const o = new T.Mesh(g, m);
    o.position.set(x, y, z);
    o.castShadow = !noCast;
    o.receiveShadow = true;
    (par ?? sc).add(o);
    return o;
  };
}

export function grp(sc: T.Scene, x: number, y: number, z: number, par?: T.Object3D) {
  const g = new T.Group();
  g.position.set(x, y, z);
  (par ?? sc).add(g);
  return g;
}

export const box = (w: number, h: number, d: number) => new T.BoxGeometry(w, h, d);

export const ball = (q: number, n?: number) =>
  new T.SphereGeometry(q, n || 20, n ? Math.max(6, n - 4) : 14);

export const lathe = (p: Point2[], n = 28) =>
  new T.LatheGeometry(
    p.map((q) => new T.Vector2(q[0], q[1])),
    n,
  );

/** The Persian four-centred arch, w wide and h high, standing on (x, y). */
export function arch<P extends T.Path>(P: P, x: number, y: number, w: number, h: number): P {
  const s = y + h * 0.66;
  const a = y + h;
  const e = a - s;
  P.moveTo(x - w / 2, y);
  P.lineTo(x + w / 2, y);
  P.lineTo(x + w / 2, s);
  P.bezierCurveTo(x + w / 2, s + e * 0.55, x + w * 0.26, a - e * 0.2, x, a);
  P.bezierCurveTo(x - w * 0.26, a - e * 0.2, x - w / 2, s + e * 0.55, x - w / 2, s);
  P.lineTo(x - w / 2, y);
  return P;
}

/** An arch opening: centre x, sill y, width, height. */
export type Opening = [number, number, number, number];

/**
 * A wall w wide and WH high, with arched openings, each framed in trim. Its foot is at the
 * group's origin.
 */
export function wall(
  add: Add,
  trim: T.Material,
  w: number,
  WH: number,
  list: Opening[],
  depth: number,
  m: T.Material,
) {
  const g = new T.Group();
  const S = new T.Shape();
  S.moveTo(-w / 2, 0);
  S.lineTo(w / 2, 0);
  S.lineTo(w / 2, WH);
  S.lineTo(-w / 2, WH);
  S.closePath();
  for (const q of list) {
    S.holes.push(arch(new T.Path(), q[0], q[1], q[2], q[3]));
    const f = arch(new T.Shape(), q[0], q[1], q[2] + 0.22, q[3] + 0.16);
    f.holes.push(arch(new T.Path(), q[0], q[1], q[2], q[3]));
    add(
      new T.ExtrudeGeometry(f, { depth: 0.05, bevelEnabled: false, curveSegments: 24 }),
      trim,
      0,
      0,
      depth,
      true,
      g,
    );
  }
  add(
    new T.ExtrudeGeometry(S, { depth, bevelEnabled: false, curveSegments: 24 }),
    m,
    0,
    0,
    0,
    true,
    g,
  );
  return g;
}

/** An n-sided fluted prism, narrowing from r0 at the foot to r1 at the top; d sets the fluting. */
export function prism(r0: number, r1: number, h: number, n: number, d: number) {
  let g: T.BufferGeometry = new T.CylinderGeometry(r1, r0, h, n * 2, 1);
  const a = g.getAttribute('position');
  for (let i = 0; i < a.count; i++) {
    const x = a.getX(i);
    const z = a.getZ(i);
    const q = Math.hypot(x, z);
    if (q < 0.01) continue;
    const t = Math.round(Math.atan2(z, x) / (Math.PI / n));
    if (Math.abs(t) % 2) {
      a.setX(i, x * (1 - d));
      a.setZ(i, z * (1 - d));
    }
  }
  g = g.toNonIndexed();
  g.computeVertexNormals();
  return g;
}

/** The yard's floor and the room's: square bricks with a small glazed diamond between them. */
export function brickFloor(bg: string, brick: [number, number, number], repeat: number) {
  return tex(
    256,
    256,
    (c) => {
      c.fillStyle = bg;
      c.fillRect(0, 0, 256, 256);
      const q = rng(4);
      for (let a = 0; a < 2; a++)
        for (let b = 0; b < 2; b++) {
          const v = (q() * 14) | 0;
          c.fillStyle = `rgb(${brick[0] + v},${brick[1] + v},${brick[2] + v})`;
          c.fillRect(a * 128 + 2, b * 128 + 2, 124, 124);
        }
      c.save();
      c.translate(128, 128);
      c.rotate(Math.PI / 4);
      c.fillStyle = bg;
      c.fillRect(-21, -21, 42, 42);
      c.fillStyle = '#33787a';
      c.fillRect(-17, -17, 34, 34);
      c.restore();
    },
    repeat,
    repeat,
  );
}

/** The four glass colors of the orosi windows. */
export const OROSI_GLASS = ['#b3202f', '#1f4fa3', '#e0a32e', '#1f7d5c'];

/** Orosi: a sash window of colored glass in a wooden lattice, with a solid panel below. */
export function orosiTexture() {
  const glass = OROSI_GLASS;
  return tex(320, 768, (c, w, h) => {
    c.fillStyle = '#4a2a15';
    c.fillRect(0, 0, w, h);
    const bot = h * 0.76;
    const n = 7;
    const s = (w - 36) / n;
    const R = s * 0.42;
    for (let y = 0; y * s < bot - 16; y++)
      for (let x = 0; x < n; x++) {
        const X = 18 + (x + 0.5) * s;
        const Y = 18 + (y + 0.5) * s;
        if (Y + R > bot) continue;
        c.fillStyle = x % 2 || y % 2 ? '#f3e8d2' : glass[((x >> 1) + (y >> 1) * 3) % 4]!;
        c.beginPath();
        for (let q = 0; q < 8; q++) {
          const a = ((q + 0.5) / 8) * TAU;
          c.lineTo(X + Math.cos(a) * R * 1.06, Y + Math.sin(a) * R * 1.06);
        }
        c.fill();
        c.fillStyle = x % 2 && y % 2 ? glass[((x >> 1) * 2 + (y >> 1) + 1) % 4]! : '#f3e8d2';
        c.save();
        c.translate(X, Y);
        c.rotate(Math.PI / 4);
        c.fillRect(-R * 0.4, -R * 0.4, R * 0.8, R * 0.8);
        c.strokeStyle = '#4a2a15';
        c.lineWidth = 2;
        c.strokeRect(-R * 0.4, -R * 0.4, R * 0.8, R * 0.8);
        c.restore();
        if (x < n - 1) {
          c.save();
          c.translate(X + s / 2, Y + s / 2);
          c.rotate(Math.PI / 4);
          c.fillStyle = glass[y % 4]!;
          c.fillRect(-s * 0.14, -s * 0.14, s * 0.28, s * 0.28);
          c.restore();
        }
      }
    c.fillStyle = '#6a3f20';
    c.fillRect(18, bot + 6, w - 36, h - bot - 24);
    c.strokeStyle = '#4a2a15';
    c.lineWidth = 6;
    c.strokeRect(34, bot + 24, w - 68, h - bot - 60);
  });
}

/** A painted band of carpet border in madder: a wavy stem with palmettes and rosettes. */
export function bandTexture(rx: number) {
  return tex(
    1024,
    96,
    (c, w, h) => {
      const p = paletteFor('madder');
      for (const [y, f] of [
        [0, p.line],
        [4, p.gold],
        [12, p.ground],
      ] as const) {
        c.fillStyle = f;
        c.fillRect(0, y, w, h - 2 * y);
      }
      const M = makeMotifs(c, p);
      const pts: Point2[] = [];
      for (let i = 0; i <= 256; i++) pts.push([i * 4, 48 + Math.sin((i / 256) * TAU * 4) * 22]);
      M.stroke(pts, 4, p.gold);
      for (let i = 0; i < 8; i++) {
        if (i % 2) M.ros(64 + i * 128, 48, 20, 10, p.ivory, p.rose, p.gold);
        else M.shah(64 + i * 128, 48, 24, (i / 2) % 2 ? Math.PI : 0, p.rose, p.ivory, p.sky);
      }
    },
    rx,
    1,
  );
}

/** A soft key light from the sun with a wide shadow, as both scenes set it up. */
export function sunLight(
  color: number,
  intensity: number,
  position: [number, number, number],
  target: [number, number, number],
  radius: number,
  far: number,
  normalBias: number,
) {
  const sun = new T.DirectionalLight(color, intensity * LIGHT_SCALE);
  sun.position.set(...position);
  sun.target.position.set(...target);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.radius = radius;
  const sh = sun.shadow.camera;
  sh.left = -10;
  sh.right = 10;
  sh.top = 10;
  sh.bottom = -10;
  sh.far = far;
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = normalBias;
  return sun;
}

/**
 * A WebGL renderer set up as the demo's: sRGB output, soft shadows, at most 2x pixels. The demo's
 * PCFSoftShadowMap is gone since r186; PCFShadowMap blurs by each shadow's radius instead.
 */
export function renderer(canvas: AnyCanvas, pixelRatio: number) {
  const r = new T.WebGLRenderer({ canvas, antialias: true });
  r.setPixelRatio(Math.min(pixelRatio || 1, 2));
  r.outputColorSpace = T.SRGBColorSpace;
  r.shadowMap.enabled = true;
  r.shadowMap.type = T.PCFShadowMap;
  return r;
}

/**
 * Frees everything a scene holds on the graphics card: every geometry, material and texture in
 * it, then the renderer and its WebGL context.
 */
export function disposeAll(sc: T.Scene, r: T.WebGLRenderer) {
  const textures = new Set<T.Texture>();
  const materials = new Set<T.Material>();
  const geometries = new Set<T.BufferGeometry>();
  if (sc.background instanceof T.Texture) textures.add(sc.background);
  sc.traverse((o) => {
    const { geometry, material } = o as Partial<T.Mesh>;
    if (geometry) geometries.add(geometry);
    for (const m of Array.isArray(material) ? material : material ? [material] : []) {
      materials.add(m);
      for (const value of Object.values(m)) if (value instanceof T.Texture) textures.add(value);
    }
  });
  geometries.forEach((g) => g.dispose());
  materials.forEach((m) => m.dispose());
  textures.forEach((t) => t.dispose());
  r.renderLists.dispose();
  r.dispose();
  // Lose the context now instead of waiting for garbage collection: browsers allow only a few.
  r.forceContextLoss();
}
