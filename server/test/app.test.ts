import { ApiError, HealthResponse } from '@gereh/shared';
import type { Db, MongoClient } from 'mongodb';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { connectTestDb, testApp } from './helpers';

let client: MongoClient;
let db: Db;

beforeAll(async () => {
  ({ client, db } = await connectTestDb());
});

afterAll(async () => {
  await client.close();
});

describe('GET /api/health', () => {
  it('answers ok when the database answers', async () => {
    const res = await request(testApp(db)).get('/api/health');
    expect(res.status).toBe(200);
    expect(HealthResponse.parse(res.body)).toEqual({ ok: true });
  });

  it('answers 503 when the database does not', async () => {
    const downDb = {
      command: () => Promise.reject(new Error('connection refused')),
    } as unknown as Db;
    const res = await request(testApp(downDb)).get('/api/health');
    expect(res.status).toBe(503);
    expect(HealthResponse.parse(res.body)).toEqual({ ok: false });
  });

  it('sets security headers', async () => {
    const res = await request(testApp(db)).get('/api/health');
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['x-powered-by']).toBeUndefined();
  });
});

describe('errors', () => {
  it('answers unknown paths with the JSON 404', async () => {
    const res = await request(testApp(db)).get('/api/nothing');
    expect(res.status).toBe(404);
    expect(ApiError.parse(res.body).error.code).toBe('not_found');
  });

  it('answers bad JSON with invalid_input', async () => {
    const res = await request(testApp(db))
      .post('/api/health')
      .set('Content-Type', 'application/json')
      .send('{"not json');
    expect(res.status).toBe(400);
    expect(ApiError.parse(res.body).error.code).toBe('invalid_input');
  });

  it('answers a body over 10kb with invalid_input', async () => {
    const res = await request(testApp(db))
      .post('/api/health')
      .send({ text: 'x'.repeat(11 * 1024) });
    expect(res.status).toBe(413);
    expect(ApiError.parse(res.body).error.code).toBe('invalid_input');
  });
});
