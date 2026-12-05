import type { NextConfig } from 'next';

// Read when Next.js builds, so a change needs a rebuild.
const apiUrl = process.env.API_URL ?? 'http://localhost:4000';
const isDev = process.env.NODE_ENV === 'development';
const isHttps = (process.env.SITE_URL ?? '').startsWith('https:');

// Everything the site loads comes from itself: scripts, styles, fonts (next/font serves them),
// images, workers and /api. The policy is the one Next.js documents without nonces, because
// nonces would make every page render on each request instead of being built once.
// 'unsafe-inline' is for the inline scripts and styles Next.js writes into each page.
// 'unsafe-eval' only in development, where React uses eval for its error stacks.
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' blob: data:",
  "font-src 'self'",
  "connect-src 'self'",
  "worker-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  // Only on the live https site: the local builds and the tests run on plain http.
  ...(isHttps ? ['upgrade-insecure-requests'] : []),
].join('; ');

const nextConfig: NextConfig = {
  transpilePackages: ['@gereh/shared'],
  // Hooks the end-to-end tests read, such as the 3D scene's next frame: only in the build they
  // run against (GEREH_DEV_PAGES=1, set by playwright.config.ts), never in the real site.
  env: { GEREH_TEST_HOOKS: process.env.GEREH_DEV_PAGES === '1' ? '1' : '' },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [{ key: 'Content-Security-Policy', value: contentSecurityPolicy }],
      },
    ];
  },
  // The browser calls /api on this site; Next.js forwards it to the Express server.
  async rewrites() {
    return [{ source: '/api/:path*', destination: `${apiUrl}/api/:path*` }];
  },
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
};

export default nextConfig;
