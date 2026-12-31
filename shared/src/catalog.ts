import { carpetIds } from './id-lists';
import type { CarpetId, DyeId } from './ids';
import { formatNumber, type Lang } from './lang';

export interface Carpet {
  id: CarpetId;
  /** What a visitor reads. Equals the id capitalized, except heriz, named Setareh. */
  name: string;
  /** The town the design comes from. */
  town: string;
  /** Width and length in meters; the carpet lies with its length along the room. */
  widthM: number;
  lengthM: number;
  defaultDye: DyeId;
  /** Knots across the full width, when drawn at full detail. */
  knotsAcross: number;
  /** One sentence describing the whole design. */
  lede: string;
  /** Captions for the close crops on the carpet's page. */
  field: string;
  centre: string;
}

/** The four carpets in the demo's order. Values from legacy/build.mjs and legacy/site/loom.js. */
const carpetsEn: readonly Carpet[] = [
  {
    id: 'toranj',
    name: 'Toranj',
    town: 'Kashan',
    widthM: 2,
    lengthM: 3,
    defaultDye: 'madder',
    knotsAcross: 860,
    lede: 'A sixteen-lobed medallion, with a pendant at each end and a quarter of a second medallion in every corner.',
    field:
      'Stems coil out of every bend and end in rosettes and palmettes. The left half mirrors the right.',
    centre:
      'Toranj is the Persian name for the medallion. With quartered corners the plan is called lachak-toranj.',
  },
  {
    id: 'mahi',
    name: 'Mahi',
    town: 'Tabriz',
    widthM: 1.6,
    lengthM: 2.4,
    defaultDye: 'indigo',
    knotsAcross: 760,
    lede: 'Rosettes held in lozenges, with four curled leaves around each one, repeated across the whole field.',
    field:
      'The curled leaves are read as fish, which is what mahi means. The pattern is also known as Herati.',
    centre:
      'The medallion is laid over the repeat, so the small pattern seems to carry on beneath it.',
  },
  {
    id: 'heriz',
    name: 'Setareh',
    town: 'Heriz',
    widthM: 1.4,
    lengthM: 2.1,
    defaultDye: 'madder',
    knotsAcross: 300,
    lede: 'The medallion plan squared off into steps. Curves become angles, and every line is wide enough to read across a room.',
    field: 'Stems turn at right angles between diamonds and squared palmettes.',
    centre: 'Setareh means star. Here it is a stepped star, drawn one inside another.',
  },
  {
    id: 'boteh',
    name: 'Boteh',
    town: 'Qom',
    widthM: 1,
    lengthM: 1.5,
    defaultDye: 'weld',
    knotsAcross: 640,
    lede: 'One curved figure, turned left in one row and right in the next. In the West it became known as paisley.',
    field: 'Each boteh holds a smaller one, and a flower fills the space between.',
    centre: 'There is no medallion. The field is one repeat from border to border.',
  },
];

type CarpetWords = Pick<Carpet, 'name' | 'town' | 'lede' | 'field' | 'centre'>;

/** The Persian words for each carpet. Its numbers and dye are the English entry's. */
const wordsFa: Record<CarpetId, CarpetWords> = {
  toranj: {
    name: 'ترنج',
    town: 'کاشان',
    lede: 'ترنجی شانزده‌پر با یک سرترنج در هر سر، و در هر گوشه یک‌چهارمِ ترنجی دیگر.',
    field:
      'از هر پیچ ساقه‌ای می‌روید و به گل‌های گرد و شاه‌عباسی می‌رسد. نیمهٔ چپ آینهٔ نیمهٔ راست است.',
    centre:
      'به این نقش میانی ترنج می‌گویند. وقتی هر گوشه هم یک‌چهارم ترنج داشته باشد، طرح را لچک‌ترنج می‌نامند.',
  },
  mahi: {
    name: 'ماهی',
    town: 'تبریز',
    lede: 'گل‌هایی گرد در میان لوزی‌ها، هرکدام با چهار برگ پیچیده در دورش، که در سراسر زمینه تکرار می‌شوند.',
    field: 'برگ‌های پیچیده را ماهی می‌بینند و نام طرح از همین است. این نقش را هراتی هم می‌نامند.',
    centre: 'ترنج روی نقش تکراری نشسته است، چنان‌که گویی نقش ریز زیر آن ادامه دارد.',
  },
  heriz: {
    name: 'ستاره',
    town: 'هریس',
    lede: 'طرح ترنج‌دار، پله‌پله و چهارگوش شده. منحنی‌ها زاویه می‌شوند و هر خط آن‌قدر پهن است که از آن سر اتاق خوانده شود.',
    field: 'ساقه‌ها میان لوزی‌ها و شاه‌عباسی‌های چهارگوش با زاویهٔ راست می‌چرخند.',
    centre: 'ستاره‌ای پله‌پله، که چند بار درون خودش کشیده شده است.',
  },
  boteh: {
    name: 'بته',
    town: 'قم',
    lede: 'یک نقش خمیده که در یک ردیف به چپ و در ردیف بعد به راست می‌چرخد. در غرب آن را پِیزلی می‌شناسند.',
    field: 'هر بته بتهٔ کوچک‌تری در دل دارد و گلی فاصلهٔ میانشان را پر می‌کند.',
    centre: 'ترنجی در کار نیست. زمینه از این حاشیه تا آن حاشیه یک نقش تکراری است.',
  },
};

/** The four carpets in each language: the same carpets, with their words in that language. */
export const carpets: Record<Lang, readonly Carpet[]> = {
  en: carpetsEn,
  fa: carpetsEn.map((carpet) => ({ ...carpet, ...wordsFa[carpet.id] })),
};

const byId = {
  en: new Map(carpets.en.map((carpet) => [carpet.id, carpet])),
  fa: new Map(carpets.fa.map((carpet) => [carpet.id, carpet])),
};

/** A carpet, with its words in `lang`. Leave `lang` out where only its numbers matter. */
export function carpetById(id: CarpetId, lang: Lang = 'en'): Carpet {
  const carpet = byId[lang].get(id);
  if (!carpet) throw new Error(`Unknown carpet: ${id}`);
  return carpet;
}

/** The size as the demo shows it: length × width, one decimal, "3.0 × 2.0 m". */
export function formatSize(carpet: Carpet, lang: Lang): string {
  if (lang === 'en') return `${carpet.lengthM.toFixed(1)} × ${carpet.widthM.toFixed(1)} m`;
  const meters = (n: number) =>
    formatNumber(n, lang, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  return `${meters(carpet.lengthM)} × ${meters(carpet.widthM)} متر`;
}

/** The carpets before and after this one in the collection's order, looping at the ends. */
export function carpetNeighbours(id: CarpetId, lang: Lang): { previous: Carpet; next: Carpet } {
  const i = carpetIds.indexOf(id);
  const at = (k: number) =>
    carpetById(carpetIds[(k + carpetIds.length) % carpetIds.length] ?? id, lang);
  return { previous: at(i - 1), next: at(i + 1) };
}
