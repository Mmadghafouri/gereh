import {
  rateLimit,
  type ClientRateLimitInfo,
  type IncrementResponse,
  type Options,
  type Store,
} from 'express-rate-limit';
import type { Collection, Db } from 'mongodb';
import { rateLimits, type RateLimitDoc } from '../db';
import { HttpError } from './errors';

/**
 * Keeps request counts in MongoDB. On Vercel several copies of the server can run at once and each
 * forgets its memory when it stops, so counts kept in memory would let a visitor past the limit.
 */
export class MongoStore implements Store {
  private windowMs = 0;

  constructor(
    private readonly db: Db,
    /** Keeps the counts of different limits apart. */
    readonly prefix: string,
    private readonly now: () => number = Date.now,
  ) {}

  private get collection(): Collection<RateLimitDoc> {
    return rateLimits(this.db);
  }

  init(options: Options): void {
    this.windowMs = options.windowMs;
  }

  async get(key: string): Promise<ClientRateLimitInfo | undefined> {
    const doc = await this.collection.findOne({ _id: this.prefix + key });
    if (!doc || doc.resetAt.getTime() <= this.now()) return undefined;
    return { totalHits: doc.hits, resetTime: doc.resetAt };
  }

  /** Adds one hit in a single atomic update, starting a new window when the old one is over. */
  async increment(key: string): Promise<IncrementResponse> {
    const now = new Date(this.now());
    // Both fields read the stored entry, and a new entry has no resetAt, so it starts a window.
    const inWindow = { $gt: ['$resetAt', now] };
    const doc = await this.collection.findOneAndUpdate(
      { _id: this.prefix + key },
      [
        {
          $set: {
            hits: { $cond: [inWindow, { $add: ['$hits', 1] }, 1] },
            resetAt: {
              $cond: [inWindow, '$resetAt', new Date(now.getTime() + this.windowMs)],
            },
          },
        },
      ],
      { upsert: true, returnDocument: 'after' },
    );
    if (!doc) throw new Error('rate limit update returned no entry');
    return { totalHits: doc.hits, resetTime: doc.resetAt };
  }

  async decrement(key: string): Promise<void> {
    await this.collection.updateOne(
      { _id: this.prefix + key, hits: { $gt: 0 } },
      { $inc: { hits: -1 } },
    );
  }

  async resetKey(key: string): Promise<void> {
    await this.collection.deleteOne({ _id: this.prefix + key });
  }
}

/** A per-IP limit, counted in MongoDB, that answers with the API's rate_limited error. */
export function perIpLimit(
  db: Db,
  { name, windowMs, limit }: { name: string; windowMs: number; limit: number },
) {
  return rateLimit({
    windowMs,
    limit,
    store: new MongoStore(db, `${name}:`),
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    handler: (_req, _res, next) => {
      next(new HttpError(429, 'rate_limited', 'Too many requests. Please try again later.'));
    },
  });
}
