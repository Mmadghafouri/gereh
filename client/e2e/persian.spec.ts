// The Persian pages under /fa: right to left, in Persian throughout, with the same checks as the
// English ones. The home page's are in home.spec.ts, with its 3D scene.
import { carpetIds } from '@gereh/shared';
import { expect, test } from '@playwright/test';
import {
  accessibilityProblems,
  LATIN_ALLOWED,
  latinWords,
  sidewaysOverflow,
  watchConsole,
  WIDTHS,
} from './quality';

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
      test(`/fa${path} is in Persian, right to left, loads cleanly, fits and passes axe`, async ({
        page,
      }) => {
        const messages = watchConsole(page);
        await page.goto(`/fa${path}`);
        await page.waitForLoadState('networkidle');
        await expect(page.locator('html')).toHaveAttribute('lang', 'fa');
        await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
        expect(await latinWords(page, LATIN_ALLOWED)).toEqual([]);
        expect(await accessibilityProblems(page)).toEqual([]);
        expect(await sidewaysOverflow(page)).toBe(0);
        expect(messages).toEqual([]);
      });
    }
  });
}

test('an unknown address under /fa answers 404 with the Persian page', async ({ page }) => {
  for (const path of ['/fa/carpets/kilim', '/fa/no-such-page']) {
    const response = await page.goto(path);
    expect(response?.status(), path).toBe(404);
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
    await expect(page.getByRole('heading', { level: 1, name: 'پیدا نشد' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'دیدن مجموعه' })).toHaveAttribute(
      'href',
      '/fa/collection',
    );
  }
});

test('every inner page switches to the same page in the other language, and back', async ({
  page,
}) => {
  for (const path of PAGES) {
    await page.goto(path);
    await page.getByRole('link', { name: 'فا', exact: true }).click();
    await expect(page).toHaveURL(`/fa${path}`);
    await page.getByRole('link', { name: 'EN', exact: true }).click();
    await expect(page).toHaveURL(path);
  }
});

test('the switch keeps the dye chosen on a carpet page', async ({ page }) => {
  await page.goto('/carpets/heriz');
  await page.getByRole('button', { name: 'turquoise' }).click();
  await page.getByRole('link', { name: 'فا', exact: true }).click();
  await expect(page).toHaveURL('/fa/carpets/heriz?dye=turquoise');
  await expect(page.getByText('رنگ‌شده با فیروزه‌ای')).toBeVisible();
});

test.describe('the Persian visit form', () => {
  test('from a carpet page, in a chosen dye, to a sent visit request', async ({ page }) => {
    const sent: unknown[] = [];
    await page.route('**/api/visit-requests', async (route) => {
      sent.push(route.request().postDataJSON());
      await route.fulfill({ status: 201, json: { id: '6750a1b2c3d4e5f6a7b8c9d0' } });
    });

    await page.goto('/fa/carpets/heriz');
    await page.getByRole('button', { name: 'فیروزه‌ای' }).click();
    await page.getByRole('link', { name: 'هماهنگی بازدید' }).click();

    await expect(page).toHaveURL('/fa/visit?carpet=heriz&dye=turquoise');
    await expect(page.getByLabel('فرش')).toHaveValue('heriz');
    await expect(page.getByLabel('رنگ')).toHaveValue('turquoise');
    await page.getByRole('button', { name: 'ارسال درخواست' }).click();
    await expect(page.getByText('لطفاً نامتان را بنویسید.')).toBeVisible();

    await page.getByLabel('نام شما').fill('سارا');
    await page.getByLabel('ایمیل').fill('sara@example.com');
    await page.getByRole('button', { name: 'ارسال درخواست' }).click();

    await expect(page.getByText('سپاس، سارا. درخواستتان ذخیره شد.')).toBeVisible();
    expect(sent).toMatchObject([
      { name: 'سارا', carpetId: 'heriz', dyeId: 'turquoise', email: 'sara@example.com' },
    ]);
  });

  test('with the server down, the visitor gets the Persian message to copy', async ({ page }) => {
    await page.route('**/api/visit-requests', (route) => route.abort('connectionrefused'));
    await page.goto('/fa/visit?carpet=toranj');
    await page.getByLabel('نام شما').fill('علی');
    await page.getByLabel('ایمیل').fill('ali@example.com');
    await page.getByRole('button', { name: 'ارسال درخواست' }).click();

    await expect(page.getByRole('status').first()).toHaveText(
      'درخواستتان فرستاده نشد. پیام را کپی کنید و به نشانی بالا بفرستید.',
    );
    await expect(page.getByLabel('پیام شما')).toHaveValue(
      'سلام،\n\nمی‌خواهم برای دیدن فرش ترنج وقت بگیرم.\n\nبا سپاس،\nعلی',
    );
  });
});

test('every Persian page sends the content security policy', async ({ request }) => {
  for (const path of ['/fa', ...PAGES.map((p) => `/fa${p}`)]) {
    const policy = (await request.get(path)).headers()['content-security-policy'];
    expect(policy, path).toContain("default-src 'self'");
  }
});

test('each page names its copy in the other language, and has its own share image', async ({
  page,
  request,
}) => {
  await page.goto('/fa/collection');
  await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveAttribute(
    'href',
    /\/collection$/,
  );
  const image = await page.locator('meta[property="og:image"]').getAttribute('content');
  expect(image).toMatch(/\/og\/fa\/collection\.png$/);
  expect((await request.get(new URL(image!).pathname)).status()).toBe(200);

  await page.goto('/collection');
  await expect(page.locator('link[rel="alternate"][hreflang="fa"]')).toHaveAttribute(
    'href',
    /\/fa\/collection$/,
  );
});

test('the sitemap lists every page in both languages', async ({ request }) => {
  const sitemap = await (await request.get('/sitemap.xml')).text();
  for (const path of ['', ...PAGES]) {
    expect(sitemap).toContain(`/fa${path}</loc>`);
  }
  expect(sitemap).toContain('hreflang="fa"');
});
