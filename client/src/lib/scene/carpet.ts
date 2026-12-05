// The chosen carpet, lying on the floor and unrolling along it, moved from the demo's makeYard
// and makeRoom. The two scenes differ only in the numbers of FloorCarpetSpec.
import { carpetById, type CarpetId, type DyeId } from '@gereh/shared';
import * as T from 'three';
import { drawCarpet, newCanvas, putDrawing, rng, TAU } from '@/lib/loom';
import { canvasTexture, mat, tex, type Add } from './kit';
import { colorMap } from './legacy';

export interface FloorCarpetSpec {
  /** Scene units per meter of carpet. */
  scale: number;
  /** Where the carpet's middle lies along z. */
  centreZ: number;
  /** How much lies flat before unrolling starts. */
  start: number;
  /** Thickness of each turn of the roll. */
  thickness: number;
  /** Radius of the roll's core. */
  core: number;
}

const SX = 20;
const SY = 320;

/** The demo's ease in and out for the unroll. */
export const ease = (p: number) => (p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2);

export function floorCarpet(sc: T.Scene, add: Add, r: T.WebGLRenderer, spec: FloorCarpetSpec) {
  let WD = 0;
  let L = 0;
  let Z0 = 0;
  const geo = new T.PlaneGeometry(1, 1, SX, SY);
  const pos = geo.getAttribute('position');
  const rc = newCanvas();
  const ct = canvasTexture(rc);
  colorMap(ct);
  ct.anisotropy = r.capabilities.getMaxAnisotropy();
  // The pile: a grey noise bump map, stretched once across the carpet. The demo asked for it 60
  // by 90 times, but 0.128 placed every map as the color map, so it was drawn once: since r151
  // each map has its own placement, and the repeat would show.
  const bt = tex(64, 64, (c) => {
    const q = rng(3);
    for (let a = 0; a < 64; a += 4)
      for (let b = 0; b < 64; b += 4) {
        const v = (110 + q() * 120) | 0;
        c.fillStyle = `rgb(${v},${v},${v})`;
        c.fillRect(a, b, 4, 4);
      }
  });
  // Not a color: read as it is, as 0.128 read every map but the color and glow maps.
  bt.colorSpace = T.NoColorSpace;
  const rug = new T.Mesh(
    geo,
    mat(0xffffff, {
      map: ct,
      bumpMap: bt,
      bumpScale: 0.006,
      roughness: 1,
      side: T.DoubleSide,
      alphaTest: 0.4,
    }),
  );
  rug.castShadow = rug.receiveShadow = true;
  rug.frustumCulled = false;
  sc.add(rug);
  // The dark underside seen at the edge of the flat part.
  const edge = add(new T.BoxGeometry(1, 1, 1), mat(0x2a1a18), 0, 0.012, 0, true);

  return {
    /** The carpet and its underside, which change shape as it unrolls. */
    meshes: [rug, edge],
    get width() {
      return WD;
    },
    get length() {
      return L;
    },
    /** Where the carpet starts along z; it runs toward +z. */
    get z0() {
      return Z0;
    },

    /**
     * Has the carpet knotted anew, with `small` at most 640 knots across, away from the scene's
     * thread. Resolves to a function that lays it down: until then the carpet before stays.
     */
    async load(id: CarpetId, dye: DyeId, small: boolean) {
      const q = carpetById(id);
      const k = q.knotsAcross;
      const drawing = await drawCarpet({
        carpet: id,
        dye,
        knotsAcross: small ? Math.min(k, 640) : k,
        pixelsPerKnot: k < 400 ? 4 : 2,
      });
      return () => {
        const K = spec.scale;
        WD = q.widthM * K;
        L = q.lengthM * K;
        Z0 = spec.centreZ - L / 2;
        putDrawing(rc, drawing);
        ct.dispose();
        ct.needsUpdate = true;
      };
    },

    /** Lays the carpet out: e = 0 is rolled up but for `start`, e = 1 is flat. */
    unroll(e: number) {
      const d = spec.start + (L - spec.start) * e;
      const m = L - d;
      const th = spec.thickness;
      const r0 = spec.core;
      const RR = Math.sqrt(r0 * r0 + (m * th) / Math.PI);
      const cz = Z0 + d;
      const cy = 0.034 + RR;
      for (let j = 0; j <= SY; j++) {
        const s = (L * j) / SY;
        let z: number, y: number;
        if (s <= d || m < 0.002) {
          z = Z0 + s;
          y = 0.034 + 0.004 * Math.sin(s * 3.1);
        } else {
          const rho = Math.sqrt(r0 * r0 + ((L - s) * th) / Math.PI);
          const ph = ((RR - rho) * TAU) / th;
          z = cz + rho * Math.sin(ph);
          y = cy - rho * Math.cos(ph);
        }
        for (let i = 0; i <= SX; i++) pos.setXYZ(j * (SX + 1) + i, (i / SX - 0.5) * WD, y, z);
      }
      pos.needsUpdate = true;
      geo.computeVertexNormals();
      const len = Math.max(0.01, Math.min(d, L * 0.985) - L * 0.02);
      edge.scale.set(WD * 0.998, 0.024, len);
      edge.position.z = Z0 + L * 0.02 + len / 2;
    },
  };
}

export type FloorCarpet = ReturnType<typeof floorCarpet>;
