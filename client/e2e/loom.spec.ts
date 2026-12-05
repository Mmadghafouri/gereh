// The pixel test: every carpet, in every dye, at every size the demo draws it, must come out of
// the new lib/loom exactly as it comes out of the demo's legacy/site/loom.js, drawn the same way:
// on the page, or in a worker as the site's carpet worker draws it.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { carpetIds, dyeIds, type CarpetId } from '@gereh/shared';
import { expect, test } from '@playwright/test';

const OLD_LOOM = path.resolve(__dirname, '../../legacy/site/loom.js');

/**
 * [knots across, pixels per knot] for each knotRug call the demo makes for each carpet.
 * Collection: 340/1 (260/1 for heriz). Carpet page and crops: knots/1 (heriz 300/2). Craft loom:
 * toranj 430/1. Towns map: 200/1. Home rail: min(knots, width × 300). Home scenes: knots/2 or
 * 640/2 on small screens (heriz 300/4). No-WebGL fallback: min(knots, 600)/1. Home loom: 860/1, 860/2.
 */
const SIZES: Record<CarpetId, [number, number][]> = {
  toranj: [
    [200, 1],
    [340, 1],
    [430, 1],
    [600, 1],
    [640, 2],
    [860, 1],
    [860, 2],
  ],
  mahi: [
    [200, 1],
    [340, 1],
    [480, 1],
    [600, 1],
    [640, 2],
    [760, 1],
    [760, 2],
  ],
  heriz: [
    [200, 1],
    [260, 1],
    [300, 1],
    [300, 2],
    [300, 4],
  ],
  boteh: [
    [200, 1],
    [300, 1],
    [340, 1],
    [600, 1],
    [640, 1],
    [640, 2],
  ],
};

/** What the demo's loom.js puts on window. */
interface OldLoom {
  PIECES: { d: string }[];
  PAL: Record<string, unknown>;
  knotRug(cv: HTMLCanvasElement, q: unknown, p: unknown, kx: number, s: number): void;
}

/**
 * The demo's loom.js, run in a worker as the site's carpet worker runs ours: browsers draw the
 * motifs' edges slightly differently in a worker, so a worker's drawing is compared with the
 * demo's drawn in a worker. The demo reads `window`, `document` and `matchMedia`; a worker has
 * none, so it gets what loom.js needs of them.
 */
const OLD_LOOM_IN_WORKER = `var window = self;
var matchMedia = function () { return { matches: false, addEventListener: function () {} }; };
var document = { createElement: function () { return new OffscreenCanvas(300, 150); } };
${readFileSync(OLD_LOOM, 'utf8')}
onmessage = function (e) {
  var o = e.data, G = self.Gereh, cv = new OffscreenCanvas(1, 1);
  G.knotRug(cv, G.PIECES.find(function (q) { return q.d === o.carpet; }), G.PAL[o.dye], o.knots, o.pixels);
  postMessage({ width: cv.width, height: cv.height, data: cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data });
};`;

// The test runs the demo's loom.js from a blob: worker, which the site's security policy rightly
// refuses: the site itself only starts workers from its own files.
test.use({ bypassCSP: true });

// Drawn on the page, and by the carpet worker that draws for the site's pages and scenes.
for (const via of ['page', 'worker'] as const)
  for (const carpet of carpetIds) {
    for (const [knots, pixels] of SIZES[carpet]) {
      for (const dye of dyeIds) {
        test(`${carpet} in ${dye} at ${knots} knots × ${pixels}px, drawn in the ${via}`, async ({
          page,
        }) => {
          await page.goto(
            `/dev/loom?carpet=${carpet}&dye=${dye}&k=${knots}&s=${pixels}&via=${via}`,
          );
          await expect(page.locator('#new[data-drawn="true"]')).toBeAttached();
          if (via === 'page') await page.addScriptTag({ path: OLD_LOOM });

          const result = await page.evaluate(
            async ({ via, workerSource, order }) => {
              const pixelsOf = (c: HTMLCanvasElement) => ({
                width: c.width,
                height: c.height,
                data: c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data,
              });
              let old: ReturnType<typeof pixelsOf>;
              if (via === 'page') {
                const G = (window as unknown as { Gereh: OldLoom }).Gereh;
                const canvas = document.createElement('canvas');
                G.knotRug(
                  canvas,
                  G.PIECES.find((q) => q.d === order.carpet),
                  G.PAL[order.dye],
                  order.knots,
                  order.pixels,
                );
                old = pixelsOf(canvas);
              } else {
                const url = URL.createObjectURL(new Blob([workerSource]));
                const worker = new Worker(url);
                old = await new Promise((resolve) => {
                  worker.onmessage = (e: MessageEvent<ReturnType<typeof pixelsOf>>) =>
                    resolve(e.data);
                  worker.postMessage(order);
                });
                worker.terminate();
              }
              const fresh = pixelsOf(document.getElementById('new') as HTMLCanvasElement);
              const size = (c: { width: number; height: number }) => `${c.width}×${c.height}`;
              if (size(old) !== size(fresh))
                return { old: size(old), fresh: size(fresh), diff: -1 };
              let diff = 0;
              for (let i = 0; i < old.data.length; i++) if (old.data[i] !== fresh.data[i]) diff++;
              return { old: size(old), fresh: size(fresh), diff };
            },
            {
              via,
              workerSource: OLD_LOOM_IN_WORKER,
              order: { carpet, dye, knots, pixels },
            },
          );

          expect(result.fresh).toBe(result.old);
          expect(result.diff).toBe(0);
        });
      }
    }
  }
