import { describe, expect, it } from 'vitest';
import { cn } from './utils';

describe('cn', () => {
  it('keeps a demo text size next to a text color', () => {
    expect(cn('text-s2', 'text-ink')).toBe('text-s2 text-ink');
  });

  it('lets a later demo text size replace an earlier one', () => {
    expect(cn('text-s1', 'text-s3')).toBe('text-s3');
  });
});
