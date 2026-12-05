// Every page but home (see home.spec.ts): it loads without console errors and passes axe, at a
// phone's width and a laptop's. Then the path from a carpet page to a sent visit request.
import { carpetIds } from '@gereh/shared';
import { expect, test } from '@playwright/test';
import { accessibilityProblems, sidewaysOverflow, watchConsole, WIDTHS } from './quality';

const PAGES = [
  '/collection',
  '/craft',
  '/towns',
  '/care',
  '/visit',
  ...carpetIds.map((id) => `/carpets/${id}`),
];

for (const viewport of WIDTHS) {
  test.describe(`at ${viewport.width}px`, () => {
    test.use({ viewport });

    for (const path of PAGES) {
      test(`${path} loads cleanly, fits the width and passes axe`, async ({ page }) => {
        const messages = watchConsole(page);
        await page.goto(path);
        await page.waitForLoadState('networkidle');
        expect(await accessibilityProblems(page)).toEqual([]);
        expect(await sidewaysOverflow(page)).toBe(0);
        expect(messages).toEqual([]);
      });
    }

    test('an unknown address answers 404 with the site’s page, and passes axe', async ({
      page,
    }) => {
      const messages = watchConsole(page);
      const response = await page.goto('/carpets/kilim');
      expect(response?.status()).toBe(404);
      await expect(page.getByRole('heading', { level: 1, name: 'Not found' })).toBeVisible();
      await expect(page.getByRole('link', { name: 'See the collection' })).toHaveAttribute(
        'href',
        '/collection',
      );
      expect(await accessibilityProblems(page)).toEqual([]);
      // The browser reports the 404 itself as a failed resource.
      expect(messages.filter((m) => !m.includes('404'))).toEqual([]);
    });
  });
}

test('every page sends a content security policy that allows only the site itself', async ({
  request,
}) => {
  for (const path of ['/', ...PAGES]) {
    const policy = (await request.get(path)).headers()['content-security-policy'];
    expect(policy, path).toContain("default-src 'self'");
    expect(policy, path).toContain("frame-ancestors 'none'");
    expect(policy, path).not.toContain('unsafe-eval');
  }
});

test('from a carpet page, in a chosen dye, to a sent visit request', async ({ page }) => {
  const sent: unknown[] = [];
  await page.route('**/api/visit-requests', async (route) => {
    sent.push(route.request().postDataJSON());
    await route.fulfill({ status: 201, json: { id: '6750a1b2c3d4e5f6a7b8c9d0' } });
  });

  await page.goto('/carpets/heriz');
  await page.getByRole('button', { name: 'turquoise' }).click();
  await page.getByRole('link', { name: 'Arrange a visit' }).click();

  await expect(page).toHaveURL('/visit?carpet=heriz&dye=turquoise');
  await expect(page.getByLabel('Carpet')).toHaveValue('heriz');
  await expect(page.getByLabel('Dye')).toHaveValue('turquoise');
  await page.getByLabel('Your name').fill('Sara');
  await page.getByLabel('Email').fill('sara@example.com');
  await page.getByRole('button', { name: 'Send request' }).click();

  await expect(page.getByText('Thank you, Sara. Your request is saved.')).toBeVisible();
  expect(sent).toMatchObject([
    { carpetId: 'heriz', dyeId: 'turquoise', email: 'sara@example.com' },
  ]);
});
