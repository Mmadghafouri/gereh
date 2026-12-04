import type { NextConfig } from 'next';

// Read when Next.js builds, so a change needs a rebuild.
const apiUrl = process.env.API_URL ?? 'http://localhost:4000';

const nextConfig: NextConfig = {
  transpilePackages: ['@gereh/shared'],
  // Hooks the end-to-end tests read, such as the 3D scene's next frame: only in the build they
  // run against (GEREH_DEV_PAGES=1, set by playwright.config.ts), never in the real site.
  env: { GEREH_TEST_HOOKS: process.env.GEREH_DEV_PAGES === '1' ? '1' : '' },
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
