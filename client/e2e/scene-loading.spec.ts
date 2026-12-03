// How the home page's 3D scene loads: after the page, as its own file.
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

  const loaded: string[] = [];
  page.on('response', async (response) => {
    if (
      response.request().resourceType() === 'script' &&
      (await response.text()).includes(THREE_MARK)
    )
      loaded.push(response.url());
  });
  await page.goto('/');
  await expect.poll(() => loaded.length, { timeout: 30_000 }).toBe(1);
  expect(scripts).not.toContain(new URL(loaded[0]!).pathname);
});
