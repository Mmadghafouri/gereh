import { MongoClient, type Db } from 'mongodb';
import { pino } from 'pino';
import { createApp } from '../src/app';

export const testLog = pino({ level: 'silent' });

const TEST_URI = process.env.MONGODB_TEST_URI ?? 'mongodb://127.0.0.1:27017/gereh_test';

/** Connects to gereh_test. Tests may drop this database and no other. */
export async function connectTestDb(): Promise<{ client: MongoClient; db: Db }> {
  const client = new MongoClient(TEST_URI, { serverSelectionTimeoutMS: 3000 });
  await client.connect();
  const db = client.db();
  if (db.databaseName !== 'gereh_test') {
    await client.close();
    throw new Error(`Tests must use gereh_test, not ${db.databaseName}`);
  }
  return { client, db };
}

export function testApp(db: Db) {
  return createApp({ db, log: testLog, trustProxy: 0 });
}
