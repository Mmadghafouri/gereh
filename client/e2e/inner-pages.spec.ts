// The craft, towns, care and visit pages, checked against the demo's own pages in legacy/site.
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { expect, test, type Page } from '@playwright/test';

/** A page of the demo, opened from disk. Its script runs before DOMContentLoaded. */
async function openLegacy(page: Page, file: string) {
  const url = pathToFileURL(path.resolve(__dirname, '../../legacy/site', file)).href;
  await page.goto(url, { waitUntil: 'domcontentloaded' });
}

test.describe('craft', () => {
  const loomPixels = (page: Page) =>
    page.evaluate(() =>
      (
        document.querySelector('canvas[aria-label^="A carpet on the loom"]') as HTMLCanvasElement
      ).toDataURL(),
    );

  /** The loom after pressing the right arrow `steps` times on the slider. */
  async function weave(page: Page, steps: number) {
    const slider = page.getByRole('slider');
    await slider.focus();
    for (let i = 0; i < steps; i++) await slider.press('ArrowRight');
    return loomPixels(page);
  }

  test('the loom is drawn as the demo draws it, before and after the slider moves', async ({
    page,
  }) => {
    await openLegacy(page, 'craft.html');
    const oldStart = await loomPixels(page);
    const oldMoved = await weave(page, 40);

    // The carpet drawn on the page, as the demo draws it: a worker draws motif edges slightly
    // differently, and e2e/loom.spec.ts checks the worker's carpets against the demo's in a
    // worker. This test is about the loom drawn around the carpet.
    await page.route(/turbopack-worker/, (route) => route.abort());
    await page.goto('/craft');
    await expect(page.getByRole('slider')).toHaveAccessibleName(
      'Row 271 of 646, 116,530 knots tied',
    );
    await expect.poll(() => loomPixels(page)).toBe(oldStart);
    expect(await weave(page, 40)).toBe(oldMoved);
    await expect(page.getByText('Row 311 of 646, 133,730 knots tied')).toBeVisible();
  });

  test('the slider works with the keyboard to both ends', async ({ page }) => {
    await page.goto('/craft');
    const slider = page.getByRole('slider');
    await slider.focus();
    await slider.press('End');
    await expect(page.getByText('Row 646 of 646, 277,780 knots tied')).toBeVisible();
    await slider.press('Home');
    await expect(page.getByText('Row 0 of 646, 0 knots tied')).toBeVisible();
  });
});

test.describe('towns', () => {
  /** Every label, line and picture on the map, with where it sits. */
  const mapLayout = (page: Page) =>
    page.evaluate(() =>
      [
        ...document.querySelectorAll(
          'svg[viewBox="0 0 760 590"] :is(line, text, image, circle, polyline)',
        ),
      ].map((el) =>
        [
          el.tagName,
          el.textContent,
          ...['x', 'y', 'x1', 'y1', 'x2', 'y2', 'cx', 'cy', 'points', 'text-anchor'].map((a) =>
            el.getAttribute(a) === null ? '' : Number(el.getAttribute(a)) || el.getAttribute(a),
          ),
        ].join(' '),
      ),
    );

  test('the map places every town where the demo does, with the same distance', async ({
    page,
  }) => {
    await openLegacy(page, 'towns.html');
    const oldLayout = await mapLayout(page);
    const oldNote = await page.locator('#mapnote').textContent();

    await page.goto('/towns');
    expect((await mapLayout(page)).sort()).toEqual(oldLayout.sort());
    await expect(page.getByText(oldNote!)).toBeVisible();
    expect(oldNote).toContain('about 650 km');
    // Every carpet on the map is drawn.
    await expect(page.locator('svg image[href^="data:image/png"]')).toHaveCount(4);
  });
});

test.describe('care', () => {
  test('the spill table stacks on phones', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto('/care');
    await expect(page.getByRole('columnheader', { name: 'Spill' })).toBeHidden();
    const row = page.getByRole('row', { name: /Grease/ });
    expect(await row.evaluate((el) => getComputedStyle(el).display)).toBe('block');
  });
});

test.describe('visit', () => {
  const answers = [
    ['Your name', ' Sara '],
    ['A good day and time', 'Thursday afternoon'],
    ['Room size', '4 by 5 meters '],
    ['Anything else', 'Two children, one dog.'],
  ] as const;

  /** Fills the form one key at a time, choosing the carpet by its shown name. */
  async function fill(page: Page) {
    for (const [label, value] of answers) {
      await page.getByLabel(label).pressSequentially(value);
    }
    await page.getByLabel('Carpet').selectOption({ label: 'Setareh, Heriz' });
    return page.getByLabel('Your message').inputValue();
  }

  test('the message is the demo’s, character for character', async ({ page }) => {
    await openLegacy(page, 'visit.html');
    const oldBlank = await page.getByLabel('Your message').inputValue();
    const oldFilled = await fill(page);

    await page.goto('/visit');
    await expect(page.getByLabel('Your message')).toHaveValue(oldBlank);
    expect(await fill(page)).toBe(oldFilled);
  });

  test('the message follows each key typed', async ({ page }) => {
    await page.goto('/visit');
    const message = page.getByLabel('Your message');
    await page.getByLabel('Your name').pressSequentially('Al');
    await expect(message).toHaveValue(/Thank you,\nAl$/);
    await page.getByLabel('Your name').press('i');
    await expect(message).toHaveValue(/Thank you,\nAli$/);
  });

  test('copying puts the message on the clipboard', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('/visit');
    await page.getByLabel('Your name').fill('Ali');
    await page.getByRole('button', { name: 'Copy message' }).click();
    await expect(page.getByRole('status')).toHaveText(
      'Copied. Paste it into an email to the address on this page.',
    );
    // The system clipboard may store Windows line endings.
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(copied.replaceAll('\r\n', '\n')).toBe(
      await page.getByLabel('Your message').inputValue(),
    );
  });

  test('with copying blocked, the message is selected instead', async ({ page }) => {
    await page.addInitScript(() => {
      navigator.clipboard.writeText = () => Promise.reject(new Error('blocked'));
    });
    await page.goto('/visit');
    await page.getByRole('button', { name: 'Copy message' }).click();
    await expect(page.getByRole('status')).toHaveText('Select the text above and copy it.');
    const message = page.getByLabel('Your message');
    await expect(message).toBeFocused();
    expect(
      await message.evaluate(
        (el: HTMLTextAreaElement) => el.selectionEnd - el.selectionStart === el.value.length,
      ),
    ).toBe(true);
  });
});
