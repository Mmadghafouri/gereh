import type { IncomingMessage, ServerResponse } from 'node:http';
import type { ApiError } from '@gereh/shared';
import type { Express } from 'express';
import { createApp } from './app';
import { connect, ensureIndexes } from './db';
import { loadEnv } from './env';
import { createLogger } from './log';

// The entry for Vercel, where the server runs as a function instead of listening on a port.
// index.ts stays the entry for development and `npm start`.

/**
 * Vercel writes the visitor's address into X-Forwarded-For as one entry and drops whatever the
 * visitor sent, while the socket address is always 127.0.0.1 (measured in F15). So the Vercel
 * entry trusts that one entry, unless TRUST_PROXY says otherwise.
 */
export const VERCEL_TRUST_PROXY = 1;

let ready: Promise<Express> | undefined;

/** Connects once per function instance. Later requests on the same instance reuse the app. */
async function start(): Promise<Express> {
  const env = loadEnv();
  const log = createLogger(env);
  const { db } = await connect(env.MONGODB_URI);
  await ensureIndexes(db);
  return createApp({ db, log, trustProxy: env.TRUST_PROXY ?? VERCEL_TRUST_PROXY });
}

export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
  ready ??= start().catch((error: unknown) => {
    // Let the next request try again instead of keeping a failed start.
    ready = undefined;
    throw error;
  });
  let app: Express;
  try {
    app = await ready;
  } catch (error) {
    console.error('server failed to start:', (error as Error).message);
    res.statusCode = 503;
    res.setHeader('Content-Type', 'application/json');
    const body: ApiError = { error: { code: 'internal', message: 'Something went wrong.' } };
    res.end(JSON.stringify(body));
    return;
  }
  app(req, res);
}
