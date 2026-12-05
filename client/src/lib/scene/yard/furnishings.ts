// Two carpets hung from the porch beam, and the takht: a wooden day bed with a carpet on it,
// cushions, a tray with a samovar and tea glasses, and a bowl of pomegranates.
import { carpetById } from '@gereh/shared';
import * as T from 'three';
import type { AnyCanvas } from '@/lib/loom';
import { canvasTexture, ball, box, lathe, mat } from '../kit';
import { colorMap } from '../legacy';
import type { YardContext } from './context';

/** A two-sided material showing a drawn carpet, its fringe cut out where the canvas is clear. */
function rugMaterial(cv: AnyCanvas) {
  const t = canvasTexture(cv);
  colorMap(t);
  t.anisotropy = 8;
  return mat(0xffffff, { map: t, side: T.DoubleSide, alphaTest: 0.4, roughness: 1 });
}

/** The carpets the yard shows besides the one on the floor, drawn before it is built. */
export const YARD_RUGS = ['mahi', 'heriz', 'boteh'] as const;

export function furnishings(
  { add, grp, m }: YardContext,
  fruit: T.Material,
  drawn: Record<(typeof YARD_RUGS)[number], AnyCanvas>,
) {
  // The Mahi and the Setareh, hung from the beam, rippling slightly.
  const hung = (
    [
      ['mahi', -3.22],
      ['heriz', 3.22],
    ] as const
  ).map(([id, x], j) => {
    const q = carpetById(id);
    const w = q.widthM * 1.16;
    const h = q.lengthM * 1.16;
    const g = grp(x, 4.26, -4.08);
    const geo = new T.PlaneGeometry(w, h, 14, 24);
    const p = geo.getAttribute('position');
    for (let n = 0; n < p.count; n++) {
      const u = 0.5 - p.getY(n) / h;
      p.setZ(n, 0.05 * Math.sin(p.getX(n) * 4 + j * 2) * u);
    }
    geo.computeVertexNormals();
    add(geo, rugMaterial(drawn[id]), 0, -h / 2, 0, false, g);
    const rod = add(
      new T.CylinderGeometry(0.035, 0.035, w + 0.3, 10),
      m.dark,
      0,
      0.02,
      0.02,
      false,
      g,
    );
    rod.rotation.z = Math.PI / 2;
    return g;
  });

  // The takht, with rails on two sides.
  const tk = grp(3.55, 0, -0.55);
  tk.rotation.y = -0.42;
  add(box(2.1, 0.1, 1.6), m.wood, 0, 0.46, 0, false, tk);
  for (const q of [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ] as const)
    add(box(0.12, 0.46, 0.12), m.dark, q[0] * 0.95, 0.23, q[1] * 0.7, false, tk);
  add(box(2.1, 0.09, 0.07), m.wood, 0, 0.98, -0.77, false, tk);
  for (let i = 0; i < 9; i++)
    add(box(0.05, 0.45, 0.05), m.dark, -0.96 + i * 0.24, 0.73, -0.77, false, tk);
  add(box(0.07, 0.09, 1.5), m.wood, 1.02, 0.98, 0, false, tk);
  for (let i = 0; i < 6; i++)
    add(box(0.05, 0.45, 0.05), m.dark, 1.02, 0.73, -0.65 + i * 0.26, false, tk);

  // The Boteh spread on it, and bolster cushions in the Setareh's weave.
  const tr = add(
    new T.PlaneGeometry(1.5, 1.96),
    rugMaterial(drawn.boteh),
    0,
    0.525,
    0.02,
    true,
    tk,
  );
  tr.rotation.set(-Math.PI / 2, 0, Math.PI / 2);
  const cushM = rugMaterial(drawn.heriz);
  cushM.map?.repeat.set(0.9, 0.5);
  cushM.map?.offset.set(0.05, 0.25);
  for (const x of [-0.45, 0.5]) {
    const o = add(new T.CylinderGeometry(0.17, 0.17, 0.8, 20), cushM, x, 0.7, -0.56, false, tk);
    o.rotation.z = Math.PI / 2;
  }

  // Tea: a brass tray with a samovar, its teapot and tap, and three glasses.
  const tray = grp(-0.55, 0.54, 0.36, tk);
  add(new T.CylinderGeometry(0.36, 0.33, 0.03, 32), m.brass, 0, 0.015, 0, false, tray);
  add(
    lathe([
      [0, 0],
      [0.1, 0],
      [0.08, 0.06],
      [0.06, 0.1],
      [0.13, 0.16],
      [0.15, 0.3],
      [0.12, 0.42],
      [0.07, 0.46],
      [0.09, 0.5],
      [0.04, 0.54],
      [0, 0.54],
    ]),
    m.brass,
    -0.1,
    0.02,
    -0.06,
    false,
    tray,
  );
  add(
    lathe([
      [0, 0],
      [0.06, 0],
      [0.085, 0.06],
      [0.05, 0.12],
      [0, 0.15],
    ]),
    mat(0xf2ebe0, { roughness: 0.3 }),
    -0.1,
    0.55,
    -0.06,
    false,
    tray,
  );
  const tap = add(
    new T.CylinderGeometry(0.015, 0.015, 0.1, 8),
    m.brass,
    -0.1,
    0.16,
    0.12,
    false,
    tray,
  );
  tap.rotation.x = Math.PI / 2;
  for (const q of [
    [0.14, 0.1],
    [0.2, -0.08],
    [0.03, 0.2],
  ] as const)
    add(
      new T.CylinderGeometry(0.035, 0.028, 0.09, 12),
      mat(0x9c3a12, { roughness: 0.2 }),
      q[0],
      0.075,
      q[1],
      false,
      tray,
    );

  const bowl = grp(0.62, 0.54, 0.42, tk);
  add(
    lathe([
      [0, 0],
      [0.08, 0],
      [0.2, 0.1],
      [0.22, 0.14],
      [0.19, 0.12],
      [0, 0.04],
    ]),
    m.glaze,
    0,
    0,
    0,
    false,
    bowl,
  );
  for (const q of [
    [0, 0],
    [0.09, 0.05],
    [-0.08, 0.06],
    [0.02, -0.09],
  ] as const)
    add(ball(0.075, 12), fruit, q[0], 0.14, q[1], false, bowl);

  return {
    /** The takht, where the grandmother sits. */
    takht: tk,
    /** What `live` moves. */
    moving: hung,
    /** The hanging carpets sway. */
    live(t: number) {
      hung.forEach((g, n) => {
        g.rotation.x = Math.sin(t * 0.8 + n) * 0.012;
      });
    },
  };
}
