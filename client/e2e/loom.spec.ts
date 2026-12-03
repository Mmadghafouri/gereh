// The pixel test: every carpet, in every dye, at every size the demo draws it, must come out of
// the new lib/loom exactly as it comes out of the demo's legacy/site/loom.js.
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

for (const carpet of carpetIds) {
  for (const [knots, pixels] of SIZES[carpet]) {
    for (const dye of dyeIds) {
      test(`${carpet} in ${dye} at ${knots} knots × ${pixels}px`, async ({ page }) => {
        await page.goto(`/dev/loom?carpet=${carpet}&dye=${dye}&k=${knots}&s=${pixels}`);
        await expect(page.locator('#new[data-drawn="true"]')).toBeAttached();
        await page.addScriptTag({ path: OLD_LOOM });

        const result = await page.evaluate(
          ({ carpet, dye, knots, pixels }) => {
            const G = (window as unknown as { Gereh: OldLoom }).Gereh;
            const fresh = document.getElementById('new') as HTMLCanvasElement;
            const old = document.createElement('canvas');
            G.knotRug(
              old,
              G.PIECES.find((q) => q.d === carpet),
              G.PAL[dye],
              knots,
              pixels,
            );
            const size = (c: HTMLCanvasElement) => `${c.width}×${c.height}`;
            if (size(old) !== size(fresh)) return { old: size(old), fresh: size(fresh), diff: -1 };
            const pixelsOf = (c: HTMLCanvasElement) =>
              c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data;
            const a = pixelsOf(old);
            const b = pixelsOf(fresh);
            let diff = 0;
            for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) diff++;
            return { old: size(old), fresh: size(fresh), diff };
          },
          { carpet, dye, knots, pixels },
        );

        expect(result.fresh).toBe(result.old);
        expect(result.diff).toBe(0);
      });
    }
  }
}
