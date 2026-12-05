// The yard, moved from the demo's makeYard in legacy/site/index.html: a Persian courtyard with
// a porch, a garden, a pool, people, and the chosen carpet unrolling in front of them.
import * as T from 'three';
import type { AnyCanvas } from '@/lib/loom';
import type { Aim } from '../camera';
import { floorCarpet } from '../carpet';
import { LIGHT_SCALE, renderer, sunLight, tex } from '../kit';
import { mergeStill } from '../merge';
import { railCarpets } from '../rail-carpet';
import { stage, type Scene, type SceneSetup } from '../stage';
import { porch, surroundings, yardFloor } from './buildings';
import { yardContext } from './context';
import { furnishings, YARD_RUGS } from './furnishings';
import { garden } from './garden';
import { people } from './people';
import { pool } from './pool';

/**
 * Builds the yard on the canvas once its carpets are drawn, and draws its first frame. Fails when
 * WebGL is unavailable.
 */
export async function createYard(cv: AnyCanvas, setup: SceneSetup): Promise<Scene> {
  const r = renderer(cv, setup.pixelRatio);
  const drawn = railCarpets(YARD_RUGS);
  const sc = new T.Scene();
  const cam = new T.PerspectiveCamera(38, 1, 0.1, 120);
  sc.background = tex(8, 256, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#58aecb');
    g.addColorStop(0.22, '#a5d6dc');
    g.addColorStop(0.4, '#f0e6cf');
    g.addColorStop(1, '#e7e3de');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
  });
  // The sky is drawn by the background shader, not as a material map: a smooth gradient, which
  // blending cannot brighten, so the graphics card decodes it.
  sc.background.colorSpace = T.SRGBColorSpace;
  sc.add(new T.HemisphereLight(0xe6f4f7, 0xb08b62, 0.55 * LIGHT_SCALE));
  const sun = sunLight(0xffe7bd, 0.62, [7, 11, 6], [0, 0, -1], 4, 34, 0.025);
  sc.add(sun, sun.target);

  // Built in the demo's order.
  const yard = yardContext(sc);
  yardFloor(yard);
  porch(yard);
  surroundings(yard);
  const { fruit, pot } = garden(yard);
  const water = pool(yard, pot);
  const things = furnishings(yard, fruit, await drawn);
  const folk = people(yard, things.takht);
  const carpet = floorCarpet(sc, yard.add, r, {
    scale: 1.55,
    centreZ: 2.35,
    start: 0.4,
    thickness: 0.045,
    core: 0.08,
  });
  mergeStill(sc, { moving: [...water.moving, ...folk.moving, ...things.moving, ...carpet.meshes] });

  return stage({
    renderer: r,
    scene: sc,
    camera: cam,
    carpet,
    setup,
    framing: { wideFov: 37, shiftRight: 0.15, shiftDown: 0.21 },
    sway: 0.04,
    aim(view, wide): Aim {
      const f = Math.tan((cam.fov * Math.PI) / 360);
      const { length: L, width: WD, z0: Z0 } = carpet;
      if (view === 'carpet')
        return {
          D:
            Math.max(((L / 2) * 1.13) / f, ((WD / 2) * 1.2) / (f * cam.aspect * (wide ? 0.6 : 1))) *
            (wide ? 1 : 1.22),
          el: 1.5,
          x: 0,
          y: 0,
          z: Z0 + L / 2,
        };
      if (view === 'weave') return { D: 2.3, el: 0.95, x: 0, y: 0, z: Z0 + L / 2 + 0.12 };
      return wide
        ? { D: 13.2, el: 0.3, x: 0, y: 1.1, z: -0.45 }
        : { D: 18.6, el: 0.36, x: 1, y: 0.9, z: -0.6 };
    },
    live(t) {
      water.live(t);
      folk.live(t);
      things.live(t);
    },
  });
}
