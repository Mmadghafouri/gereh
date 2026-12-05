import { ApiError, HealthResponse } from '@gereh/shared';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const TEST_URI = process.env.MONGODB_TEST_URI ?? 'mongodb://127.0.0.1:27017/gereh_test';
// Nothing listens on port 1, so connecting fails after the 3-second server selection timeout.
const DOWN_URI = 'mongodb://127.0.0.1:1/gereh_test';

/** A fresh copy of the module, so each test starts with no app built yet. */
async function loadHandler() {
  vi.resetModules();
  return (await import('../src/vercel')).default;
}

beforeEach(() => {
  vi.stubEnv('LOG_LEVEL', 'silent');
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('Vercel handler', () => {
  it('builds the app on the first request and serves the API', async () => {
    vi.stubEnv('MONGODB_URI', TEST_URI);
    const handler = await loadHandler();
    const res = await request(handler).get('/api/health');
    expect(res.status).toBe(200);
    expect(HealthResponse.parse(res.body)).toEqual({ ok: true });
  });

  it('answers with the API error shape when it cannot start, and tries again next time', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.stubEnv('MONGODB_URI', DOWN_URI);
    const handler = await loadHandler();

    const failed = await request(handler).get('/api/health');
    expect(failed.status).toBe(503);
    expect(ApiError.parse(failed.body).error.code).toBe('internal');

    vi.stubEnv('MONGODB_URI', TEST_URI);
    const retried = await request(handler).get('/api/health');
    expect(retried.status).toBe(200);
  }, 10_000);
});
