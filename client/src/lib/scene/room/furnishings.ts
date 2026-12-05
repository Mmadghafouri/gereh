// What furnishes the room: cushions in carpet weave along the walls, lit brass lanterns, a
// samovar with tea glasses, and pomegranates in a copper bowl.
import * as T from 'three';
import { TAU } from '@/lib/loom';
import { canvasTexture, box, lathe, LIGHT_SCALE, mat, tex } from '../kit';
import { colorMap } from '../legacy';
import type { AnyCanvas } from '@/lib/loom';
import type { RoomContext } from './context';

/** The carpets woven into the room's cushions, drawn before it is built. */
export const ROOM_RUGS = ['boteh', 'mahi'] as const;

export function furnishings(
  { sc, add, m, up, lamps }: RoomContext,
  drawn: Record<(typeof ROOM_RUGS)[number], AnyCanvas>,
) {
  const brass = mat(0xb88a3e, { metalness: 0.7, roughness: 0.35 });
  const glow = new T.MeshStandardMaterial({
    color: 0xffd08a,
    emissive: 0xffa940,
    emissiveIntensity: 1.1,
    roughness: 0.6,
  });

  // Cushions in the Boteh's and the Mahi's weave, on a termeh runner, with velvet bolsters.
  const cm = ROOM_RUGS.map((id) => {
    const t = canvasTexture(drawn[id]);
    colorMap(t);
    t.repeat.set(0.94, 0.5);
    t.offset.set(0.03, 0.25);
    return mat(0xffffff, { map: t });
  });
  const termeh = tex(
    128,
    128,
    (c, w, h) => {
      c.fillStyle = '#7d1824';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#c8933b';
      for (let y = 0; y < 4; y++)
        for (let x = 0; x < 4; x++) {
          c.save();
          c.translate(16 + x * 32 + (y % 2) * 16, 16 + y * 32);
          c.rotate(0.5);
          c.beginPath();
          c.ellipse(0, 0, 5, 9, 0, 0, TAU);
          c.fill();
          c.restore();
        }
      c.fillStyle = '#e6d8ba';
      c.fillRect(0, 0, w, 4);
    },
    2,
    10,
  );
  const tm = mat(0xffffff, { map: termeh });
  const velvet = mat(0x6e1621, { roughness: 0.7 });
  for (const s of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const o = add(box(0.3, 0.78, 1.25), cm[i % 2]!, s * 6.24, 0.55, -4.9 + i * 1.45);
      o.rotation.z = s * -0.14;
    }
    add(box(0.95, 0.16, 7.4), tm, s * 5.98, 0.08, -2);
    for (const z of [-5.55, 1.55]) {
      const b = add(new T.CylinderGeometry(0.16, 0.16, 0.62, 24), velvet, s * 5.85, 0.32, z);
      b.rotation.z = Math.PI / 2;
      for (const e of [-1, 1])
        add(
          new T.TorusGeometry(0.13, 0.025, 8, 24),
          brass,
          s * 5.85 + e * 0.31,
          0.32,
          z,
        ).rotation.y = Math.PI / 2;
    }
  }

  // Brass lanterns, lit, hanging from the ceiling.
  for (const [x, z] of [
    [-1.7, -2.3],
    [1.7, -2.3],
    [0, -5],
  ] as const) {
    const y = 3.75;
    add(new T.CylinderGeometry(0.012, 0.012, 0.53, 6), m.dark, x, y + 0.985, z, true, up);
    add(
      lathe(
        [
          [0, -0.14],
          [0.05, -0.08],
          [0.16, 0],
          [0.17, 0.05],
          [0, 0.05],
        ] as const,
        16,
      ),
      brass,
      x,
      y,
      z,
      false,
      up,
    );
    add(new T.CylinderGeometry(0.15, 0.15, 0.35, 8), glow, x, y + 0.225, z, true, up);
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * TAU;
      add(
        box(0.02, 0.35, 0.02),
        brass,
        x + Math.cos(a) * 0.155,
        y + 0.225,
        z + Math.sin(a) * 0.155,
        true,
        up,
      );
    }
    add(
      lathe(
        [
          [0.17, 0.4],
          [0.19, 0.42],
          [0.12, 0.52],
          [0.05, 0.62],
          [0.02, 0.7],
          [0, 0.72],
        ] as const,
        16,
      ),
      brass,
      x,
      y,
      z,
      false,
      up,
    );
    const pl = new T.PointLight(0xffb15e, 0.55 * LIGHT_SCALE, 9, 2);
    pl.position.set(x, y + 0.2, z);
    // In the scene rather than in `up`, which sits at the origin: see RoomContext.lamps.
    sc.add(pl);
    lamps.push(pl);
  }

  // Tea: a brass samovar on a tray with estekan glasses; pomegranates in a copper bowl.
  const copper = mat(0xa8582e, { metalness: 0.6, roughness: 0.4 });
  const tea = new T.MeshStandardMaterial({
    color: 0x9a3a12,
    roughness: 0.15,
    transparent: true,
    opacity: 0.85,
  });
  const china = mat(0xf0e9dc, { roughness: 0.3 });
  add(new T.CylinderGeometry(0.44, 0.44, 0.025, 32), brass, -4.75, 0.013, -1.1);
  add(
    lathe(
      [
        [0, 0],
        [0.12, 0],
        [0.1, 0.03],
        [0.07, 0.08],
        [0.12, 0.12],
        [0.16, 0.22],
        [0.17, 0.34],
        [0.14, 0.44],
        [0.08, 0.47],
        [0.06, 0.52],
        [0.09, 0.54],
        [0, 0.56],
      ] as const,
      24,
    ),
    brass,
    -4.75,
    0.025,
    -1.25,
  );
  add(new T.SphereGeometry(0.08, 20, 14), china, -4.75, 0.65, -1.25).scale.y = 0.85;
  add(new T.CylinderGeometry(0.012, 0.02, 0.14, 8), brass, -4.6, 0.3, -1.25).rotation.z =
    Math.PI / 2;
  for (const q of [
    [-4.5, -0.9],
    [-4.62, -0.78],
    [-4.88, -0.8],
    [-5.0, -0.95],
  ] as const) {
    add(new T.CylinderGeometry(0.05, 0.05, 0.008, 16), china, q[0], 0.03, q[1]);
    add(
      lathe(
        [
          [0, 0],
          [0.022, 0],
          [0.02, 0.03],
          [0.026, 0.075],
          [0, 0.075],
        ] as const,
        16,
      ),
      tea,
      q[0],
      0.034,
      q[1],
    );
  }
  add(
    lathe(
      [
        [0, 0],
        [0.12, 0],
        [0.22, 0.06],
        [0.26, 0.12],
        [0.25, 0.13],
        [0, 0.13],
      ] as const,
      28,
    ),
    copper,
    4.75,
    0,
    -3,
  );
  const pom = mat(0x8e1b26, { roughness: 0.5 });
  // Five in the bowl and a sixth on top.
  const poms = [
    [0, 0],
    [0.08, 0.04],
    [-0.07, 0.05],
    [0.02, -0.08],
    [-0.05, -0.06],
    [0, 0],
  ] as const;
  poms.forEach((q, j) => {
    add(
      new T.SphereGeometry(0.06, 16, 12),
      pom,
      4.75 + q[0],
      0.18 + (j === 5 ? 0.08 : 0),
      -3 + q[1],
    );
  });
}
