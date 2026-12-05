import { VisitRequest, type VisitRequestCreated } from '@gereh/shared';
import { Router } from 'express';
import type { Db } from 'mongodb';
import { visitRequests } from '../db';
import { HttpError } from '../middleware/errors';
import { perIpLimit } from '../middleware/rateLimit';

const HOUR_MS = 60 * 60 * 1000;

export function visitRequestsRouter(db: Db): Router {
  const router = Router();

  router.post(
    '/visit-requests',
    perIpLimit(db, { name: 'visit-requests', windowMs: HOUR_MS, limit: 5 }),
    async (req, res) => {
      const parsed = VisitRequest.safeParse(req.body);
      if (!parsed.success) {
        // The form checks the same rules first, so this is a request the page did not send.
        throw new HttpError(400, 'invalid_input', 'The visit request is invalid.');
      }
      const { insertedId } = await visitRequests(db).insertOne({
        ...parsed.data,
        createdAt: new Date(),
      });
      // Only the id: the request holds the visitor's name and email.
      req.log.info({ visitRequestId: insertedId.toHexString() }, 'visit request saved');
      const body: VisitRequestCreated = { id: insertedId.toHexString() };
      res.status(201).json(body);
    },
  );

  return router;
}
