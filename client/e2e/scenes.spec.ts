// The home page's 3D scenes, checked against the demo's own home page in legacy/site.
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { dyes, homePage, type Dye } from '@gereh/shared';
import { expect, test, type Page } from '@playwright/test';

const LEGACY_HOME = pathToFileURL(path.resolve(__dirname, '../../legacy/site/index.html')).href;

/** Each view in each scene: The carpet and The weave look at the carpet of the open scene. */
const STEPS = [
  ['yard', 'yard'],
  ['yard', 'carpet'],
  ['yard', 'weave'],
  ['room', 'room'],
  ['room', 'carpet'],
  ['room', 'weave'],
] as const;

type Step = {
  dye: Dye;
  scene: (typeof STEPS)[number][0];
  view: (typeof STEPS)[number][1];
  label: string;
};

/**
 * What to compare. Every frame is drawn in software without a graphics card, about half a second
 * each, so by default each width walks the six steps once, changing dye at every step: every
 * view and every dye, in both scenes. SCENES_FULL=1 shows every step in every dye.
 */
const plan: Step[][] = process.env.SCENES_FULL
  ? dyes.en.map((dye) =>
      STEPS.map(([scene, view]) => ({ dye, scene, view, label: `${scene}, ${view}, ${dye.id}` })),
    )
  : [
      STEPS.map(([scene, view], i) => {
        const dye = dyes.en[i % dyes.en.length]!;
        return { dye, scene, view, label: `${scene}, ${view}, ${dye.id}` };
      }),
    ];

/**
 * The demo's scene's next frame, read from its canvas. The read runs in the animation frame just
 * after the scene's own, while the drawing is still in the canvas: the scenes do not keep it.
 */
function nextLegacyFrame(page: Page) {
  return page.evaluate(
    () =>
      new Promise<string>((resolve) =>
        requestAnimationFrame(() =>
          requestAnimationFrame(() => {
            const shown = [...document.querySelectorAll<HTMLCanvasElement>('#top canvas')].find(
              (c) => c.clientWidth > 0,
            );
            resolve(shown?.toDataURL() ?? '');
          }),
        ),
      ),
  );
}

/**
 * The scene on screen's next frame, from the hook the test build adds: the scene may draw in a
 * worker, whose canvas the page cannot read.
 */
function nextSceneFrame(page: Page) {
  return page.evaluate(() =>
    (window as unknown as { gerehSceneFrame: () => Promise<string> }).gerehSceneFrame(),
  );
}

/** The scene shown, once it has drawn. */
const shownScene = (page: Page) => page.locator('#top canvas').locator('visible=true');

/**
 * Makes the page run its scenes on the main thread, as in a browser that cannot hand a canvas
 * to a worker.
 */
function withoutWorkerCanvas() {
  delete (HTMLCanvasElement.prototype as Partial<HTMLCanvasElement>).transferControlToOffscreen;
  // Such browsers have no OffscreenCanvas at all: carpets are drawn on the page too.
  delete (window as Partial<typeof window>).OffscreenCanvas;
}

/**
 * The share of pixels that may differ from the demo. In workers, carpets are drawn in a worker,
 * where Chrome draws motif edges slightly differently (e2e/loom.spec.ts checks those drawings
 * against the demo's own drawn in a worker). The weave view fills the screen with carpet, so up
 * to 1% may differ there; every other view, and every view on the page, keeps 0.5%.
 */
const limit = (path: 'worker' | 'page', view: Step['view']) =>
  path === 'worker' && view === 'weave' ? 0.01 : 0.005;

/**
 * SCENES_SAVE=<folder> saves each compared frame, the demo's and the rebuild's, as PNG files
 * there, for side-by-side checks by eye.
 */
function saveFrame(name: string, dataUrl: string) {
  const folder = process.env.SCENES_SAVE;
  if (!folder) return;
  mkdirSync(folder, { recursive: true });
  const file = `${name.replace(/[^a-z0-9]+/gi, '-')}.png`;
  writeFileSync(path.join(folder, file), Buffer.from(dataUrl.split(',')[1]!, 'base64'));
}

/** Where the scenes run: in workers, as in current browsers, or on the page. */
const PATHS = ['worker', 'page'] as const;

/** Presses a button at once: Playwright's checks before a click wait out several slow frames. */
async function press(page: Page, name: string) {
  await page.getByRole('button', { name, exact: true }).evaluate((b) => (b as HTMLElement).click());
}

