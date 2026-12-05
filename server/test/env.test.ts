import { describe, expect, it } from 'vitest';
import { parseEnv } from '../src/env';

describe('parseEnv', () => {
  it('applies defaults when only the required variables are set', () => {
    const env = parseEnv({ MONGODB_URI: 'mongodb://127.0.0.1:27017/gereh' });
    expect(env).toMatchObject({ PORT: 4000, LOG_LEVEL: 'info' });
    // Each entry picks its own default: index.ts 0, vercel.ts 1.
    expect(env.TRUST_PROXY).toBeUndefined();
  });

  it('reads TRUST_PROXY when it is set', () => {
    expect(parseEnv({ MONGODB_URI: 'mongodb://x', TRUST_PROXY: '2' }).TRUST_PROXY).toBe(2);
  });

  it('names a missing required variable', () => {
    expect(() => parseEnv({})).toThrow('MONGODB_URI is required');
  });

  it('names an invalid variable', () => {
    expect(() => parseEnv({ MONGODB_URI: 'mongodb://x', PORT: 'abc' })).toThrow('PORT is invalid');
  });
});
