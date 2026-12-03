/** The repeated text lists of the inner pages, copied exactly from legacy/build.mjs. */
import type { CarpetId, DyeId } from './ids';

export interface TownEntry {
  /** The carpet whose design comes from this town. */
  carpetId: CarpetId;
  name: string;
  text: string;
  /** Latitude and longitude, for placing the town on the map. */
  lat: number;
  lon: number;
  /** The close crop shown beside the text, in shares of the carpet's width: left, top, size. */
  crop: { x: number; y: number; size: number };
}

/** The towns page, in its order. Coordinates from legacy/site/site.js. */
export const towns: readonly TownEntry[] = [
  {
    carpetId: 'heriz',
    name: 'Heriz',
    text: 'A small town east of Tabriz. Its weavers are known for turning curved medallion designs into straight lines and steps, in carpets that wear well on a busy floor.',
    lat: 38.25,
    lon: 47.12,
    crop: { x: 0.2, y: 0.36, size: 0.6 },
  },
  {
    carpetId: 'mahi',
    name: 'Tabriz',
    text: 'One of the oldest weaving cities in Iran. Tabriz weavers often tie with a hooked knife, which draws the yarn through and cuts it in one movement.',
    lat: 38.08,
    lon: 46.29,
    crop: { x: 0.2, y: 0.36, size: 0.6 },
  },
  {
    carpetId: 'boteh',
    name: 'Qom',
    text: 'Qom came to carpet weaving late, in the twentieth century, and borrowed freely from older towns. It is best known today for very fine work, much of it in silk.',
    lat: 34.64,
    lon: 50.88,
    crop: { x: 0.2, y: 0.3, size: 0.6 },
  },
  {
    carpetId: 'toranj',
    name: 'Kashan',
    text: 'Famous for the medallion with quartered corners. UNESCO listed the traditional carpet weaving skills of Kashan in 2010.',
    lat: 33.98,
    lon: 51.44,
    crop: { x: 0.2, y: 0.36, size: 0.6 },
  },
];

/** Tehran, shown on the towns map as a dot for orientation. */
export const tehran = { name: 'Tehran', lat: 35.69, lon: 51.39 } as const;

export interface TitledText {
  title: string;
  text: string;
}

/** The care page's six tips. */
export const careTips: readonly TitledText[] = [
  {
    title: 'Turn it',
    text: 'Rotate the carpet half a turn once or twice a year, so light and footsteps wear it evenly.',
  },
  {
    title: 'Vacuum gently',
    text: 'Use suction without a rotating brush, go with the pile, and keep off the fringe.',
  },
  {
    title: 'Use a pad',
    text: 'A pad keeps the carpet from sliding and takes some of the wear from below.',
  },
  {
    title: 'Watch the sun',
    text: 'Strong daylight fades every dye, plant dyes included. Draw a curtain in the brightest hours.',
  },
  {
    title: 'Look for moths',
    text: 'Moths like dark, still places. Lift the carpet now and then and look under the furniture.',
  },
  {
    title: 'Roll, never fold',
    text: 'To store it, clean it first, roll it, wrap it in cloth that breathes, and keep it off the floor.',
  },
];

/** The care page's spill table: the spill, then what to do. */
export const spills: readonly TitledText[] = [
  {
    title: 'Water or tea',
    text: 'Blot with a white cloth, pressing straight down. Dab with lukewarm water and blot again. Dry both sides.',
  },
  {
    title: 'Wine or juice',
    text: 'Blot at once. Dab with cool water from the edge inward. Do not rub.',
  },
  { title: 'Mud', text: 'Let it dry completely, then brush it off and vacuum.' },
  {
    title: 'Wax',
    text: 'Let it harden, lift off what you can, and leave the rest to a carpet washer.',
  },
  { title: 'Grease', text: 'Cover with cornstarch for an hour, vacuum, and repeat.' },
  {
    title: 'Pet accident',
    text: 'Blot, dab with lukewarm water, blot again, and have it washed soon. It can set the dye running.',
  },
];

export interface DyePanel {
  dyeId: DyeId;
  /** The panel's heading. Weld's is "Weld", not its dye name "weld gold". */
  title: string;
  text: string;
}

/** The craft page's four dye panels, each shown in its dye's colors. */
export const dyePanels: readonly DyePanel[] = [
  { dyeId: 'madder', title: 'Madder', text: 'Red, from the dried root of the madder plant.' },
  {
    dyeId: 'indigo',
    title: 'Indigo',
    text: 'Blue, from leaves. The wool leaves the vat green and turns blue in the air.',
  },
  { dyeId: 'turquoise', title: 'Turquoise', text: 'A light indigo, with a little weld over it.' },
  { dyeId: 'weld', title: 'Weld', text: 'Yellow, from the stems, leaves and flowers of weld.' },
];

/** The craft page's six steps, "From fleece to floor". */
export const craftSteps: readonly TitledText[] = [
  {
    title: 'Wool',
    text: 'The fleece is washed, combed and spun. Uneven handspun yarn takes the dye unevenly, which gives the color its depth.',
  },
  {
    title: 'Dye',
    text: 'Most plant dyes need a mordant such as alum to fix them to the wool. Indigo does not.',
  },
  {
    title: 'Cartoon',
    text: 'The design is drawn on squared paper, where each square stands for one knot. A mirrored carpet needs only a quarter.',
  },
  {
    title: 'Knots and weft',
    text: 'After each row of knots a weft thread is passed through and beaten down with a heavy comb.',
  },
  {
    title: 'Abrash',
    text: 'When one batch of yarn runs out, the next is never quite the same shade. The soft bands this leaves are called abrash.',
  },
  {
    title: 'Finishing',
    text: 'The pile is sheared level, the carpet is cut from the loom, and the cut warps become the fringe.',
  },
];
