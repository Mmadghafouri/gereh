import { randomUUID } from 'node:crypto';
import express, { type Express } from 'express';
import helmet from 'helmet';
import type { Db } from 'mongodb';
import type { Logger } from 'pino';
import { pinoHttp } from 'pino-http';
import { errorHandler, notFound } from './middleware/errors';
import { healthRouter } from './routes/health';
import { visitRequestsRouter } from './routes/visitRequests';

export interface AppDeps {
  db: Db;
  log: Logger;
  /** Number of proxies in front of Express, for `trust proxy`. */
  trustProxy: number;
}

/** Builds the Express app from its dependencies, so tests can pass their own. */
export function createApp({ db, log, trustProxy }: AppDeps): Express {
  const app = express();
  app.set('trust proxy', trustProxy);
  app.disable('x-powered-by');

  app.use(helmet());
  app.use(
    pinoHttp({
      logger: log,
      genReqId: () => randomUUID(),
      // Only method and path: headers can hold the admin token, and bodies can hold emails.
      serializers: {
        req: (req: { id: string; method: string; url: string }) => ({
          id: req.id,
          method: req.method,
          url: req.url,
        }),
        res: (res: { statusCode: number }) => ({ statusCode: res.statusCode }),
      },
      customLogLevel: (_req, res, err) =>
        err || res.statusCode >= 500 ? 'error' : res.statusCode >= 400 ? 'warn' : 'info',
    }),
  );
  app.use(express.json({ limit: '10kb' }));

  // TEMPORARY (F15): shows how a request reaches Express through Vercel, to measure TRUST_PROXY.
  // Only forwarding headers, never the others: Vercel adds tokens to some. Removed after F15.
  app.get('/api/debug/forwarded', (req, res) => {
    const header = (name: string) => req.get(name) ?? null;
    res.set('Cache-Control', 'no-store').json({
      ip: req.ip,
      ips: req.ips,
      remoteAddress: req.socket.remoteAddress ?? null,
      xForwardedFor: header('x-forwarded-for'),
      xRealIp: header('x-real-ip'),
      xVercelForwardedFor: header('x-vercel-forwarded-for'),
      forwarded: header('forwarded'),
    });
  });

  app.use('/api', healthRouter(db));
  app.use('/api', visitRequestsRouter(db));

  app.use(notFound);
  app.use(errorHandler);
  return app;
}
