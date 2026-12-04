// The carpet drawing code, moved from legacy/site/loom.js. Its output must stay pixel-identical
// to the demo's: e2e/loom.spec.ts checks every carpet, dye and size the demo draws.
export {
  collectionDetail,
  fullDetail,
  knotGrid,
  knotRug,
  knottedSize,
  railDetail,
  type CarpetShape,
} from './knot-rug';
export { context2d, newCanvas, type AnyCanvas } from './canvas';
export {
  carpetPort,
  drawCarpet,
  drawThrough,
  putDrawing,
  type CarpetOrder,
  type Drawing,
} from './draw';
export { paletteFor, type Palette } from './palette';
export { enqueueDraw } from './queue';
export { drawLoom, loom, weaveCarpet } from './on-loom';
export { drawRisingLoom, weaveRisingCarpet } from './rising-loom';
export { rng } from './knot-rug';
export { disc, makeMotifs, TAU } from './motifs';
