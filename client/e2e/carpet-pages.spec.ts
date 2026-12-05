// The collection and carpet pages: the dye in the address, the magnifier, and the 404.
import { expect, test, type Page } from '@playwright/test';

const pressedSwatch = (page: Page) => page.locator('button[aria-pressed="true"]');
const largeCarpet = (page: Page) => page.getByRole('img', { name: 'Mahi carpet, Tabriz' });
const loupe = (page: Page) => page.locator('canvas.rounded-full');

/** Waits until the large carpet has been drawn and copied into the room. */
async function drawn(page: Page) {
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          (document.querySelector('canvas[aria-label$="4 by 5 meters"]') as HTMLCanvasElement)
            .width,
      ),
    )
    .toBeGreaterThan(300);
}

test('the collection links every carpet in every dye', async ({ page }) => {
  await page.goto('/collection');
  await expect(page).toHaveTitle('Gereh Collection');
  const links = page.locator('main a[href*="?dye="]');
  await expect(links).toHaveCount(16);
  await expect(page.getByRole('link', { name: 'Setareh in weld gold' })).toHaveAttribute(
    'href',
    '/carpets/heriz?dye=weld',
  );
  await expect(page.getByRole('link', { name: 'See Setareh' })).toHaveAttribute(
    'href',
    '/carpets/heriz',
  );
});

test('a carpet page has its title and description', async ({ page }) => {
  await page.goto('/carpets/heriz');
  await expect(page).toHaveTitle('Gereh Setareh');
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    'content',
    /^The medallion plan squared off into steps\./,
  );
  await expect(page.getByText('300 across, 450 down, 135,000 in all')).toBeVisible();
  const others = page.getByRole('navigation', { name: 'Other carpets' }).getByRole('link');
  await expect(others).toHaveText(['Mahi', 'The collection', 'Boteh']);
});

test('the dye comes from the address', async ({ page }) => {
  await page.goto('/carpets/mahi?dye=weld');
  await expect(pressedSwatch(page)).toHaveAccessibleName('weld gold');
  await expect(page.getByText('Dyed in weld gold')).toBeVisible();
});

test('an unknown dye shows the default dye', async ({ page }) => {
  await page.goto('/carpets/mahi?dye=nothing');
  await expect(pressedSwatch(page)).toHaveAccessibleName('indigo');
});

test('the dye from the address is painted at once, without the fade', async ({ page }) => {
  // Records, for every frame from the first, which swatch is pressed and whether its ring is
  // still fading in.
  await page.addInitScript(() => {
    const frames: string[] = [];
    (window as unknown as { frames_: string[] }).frames_ = frames;
    const sample = () => {
      const pressed = document.querySelector('button[aria-pressed="true"]');
      if (pressed) {
        const ring = getComputedStyle(pressed, '::before').transitionProperty;
        frames.push(`${pressed.getAttribute('aria-label')} ${ring}`);
      }
      if (frames.length < 120) requestAnimationFrame(sample);
    };
    requestAnimationFrame(sample);
  });
  await page.goto('/carpets/mahi?dye=weld');
  await expect(pressedSwatch(page)).toHaveAccessibleName('weld gold');
  const frames = await page.evaluate(() => (window as unknown as { frames_: string[] }).frames_);
  const firstWeld = frames.findIndex((f) => f.startsWith('weld gold'));
  expect(firstWeld).toBeGreaterThanOrEqual(0);
  // When weld first shows, the ring's transition is off.
  expect(frames[firstWeld]).toBe('weld gold none');
});

test('choosing a dye replaces the address, so Back leaves the carpet page', async ({ page }) => {
  await page.goto('/collection');
  await page.goto('/carpets/mahi');
  await drawn(page);
  await page.getByRole('button', { name: 'turquoise' }).click();
  await expect(page).toHaveURL(/\/carpets\/mahi\?dye=turquoise$/);
  await page.getByRole('button', { name: 'madder' }).click();
  await expect(page).toHaveURL(/\/carpets\/mahi\?dye=madder$/);
  await expect(pressedSwatch(page)).toHaveAccessibleName('madder');
  await page.goBack();
  await expect(page).toHaveURL(/\/collection$/);
});

test('the layout holds still while the dye changes, from the address or a swatch', async ({
  page,
}) => {
  // Record where the heading is on every frame, from the first one: a dye applied from the
  // address skips the fades for a frame or two, and nothing may move while it does.
  await page.addInitScript(() => {
    const seen = new Set<number>();
    (window as unknown as { headingX: Set<number> }).headingX = seen;
    const frame = () => {
      const h1 = document.querySelector('h1');
      if (h1) seen.add(Math.round(h1.getBoundingClientRect().x));
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  });
  const headingX = () =>
    page.evaluate(() => [...(window as unknown as { headingX: Set<number> }).headingX]);

  await page.goto('/carpets/toranj?dye=indigo');
  await expect(page.getByRole('button', { name: 'indigo', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  for (const dye of ['turquoise', 'weld gold', 'madder']) {
    await page.getByRole('button', { name: dye, exact: true }).click();
    // A choice fades: transitions are not left switched off.
    await expect(page.locator('div.contents').first()).not.toHaveClass(/no-transitions/);
  }
  await expect(page).toHaveURL(/dye=madder/);
  expect(await headingX()).toHaveLength(1);
});

test('the magnifier follows the mouse and hides when it leaves', async ({ page }) => {
  await page.goto('/carpets/mahi');
  await drawn(page);
  const box = (await largeCarpet(page).boundingBox())!;
  await expect(loupe(page)).toBeHidden();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await expect(loupe(page)).toBeVisible();
  await expect(loupe(page)).toHaveCSS('width', '190px');
  await page.mouse.move(box.x + box.width + 200, box.y + box.height / 2);
  await expect(loupe(page)).toBeHidden();
});

test.describe('on a touch screen', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 375, height: 800 } });

  test('a tap shows the magnifier', async ({ page }) => {
    await page.goto('/carpets/mahi');
    await drawn(page);
    const box = (await largeCarpet(page).boundingBox())!;
    const x = box.x + box.width / 2;
    const y = box.y + box.height / 3;
    // A finger held on the carpet, as in the demo: the magnifier shows while it touches.
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
    await expect(loupe(page)).toBeVisible();
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await expect(loupe(page)).toBeHidden();
  });
});

test('an unknown carpet is not found', async ({ page }) => {
  const response = await page.goto('/carpets/nothing');
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1, name: 'Not found' })).toBeVisible();
});
