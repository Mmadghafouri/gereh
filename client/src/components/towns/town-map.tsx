import { tehran, towns } from '@gereh/shared';
import { MapCarpet } from '@/components/carpet/map-carpet';
import { mapPoint } from '@/lib/map';
import { cn } from '@/lib/utils';

const LATITUDES = [34, 35, 36, 37, 38];
const LONGITUDES = [46, 47, 48, 49, 50, 51, 52, 53];
const GRID = '#c3b59f';
/** The grid labels and Tehran, and the town names. */
const SMALL = 'fill-ink font-body text-[17px]';
const NAME = 'fill-ink font-display text-[25px]';

const town = (name: string) => {
  const found = towns.find((t) => t.name === name);
  if (!found) throw new Error(`No town named ${name}`);
  return found;
};

/** The route the dashed line takes, north to south. */
const ROUTE = ['Tabriz', 'Heriz', 'Qom', 'Kashan'].map(town);
/** Towns whose names sit to the left of their carpet, so they don't run into a neighbor. */
const NAME_ON_LEFT = new Set(['Tabriz', 'Qom']);

/** The four towns on a grid of latitude and longitude, each with a small drawing of its carpet. */
export function TownMap({ label, className }: { label: string; className?: string }) {
  return (
    <svg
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
            <text x={14} y={y - 8} className={SMALL}>{`${lat}° N`}</text>
          </g>
        );
      })}
      {LONGITUDES.map((lon) => {
        const x = mapPoint(36, lon)[0];
        return (
          <g key={lon}>
            <line y1={0} y2={590} x1={x} x2={x} stroke={GRID} />
            {lon > 46 && <text x={x + 8} y={24} className={SMALL}>{`${lon}° E`}</text>}
          </g>
        );
      })}
      <polyline
        points={ROUTE.map((t) => mapPoint(t.lat, t.lon).join()).join(' ')}
        fill="none"
        stroke="#9c1c2a"
        strokeWidth={2}
        strokeDasharray="2 8"
        strokeLinecap="round"
      />
      {['Heriz', 'Tabriz', 'Qom', 'Kashan'].map(town).map((t) => {
        const [x, y] = mapPoint(t.lat, t.lon);
        const left = NAME_ON_LEFT.has(t.name);
        return (
          <g key={t.name}>
            <MapCarpet carpetId={t.carpetId} x={x - 20} y={y - 30} />
            <text
              x={x + (left ? -30 : 30)}
              y={y + 8}
              textAnchor={left ? 'end' : 'start'}
              className={NAME}
            >
              {t.name}
            </text>
          </g>
        );
      })}
      {(() => {
        const [x, y] = mapPoint(tehran.lat, tehran.lon);
        return (
          <>
            <circle cx={x} cy={y} r={5} fill="#4b4f68" />
            <text x={x + 14} y={y + 6} className={SMALL}>
              {tehran.name}
            </text>
          </>
        );
      })()}
    </svg>
  );
}
