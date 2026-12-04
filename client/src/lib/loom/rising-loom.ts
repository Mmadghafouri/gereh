// The home page's loom section, moved from the demo's loomDraw() in legacy/site/index.html: warp
// threads fill the section, and the Toranj rises from the bottom as the page scrolls through it.
import { carpetById, type DyeId } from '@gereh/shared';
import { drawCarpet, type Drawing } from './draw';

const toranj = carpetById('toranj');

/** Knots across the rising carpet. */
const KNOTS_ACROSS = 860;

/** Draws the Toranj for the loom: two pixels per knot, or one on screens under 860px wide. */
export function weaveRisingCarpet(dye: DyeId): Promise<Drawing> {
  return drawCarpet({
    carpet: toranj.id,
    dye,
    knotsAcross: KNOTS_ACROSS,
    pixelsPerKnot: innerWidth < 860 ? 1 : 2,
  });
}

interface RisingLoomLayout {
  /** The section that scrolls past, taller than the screen. */
  section: HTMLElement;
  /** The text at the top of the canvas; the carpet rises only to below it. */
  text: HTMLElement;
  /** Draw the carpet fully woven, without following the scroll. */
  reduced: boolean;
}

/**
 * Draws one frame: the warps, then as much of the carpet as the scroll has woven, with a pale
 * line where the weaving stopped. With `rug` still null, only the warps.
 */
export function drawRisingLoom(
  canvas: HTMLCanvasElement,
  rug: Drawing | null,
  { section, text, reduced }: RisingLoomLayout,
) {
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  if (!w) return;
  const d = Math.min(devicePixelRatio || 1, 2);
  const pw = Math.round(w * d);
  const ph = Math.round(h * d);
  if (canvas.width !== pw || canvas.height !== ph) {
    canvas.width = pw;
    canvas.height = ph;
  }
  const c = canvas.getContext('2d');
  if (!c) return;
  c.setTransform(d, 0, 0, d, 0, 0);

  const box = section.getBoundingClientRect();
  const t = reduced ? 1 : Math.max(0, Math.min(1, -box.top / Math.max(1, box.height - h)));
  const top = canvas.getBoundingClientRect().top;
  const room = Math.max(60, h - (text.getBoundingClientRect().bottom - top) - 36);
  const rise = room * (0.55 + 0.45 * t);
  const fell = h - rise;

  c.fillStyle = '#d8cdbc';
  c.fillRect(0, 0, w, h);
  for (let x = 2; x < w; x += 7) {
    c.fillStyle = '#e9dec6';
    c.fillRect(x, 0, 2.2, fell);
    c.fillStyle = '#bfb092';
    c.fillRect(x + 2.2, 0, 0.7, fell);
  }
  if (!rug) return;

  const s = rug.width / w;
  const fringe = Math.round(rug.width * 0.028);
  const cut = Math.min(rise * s, rug.height - 2 * fringe);
  c.drawImage(rug, 0, rug.height - fringe - cut, rug.width, cut, 0, fell, w, rise);
  c.fillStyle = '#f1e8d6';
  c.fillRect(0, fell - 2, w, 3);
}
