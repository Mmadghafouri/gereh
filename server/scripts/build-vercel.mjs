// Builds the server for Vercel in the Build Output API format (https://vercel.com/docs/build-output-api):
// one Node function that takes every request. Vercel runs this as the server project's build
// command and deploys .vercel/output as it is, so nothing depends on Vercel guessing an entry file.
import { mkdir, rm, writeFile } from 'node:fs/promises';
import { build } from 'tsup';

const output = '.vercel/output';
const func = `${output}/functions/index.func`;

await rm(output, { recursive: true, force: true });

await build({
  // Only these options: the tsup.config.ts beside this builds dist/ for `npm start`.
  config: false,
  entry: { index: 'src/vercel.ts' },
  outDir: func,
  // CommonJS, because express and mongodb are CommonJS and an ESM bundle of them breaks on `require`.
  format: ['cjs'],
  // The handler itself as module.exports, with .default kept, so it works however it is loaded.
  footer: {
    js: 'module.exports = Object.assign(module.exports.default, { default: module.exports.default });',
  },
  outExtension: () => ({ js: '.js' }),
  platform: 'node',
  target: 'node24',
  sourcemap: true,
  clean: true,
  // Everything goes in one file: the function has no node_modules of its own.
  noExternal: [/.*/],
  // Optional mongodb features the driver loads only when configured. None are used here.
  external: [
    'kerberos',
    '@mongodb-js/zstd',
    '@aws-sdk/credential-providers',
    'gcp-metadata',
    'snappy',
    'socks',
    'aws4',
    'mongodb-client-encryption',
  ],
});

const json = (value) => JSON.stringify(value, null, 2) + '\n';

// The server's package.json says "type": "module", so mark the bundle as CommonJS.
await writeFile(`${func}/package.json`, json({ type: 'commonjs' }));
await writeFile(
  `${func}/.vc-config.json`,
  json({
    runtime: 'nodejs24.x',
    handler: 'index.js',
    launcherType: 'Nodejs',
    shouldAddSourcemapSupport: true,
  }),
);
await mkdir(output, { recursive: true });
await writeFile(
  `${output}/config.json`,
  json({
    version: 3,
    routes: [{ src: '/(.*)', dest: '/index' }],
    // Atlas pauses a free cluster after 30 days with no connections; this weekly check connects.
    crons: [{ path: '/api/health', schedule: '0 9 * * 1' }],
  }),
);

console.log(`Built ${func}`);
