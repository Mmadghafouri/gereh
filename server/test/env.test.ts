import { describe, expect, it } from 'vitest';
import { parseEnv } from '../src/env';

describe('parseEnv', () => {
  it('applies defaults when only the required variables are set', () => {
    const env = parseEnv({ MONGODB_URI: 'mongodb://127.0.0.1:27017/gereh' });
    expect(env).toMatchObject({ PORT: 4000, TRUST_PROXY: 0, LOG_LEVEL: 'info' });
  });

  it('names a missing required variable', () => {
    expect(() => parseEnv({})).toThrow('MONGODB_URI is required');
  });

  it('names an invalid variable', () => {
    expect(() => parseEnv({ MONGODB_URI: 'mongodb://x', PORT: 'abc' })).toThrow('PORT is invalid');
  });
});
