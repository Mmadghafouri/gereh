import { carpetIds } from './id-lists';
import type { CarpetId, DyeId } from './ids';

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
export const carpets: readonly Carpet[] = [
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

const byId = new Map(carpets.map((carpet) => [carpet.id, carpet]));

export function carpetById(id: CarpetId): Carpet {
  const carpet = byId.get(id);
  if (!carpet) throw new Error(`Unknown carpet: ${id}`);
  return carpet;
}

/** The size as the demo shows it: length × width, one decimal, "3.0 × 2.0 m". */
export function formatSize(carpet: Carpet): string {
  return `${carpet.lengthM.toFixed(1)} × ${carpet.widthM.toFixed(1)} m`;
}

/** The carpets before and after this one in the collection's order, looping at the ends. */
export function carpetNeighbours(id: CarpetId): { previous: Carpet; next: Carpet } {
  const i = carpetIds.indexOf(id);
  const at = (k: number) => carpetById(carpetIds[(k + carpetIds.length) % carpetIds.length] ?? id);
  return { previous: at(i - 1), next: at(i + 1) };
}
