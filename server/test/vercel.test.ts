import { ApiError, HealthResponse } from '@gereh/shared';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { rateLimits, visitRequests } from '../src/db';
import { connectTestDb } from './helpers';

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

  it('counts each visitor apart by the X-Forwarded-For entry Vercel writes', async () => {
    const { client, db } = await connectTestDb();
    await visitRequests(db).deleteMany({});
    await rateLimits(db).deleteMany({});
    await client.close();

    vi.stubEnv('MONGODB_URI', TEST_URI);
    vi.stubEnv('TRUST_PROXY', undefined);
    const handler = await loadHandler();
    const body = { name: 'Sara', email: 'sara@example.com' };
    const from = (ip: string) =>
      request(handler).post('/api/visit-requests').set('X-Forwarded-For', ip).send(body);

    for (let i = 0; i < 5; i++) {
      expect((await from('203.0.113.1')).status).toBe(201);
    }
    expect((await from('203.0.113.1')).status).toBe(429);
    expect((await from('203.0.113.2')).status).toBe(201);
  });
});
