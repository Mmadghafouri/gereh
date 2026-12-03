// The room's slender wooden columns with muqarnas capitals, and the beamed ceiling they carry.
import * as T from 'three';
import { box, mat, prism } from '../kit';
import type { RoomContext } from './context';

export function columns({ add, m, up, posts }: RoomContext) {
  const sh8 = prism(0.17, 0.13, 2.75, 8, 0.05);
  const b1 = prism(0.34, 0.3, 0.22, 8, 0);
  const b2 = prism(0.27, 0.2, 0.28, 8, 0);
  function column(x: number, z: number) {
    add(b1, m.stoneM, x, 0.11, z, false, posts);
    add(b2, m.stoneM, x, 0.36, z, false, posts);
    add(new T.TorusGeometry(0.2, 0.045, 8, 28), m.stoneM, x, 0.53, z, false, posts).rotation.x =
      Math.PI / 2;
    add(sh8, m.wood, x, 1.9, z, false, posts);
    add(new T.TorusGeometry(0.15, 0.03, 8, 24), m.dark, x, 3.26, z, false, posts).rotation.x =
      Math.PI / 2;
    for (let t = 0; t < 6; t++) {
      const o = add(
        prism(0.15 + t * 0.055, 0.2 + t * 0.06, 0.15, 8, 0.16),
        t % 2 ? m.dark : m.wood,
        x,
        3.36 + t * 0.15,
        z,
        false,
        posts,
      );
      o.rotation.y = t % 2 ? Math.PI / 8 : 0;
    }
    add(box(1.15, 0.1, 1.15), m.wood, x, 4.27, z, false, posts);
  }
  for (const s of [-1, 1]) {
    column(s * 3.35, -4);
    column(s * 3.35, -0.5);
    add(box(0.42, 0.34, 9), m.wood, s * 3.35, 4.5, -2.1, true, up);
    add(box(0.5, 0.06, 9), m.dark, s * 3.35, 4.7, -2.1, true, up);
  }
  add(box(13, 0.34, 0.42), m.wood, 0, 4.5, -4, true, up);
  const ceiling = add(new T.PlaneGeometry(13, 10), mat(0x6b4226), 0, 5.15, -1.6, true, up);
  ceiling.rotation.x = Math.PI / 2;
  for (let i = -8; i <= 8; i++) add(box(0.2, 0.22, 10), m.dark, i * 0.8, 5.02, -1.6, true, up);
}
