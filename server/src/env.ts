import { z } from 'zod';

const EnvSchema = z.object({
  // Defaults to production, so a host that sets nothing never loads dev-only pino-pretty.
  NODE_ENV: z.enum(['development', 'production', 'test']).default('production'),
  PORT: z.coerce.number().int().positive().default(4000),
  MONGODB_URI: z.string().min(1),
  // How many proxies sit in front of Express. See server/CLAUDE.md, Express. When unset, each
  // entry uses its own: 0 for index.ts, 1 for vercel.ts.
  TRUST_PROXY: z.coerce.number().int().min(0).optional(),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent']).default('info'),
});

export type Env = z.infer<typeof EnvSchema>;

/** Parses env variables, or throws an error naming every missing or invalid one. */
export function parseEnv(source: Record<string, string | undefined>): Env {
  const result = EnvSchema.safeParse(source);
  if (result.success) return result.data;
  const problems = result.error.issues.map((issue) => {
    const name = issue.path.join('.');
    return source[name] === undefined || source[name] === ''
      ? `${name} is required`
      : `${name} is invalid: ${issue.message}`;
  });
  throw new Error(`Bad server environment: ${problems.join('; ')}`);
}

/** Loads server/.env when there is one (development), then parses process.env. */
export function loadEnv(): Env {
  try {
    process.loadEnvFile();
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
  }
  return parseEnv(process.env);
}
