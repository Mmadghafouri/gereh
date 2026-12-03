// The yard's floor and buildings: the talar (a raised porch with orosi windows and wooden
// columns), the side walls, the wind tower and the cypresses behind.
import * as T from 'three';
import {
  bandTexture,
  box,
  brickFloor,
  lathe,
  mat,
  orosiTexture,
  prism,
  wall,
  type Opening,
} from '../kit';
import { PH, type YardContext } from './context';

/** Roughens a geometry's outline, for foliage. */
export function wobble<G extends T.BufferGeometry>(g: G, a: number, f: number): G {
  const p = g.getAttribute('position');
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const y = p.getY(i);
    const z = p.getZ(i);
    const k = 1 + a * Math.sin(x * f + y * f * 1.3) * Math.cos(z * f + y * f * 0.7);
    p.setXYZ(i, x * k, y, z * k);
  }
  g.computeVertexNormals();
  return g;
}

export function yardFloor({ add }: YardContext) {
  const ft = brickFloor('#9c8467', [190, 164, 132], 26);
  add(
    new T.PlaneGeometry(28, 28),
    mat(0xffffff, { map: ft, roughness: 0.8 }),
    0,
    0,
    4,
    true,
  ).rotation.x = -Math.PI / 2;
}

/** The talar: a raised porch with orosi windows behind wooden columns. */
export function porch({ sc, add, grp, m }: YardContext) {
  add(box(13, PH, 3.2), m.kah, 0, PH / 2, -5.6);
  add(box(13.1, 0.08, 3.3), m.stoneM, 0, PH, -5.6);
  // The step: two boxes in the same place, as the demo has it.
  for (let i = 0; i < 2; i++) add(box(2.6, 0.25, 0.36), m.stoneM, 0, 0.125, -3.82, false);

  const ot = orosiTexture();
  const arches: Opening[] = [];
  for (let i = -2; i <= 2; i++) arches.push([i * 2.2, 0, 1.62, i ? 3.1 : 3.4]);
  const back = wall(add, m.trim, 13, 4.2, arches, 0.35, m.white);
  back.position.set(0, PH, -6.9);
  sc.add(back);
  const om = new T.MeshBasicMaterial({ map: ot, color: 0xe6dccb });
  for (const q of arches)
    add(new T.PlaneGeometry(q[2] + 0.1, q[3] + 0.1), om, q[0], PH + q[3] / 2, -6.8, true);

  const sh8 = prism(0.17, 0.13, 2.75, 8, 0.05);
  const b1 = prism(0.34, 0.3, 0.22, 8, 0);
  const b2 = prism(0.27, 0.2, 0.28, 8, 0);
  function column(x: number, z: number) {
    const g = grp(x, PH, z);
    g.scale.set(0.88, 0.88, 0.88);
    add(b1, m.stoneM, 0, 0.11, 0, false, g);
    add(b2, m.stoneM, 0, 0.36, 0, false, g);
    add(new T.TorusGeometry(0.2, 0.045, 8, 28), m.stoneM, 0, 0.53, 0, false, g).rotation.x =
      Math.PI / 2;
    add(sh8, m.wood, 0, 1.9, 0, false, g);
    add(new T.TorusGeometry(0.15, 0.03, 8, 24), m.dark, 0, 3.26, 0, false, g).rotation.x =
      Math.PI / 2;
    // The muqarnas capital: six widening rings, turning alternately.
    for (let t = 0; t < 6; t++) {
      const o = add(
        prism(0.15 + t * 0.055, 0.2 + t * 0.06, 0.15, 8, 0.16),
        t % 2 ? m.dark : m.wood,
        0,
        3.36 + t * 0.15,
        0,
        false,
        g,
      );
      o.rotation.y = t % 2 ? Math.PI / 8 : 0;
    }
    add(box(1.1, 0.1, 1.1), m.wood, 0, 4.27, 0, false, g);
  }
  for (const s of [-1, 1]) {
    column(s * 1.75, -4.35);
    column(s * 4.7, -4.35);
  }

  const band = bandTexture(3);
  add(box(13, 0.36, 0.44), mat(0xffffff, { map: band }), 0, 4.48, -4.35);
  add(box(13.4, 0.12, 3.5), m.wood, 0, 4.72, -5.5);
  add(box(13.2, 0.22, 3.2), m.kah, 0, 4.88, -5.6);
  for (let i = -13; i <= 13; i++) add(box(0.12, 0.1, 0.7), m.dark, i * 0.48, 4.62, -3.95, true);
}

/** The side walls with their arched niches, the wind tower, and three cypresses. */
export function surroundings({ sc, add, grp, m }: YardContext) {
  for (const s of [-1, 1]) {
    const l: Opening[] = [];
    for (let i = 0; i < 3; i++) l.push([-2.6 + i * 3.4, 0.7, 1.9, 2.3]);
    const g = wall(add, m.trim, 11, 3.9, l, 0.35, m.kah);
    g.position.set(s * 6.9, 0, 1.2);
    g.rotation.y = (-s * Math.PI) / 2;
    sc.add(g);
    const b = add(new T.PlaneGeometry(11, 3.9), m.niche, s * 6.95, 1.95, 1.2, true);
    b.rotation.y = (-s * Math.PI) / 2;
    add(box(0.6, 0.12, 11), m.trim, s * 6.75, 3.95, 1.2, true);
  }

  // The badgir: a wind tower with slatted vents.
  const bg = grp(2.9, 4.9, -8.6);
  add(box(1.7, 1.5, 1.7), m.kah, 0, 0.5, 0, false, bg);
  for (let i = 0; i < 4; i++)
    add(box(0.2, 0.9, 0.06), m.dark, -0.6 + i * 0.4, 0.65, 0.86, true, bg);
  add(box(1.95, 0.14, 1.95), m.trim, 0, 1.28, 0, false, bg);
  add(box(1.8, 0.1, 1.8), m.trim, 0, 0.08, 0, false, bg);

  for (const q of [
    [-1.9, -8.4, 6.6],
    [-5.6, -8, 6.9],
    [5.4, -8, 6.8],
  ] as const)
    add(
      wobble(
        lathe(
          [
            [0, 0],
            [0.3, 0.3],
            [0.5, 1.6],
            [0.46, 3],
            [0.3, 4.8],
            [0.12, 6.2],
            [0, 6.6],
          ] as const,
          26,
        ),
        0.16,
        5,
      ),
      mat(0x2f5a38),
      q[0],
      q[2] - 6.4,
      q[1],
      true,
    );
}
