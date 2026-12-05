/**
 * The site's own address, for share images, the sitemap and robots.txt. Read when Next.js builds:
 * set SITE_URL in production (F15). Locally it is the development server.
 */
export const siteUrl = new URL(process.env.SITE_URL ?? 'http://localhost:3000');
