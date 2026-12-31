import type { DyeId } from './ids';
import type { Lang } from './lang';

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
const dyesEn: readonly Dye[] = [
  { id: 'madder', name: 'madder', chip: '#9c1c2a', onChip: '#f7ecd6' },
  { id: 'indigo', name: 'indigo', chip: '#1f2f66', onChip: '#f7ecd6' },
  { id: 'turquoise', name: 'turquoise', chip: '#2a7274', onChip: '#f7ecd6' },
  { id: 'weld', name: 'weld gold', chip: '#c8933b', onChip: '#1b1420' },
];

const namesFa: Record<DyeId, string> = {
  madder: 'روناس',
  indigo: 'نیل',
  turquoise: 'فیروزه‌ای',
  weld: 'اسپرک طلایی',
};

/** The four dyes in each language: the same colors, with the names in that language. */
export const dyes: Record<Lang, readonly Dye[]> = {
  en: dyesEn,
  fa: dyesEn.map((dye) => ({ ...dye, name: namesFa[dye.id] })),
};

const byId = {
  en: new Map(dyes.en.map((d) => [d.id, d])),
  fa: new Map(dyes.fa.map((d) => [d.id, d])),
};

/** A dye, with its name in `lang`. Leave `lang` out where only the colors matter. */
export function dyeById(id: DyeId, lang: Lang = 'en'): Dye {
  const dye = byId[lang].get(id);
  if (!dye) throw new Error(`Unknown dye: ${id}`);
  return dye;
}

/** The dye a page shows when nothing chooses one. */
export const defaultDyeId: DyeId = 'madder';
