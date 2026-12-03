// The room's floor and walls: square brick with glazed insets, orosi windows throwing colored
// light on the floor, a tiled dado of stars and crosses, mirror-work niches and a painted cornice.
import * as T from 'three';
import { disc, rng, TAU } from '@/lib/loom';
import {
  arch,
  bandTexture,
  box,
  brickFloor,
  lathe,
  mat,
  orosiTexture,
  tex,
  wall,
  type Opening,
} from '../kit';
import { WH, type RoomContext } from './context';

/** The orosi glass colors, and the pale glass the floor light also takes. */
const GLASS = ['#b3202f', '#1f4fa3', '#e0a32e', '#1f7d5c', '#f3e6c4'];

export function roomFloor({ add }: RoomContext) {
  const ft = brickFloor('#9c8a74', [186, 170, 150], 24);
  add(
    new T.PlaneGeometry(24, 24),
    mat(0xffffff, { map: ft, roughness: 0.75 }),
    0,
    0,
    2,
    true,
  ).rotation.x = -Math.PI / 2;
}

export function walls({ sc, add, m }: RoomContext) {
  // The back wall: five orosi sashes of colored glass.
  const ot = orosiTexture();
  const arches: Opening[] = [];
  for (let i = -2; i <= 2; i++) arches.push([i * 2.2, 0, 1.66, i ? 3.5 : 3.9]);
  const back = wall(add, m.trim, 13, WH, arches, 0.35, m.plaster);
  back.position.set(0, 0, -6.6);
  sc.add(back);
  for (const q of arches)
    add(
      new T.PlaneGeometry(q[2] + 0.1, q[3] + 0.1),
      new T.MeshBasicMaterial({ map: ot }),
      q[0],
      q[3] / 2,
      -6.5,
      true,
    );

  // Colored light falling in from the windows.
  const pool = tex(256, 256, (c) => {
    const q = rng(9);
    c.filter = 'blur(5px)';
    for (let y = 0; y < 9; y++)
      for (let x = 0; x < 6; x++) {
        c.globalAlpha = 0.55 * Math.pow(1 - y / 9, 1.2);
        c.fillStyle = GLASS[(q() * 5) | 0]!;
        c.save();
        c.translate(22 + x * 42, 14 + y * 27);
        c.rotate(Math.PI / 4);
        c.fillRect(-11, -11, 22, 22);
        c.restore();
      }
  });
  for (const q of arches) {
    const light = add(
      new T.PlaneGeometry(1.8, 2.8),
      new T.MeshBasicMaterial({ map: pool, transparent: true, opacity: 0.6, depthWrite: false }),
      q[0] + 0.45,
      0.012,
      -4.75,
      true,
    );
    light.rotation.x = -Math.PI / 2;
    light.rotation.z = 0;
    light.receiveShadow = false;
  }

  // Aineh-kari: mirror mosaic for the upper niches.
  const mt = tex(
    256,
    256,
    (c, w, h) => {
      c.fillStyle = '#6f6a63';
      c.fillRect(0, 0, w, h);
      const q = rng(11);
      for (let y = 0; y < 8; y++)
        for (let x = 0; x < 8; x++) {
          const X = x * 32 + 16;
          const Y = y * 32 + 16;
          let v = (170 + q() * 85) | 0;
          c.fillStyle = `rgb(${v},${v + 4},${v + 10})`;
          c.save();
          c.translate(X, Y);
          c.rotate(Math.PI / 4);
          c.fillRect(-10, -10, 20, 20);
          c.restore();
          v = (140 + q() * 90) | 0;
          c.fillStyle = `rgb(${v},${v},${v + 12})`;
          c.beginPath();
          c.moveTo(X + 16, Y);
          c.lineTo(X + 24, Y + 8);
          c.lineTo(X + 16, Y + 16);
          c.lineTo(X + 8, Y + 8);
          c.fill();
        }
    },
    2,
    2,
  );
  const mirrorM = mat(0xffffff, {
    map: mt,
    metalness: 0.35,
    roughness: 0.18,
    emissive: 0xffffff,
    emissiveMap: mt,
    emissiveIntensity: 0.28,
  });

  // Kashi: a haft-rang tile dado of eight-pointed stars and crosses.
  const kt = tex(
    512,
    256,
    (c, w, h) => {
      c.fillStyle = '#f1e8d6';
      c.fillRect(0, 0, w, h);
      const s = 128;
      function star(X: number, Y: number, R: number, f: string) {
        c.fillStyle = f;
        c.beginPath();
        for (let q = 0; q < 16; q++) {
          const a = (q / 16) * TAU - Math.PI / 2;
          const rr = q % 2 ? R * 0.72 : R;
          c.lineTo(X + Math.cos(a) * rr, Y + Math.sin(a) * rr);
        }
        c.fill();
      }
      for (let y = 0; y <= 2; y++)
        for (let x = 0; x <= 4; x++) {
          const X = x * s;
          const Y = y * s;
          star(X, Y, 60, '#1b3f8f');
          star(X, Y, 46, '#2a8a8c');
          star(X, Y, 24, '#f1e8d6');
          disc(c, X, Y, 9, '#c8933b');
          const cx = X + s / 2;
          const cy = Y + s / 2;
          c.fillStyle = '#2a8a8c';
          c.fillRect(cx - 34, cy - 11, 68, 22);
          c.fillRect(cx - 11, cy - 34, 22, 68);
          c.fillStyle = '#1b3f8f';
          c.fillRect(cx - 6, cy - 6, 12, 12);
        }
      c.strokeStyle = '#cbbd9f';
      c.lineWidth = 2;
      for (let x = 0; x <= w; x += 64) {
        c.beginPath();
        c.moveTo(x, 0);
        c.lineTo(x, h);
        c.stroke();
      }
      for (let y = 0; y <= h; y += 64) {
        c.beginPath();
        c.moveTo(0, y);
        c.lineTo(w, y);
        c.stroke();
      }
    },
    1,
    1,
  );
  /** Tiles for a stretch of wall len long. */
  function kashi(len: number) {
    const t = kt.clone();
    t.needsUpdate = true;
    t.repeat.set(len / 1.8, 1);
    return mat(0xffffff, { map: t, roughness: 0.3 });
  }
  for (const q of [
    [-5.7, 0.72],
    [5.7, 0.72],
    [-3.3, 0.3],
    [3.3, 0.3],
    [-1.1, 0.3],
    [1.1, 0.3],
  ] as const)
    add(new T.PlaneGeometry(q[1], 0.9), kashi(q[1]), q[0], 0.45, -6.22, true);

  // The side walls: four niches below, four mirrored ones above, and glazed vases.
  for (const s of [-1, 1]) {
    const l: Opening[] = [];
    for (let i = 0; i < 4; i++) l.push([-4.9 + i * 3.25, 0.95, 1.9, 2.5]);
    for (let i = 0; i < 4; i++) l.push([-4.9 + i * 3.25, 3.95, 0.9, 0.85]);
    const g = wall(add, m.trim, 13.6, WH, l, 0.4, m.plaster);
    g.position.set(s * 6.5, 0, 0.2);
    g.rotation.y = (-s * Math.PI) / 2;
    g.translateZ(-0.4);
    for (const [x, y, w, h] of l.slice(4))
      add(new T.ShapeGeometry(arch(new T.Shape(), x, y, w, h), 24), mirrorM, 0, 0, 0.06, true, g);
    add(new T.PlaneGeometry(13.6, 0.9), kashi(13.6), 0, 0.45, 0.41, true, g);
    add(box(13.6, 0.06, 0.04), m.trim, 0, 0.92, 0.43, true, g);
    sc.add(g);
    const b = add(new T.PlaneGeometry(13.6, WH), m.niche, s * 6.86, WH / 2, 0.2, true);
    b.rotation.y = (-s * Math.PI) / 2;
    [-4.9, -1.65, 1.6].forEach((z, j) => {
      if (j % 2 === (s > 0 ? 0 : 1)) return;
      add(
        lathe(
          [
            [0, 0],
            [0.16, 0],
            [0.3, 0.2],
            [0.34, 0.42],
            [0.2, 0.72],
            [0.1, 0.86],
            [0.13, 1],
          ] as const,
          28,
        ),
        m.glaze,
        s * 6.62,
        0.95,
        z,
        true,
      );
    });
  }

  // The painted cornice.
  add(box(13, 0.42, 0.06), mat(0xffffff, { map: bandTexture(2) }), 0, 4.55, -6.2, true);
}
