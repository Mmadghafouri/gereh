// The room, moved from the demo's makeRoom in legacy/site/index.html: a room in a Persian house
// where the chosen carpet unrolls across the floor.
import * as T from 'three';
import type { AnyCanvas } from '@/lib/loom';
import type { Aim } from '../camera';
import { floorCarpet } from '../carpet';
import { LIGHT_SCALE, renderer, sunLight } from '../kit';
import { mergeStill } from '../merge';
import { railCarpets } from '../rail-carpet';
import { stage, type Scene, type SceneSetup } from '../stage';
import { columns } from './columns';
import { roomContext } from './context';
import { furnishings, ROOM_RUGS } from './furnishings';
import { roomFloor, walls } from './walls';

/**
 * Builds the room on the canvas once its carpets are drawn, and draws its first frame. Fails when
 * WebGL is unavailable.
 */
export async function createRoom(cv: AnyCanvas, setup: SceneSetup): Promise<Scene> {
  const r = renderer(cv, setup.pixelRatio);
  const drawn = railCarpets(ROOM_RUGS);
  const sc = new T.Scene();
  const cam = new T.PerspectiveCamera(36, 1, 0.1, 120);
  sc.background = new T.Color(0xe7e3de);
  sc.add(new T.HemisphereLight(0xfff8ec, 0xa88d70, 0.6 * LIGHT_SCALE));
  const sun = sunLight(0xffe9c4, 0.5, [-1.4, 11, -7], [0, 0, 0.5], 6, 30, 0.03);
  sc.add(sun, sun.target);
  const fill = new T.DirectionalLight(0xfff4e4, 0.2 * LIGHT_SCALE);
  fill.position.set(3, 6, 12);
  sc.add(fill);

  // Built in the demo's order.
  const room = roomContext(sc);
  roomFloor(room);
  walls(room);
  columns(room);
  furnishings(room, await drawn);
  const lit = room.lamps.map((lamp) => lamp.intensity);
  const carpet = floorCarpet(sc, room.add, r, {
    scale: 2.2,
    centreZ: -0.35,
    start: 0.5,
    thickness: 0.05,
    core: 0.09,
  });
  mergeStill(sc, { moving: carpet.meshes, groups: [room.up, room.posts] });
  // Nothing in the room moves but the carpet, so its shadows are drawn again only when the
  // carpet moves, or the ceiling or columns show or hide.
  sun.shadow.autoUpdate = false;

  return stage({
    renderer: r,
    scene: sc,
    camera: cam,
    carpet,
    setup,
    framing: { wideFov: 36, shiftRight: 0.18, shiftDown: 0.19 },
    sway: 0.05,
    aim(view, wide): Aim {
      const f = Math.tan((cam.fov * Math.PI) / 360);
      const { length: L, width: WD, z0: Z0 } = carpet;
      if (view === 'carpet')
        return {
          D:
            Math.max(
              ((L / 2) * 1.13) / f,
              ((WD / 2) * 1.2) / (f * cam.aspect * (wide ? 0.56 : 1)),
            ) * (wide ? 1 : 1.22),
          el: 1.5,
          x: 0,
          y: 0,
          z: Z0 + L / 2,
        };
      if (view === 'weave') return { D: 3.1, el: 0.95, x: 0, y: 0, z: Z0 + L / 2 + 0.15 };
      return { D: wide ? 13.4 : 14.6, el: wide ? 0.37 : 0.4, x: 0, y: wide ? 0.95 : 0.8, z: -0.9 };
    },
    beforeRender(el, carpetMoved) {
      // Looking down, the ceiling and then the columns would block the view.
      const up = el < 0.6;
      const posts = el < 0.75;
      sun.shadow.needsUpdate =
        carpetMoved || up !== room.up.visible || posts !== room.posts.visible;
      room.up.visible = up;
      room.posts.visible = posts;
      room.lamps.forEach((lamp, i) => (lamp.intensity = up ? lit[i]! : 0));
    },
  });
}
