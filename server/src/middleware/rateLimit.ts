import { rateLimit } from 'express-rate-limit';
import { HttpError } from './errors';

/** A per-IP limit that answers with the API's rate_limited error. */
export function perIpLimit({ windowMs, limit }: { windowMs: number; limit: number }) {
  return rateLimit({
    windowMs,
    limit,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    handler: (_req, _res, next) => {
      next(new HttpError(429, 'rate_limited', 'Too many requests. Please try again later.'));
    },
  });
}
