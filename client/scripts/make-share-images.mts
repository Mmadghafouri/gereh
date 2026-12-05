// Draws the share images and icons from the scratch page dev/share, with the site's own fonts
// and loom code, and saves them into the app:
//   npm run dev                                              (or any build with dev pages)
//   npx tsx scripts/make-share-images.mts [base URL]          (in client/, default localhost:3000)
// Writes public/og/{page}.png at 1200 × 630, and the Toranj in madder as src/app/icon.png
// (32 px, the browser tab) and src/app/apple-icon.png (180 px, on the stone color).
// Run it again after changing a carpet, a page title or a lede.
import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium, type Page } from '@playwright/test';
import { SHARE_IMAGE, shareCardIds } from '../src/lib/share';

const base = process.argv[2] ?? 'http://localhost:3000';
const client = (path: string) => fileURLToPath(new URL(`../${path}`, import.meta.url));

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: SHARE_IMAGE });

async function openCard(id: string) {
  await page.goto(`${base}/dev/share/${id}`);
  // The canvas keeps its blank 300 × 150 until the drawing is put on it.
  await page.waitForFunction(() => {
    const canvas = document.querySelector('[data-drawn] canvas') as HTMLCanvasElement | null;
    return canvas !== null && canvas.height > canvas.width;
  });
  // The development badge of Next.js, when run against `next dev`.
  await page.addStyleTag({ content: 'nextjs-portal { display: none !important; }' });
  // Fonts load with the page; wait so the text is not drawn in a fallback face.
  await page.evaluate(() => document.fonts.ready);
}

/** The drawn carpet scaled into a square, centered, as a PNG. */
function icon(page: Page, size: number, background: string | null) {
  return page.evaluate(
    ([size, background]) => {
      const carpet = document.querySelector('[data-drawn] canvas') as HTMLCanvasElement;
      const out = document.createElement('canvas');
      out.width = out.height = size;
      const ctx = out.getContext('2d')!;
      if (background) {
        ctx.fillStyle = background;
        ctx.fillRect(0, 0, size, size);
      }
      // Leave a margin on the stone background; fill the height on a transparent one.
      const height = background ? size * 0.8 : size;
      const width = (height * carpet.width) / carpet.height;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(carpet, (size - width) / 2, (size - height) / 2, width, height);
      return out.toDataURL('image/png').slice('data:image/png;base64,'.length);
    },
    [size, background] as const,
  );
}

for (const id of shareCardIds) {
  await openCard(id);
  await page.locator('#share').screenshot({ path: client(`public/og/${id}.png`) });
  console.log(`public/og/${id}.png`);
}

await openCard('home');
const stone = await page.evaluate(() =>
  getComputedStyle(document.documentElement).getPropertyValue('--color-stone').trim(),
);
await writeFile(client('src/app/icon.png'), Buffer.from(await icon(page, 32, null), 'base64'));
await writeFile(
  client('src/app/apple-icon.png'),
  Buffer.from(await icon(page, 180, stone), 'base64'),
);
console.log('src/app/icon.png, src/app/apple-icon.png');

await browser.close();
