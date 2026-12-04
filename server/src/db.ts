import type { VisitRequest } from '@gereh/shared';
import { MongoClient, type Collection, type Db, type ObjectId } from 'mongodb';

/** A visitor's request for a viewing. docs/PRD.md, Data. */
export interface VisitRequestDoc extends VisitRequest {
  _id?: ObjectId;
  createdAt: Date;
}

export function visitRequests(db: Db): Collection<VisitRequestDoc> {
  return db.collection<VisitRequestDoc>('visitRequests');
}

/** One client for the whole process. Operations fail after 3 seconds when MongoDB is down. */
export async function connect(uri: string): Promise<{ client: MongoClient; db: Db }> {
  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 3000 });
  await client.connect();
  return { client, db: client.db() };
}

/** Visit requests hold personal data, and this is a demo: they are deleted after 30 days. */
export const VISIT_REQUEST_TTL_S = 30 * 24 * 60 * 60;

/** Creates every index the app relies on. */
export async function ensureIndexes(db: Db): Promise<void> {
  await visitRequests(db).createIndex(
    { createdAt: 1 },
    { expireAfterSeconds: VISIT_REQUEST_TTL_S },
  );
}
