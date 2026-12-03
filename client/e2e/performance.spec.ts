// Performance, measured alone: Playwright runs this project after every other test has finished,
// so no other test competes for the processor while it records.
import { expect, test } from '@playwright/test';

// Without WebGL. This test measures the page's own work while scrolling the loom. Test machines
// have no graphics card, so the 3D scene above the loom would be drawn in software, half a second
// a frame, and starve the page of frames: that measures the machine, not the page. A drawn
// carpet stands in for the scene, as it does in any browser without WebGL. The switches turn
// WebGL off for the page only, so the scene's worker is kept from loading too.
test.use({ launchOptions: { args: ['--disable-webgl', '--disable-3d-apis'] } });

test.describe('scrolling performance', () => {
  test.use({ viewport: { width: 1280, height: 900 } });

  test('scrolling through the loom for 5 seconds runs no task over 50ms', async ({ page }) => {
    await page.route(/turbopack-worker/, (route) => route.abort());
    await page.goto('/');
    // Bring the loom near and let every carpet on the page be drawn first: the loom's, the
    // rail's and the hero's. Drawing a carpet is page-load work, allowed to be long; scrolling
    // is not.
    await page.evaluate(() => {
      document.documentElement.style.scrollBehavior = 'auto';
      scrollTo(0, document.getElementById('loom')!.offsetTop - 600);
    });
    await expect
      .poll(() =>
        page.evaluate(() => {
          const c = document.querySelector('#loom canvas') as HTMLCanvasElement;
          // A carpet pixel at the bottom center, rather than the warp color.
          // Read from a copy: reading the loom canvas itself would move it off the GPU and
          // change how it draws from then on.
          const copy = document.createElement('canvas').getContext('2d')!;
          copy.drawImage(c, c.width / 2, c.height - 4, 1, 1, 0, 0, 1, 1);
          const [r] = copy.getImageData(0, 0, 1, 1).data;
          // A canvas not yet drawn keeps the default size, 300 by 150.
          const carpetsDrawn = [
            ...document.querySelectorAll<HTMLCanvasElement>('#carpets canvas, #top canvas'),
          ].every((rail) => rail.height !== 150);
          return r !== 0xd8 && carpetsDrawn && document.querySelector('#top canvas') !== null;
        }),
      )
      .toBe(true);

    const cdp = await page.context().newCDPSession(page);
    const events: {
      name: string;
      ph: string;
      dur?: number;
      pid?: number;
      tid?: number;
      args?: { name?: string };
    }[] = [];
    cdp.on('Tracing.dataCollected', (e) => events.push(...(e.value as unknown as typeof events)));
    const complete = new Promise((resolve) => cdp.once('Tracing.tracingComplete', resolve));
    await cdp.send('Tracing.start', {
      categories: 'devtools.timeline,disabled-by-default-devtools.timeline',
      transferMode: 'ReportEvents',
    });

    // Scroll steadily from above the section to below it, over 5 seconds.
    const frames = await page.evaluate(
      () =>
        new Promise<number>((resolve) => {
          const loom = document.getElementById('loom')!;
          const from = loom.offsetTop - 300;
          const to = loom.offsetTop + loom.offsetHeight;
          const start = performance.now();
          let count = 0;
          const step = (now: number) => {
            count++;
            const k = Math.min(1, (now - start) / 5000);
            scrollTo(0, from + (to - from) * k);
            if (k < 1) requestAnimationFrame(step);
            else resolve(count);
          };
          requestAnimationFrame(step);
        }),
    );

    await cdp.send('Tracing.end');
    await complete;
    // Tasks on the page's main thread, the ones a performance recording flags as long.
    const main = events.find((e) => e.name === 'thread_name' && e.args?.name === 'CrRendererMain');
    const tasks = events.filter(
      (e) =>
        e.name === 'RunTask' && e.ph === 'X' && e.dur && e.pid === main?.pid && e.tid === main?.tid,
    );
    const longest = Math.max(...tasks.map((e) => e.dur! / 1000));
    // A real recording: the page painted throughout, not throttled in the background.
    expect(tasks.length).toBeGreaterThan(0);
    expect(frames).toBeGreaterThan(200);
    expect(longest).toBeLessThan(50);
  });
});
