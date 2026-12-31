import { describe, expect, it } from 'vitest';
import { knotsDrawn } from './knots';

// The text the demo's carpet pages show, read from legacy/site/{id}.html in the browser.
describe('knotsDrawn', () => {
  it.each([
    ['toranj', '860 across, 1,290 down, 1,109,400 in all'],
    ['mahi', '760 across, 1,140 down, 866,400 in all'],
    ['heriz', '300 across, 450 down, 135,000 in all'],
    ['boteh', '640 across, 960 down, 614,400 in all'],
  ] as const)('counts %s as the demo does', (id, text) => {
    expect(knotsDrawn(id, 'en')).toBe(text);
  });
});
