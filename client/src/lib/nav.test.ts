import { describe, expect, it } from 'vitest';
import { ariaCurrent } from './nav';

describe('ariaCurrent', () => {
  it('marks the page the visitor is on', () => {
    expect(ariaCurrent('/care', '/care')).toBe('page');
  });

  it('marks Collection, but not as the page, on a carpet page', () => {
    expect(ariaCurrent('/collection', '/carpets/mahi')).toBe('true');
    expect(ariaCurrent('/care', '/carpets/mahi')).toBeUndefined();
  });

  it('marks nothing elsewhere', () => {
    expect(ariaCurrent('/collection', '/')).toBeUndefined();
    expect(ariaCurrent('/collection', '/collections')).toBeUndefined();
    expect(ariaCurrent('/visit', '/care')).toBeUndefined();
  });
});
