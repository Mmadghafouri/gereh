import { createApp } from './app';
import { connect, ensureIndexes } from './db';
import { loadEnv } from './env';
import { createLogger } from './log';

let env;
try {
  env = loadEnv();
} catch (error) {
  console.error((error as Error).message);
  process.exit(1);
}

const log = createLogger(env);
const { client, db } = await connect(env.MONGODB_URI);
await ensureIndexes(db);

const app = createApp({ db, log, trustProxy: env.TRUST_PROXY });
const server = app.listen(env.PORT, () => {
  log.info({ port: env.PORT }, 'server listening');
});

function shutDown(signal: string) {
  log.info({ signal }, 'shutting down');
  server.close(() => {
    void client.close().finally(() => process.exit(0));
  });
  // Don't wait forever on open connections.
  setTimeout(() => process.exit(1), 10_000).unref();
}
process.on('SIGINT', shutDown);
process.on('SIGTERM', shutDown);
