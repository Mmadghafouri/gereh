import { formatNumber, tehran, towns, type CarpetId, type Lang } from '@gereh/shared';
import { MapCarpet } from '@/components/carpet/map-carpet';
import { mapPoint } from '@/lib/map';
import { cn } from '@/lib/utils';

const LATITUDES = [34, 35, 36, 37, 38];
const LONGITUDES = [46, 47, 48, 49, 50, 51, 52, 53];
const GRID = '#c3b59f';
/** The grid labels and Tehran, and the town names. */
const SMALL = 'fill-ink font-body text-[17px]';
const NAME = 'fill-ink font-display text-[25px]';

/** How each language writes the grid's degrees: 36° N, 47° E. */
const degrees: Record<Lang, (n: number, axis: 'lat' | 'lon') => string> = {
  en: (n, axis) => `${n}° ${axis === 'lat' ? 'N' : 'E'}`,
  fa: (n, axis) => `${formatNumber(n, 'fa')}° ${axis === 'lat' ? 'شمالی' : 'شرقی'}`,
};

/** The route the dashed line takes, north to south: Tabriz, Heriz, Qom, Kashan. */
const ROUTE: CarpetId[] = ['mahi', 'heriz', 'boteh', 'toranj'];
/** Towns whose names sit to the left of their carpet, so they don't run into a neighbor. */
const NAME_ON_LEFT = new Set<CarpetId>(['mahi', 'boteh']);

/** The four towns on a grid of latitude and longitude, each with a small drawing of its carpet. */
export function TownMap({
  label,
  lang,
  className,
}: {
  label: string;
  lang: Lang;
  className?: string;
}) {
  const place = (carpetId: CarpetId) => towns[lang].find((t) => t.carpetId === carpetId)!;
  const capital = tehran[lang];
  // The map is laid out left to right in both languages. Persian labels read right to left, with
  // their anchor flipped, so each one keeps the spot it has in English.
  const rtl = lang === 'fa';
  // English writes an anchor only where the demo does: on the town names.
  type Anchor = 'start' | 'end';
  const text = (anchor: Anchor, explicit = false) =>
    rtl
      ? { direction: 'rtl' as const, textAnchor: (anchor === 'start' ? 'end' : 'start') as Anchor }
      : { textAnchor: explicit || anchor === 'end' ? anchor : undefined };
  return (
    <svg
      direction="ltr"
      viewBox="0 0 760 590"
      role="img"
      aria-label={label}
      className={cn('h-auto w-full border border-line bg-warp', className)}
    >
      {LATITUDES.map((lat) => {
        const y = mapPoint(lat, 46)[1];
        return (
          <g key={lat}>
            <line x1={0} x2={760} y1={y} y2={y} stroke={GRID} />
            <text x={14} y={y - 8} className={SMALL} {...text('start')}>
              {degrees[lang](lat, 'lat')}
            </text>
          </g>
        );
      })}
      {LONGITUDES.map((lon) => {
        const x = mapPoint(36, lon)[0];
        return (
          <g key={lon}>
            <line y1={0} y2={590} x1={x} x2={x} stroke={GRID} />
            {lon > 46 && (
              <text x={x + 8} y={24} className={SMALL} {...text('start')}>
                {degrees[lang](lon, 'lon')}
              </text>
            )}
          </g>
        );
      })}
      <polyline
        points={ROUTE.map(place)
          .map((t) => mapPoint(t.lat, t.lon).join())
          .join(' ')}
        fill="none"
        stroke="#9c1c2a"
        strokeWidth={2}
        strokeDasharray="2 8"
        strokeLinecap="round"
      />
      {towns[lang].map((t) => {
        const [x, y] = mapPoint(t.lat, t.lon);
        const left = NAME_ON_LEFT.has(t.carpetId);
        return (
          <g key={t.carpetId}>
            <MapCarpet carpetId={t.carpetId} x={x - 20} y={y - 30} />
            <text
              x={x + (left ? -30 : 30)}
              y={y + 8}
              className={NAME}
              {...text(left ? 'end' : 'start', true)}
            >
              {t.name}
            </text>
          </g>
        );
      })}
      {(() => {
        const [x, y] = mapPoint(capital.lat, capital.lon);
        return (
          <>
            <circle cx={x} cy={y} r={5} fill="#4b4f68" />
            <text x={x + 14} y={y + 6} className={SMALL} {...text('start')}>
              {capital.name}
            </text>
          </>
        );
      })()}
    </svg>
  );
}
