import type { HealthResponse } from '@gereh/shared';
import { Router } from 'express';
import type { Db } from 'mongodb';

export function healthRouter(db: Db): Router {
  const router = Router();

  router.get('/health', async (req, res) => {
    let body: HealthResponse;
    try {
      await db.command({ ping: 1 });
      body = { ok: true };
    } catch (err) {
      req.log.warn({ err }, 'database did not answer the health check');
      res.status(503);
      body = { ok: false };
    }
    res.json(body);
  });

  return router;
}
