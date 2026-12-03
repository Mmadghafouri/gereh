import type { ApiError, ErrorCode } from '@gereh/shared';
import type { ErrorRequestHandler, RequestHandler } from 'express';

/** Throw this from a handler to send a specific status and error code. */
export class HttpError extends Error {
  constructor(
    readonly status: number,
    readonly code: ErrorCode,
    message: string,
  ) {
    super(message);
  }
}

function send(res: Parameters<RequestHandler>[1], status: number, body: ApiError) {
  res.status(status).json(body);
}

/** Any path no route answered. */
export const notFound: RequestHandler = (_req, res) => {
  send(res, 404, { error: { code: 'not_found', message: 'Not found.' } });
};

/** Turns every error into the API's error shape. Details and stacks go only to the log. */
export const errorHandler: ErrorRequestHandler = (err, req, res, next) => {
  if (res.headersSent) return next(err);

  if (err instanceof HttpError) {
    send(res, err.status, { error: { code: err.code, message: err.message } });
    return;
  }

  // Body parser errors: bad JSON (400) or a body over the size limit (413).
  const type = (err as { type?: string }).type;
  if (type === 'entity.parse.failed' || type === 'entity.too.large') {
    const status = type === 'entity.too.large' ? 413 : 400;
    send(res, status, {
      error: { code: 'invalid_input', message: 'The request body is invalid.' },
    });
    return;
  }

  req.log.error({ err }, 'unhandled error');
  send(res, 500, { error: { code: 'internal', message: 'Something went wrong.' } });
};
