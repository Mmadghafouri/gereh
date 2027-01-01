import { describe, expect, it } from 'vitest';
import { dyeById, dyeIds, dyes } from './index';

describe('dyes', () => {
  it('lists every dye id once, in order', () => {
    expect(dyes.en.map((dye) => dye.id)).toEqual([...dyeIds]);
  });

  it('shows weld as "weld gold", with dark text on its chip', () => {
    expect(dyeById('weld')).toMatchObject({
      name: 'weld gold',
      chip: '#c8933b',
      onChip: '#1b1420',
    });
  });
});
