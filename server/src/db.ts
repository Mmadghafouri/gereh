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

/** One visitor's request count for one rate limit. The _id is the limit's name and the visitor's IP. */
export interface RateLimitDoc {
  _id: string;
  hits: number;
  /** When the count starts again. The TTL index deletes the entry soon after. */
  resetAt: Date;
}

export function rateLimits(db: Db): Collection<RateLimitDoc> {
  return db.collection<RateLimitDoc>('rateLimits');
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
  // Expired counts are ignored when read, so the TTL monitor's delay does not matter.
  await rateLimits(db).createIndex({ resetAt: 1 }, { expireAfterSeconds: 0 });
}
