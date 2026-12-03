// What every part of the yard is built with: the scene, the helpers bound to it, and the
// materials the demo made up front.
import type * as T from 'three';
import { adder, grp, mat, type Add } from '../kit';

export function yardMaterials() {
  return {
    white: mat(0xdccfb9),
    kah: mat(0xc49b6c),
    niche: mat(0xb08757),
    trim: mat(0xe6dac5),
    wood: mat(0x6a3d1f, { roughness: 0.6 }),
    dark: mat(0x41240f, { roughness: 0.6 }),
    stoneM: mat(0xb9aa95),
    glaze: mat(0x178c90, { roughness: 0.25 }),
    brass: mat(0xc8952e, { roughness: 0.35, metalness: 0.4 }),
    clay: mat(0xb5613a),
    soil: mat(0x5a3a24),
  };
}

export interface YardContext {
  sc: T.Scene;
  add: Add;
  grp(x: number, y: number, z: number, par?: T.Object3D): T.Group;
  m: ReturnType<typeof yardMaterials>;
}

export function yardContext(sc: T.Scene): YardContext {
  return {
    sc,
    add: adder(sc),
    grp: (x, y, z, par) => grp(sc, x, y, z, par),
    m: yardMaterials(),
  };
}

/** The height of the raised porch. */
export const PH = 0.5;
/** The pool's centre along z, and its half width and half depth. */
export const PZ = -1.95;
export const PW = 1.6;
export const PD = 0.95;
