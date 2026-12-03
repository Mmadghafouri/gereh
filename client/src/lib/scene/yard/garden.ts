// The yard's garden: raised beds, two pomegranate trees, geraniums, and potted geraniums.
// One seeded random sequence places the trees and then the flowers: keep the order of every call.
import * as T from 'three';
import { rng, TAU } from '@/lib/loom';
import { ball, box, lathe, mat } from '../kit';
import { wobble } from './buildings';
import type { YardContext } from './context';

const FLOWER_COLORS = [0xd02a48, 0xf0708a, 0xf4b63a, 0xfff3e0, 0xc4122f];

export function garden({ sc, add, grp, m }: YardContext) {
  const gA = mat(0x4b7a3c);
  const gB = mat(0x6a9a48);
  const R = rng(17);
  const fruit = mat(0xb3202f, { roughness: 0.5 });

  for (const s of [-1, 1]) {
    add(box(1.5, 0.2, 4.6), m.stoneM, s * 5.6, 0.1, -0.9);
    add(box(1.26, 0.22, 4.36), m.soil, s * 5.6, 0.12, -0.9, true);
  }

  function tree(x: number, z: number, h: number) {
    add(new T.CylinderGeometry(0.09, 0.15, h, 10), m.wood, x, h / 2, z);
    for (const b of [
      [0.5, 0.3],
      [-0.45, 0.4],
      [0.1, -0.5],
    ] as const) {
      const l = add(
        new T.CylinderGeometry(0.04, 0.07, 0.9, 8),
        m.wood,
        x + b[0] * 0.5,
        h + 0.15,
        z + b[1] * 0.5,
      );
      l.rotation.set(b[1] * 0.9, 0, -b[0] * 0.9);
    }
    // Leaves, then fruit, each taking random numbers in the demo's order.
    for (let j = 0; j < 30; j++) {
      const t = R() * TAU;
      const u = Math.sqrt(R());
      const leaf = wobble(new T.IcosahedronGeometry(0.3 + R() * 0.2, 2), 0.12, 9);
      const green = R() < 0.5 ? gA : gB;
      const y = h + 0.35 + R() * 1.05 * (1.15 - u * 0.6);
      const o = add(leaf, green, x + Math.cos(t) * u * 1.05, y, z + Math.sin(t) * u * 1.05);
      o.rotation.y = R() * 6;
    }
    for (let j = 0; j < 18; j++) {
      const t = R() * TAU;
      const fx = x + Math.cos(t) * (1 + R() * 0.25);
      const fy = h + 0.15 + R() * 0.95;
      const fz = z + Math.sin(t) * (1 + R() * 0.25);
      add(ball(0.085, 12), fruit, fx, fy, fz);
    }
  }
  tree(-5.3, -1.5, 1.75);
  tree(5.5, -2.1, 1.8);

  // Geraniums in the beds: a flower over a leaf, 150 of each.
  const fl = new T.InstancedMesh(ball(0.07, 8), mat(0xffffff), 150);
  const lf = new T.InstancedMesh(ball(0.12, 8), mat(0xffffff), 150);
  const m4 = new T.Matrix4();
  const col = new T.Color();
  for (let i = 0; i < 150; i++) {
    const s = i % 2 ? 1 : -1;
    const x = s * (5.1 + R() * 1);
    const z = -3 + R() * 4.2;
    const y = 0.27 + R() * 0.14;
    m4.makeTranslation(x, y + 0.12, z);
    fl.setMatrixAt(i, m4);
    fl.setColorAt(i, col.set(FLOWER_COLORS[(R() * 5) | 0]!));
    m4.makeTranslation(x, y, z);
    lf.setMatrixAt(i, m4);
    lf.setColorAt(i, col.set(R() < 0.5 ? 0x4b7a3c : 0x6a9a48));
  }
  sc.add(fl, lf);

  /** A clay pot of geraniums at (x, y, z), scaled by q. */
  function pot(x: number, y: number, z: number, q: number) {
    const g = grp(x, y, z);
    g.scale.set(q, q, q);
    add(
      lathe([
        [0, 0],
        [0.15, 0],
        [0.22, 0.3],
        [0.26, 0.32],
        [0.26, 0.38],
        [0.2, 0.38],
        [0, 0.36],
      ]),
      m.clay,
      0,
      0,
      0,
      false,
      g,
    );
    for (let j = 0; j < 9; j++) {
      const t = (j / 9) * TAU;
      const u = j % 3 ? 0.16 : 0.05;
      add(
        ball(0.1, 10),
        j % 2 ? gA : gB,
        Math.cos(t) * u,
        0.45 + (j % 3) * 0.07,
        Math.sin(t) * u,
        false,
        g,
      );
      add(
        ball(0.055, 8),
        mat(FLOWER_COLORS[j % 2 ? 0 : 4]!),
        Math.cos(t) * u * 1.25,
        0.56 + (j % 3) * 0.08,
        Math.sin(t) * u * 1.25,
        false,
        g,
      );
    }
  }

  return { fruit, pot };
}
