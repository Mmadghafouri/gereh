// How the home page's 3D scene loads: after the page, as its own file, which each scene's
// worker loads (or the page itself, where a worker cannot draw).
import { expect, test } from '@playwright/test';

/** A string every copy of Three.js carries, minified or not. */
const THREE_MARK = 'THREE.WebGLRenderer';

test('Three.js is not in the page, and loads afterwards as its own file', async ({
  page,
  request,
}) => {
  const html = await (await request.get('/')).text();
  const scripts = [...html.matchAll(/<script[^>]*\ssrc="([^"]+)"/g)].map((m) => m[1]!);
  expect(scripts.length).toBeGreaterThan(0);
  for (const src of scripts)
    expect(await (await request.get(src)).text()).not.toContain(THREE_MARK);

  const loaded = new Set<string>();
  page.on('response', async (response) => {
    // Files a worker loads are of type "other".
    if (
      ['script', 'other'].includes(response.request().resourceType()) &&
      response.url().endsWith('.js') &&
      (await response.text().catch(() => '')).includes(THREE_MARK)
    )
      loaded.add(response.url());
  });
  await page.goto('/');
  await expect.poll(() => loaded.size, { timeout: 30_000 }).toBe(1);
  expect(scripts).not.toContain(new URL([...loaded][0]!).pathname);
});
