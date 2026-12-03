import { notFound } from 'next/navigation';

/**
 * Scratch pages exist in development and in the production build Playwright tests against
 * (GEREH_DEV_PAGES=1, set only by playwright.config.ts). Anywhere else they are not found.
 */
export function devPagesOnly() {
  if (process.env.NODE_ENV === 'production' && process.env.GEREH_DEV_PAGES !== '1') notFound();
}