/** The scene at each step, as PNG data URLs. */
async function sceneFrames(page: Page, url: string, steps: Step[]) {
  const legacy = url === LEGACY_HOME;
  await page.goto(url);
  await expect(page.locator('#top canvas').first()).toBeVisible({ timeout: 60_000 });
  const frames: string[] = [];
  for (const { dye, scene, view } of steps) {
    await press(page, dye.name);
    await press(page, homePage.en.views[view]);
    if (legacy) frames.push(await nextLegacyFrame(page));
    else {
      // A scene shows once it has drawn: wait for it, then read its next frame.
      await expect(shownScene(page)).toHaveAttribute('aria-label', homePage.en.scenes[scene], {
        timeout: 60_000,
      });
      frames.push(await nextSceneFrame(page));
    }
  }
  return frames;
}

/** The share of pixels that differ by more than a little in any channel. */
async function difference(page: Page, a: string, b: string) {
  return page.evaluate(
    async ({ a, b }) => {
      const pixels = async (src: string) => {
        const img = new Image();
        img.src = src;
        await img.decode();
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const c = canvas.getContext('2d')!;
        c.drawImage(img, 0, 0);
        return c.getImageData(0, 0, img.width, img.height).data;
      };
      const [p, q] = await Promise.all([pixels(a), pixels(b)]);
      if (p.length !== q.length) return 1;
      let off = 0;
      for (let i = 0; i < p.length; i += 4)
        if (
          Math.abs(p[i]! - q[i]!) > 24 ||
          Math.abs(p[i + 1]! - q[i + 1]!) > 24 ||
          Math.abs(p[i + 2]! - q[i + 2]!) > 24
        )
          off++;
      return off / (p.length / 4);
    },
    { a, b },
  );
}

test.describe('the 3D scenes match the demo', () => {
  // Six views at 1280px, drawn in software twice over, take about five minutes on a busy machine.
  test.setTimeout(600_000);

  // Both widths in workers; on the page, the narrow one, which draws faster without a graphics card.
  for (const [path, width] of [
    ['worker', 375],
    ['worker', 1280],
    ['page', 375],
  ] as const)
    for (const steps of plan)
      test(`${path}, at ${width}px: ${steps.map((s) => s.label).join('; ')}`, async ({
        browser,
      }) => {
        // With reduced motion nothing moves, so both pages draw the same still frames.
        const options = { viewport: { width, height: 800 }, reducedMotion: 'reduce' } as const;
        // One page at a time: each keeps the processor busy drawing. Pages opened here, and not
        // through the page fixture, must be closed here, or they go on drawing in later tests.
        const legacy = await browser.newPage(options);
        const before = await sceneFrames(legacy, LEGACY_HOME, steps).finally(() => legacy.close());
        const rebuilt = await browser.newPage(options);
        if (path === 'page') await rebuilt.addInitScript(withoutWorkerCanvas);
        try {
          const after = await sceneFrames(rebuilt, '/', steps);
          // Every step shows something different: frames read after the canvas was cleared
          // would all be blank, and would match each other too.
          expect(new Set(before).size).toBe(steps.length);
          expect(new Set(after).size).toBe(steps.length);
          for (const [i, { label, view }] of steps.entries()) {
            const share = await difference(rebuilt, before[i]!, after[i]!);
            saveFrame(`${path} ${width} ${label} demo`, before[i]!);
            saveFrame(`${path} ${width} ${label} site`, after[i]!);
            // Printed so a run shows how close each view is, not only whether it passed.
            console.log(`${path}, ${width}px, ${label}: ${(share * 100).toFixed(3)}% differ`);
            expect
              .soft(share, `${label}: share of pixels that differ`)
              .toBeLessThan(limit(path, view));
          }
        } finally {
          await rebuilt.close();
        }
      });
});

/**
 * Counts the WebGL contexts the page makes, and those it gives up on purpose. A scene's worker
 * counts as one: it holds its scene's context, made when it starts and given up when it ends.
 */
