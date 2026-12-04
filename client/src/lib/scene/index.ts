// The home page's two 3D scenes, as the page runs them. This module does not load Three.js:
// the scenes load it when they are built, in a worker or, failing that, on the page.
export { startScene, type SceneHandle } from './drivers';
export type { SceneId } from './messages';
export type { SceneStart } from './stage';
