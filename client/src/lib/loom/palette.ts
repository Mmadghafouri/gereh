import { dyeById, type DyeId } from '@gereh/shared';

/** The wool colors a carpet is knotted in. */
export interface Palette {
  ivory: string;
  gold: string;
  rose: string;
  sky: string;
  green: string;
  line: string;
  brown: string;
  /** The main ground of the carpet: the dye's chip color. */
  field: string;
  /** The second ground: medallion and border backgrounds. */
  ground: string;
  /** The outer guard stripe. */
  guard: string;
  /** The inner guard stripe; the field color in some dyes. */
  alt: string;
}

/** Colors shared by every dye. */
const WOOL = {
  ivory: '#e6d8ba',
  gold: '#bf8f45',
  rose: '#c77f6c',
  sky: '#7596a6',
  green: '#5c7250',
  line: '#1b1420',
  brown: '#6a4128',
};

/** What each dye changes. `alt` left out means the field color. Values from legacy/site/loom.js. */
const DYE_WOOL: Record<DyeId, { ground: string; guard: string; alt?: string; gold?: string }> = {
  madder: { ground: '#1b2549', guard: '#bf8f45' },
  indigo: { ground: '#8f1c28', guard: '#bf8f45' },
  turquoise: { ground: '#1b2549', guard: '#bf8f45', alt: '#8f1c28' },
  weld: { ground: '#8f1c28', guard: '#1b2549', alt: '#1b2549', gold: '#ddb468' },
};

export function paletteFor(dyeId: DyeId): Palette {
  const field = dyeById(dyeId).chip;
  const { ground, guard, alt = field, gold = WOOL.gold } = DYE_WOOL[dyeId];
  return { ...WOOL, gold, field, ground, guard, alt };
}
