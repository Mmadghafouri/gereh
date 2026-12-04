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
  }

  /** Answers the visit request route, so these tests need no server. */
  async function answerSending(page: Page, answer: 'saved' | 'down') {
    const sent: unknown[] = [];
    await page.route('**/api/visit-requests', async (route) => {
      sent.push(route.request().postDataJSON());
      if (answer === 'down') return route.abort('connectionrefused');
      return route.fulfill({ status: 201, json: { id: '6750a1b2c3d4e5f6a7b8c9d0' } });
    });
    return sent;
  }

  test('sending saves the request and thanks the visitor', async ({ page }) => {
    const sent = await answerSending(page, 'saved');
    await page.goto('/visit');
    await fill(page);
    await page.getByLabel('Email').fill('sara@example.com');
    await page.getByLabel('Dye').selectOption({ label: 'weld gold' });
    await page.getByRole('button', { name: 'Send request' }).click();

    const thanks = page.getByText(
      'Thank you, Sara. We will write to sara@example.com to arrange a viewing.',
    );
    await expect(thanks).toBeFocused();
    expect(sent).toEqual([
      {
        name: 'Sara',
        email: 'sara@example.com',
        carpetId: 'heriz',
        dyeId: 'weld',
        when: 'Thursday afternoon',
        room: '4 by 5 meters',
        note: 'Two children, one dog.',
      },
    ]);

    await page.getByRole('button', { name: 'Send another' }).click();
    await expect(page.getByLabel('Your name')).toHaveValue('');
  });

  test('a missing name and a bad email show beside their fields, and nothing is sent', async ({
    page,
  }) => {
    const sent = await answerSending(page, 'saved');
    await page.goto('/visit');
    await page.getByLabel('Email').fill('sara-at-example');
    await page.getByRole('button', { name: 'Send request' }).click();

    const name = page.getByLabel('Your name');
    await expect(name).toBeFocused();
    await expect(name).toHaveAttribute('aria-invalid', 'true');
    await expect(name).toHaveAccessibleDescription('Please write your name.');
    await expect(page.getByLabel('Email')).toHaveAccessibleDescription(
      'Please write a valid email address.',
    );
    expect(sent).toEqual([]);
  });

  test('the carpet and dye in the address fill the form', async ({ page }) => {
    await page.goto('/visit?carpet=mahi&dye=turquoise');
    await expect(page.getByLabel('Carpet')).toHaveValue('mahi');
    await expect(page.getByLabel('Dye')).toHaveValue('turquoise');
  });

  test('unknown ids in the address are ignored', async ({ page }) => {
    await page.goto('/visit?carpet=kilim&dye=saffron');
    await expect(page.getByLabel('Carpet')).toHaveValue('');
    await expect(page.getByLabel('Dye')).toHaveValue('');
  });

  test('when sending fails, the message to copy is the demo’s, character for character', async ({
    page,
  }) => {
    await openLegacy(page, 'visit.html');
    await fill(page);
    const oldMessage = await page.getByLabel('Your message').inputValue();

    await answerSending(page, 'down');
    await page.goto('/visit');
    await expect(page.getByLabel('Your message')).toHaveCount(0);
    await fill(page);
    await page.getByLabel('Email').fill('sara@example.com');
    await page.getByRole('button', { name: 'Send request' }).click();

    await expect(page.getByRole('status')).toHaveText(
      'Your request could not be sent. Copy the message below and send it to the address above.',
    );
    await expect(page.getByLabel('Your message')).toHaveValue(oldMessage);
  });

  test('when sending fails, copying puts the message on the clipboard', async ({
    page,
    context,
  }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await answerSending(page, 'down');
    await page.goto('/visit');
    await page.getByLabel('Your name').fill('Ali');
    await page.getByLabel('Email').fill('ali@example.com');
    await page.getByRole('button', { name: 'Send request' }).click();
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

  test('when sending fails and copying is blocked, the message is selected instead', async ({
    page,
  }) => {
    await page.addInitScript(() => {
      navigator.clipboard.writeText = () => Promise.reject(new Error('blocked'));
    });
    await answerSending(page, 'down');
    await page.goto('/visit');
    await page.getByLabel('Your name').fill('Ali');
    await page.getByLabel('Email').fill('ali@example.com');
    await page.getByRole('button', { name: 'Send request' }).click();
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