function countWebgl() {
  const counts = { made: 0, lost: 0 };
  (window as unknown as { webgl: typeof counts }).webgl = counts;
  const PageWorker = window.Worker;
  window.Worker = class extends PageWorker {
    constructor(url: string | URL, options?: WorkerOptions) {
      super(url, options);
      if (!options?.name?.startsWith('scene')) return;
      counts.made++;
      const terminate = this.terminate.bind(this);
      this.terminate = () => {
        counts.lost++;
        terminate();
      };
    }
  };
  const getContext = HTMLCanvasElement.prototype.getContext;
  const counted = new WeakSet<HTMLCanvasElement>();
  HTMLCanvasElement.prototype.getContext = function (
    this: HTMLCanvasElement,
    type: string,
    ...rest: unknown[]
  ) {
    const context = (getContext as (...a: unknown[]) => unknown).call(this, type, ...rest);
    if (context && type.includes('webgl') && !counted.has(this)) {
      counted.add(this);
      counts.made++;
    }
    return context;
  } as typeof getContext;
  // A context is given up through its WEBGL_lose_context extension: count each call.
  const wrapped = new WeakSet<object>();
  for (const proto of [WebGLRenderingContext.prototype, WebGL2RenderingContext.prototype]) {
    const getExtension = proto.getExtension as (name: string) => unknown;
    (proto as { getExtension: unknown }).getExtension = function (this: unknown, name: string) {
      const extension = getExtension.call(this, name) as WEBGL_lose_context | null;
      if (name === 'WEBGL_lose_context' && extension && !wrapped.has(extension)) {
        wrapped.add(extension);
        const loseContext = extension.loseContext.bind(extension);
        extension.loseContext = () => {
          counts.lost++;
          loseContext();
        };
      }
      return extension;
    };
  }
}

const webgl = (page: Page) =>
  page.evaluate(() => (window as unknown as { webgl: { made: number; lost: number } }).webgl);

for (const path of PATHS)
  test.describe(`the scenes come and go with the home page, drawn in ${path === 'worker' ? 'workers' : 'the page'}`, () => {
    test.setTimeout(300_000);
    test.use({ reducedMotion: 'reduce' });
    test.beforeEach(async ({ page }) => {
      if (path === 'page') await page.addInitScript(withoutWorkerCanvas);
    });

    test('each scene is built once, and both are freed on leaving', async ({ page }) => {
      await page.addInitScript(countWebgl);
      await page.goto('/');
      await expect(shownScene(page)).toHaveAttribute('aria-label', homePage.en.scenes.yard, {
        timeout: 60_000,
      });
      const views = page.getByRole('group', { name: homePage.en.viewsLabel });
      for (const view of ['room', 'yard', 'room', 'yard'] as const) {
        await press(page, homePage.en.views[view]);
        await expect(shownScene(page)).toHaveAttribute('aria-label', homePage.en.scenes[view], {
          timeout: 60_000,
        });
      }
      await expect(views).toBeVisible();
      expect(await webgl(page)).toEqual({ made: 2, lost: 0 });

      await page
        .getByRole('navigation', { name: 'Main' })
        .getByRole('link', { name: 'Collection' })
        .click();
      await expect(page).toHaveURL(/\/collection$/);
      await expect.poll(() => webgl(page)).toEqual({ made: 2, lost: 2 });
    });

    test('fifteen trips to the collection and back leave no WebGL context behind', async ({
      page,
    }) => {
      const warnings: string[] = [];
      page.on('console', (m) => {
        // Chrome's warning when a page holds too many, and Three.js's note when one is lost.
        if (/too many active webgl contexts|context lost/i.test(m.text()))
          warnings.push(`${m.type()}: ${m.text()}`);
      });
      await page.addInitScript(countWebgl);
      await page.goto('/');
      for (let trip = 0; trip < 15; trip++) {
        await expect(shownScene(page)).toBeVisible({ timeout: 60_000 });
        await page
          .getByRole('navigation', { name: 'Main' })
          .getByRole('link', { name: 'Collection' })
          .click();
        await expect(page).toHaveURL(/\/collection$/);
        await page.locator('header a.brand').click();
        await expect(page).toHaveURL(/\/$/);
      }
      await expect(shownScene(page)).toBeVisible({ timeout: 60_000 });
      expect(warnings).toEqual([]);
      // The yard now shown is alive, and the room if it was built ahead already. Every other
      // context was given up when its page was left.
      const { made, lost } = await webgl(page);
      expect(made - lost).toBeGreaterThanOrEqual(1);
      expect(made - lost).toBeLessThanOrEqual(2);
      // And the scene still draws.
      const frame = await nextSceneFrame(page);
      await press(page, homePage.en.views.carpet);
      expect(await nextSceneFrame(page)).not.toBe(frame);
    });
  });
