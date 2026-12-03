import { pino, type Logger } from 'pino';
import type { Env } from './env';

/** JSON logs in production, readable ones in development. */
export function createLogger(env: Pick<Env, 'NODE_ENV' | 'LOG_LEVEL'>): Logger {
  return pino({
    level: env.LOG_LEVEL,
    transport: env.NODE_ENV === 'development' ? { target: 'pino-pretty' } : undefined,
  });
}
