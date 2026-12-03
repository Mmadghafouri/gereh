import { z } from 'zod';

/** Every error code the API returns. docs/PRD.md lists what each means. */
export const errorCodes = [
  'invalid_input',
  'unauthorized',
  'not_found',
  'rate_limited',
  'advisor_declined',
  'advisor_unavailable',
  'daily_limit',
  'internal',
] as const;
export const ErrorCode = z.enum(errorCodes);
export type ErrorCode = z.infer<typeof ErrorCode>;

/** The body of every error response. The message is safe to show a visitor. */
export const ApiError = z.object({
  error: z.object({
    code: ErrorCode,
    message: z.string(),
  }),
});
export type ApiError = z.infer<typeof ApiError>;

/** GET /api/health: 200 with ok true when the database answers, 503 with ok false otherwise. */
export const HealthResponse = z.object({ ok: z.boolean() });
export type HealthResponse = z.infer<typeof HealthResponse>;
