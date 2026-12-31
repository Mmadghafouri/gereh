// The home page in a browser without WebGL: a drawn carpet stands in for the 3D scene.
import { homePage } from '@gereh/shared';
import { expect, test } from '@playwright/test';

// These switches turn WebGL off for the page only: a worker can still draw. So the scene's
// worker is kept from loading too, which also checks that a scene whose worker fails is
// started again on the page, before the drawn carpet takes over.
test.use({ launchOptions: { args: ['--disable-webgl', '--disable-3d-apis'] } });

test('a drawn carpet stands in for the scene, the views are hidden, and the rest works', async ({
  page,
}) => {
  await page.route(/turbopack-worker/, (route) => route.abort());
  await page.goto('/');
  const carpet = page.getByRole('img', { name: homePage.en.scenes.flat });
  await expect(carpet).toBeVisible();
  await expect(page.getByRole('group', { name: homePage.en.viewsLabel })).toBeHidden();
  await expect(page.locator('#top canvas')).toHaveCount(1);

  // The drawn carpet follows the dye and the rail.
  const before = await carpet.evaluate((c: HTMLCanvasElement) => c.toDataURL());
  await page.getByRole('button', { name: 'indigo', exact: true }).click();
  await expect
    .poll(() => carpet.evaluate((c: HTMLCanvasElement) => c.toDataURL()))
    .not.toBe(before);
  await page.getByRole('button', { name: /^Boteh/ }).click();
  await expect(page.getByRole('button', { name: 'weld gold' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await expect(carpet).toHaveCSS('aspect-ratio', /^\d+ \/ \d+$/);
});
