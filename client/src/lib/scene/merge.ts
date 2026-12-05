// Fewer draw calls: the meshes of a scene that never move, and share a material and the same
// shadow settings, become one mesh. Each is drawn once a frame for the view and once more for
// every shadow it casts, so a yard of a thousand small parts costs a thousand draw calls; merged,
// it costs about a hundred. Nothing looks different: each part keeps its shape, place and
// material, baked into the merged mesh's vertices.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

interface Still {
  /** Objects that move, change or come and go: they and everything in them are left alone. */
  moving: T.Object3D[];
  /**
   * Groups that are shown and hidden as a whole: their parts are merged only with each other,
   * into a mesh inside the group, so it still hides them all.
   */
  groups?: T.Object3D[];
}

/** Merges the meshes of `sc` that never move. Call it once the scene is built. */
export function mergeStill(sc: T.Scene, { moving, groups = [] }: Still) {
  sc.updateMatrixWorld(true);
  const skip = new Set<T.Object3D>(moving);
  const roots = [sc, ...groups];
  const before = usedGeometries(sc);
  for (const root of roots) mergeUnder(root, skip, new Set(roots));
  // Free what only the merged parts used.
  const after = usedGeometries(sc);
  for (const g of before) if (!after.has(g)) g.dispose();
}

function mergeUnder(root: T.Object3D, skip: Set<T.Object3D>, roots: Set<T.Object3D>) {
  const toRoot = root.matrixWorld.clone().invert();
  const sets = new Map<string, T.Mesh[]>();
  const visit = (o: T.Object3D) => {
    if (skip.has(o) || (o !== root && roots.has(o)) || !o.visible) return;
    if (mergeable(o)) {
      const key = keyOf(o);
      sets.set(key, [...(sets.get(key) ?? []), o]);
    }
    for (const child of o.children) visit(child);
  };
  visit(root);

  for (const meshes of sets.values()) {
    if (meshes.length < 2) continue;
    const parts = meshes.map((o) => {
      // Not indexed: some parts are built without an index, and all must match to merge.
      const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
      g.clearGroups();
      return g.applyMatrix4(toRoot.clone().multiply(o.matrixWorld));
    });
    const geometry = mergeGeometries(parts);
    parts.forEach((g) => g.dispose());
    if (!geometry) throw new Error('mergeStill: parts with matching attributes did not merge');
    const first = meshes[0]!;
    const merged = new T.Mesh(geometry, first.material);
    merged.castShadow = first.castShadow;
    merged.receiveShadow = first.receiveShadow;
    root.add(merged);
    merged.updateMatrixWorld();
    for (const o of meshes) o.removeFromParent();
  }
}

/**
 * A plain mesh with one opaque standard material, placed without a mirror. Transparent parts are
 * drawn back to front one by one, so merging them could change their order; a mirrored part
 * would have its faces turned inside out once its placement is baked in.
 */
function mergeable(o: T.Object3D): o is T.Mesh<T.BufferGeometry, T.MeshStandardMaterial> {
  if (!(o instanceof T.Mesh) || o.constructor !== T.Mesh) return false;
  const m = o.material as T.Material | T.Material[];
  return (
    !Array.isArray(m) &&
    m instanceof T.MeshStandardMaterial &&
    !m.transparent &&
    o.renderOrder === 0 &&
    o.matrixWorld.determinant() > 0 &&
    Object.keys(o.geometry.morphAttributes).length === 0
  );
}

/** Meshes with the same key can be drawn as one. */
function keyOf(o: T.Mesh) {
  const attributes = Object.keys(o.geometry.attributes).sort().join(',');
  return `${(o.material as T.Material).uuid} ${o.castShadow} ${o.receiveShadow} ${attributes}`;
}

function usedGeometries(sc: T.Scene) {
  const used = new Set<T.BufferGeometry>();
  sc.traverse((o) => {
    if (o instanceof T.Mesh) used.add(o.geometry as T.BufferGeometry);
  });
  return used;
}
