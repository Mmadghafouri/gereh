import type { Options } from 'express-rate-limit';
import type { Db, MongoClient } from 'mongodb';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { ensureIndexes, rateLimits } from '../src/db';
import { MongoStore } from '../src/middleware/rateLimit';
import { connectTestDb } from './helpers';

let client: MongoClient;
let db: Db;

beforeAll(async () => {
  ({ client, db } = await connectTestDb());
  await rateLimits(db)
    .drop()
    .catch(() => undefined);
  await ensureIndexes(db);
});

beforeEach(async () => {
  await rateLimits(db).deleteMany({});
});

afterAll(async () => {
  await client.close();
});

const WINDOW_MS = 60_000;
const START = Date.UTC(2026, 11, 5, 12);

/** A store whose clock the test moves. */
function storeAt(clock: { now: number }, prefix = 'test:') {
  const store = new MongoStore(db, prefix, () => clock.now);
  store.init({ windowMs: WINDOW_MS } as Options);
  return store;
}

describe('MongoStore', () => {
  it('counts hits in one window and says when it ends', async () => {
    const clock = { now: START };
    const store = storeAt(clock);
    expect(await store.increment('1.2.3.4')).toEqual({
      totalHits: 1,
      resetTime: new Date(START + WINDOW_MS),
    });
    clock.now += 1000;
    expect(await store.increment('1.2.3.4')).toEqual({
      totalHits: 2,
      resetTime: new Date(START + WINDOW_MS),
    });
    expect(await store.get('1.2.3.4')).toEqual({
      totalHits: 2,
      resetTime: new Date(START + WINDOW_MS),
    });
  });

  it('starts again once the window is over, even before the entry is deleted', async () => {
    const clock = { now: START };
    const store = storeAt(clock);
    await store.increment('1.2.3.4');
    await store.increment('1.2.3.4');
    clock.now = START + WINDOW_MS;
    expect(await store.get('1.2.3.4')).toBeUndefined();
    expect(await store.increment('1.2.3.4')).toEqual({
      totalHits: 1,
      resetTime: new Date(START + 2 * WINDOW_MS),
    });
  });

  it('counts every hit when requests arrive at once', async () => {
    const store = storeAt({ now: START });
    await Promise.all(Array.from({ length: 20 }, () => store.increment('1.2.3.4')));
    expect((await store.get('1.2.3.4'))?.totalHits).toBe(20);
  });

  it('keeps visitors and limits apart', async () => {
    const clock = { now: START };
    await storeAt(clock).increment('1.2.3.4');
    expect(await storeAt(clock).get('5.6.7.8')).toBeUndefined();
    expect(await storeAt(clock, 'other:').get('1.2.3.4')).toBeUndefined();
  });

  it('takes a hit back and resets a visitor', async () => {
    const store = storeAt({ now: START });
    await store.increment('1.2.3.4');
    await store.increment('1.2.3.4');
    await store.decrement('1.2.3.4');
    expect((await store.get('1.2.3.4'))?.totalHits).toBe(1);
    await store.resetKey('1.2.3.4');
    expect(await store.get('1.2.3.4')).toBeUndefined();
  });

  it('has the database delete entries once their window is over', async () => {
    const indexes = await rateLimits(db).indexes();
    const ttl = indexes.find((index) => index.key.resetAt === 1);
    expect(ttl?.expireAfterSeconds).toBe(0);
  });
});
