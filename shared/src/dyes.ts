import type { DyeId } from './ids';

export interface Dye {
  id: DyeId;
  /** The name a visitor reads, lowercase in running text. */
  name: string;
  /** The color that stands for the dye: its swatch and every dye-colored part of a page. */
  chip: string;
  /** Text color on the chip color. */
  onChip: string;
}

/** The four dyes in the demo's order. Values from legacy/site/loom.js. */
export const dyes: readonly Dye[] = [
  { id: 'madder', name: 'madder', chip: '#9c1c2a', onChip: '#f7ecd6' },
  { id: 'indigo', name: 'indigo', chip: '#1f2f66', onChip: '#f7ecd6' },
  { id: 'turquoise', name: 'turquoise', chip: '#2a7274', onChip: '#f7ecd6' },
  { id: 'weld', name: 'weld gold', chip: '#c8933b', onChip: '#1b1420' },
];

const byId = new Map(dyes.map((dye) => [dye.id, dye]));

export function dyeById(id: DyeId): Dye {
  const dye = byId.get(id);
  if (!dye) throw new Error(`Unknown dye: ${id}`);
  return dye;
}

/** The dye a page shows when nothing chooses one. */
export const defaultDyeId: DyeId = 'madder';
