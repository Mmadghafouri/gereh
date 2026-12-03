import { describe, expect, it } from 'vitest';
import { DyeId, PieceId } from './index';

describe('ids', () => {
  it('accepts every carpet and dye id from the catalog', () => {
    for (const id of ['toranj', 'mahi', 'heriz', 'boteh']) expect(PieceId.parse(id)).toBe(id);
    for (const id of ['madder', 'indigo', 'turquoise', 'weld']) expect(DyeId.parse(id)).toBe(id);
  });

  it('rejects names that are not ids', () => {
    expect(PieceId.safeParse('setareh').success).toBe(false);
    expect(DyeId.safeParse('weld gold').success).toBe(false);
  });
});
