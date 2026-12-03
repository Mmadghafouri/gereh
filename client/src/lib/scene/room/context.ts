// What every part of the room is built with: the scene, the helpers bound to it, the materials
// the demo made up front, and the two groups hidden when the camera looks down from above.
import * as T from 'three';
import { adder, mat, type Add } from '../kit';

export function roomMaterials() {
  return {
    plaster: mat(0xdcc6a4),
    niche: mat(0xbfa27a),
    trim: mat(0xeadcc2),
    wood: mat(0x6a3d1f, { roughness: 0.6 }),
    dark: mat(0x41240f, { roughness: 0.6 }),
    stoneM: mat(0xb9aa95),
    glaze: mat(0x1f8f92, { roughness: 0.25 }),
  };
}

export interface RoomContext {
  sc: T.Scene;
  add: Add;
  m: ReturnType<typeof roomMaterials>;
  /** The ceiling, its beams and the lanterns: hidden when looking down steeply. */
  up: T.Group;
  /** The columns: hidden when looking down more steeply still. */
  posts: T.Group;
}

export function roomContext(sc: T.Scene): RoomContext {
  const m = roomMaterials();
  const up = new T.Group();
  const posts = new T.Group();
  sc.add(up, posts);
  return { sc, add: adder(sc), m, up, posts };
}

/** The height of the walls. */
export const WH = 5.2;
