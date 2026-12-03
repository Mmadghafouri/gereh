// The towns map's arithmetic, from the demo's legacy/site/site.js.

interface Place {
  lat: number;
  lon: number;
}

/**
 * Where a place sits on the 760 by 590 map: an equirectangular projection true at 36° N,
 * as the demo's px().
 */
export function mapPoint(lat: number, lon: number): [number, number] {
  return [110 + (lon - 45.6) * 100 * Math.cos((36 * Math.PI) / 180), 70 + (38.7 - lat) * 100];
}

/** The straight-line distance in kilometers along the earth's surface, as the demo's km(). */
export function distanceKm(a: Place, b: Place): number {
  const r = Math.PI / 180;
  const h =
    Math.sin(((b.lat - a.lat) * r) / 2) ** 2 +
    Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(((b.lon - a.lon) * r) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}

/** The distance shown under the map: rounded to tens of kilometers. */
export function roundedKm(a: Place, b: Place): number {
  return Math.round(distanceKm(a, b) / 10) * 10;
}
