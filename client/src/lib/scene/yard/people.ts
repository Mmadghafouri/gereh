// The yard's people: two children running round the pool, a third sitting by it, and a
// grandmother drinking tea cross-legged on the takht.
import * as T from 'three';
import { disc, rng, TAU } from '@/lib/loom';
import { ball, box, lathe, mat, tex } from '../kit';
import { PZ, type YardContext } from './context';

type V3 = [number, number, number];

interface ChildLook {
  girl?: boolean;
  top: number;
  bot: number;
  /** Scale. */
  s: number;
  skin?: T.Material;
  sit?: boolean;
  shoe?: number;
}

interface Child {
  g: T.Group;
  h: T.Group;
  /** Legs, then arms, each left then right. */
  L: T.Group[];
  A: T.Group[];
}

export function people({ add, grp, m }: YardContext, takht: T.Group) {
  const UP = new T.Vector3(0, 1, 0);

  /** A tapered limb from a to b, rounded at both ends. */
  function limb(par: T.Object3D, a: V3, b: V3, r0: number, r1: number, mt: T.Material) {
    const A = new T.Vector3(...a);
    const B = new T.Vector3(...b);
    const d = B.clone().sub(A);
    const o = add(
      new T.CylinderGeometry(r1, r0, d.length(), 14),
      mt,
      (a[0] + b[0]) / 2,
      (a[1] + b[1]) / 2,
      (a[2] + b[2]) / 2,
      false,
      par,
    );
    o.quaternion.setFromUnitVectors(UP, d.normalize());
    add(ball(r0, 14), mt, a[0], a[1], a[2], false, par);
    add(ball(r1, 14), mt, b[0], b[1], b[2], false, par);
  }

  const ink = mat(0x24140e, { roughness: 0.4 });
  const lip = mat(0xa8443c);
  const cheek = mat(0xe08e78);

  /** A head at height y: eyes, brows (grey when old), cheeks, ears, nose, smile and hair. */
  function head(par: T.Object3D, y: number, skin: T.Material, hair: T.Material, old?: boolean) {
    const h = grp(0, y, 0, par);
    add(ball(0.19, 26), skin, 0, 0, 0, false, h).scale.set(0.95, 1.06, 0.95);
    for (const s of [-1, 1]) {
      add(ball(0.02, 10), ink, s * 0.066, 0.015, 0.176, true, h).scale.z = 0.5;
      const b = add(
        box(0.06, 0.012, 0.012),
        old ? mat(0x8d857c) : ink,
        s * 0.068,
        0.068,
        0.172,
        true,
        h,
      );
      b.rotation.z = -s * 0.14;
      add(ball(0.034, 12), cheek, s * 0.1, -0.045, 0.142, true, h).scale.z = 0.35;
      add(ball(0.038, 12), skin, s * 0.18, 0, -0.01, false, h);
    }
    add(ball(0.024, 12), skin, 0, -0.02, 0.186, true, h);
    const mouth = add(
      new T.TorusGeometry(0.044, 0.008, 6, 16, Math.PI),
      lip,
      0,
      -0.062,
      0.165,
      true,
      h,
    );
    mouth.rotation.set(0.35, 0, Math.PI);
    const c = add(
      new T.SphereGeometry(0.21, 30, 18, 0, TAU, 0, Math.PI * 0.54),
      hair,
      0,
      0.012,
      -0.008,
      false,
      h,
    );
    c.rotation.x = -0.45;
    return h;
  }

  const skinA = mat(0xd9a07a, { roughness: 0.7 });
  const skinB = mat(0xcf9470, { roughness: 0.7 });
  const hairM = mat(0x2a1810);

  function child(o: ChildLook): Child {
    const g = grp(0, 0, 0);
    const L: T.Group[] = [];
    const A: T.Group[] = [];
    const top = mat(o.top);
    const bot = mat(o.bot);
    const skin = o.skin ?? skinA;
    if (o.girl) {
      add(
        lathe([
          [0, 0.06],
          [0.29, 0],
          [0.25, 0.14],
          [0.16, 0.3],
          [0.15, 0.42],
          [0.1, 0.5],
          [0, 0.52],
        ]),
        top,
        0,
        0.42,
        0,
        false,
        g,
      );
      add(new T.TorusGeometry(0.275, 0.018, 8, 30), mat(0xf4b63a), 0, 0.45, 0, true, g).rotation.x =
        Math.PI / 2;
    } else {
      add(
        lathe([
          [0, 0],
          [0.155, 0],
          [0.17, 0.1],
          [0.16, 0.3],
          [0.1, 0.4],
          [0, 0.42],
        ]),
        top,
        0,
        0.52,
        0,
        false,
        g,
      );
      add(
        lathe([
          [0, 0],
          [0.14, 0],
          [0.16, 0.08],
          [0.156, 0.12],
          [0, 0.12],
        ]),
        bot,
        0,
        0.46,
        0,
        false,
        g,
      );
    }
    limb(g, [0, 0.9, 0], [0, 0.98, 0], 0.055, 0.055, skinA);
    const h = head(g, 1.13, skin, hairM);
    // Plaits with red bobbles.
    if (o.girl)
      for (const s of [-1, 1]) {
        limb(h, [s * 0.17, -0.02, -0.06], [s * 0.22, -0.27, -0.04], 0.05, 0.03, hairM);
        add(ball(0.038, 10), mat(0xc4122f), s * 0.205, -0.22, -0.045, true, h);
      }
    for (const s of [-1, 1]) {
      const a = grp(s * 0.165, 0.87, 0, g);
      limb(a, [0, 0, 0], [s * 0.05, -0.15, 0], 0.06, 0.05, top);
      limb(a, [s * 0.05, -0.15, 0], [s * 0.06, -0.32, 0.05], 0.04, 0.035, skin);
      add(ball(0.045, 12), skin, s * 0.06, -0.36, 0.06, false, a);
      A.push(a);
      const l = grp(s * 0.085, 0.5, 0, g);
      const lm = o.girl ? skin : bot;
      if (o.sit) {
        limb(l, [0, 0, 0], [0, 0, 0.28], 0.075, 0.065, lm);
        limb(l, [0, 0, 0.28], [0, -0.3, 0.33], 0.055, 0.045, skin);
      } else {
        limb(l, [0, 0, 0], [0, -0.24, 0.01], 0.075, 0.06, lm);
        limb(l, [0, -0.24, 0.01], [0, -0.44, 0], 0.055, 0.045, o.girl ? skinA : bot);
        const shoe = add(ball(0.06, 12), mat(o.shoe ?? 0x3a2416), 0, -0.46, 0.035, false, l);
        shoe.scale.set(0.85, 0.6, 1.45);
      }
      L.push(l);
    }
    g.scale.set(o.s, o.s, o.s);
    return { g, h, L, A };
  }

  const k1 = child({ girl: true, top: 0xc4122f, bot: 0xc4122f, s: 1.08 });
  const k2 = child({ top: 0xf0a92c, bot: 0x2a4a7a, s: 1.0, skin: skinB });
  const k3 = child({ top: 0x1f8f92, bot: 0x6a4a2c, s: 0.95, sit: true });
  k3.g.position.set(1.72, -0.03, PZ - 0.1);
  k3.g.rotation.y = -Math.PI / 2 + 0.25;
  k3.A[0]!.rotation.set(0.5, 0, -0.35);
  k3.A[1]!.rotation.set(0.5, 0, 0.35);

  // The grandmother, cross-legged, in a flowered chador.
  const flor = tex(
    256,
    256,
    (c) => {
      c.fillStyle = '#efe7df';
      c.fillRect(0, 0, 256, 256);
      const q = rng(8);
      for (let a = 0; a < 26; a++) {
        const x = q() * 256;
        const y = q() * 256;
        const f = ['#a8445a', '#5a6fa8', '#7a9a6a'][a % 3]!;
        for (let b = 0; b < 5; b++)
          disc(c, x + Math.cos(b * 1.257) * 6, y + Math.sin(b * 1.257) * 6, 4.4, f);
        disc(c, x, y, 3.4, '#e8b64a');
      }
    },
    3,
    2,
  );
  const chador = mat(0xffffff, { map: flor, side: T.DoubleSide });
  const dress = mat(0x6a2146);
  const gm = grp(0.28, 0.53, -0.08, takht);
  gm.scale.set(1.22, 1.22, 1.22);
  add(
    lathe(
      [
        [0, 0],
        [0.5, 0],
        [0.55, 0.08],
        [0.5, 0.18],
        [0.34, 0.28],
        [0.28, 0.42],
        [0.29, 0.62],
        [0.22, 0.74],
        [0.1, 0.8],
        [0, 0.81],
      ],
      36,
    ),
    dress,
    0,
    0,
    0,
    false,
    gm,
  ).scale.set(1.12, 1, 0.92);
  add(
    lathe(
      [
        [0.6, 0.02],
        [0.5, 0.22],
        [0.36, 0.44],
        [0.33, 0.62],
        [0.25, 0.76],
        [0.16, 0.84],
      ],
      36,
    ),
    chador,
    0,
    0,
    -0.06,
    false,
    gm,
  ).scale.set(1.1, 1, 0.9);
  add(
    lathe(
      [
        [0.3, 0.6],
        [0.27, 0.68],
        [0.2, 0.75],
        [0.12, 0.8],
      ],
      30,
    ),
    mat(0xf6f1ea, { side: T.DoubleSide }),
    0,
    0,
    0.03,
    false,
    gm,
  );
  const gh = head(gm, 0.98, mat(0xd6a585, { roughness: 0.75 }), mat(0xcfc9c2), true);
  const scarf = add(new T.SphereGeometry(0.235, 34, 24), chador, 0, 0.02, -0.075, false, gh);
  scarf.scale.set(1, 1.1, 1);
  // Brass spectacles.
  for (const s of [-1, 1])
    add(new T.TorusGeometry(0.044, 0.005, 6, 20), m.brass, s * 0.066, 0.012, 0.188, true, gh);
  add(box(0.045, 0.006, 0.006), m.brass, 0, 0.02, 0.192, true, gh);
  for (const s of [-1, 1]) {
    limb(gm, [s * 0.27, 0.66, 0.04], [s * 0.34, 0.4, 0.16], 0.085, 0.075, dress);
    limb(gm, [s * 0.34, 0.4, 0.16], [s * 0.12, 0.36, 0.38], 0.07, 0.05, dress);
    add(ball(0.052, 12), skinA, s * 0.08, 0.37, 0.41, false, gm);
    limb(gm, [s * 0.1, 0.1, 0.28], [s * 0.44, 0.1, 0.16], 0.11, 0.12, dress);
  }
  // Her tea glass.
  add(
    new T.CylinderGeometry(0.036, 0.028, 0.1, 14),
    mat(0x9c3a12, { roughness: 0.2 }),
    0,
    0.42,
    0.43,
    false,
    gm,
  );

  /** Runs a child round the pool on a rounded square, angle a, legs and arms swinging. */
  function run(c: Child, a: number, t: number) {
    const e = 0.62;
    const se = (v: number) => Math.sign(v) * Math.pow(Math.abs(v), e);
    const X = 2.3 * se(Math.cos(a));
    const Z = PZ + 1.6 * se(Math.sin(a));
    const b = a + 0.03;
    const X2 = 2.3 * se(Math.cos(b));
    const Z2 = PZ + 1.6 * se(Math.sin(b));
    c.g.position.set(X, 0.04 + Math.abs(Math.sin(t * 8)) * 0.07, Z);
    c.g.rotation.y = Math.atan2(X2 - X, Z2 - Z);
    const s = Math.sin(t * 8) * 0.85;
    c.L[0]!.rotation.x = s;
    c.L[1]!.rotation.x = -s;
    c.A[0]!.rotation.x = -s * 1.1;
    c.A[1]!.rotation.x = s * 1.1;
    c.g.children[0]!.rotation.x = 0.08;
  }

  return {
    /** What `live` moves: the children, and the grandmother's head. */
    moving: [k1.g, k2.g, k3.g, gh],
    /** Two children run, the third shifts its legs and looks about, the grandmother turns. */
    live(t: number) {
      run(k1, 2.1 + t * 0.42, t);
      run(k2, 1.15 + t * 0.42, t + 0.6);
      k3.L[0]!.rotation.x = Math.sin(t * 3) * 0.16;
      k3.L[1]!.rotation.x = -Math.sin(t * 3) * 0.16;
      k3.h.rotation.y = Math.sin(t * 0.6) * 0.5;
      gh.rotation.y = -0.15 + Math.sin(t * 0.45) * 0.35;
      gh.rotation.x = 0.06 + Math.sin(t * 0.7) * 0.04;
    },
  };
}
