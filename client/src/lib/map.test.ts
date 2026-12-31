import { towns } from '@gereh/shared';
import { describe, expect, it } from 'vitest';
import { mapPoint, roundedKm } from './map';

const town = (name: string) => towns.en.find((t) => t.name === name)!;

describe('the towns map', () => {
  it('shows Tabriz to Kashan as 650 km, as the demo does', () => {
    expect(roundedKm(town('Tabriz'), town('Kashan'))).toBe(650);
  });

  it('places the map origin as the demo does', () => {
    // 45.6° E, 38.7° N is the point (110, 70).
    expect(mapPoint(38.7, 45.6)).toEqual([110, 70]);
    const [x, y] = mapPoint(34, 46);
    expect(x).toBeCloseTo(110 + 40 * Math.cos(Math.PI / 5));
    expect(y).toBeCloseTo(540);
  });
});
