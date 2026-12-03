import { defineConfig, devices } from '@playwright/test';

const PORT = 3100;

/** End-to-end tests, run against a production build: `npm run test:e2e -w @gereh/client`. */
export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: { baseURL: `http://localhost:${PORT}` },
  // Chromium only: the pixel test compares old and new code in the same engine.
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
      testIgnore: 'performance.spec.ts',
    },
    // Timing tests run last and alone, so other tests running at once can't slow them down.
    {
      name: 'performance',
      use: { ...devices['Desktop Chrome'] },
      testMatch: 'performance.spec.ts',
      dependencies: ['chromium'],
    },
  ],
  webServer: {
    command: `npx next build && npx next start -p ${PORT}`,
    url: `http://localhost:${PORT}`,
    // The scratch pages under /dev exist in this build only.
    env: { GEREH_DEV_PAGES: '1' },
    reuseExistingServer: !process.env.CI,
    timeout: 300_000,
  },
});
