// The home page outside the 3D scene, checked against the demo's own home page in legacy/site.
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { dyes } from '@gereh/shared';
import { expect, test, type Page } from '@playwright/test';
import {
  accessibilityProblems,
  LATIN_ALLOWED,
  latinWords,
  sidewaysOverflow,
  watchConsole,
  WIDTHS,
} from './quality';

const LEGACY_HOME = pathToFileURL(path.resolve(__dirname, '../../legacy/site/index.html')).href;

/** The loom canvas's pixels once the next frame has been drawn. */
async function loomPixels(page: Page) {
  return page.evaluate(
    () =>
      new Promise<string>((resolve) =>
        requestAnimationFrame(() =>
          requestAnimationFrame(() =>
            resolve((document.querySelector('#loom canvas') as HTMLCanvasElement).toDataURL()),
          ),
        ),
      ),
  );
}

/** Whether the loom shows the carpet yet: its bottom center is no longer the warp color. */
function carpetShown(page: Page) {
  return page.evaluate(() => {
    const c = document.querySelector('#loom canvas') as HTMLCanvasElement;
    // Read from a copy: reading the loom canvas itself would move it off the GPU and
    // change how it draws from then on.
    const copy = document.createElement('canvas').getContext('2d')!;
    copy.drawImage(c, c.width / 2, c.height - 4, 1, 1, 0, 0, 1, 1);
    const [r] = copy.getImageData(0, 0, 1, 1).data;
    return r !== 0xd8;
  });
}

/**
 * The demo's loom, once it has drawn the carpet the scroll brought near. Its fonts come from
 * Google and change the text's height, which sets how high the carpet rises: wait for them too.
 */
async function settledLegacyLoom(page: Page) {
  await page.evaluate(() => document.fonts.ready);
  await expect.poll(() => carpetShown(page), DRAWN).toBe(true);
  return loomPixels(page);
}

/** Scrolls so that `share` of the loom section has passed, without smooth scrolling. */
async function scrollLoom(page: Page, share: number) {
  await page.evaluate((share) => {
    document.documentElement.style.scrollBehavior = 'auto';
    const loom = document.getElementById('loom')!;
    scrollTo(0, loom.offsetTop + (loom.offsetHeight - innerHeight) * share);
  }, share);
}

const SHARES = [0, 0.3, 0.7, 1];

/** Drawing the 860-knot carpet can take seconds while other tests share the processor. */
const DRAWN = { timeout: 15_000 };

test.describe('the loom section', () => {
  test.use({ viewport: { width: 1280, height: 900 } });
  // The carpet drawn on the page, as the demo draws it: a worker draws motif edges slightly
  // differently, and e2e/loom.spec.ts checks the worker's carpets against the demo's in a
  // worker. These tests are about the loom drawn around the carpet.
  test.beforeEach(async ({ page }) => {
    await page.route(/turbopack-worker/, (route) => route.abort());
  });

  test('weaves the carpet as the demo does, in every dye', async ({ page }) => {
    // The demo's own scene is left out: the test needs only its loom.
    await page.route(/three\.min\.js/, (route) => route.abort());
    await page.goto(LEGACY_HOME, { waitUntil: 'domcontentloaded' });
    const old: string[] = [];
    for (const dye of dyes.en) {
      await page.getByRole('button', { name: dye.name, exact: true }).click();
      for (const share of SHARES) {
        await scrollLoom(page, share);
        old.push(await settledLegacyLoom(page));
      }
    }

    await page.goto('/');
    let i = 0;
    for (const dye of dyes.en) {
      await page.getByRole('button', { name: dye.name, exact: true }).click();
      for (const share of SHARES) {
        await scrollLoom(page, share);
        // The carpet is drawn through the queue, a moment after the section comes near.
        await expect
          .poll(() => loomPixels(page), { ...DRAWN, message: `${dye.id} at ${share}` })
          .toBe(old[i++]);
      }
    }
  });

  test('with reduced motion, is not sticky and shows the carpet fully woven', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.route(/three\.min\.js/, (route) => route.abort());
    await page.goto(LEGACY_HOME, { waitUntil: 'domcontentloaded' });
    await scrollLoom(page, 0);
    const old = await settledLegacyLoom(page);

    await page.goto('/');
    const sticky = page.locator('#loom > div');
    await expect(sticky).toHaveCSS('position', 'relative');
    const section = await page.locator('#loom').boundingBox();
    expect(section!.height).toBeLessThan(1000);
    await scrollLoom(page, 0);
    await expect.poll(() => loomPixels(page), DRAWN).toBe(old);
  });
});

test.describe('the rail', () => {
  test('choosing a carpet sets its dye and the scene view, and scrolls up', async ({ page }) => {
    await page.goto('/');
    const views = page.getByRole('group', { name: 'View' });
    await page.getByRole('button', { name: 'turquoise', exact: true }).click();
    await views.getByRole('button', { name: 'The room' }).click();
    await views.getByRole('button', { name: 'The weave' }).click();

    await page.getByRole('button', { name: /^Boteh/ }).click();
    await expect(page.getByRole('button', { name: 'weld gold' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await expect(page.getByText('Dyed in weld gold')).toBeVisible();
    // Back to the open scene's own view: the room, not the yard.
    await expect(views.getByRole('button', { name: 'The room' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  });

  test('each carpet is named with its town and size', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#carpets button')).toHaveText([
      'ToranjKashan, 3.0 × 2.0 m',
      'MahiTabriz, 2.4 × 1.6 m',
      'SetarehHeriz, 2.1 × 1.4 m',
      'BotehQom, 1.5 × 1.0 m',
    ]);
  });
});

test.describe('the header', () => {
  test('phones get More instead of the four pages', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto('/');
    const nav = page.getByRole('navigation', { name: 'Main' });
    await expect(nav.getByRole('link', { name: 'More' })).toBeVisible();
    await expect(nav.getByRole('link', { name: 'Collection' })).toBeHidden();

    await page.setViewportSize({ width: 1280, height: 800 });
    await expect(nav.getByRole('link', { name: 'More' })).toBeHidden();
    await expect(nav.getByRole('link', { name: 'Collection' })).toBeVisible();
  });
});

for (const viewport of WIDTHS) {
  test.describe(`the whole home page at ${viewport.width}px`, () => {
    test.use({ viewport });

    test('loads cleanly, fits the width and passes axe', async ({ page }) => {
      const messages = watchConsole(page);
      await page.goto('/');
      await page.waitForLoadState('networkidle');
      expect(await accessibilityProblems(page)).toEqual([]);
      expect(await sidewaysOverflow(page)).toBe(0);
      expect(messages).toEqual([]);
    });

    test('in Persian, is right to left, loads cleanly, fits the width and passes axe', async ({
      page,
    }) => {
      const messages = watchConsole(page);
      await page.goto('/fa');
      await page.waitForLoadState('networkidle');
      await expect(page.locator('html')).toHaveAttribute('lang', 'fa');
      await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
      expect(await latinWords(page, LATIN_ALLOWED)).toEqual([]);
      expect(await accessibilityProblems(page)).toEqual([]);
      expect(await sidewaysOverflow(page)).toBe(0);
      expect(messages).toEqual([]);
    });
  });
}

test('the home page switches to Persian and back', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'فا', exact: true }).click();
  await expect(page).toHaveURL('/fa');
  await page.getByRole('link', { name: 'EN', exact: true }).click();
  await expect(page).toHaveURL('/');
});
