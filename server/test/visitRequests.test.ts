import { ApiError, VisitRequestCreated } from '@gereh/shared';
import { ObjectId, type Db, type MongoClient } from 'mongodb';
import { pino } from 'pino';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app';
import { ensureIndexes, rateLimits, VISIT_REQUEST_TTL_S, visitRequests } from '../src/db';
import { connectTestDb, testApp, testLog } from './helpers';

let client: MongoClient;
let db: Db;

beforeAll(async () => {
  ({ client, db } = await connectTestDb());
  await visitRequests(db)
    .drop()
    .catch(() => undefined);
  await ensureIndexes(db);
});

beforeEach(async () => {
  await visitRequests(db).deleteMany({});
  // Counts are kept in the database now, so each test starts with none.
  await rateLimits(db).deleteMany({});
});

afterAll(async () => {
  await client.close();
});

const valid = {
  name: ' Sara ',
  email: 'sara@example.com',
  carpetId: 'heriz',
  dyeId: 'indigo',
  when: 'Thursday afternoon',
  room: '4 by 5 meters',
  note: 'Two children, one dog.',
};

function send(body: unknown, app = testApp(db)) {
  return request(app)
    .post('/api/visit-requests')
    .send(body as object);
}

describe('POST /api/visit-requests', () => {
  it('saves a valid request and answers 201 with its id', async () => {
    const res = await send(valid);
    expect(res.status).toBe(201);
    const { id } = VisitRequestCreated.parse(res.body);

    const saved = await visitRequests(db).findOne({ _id: new ObjectId(id) });
    expect(saved).toMatchObject({ ...valid, name: 'Sara' });
    expect(saved?.createdAt).toBeInstanceOf(Date);
  });

  it('saves only a name and email, with the rest blank', async () => {
    const res = await send({ name: 'Ali', email: 'ali@example.com' });
    expect(res.status).toBe(201);
    const saved = await visitRequests(db).findOne({});
    expect(saved).toMatchObject({ carpetId: null, dyeId: null, when: '', room: '', note: '' });
  });

  it.each([
    ['no name', { ...valid, name: '  ' }],
    ['no email', { ...valid, email: undefined }],
    ['a bad email', { ...valid, email: 'sara-at-example' }],
    ['an unknown carpet', { ...valid, carpetId: 'kilim' }],
    ['an unknown dye', { ...valid, dyeId: 'saffron' }],
    ['a name over 80 characters', { ...valid, name: 'x'.repeat(81) }],
    ['a time over 120 characters', { ...valid, when: 'x'.repeat(121) }],
    ['a room over 120 characters', { ...valid, room: 'x'.repeat(121) }],
    ['a note over 500 characters', { ...valid, note: 'x'.repeat(501) }],
    ['a field of the wrong type', { ...valid, note: 42 }],
  ])('answers invalid_input for %s, and saves nothing', async (_, body) => {
    const res = await send(body);
    expect(res.status).toBe(400);
    expect(ApiError.parse(res.body).error.code).toBe('invalid_input');
    expect(await visitRequests(db).countDocuments()).toBe(0);
  });

  it('allows five requests an hour from one IP', async () => {
    const app = testApp(db);
    for (let i = 0; i < 5; i++) {
      expect((await send(valid, app)).status).toBe(201);
    }
    const res = await send(valid, app);
    expect(res.status).toBe(429);
    expect(ApiError.parse(res.body).error.code).toBe('rate_limited');
    expect(await visitRequests(db).countDocuments()).toBe(5);
  });

  it('counts across copies of the server, as on Vercel', async () => {
    for (let i = 0; i < 5; i++) {
      expect((await send(valid, testApp(db))).status).toBe(201);
    }
    expect((await send(valid, testApp(db))).status).toBe(429);
  });

  it('counts each visitor separately', async () => {
    // Behind one proxy, as in production, the IP comes from X-Forwarded-For.
    const app = createApp({ db, log: testLog, trustProxy: 1 });
    const from = (ip: string) =>
      request(app).post('/api/visit-requests').set('X-Forwarded-For', ip).send(valid);
    for (let i = 0; i < 5; i++) {
      expect((await from('203.0.113.1')).status).toBe(201);
    }
    expect((await from('203.0.113.1')).status).toBe(429);
    expect((await from('203.0.113.2')).status).toBe(201);
  });

  it('keeps the name and email out of the logs', async () => {
    const lines: string[] = [];
    const log = pino({ level: 'trace' }, { write: (line: string) => lines.push(line) });
    await send(valid, createApp({ db, log, trustProxy: 0 }));
    const logs = lines.join('\n');
    expect(logs).toContain('visit request saved');
    expect(logs).not.toContain('sara@example.com');
    expect(logs).not.toContain('Sara');
  });
});

describe('visitRequests indexes', () => {
  it('deletes each request 30 days after it was made', async () => {
    const indexes = await visitRequests(db).indexes();
    const ttl = indexes.find((index) => index.key.createdAt === 1);
    expect(ttl?.expireAfterSeconds).toBe(VISIT_REQUEST_TTL_S);
    expect(VISIT_REQUEST_TTL_S).toBe(2_592_000);
  });
});
