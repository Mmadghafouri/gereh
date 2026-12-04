// The craft page's loom, moved from the demo's legacy/site/site.js: the frame, the warps, the
// Toranj woven up to a row, the yarn hanging from its bobbins, and the row being knotted.
import { carpetById } from '@gereh/shared';
import { drawCarpet, type Drawing } from './draw';
import { knotGrid, knottedSize } from './knot-rug';
import { paletteFor } from './palette';

const carpet = carpetById('toranj');
const palette = paletteFor('madder');

/** Knots across the carpet on the loom. */
const KNOTS_ACROSS = 430;
/** Space beside the carpet, for the warps and the uprights. */
const MARGIN = 70;
/** The height of the top and bottom beams. */
const BEAM = 34;
/** The canvas is drawn at twice the CSS size. */
const SCALE = 2;
/** The yarn colors hanging from the bobbins, left to right. */
const YARNS = ['field', 'ground', 'gold', 'ivory', 'sky', 'rose'] as const;

const ROWS = knotGrid(carpet, KNOTS_ACROSS).down;
const WIDTH = KNOTS_ACROSS + MARGIN * 2;
const HEIGHT = ROWS + 2 * (BEAM + 12) + 30;

/** The loom's rows, and its canvas size in pixels, known before anything is drawn. */
export const loom = {
  rows: ROWS,
  knotsAcross: KNOTS_ACROSS,
  /** Where the slider starts: 42% woven. */
  startRow: Math.round(ROWS * 0.42),
  canvasWidth: WIDTH * SCALE,
  canvasHeight: HEIGHT * SCALE,
};

/** Draws the whole carpet once; drawLoom shows as much of it as is woven. */
export function weaveCarpet(): Promise<Drawing> {
  return drawCarpet({
    carpet: carpet.id,
    dye: 'madder',
    knotsAcross: KNOTS_ACROSS,
    pixelsPerKnot: 1,
  });
}

/** Draws the loom with the carpet woven up to `row`, from the bottom. */
export function drawLoom(canvas: HTMLCanvasElement, rug: Drawing, row: number) {
  const c = canvas.getContext('2d');
  if (!c) return;
  const fringe = (knottedSize(carpet, KNOTS_ACROSS, 1).height - ROWS) / 2;
  const base = HEIGHT - BEAM - 12;
  const top = BEAM + 12;
  const yFell = base - row;

  c.setTransform(SCALE, 0, 0, SCALE, 0, 0);
  c.fillStyle = '#d8cdbc';
  c.fillRect(0, 0, WIDTH, HEIGHT);

  // The warps, each with a darker line along its right side.
  c.fillStyle = '#e6d8ba';
  for (let x = 0; x <= KNOTS_ACROSS; x += 5)
    c.fillRect(MARGIN + x - 0.8, top - 6, 1.6, yFell - top + 6);
  c.fillStyle = '#bba98a';
  for (let x = 0; x <= KNOTS_ACROSS; x += 5)
    c.fillRect(MARGIN + x + 0.5, top - 6, 0.5, yFell - top + 6);

  if (row > 0)
    c.drawImage(rug, 0, fringe + ROWS - row, KNOTS_ACROSS, row, MARGIN, yFell, KNOTS_ACROSS, row);

  // Yarn hanging from the bobbins above, once there is room for it.
  if (yFell - top > 45) {
    YARNS.forEach((yarn, i) => {
      const x = MARGIN + (KNOTS_ACROSS * (i + 0.5)) / YARNS.length;
      c.strokeStyle = palette[yarn];
      c.lineWidth = 3;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(x, top + 14);
      c.bezierCurveTo(x - 10, top + 30, x + 12, yFell - 30, x, yFell - 1);
      c.stroke();
      c.fillStyle = palette[yarn];
      c.beginPath();
      c.ellipse(x, top + 10, 13, 15, 0, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = 'rgba(20,20,40,.22)';
      c.lineWidth = 1;
      for (let j = -2; j <= 2; j++) {
        c.beginPath();
        c.ellipse(x, top + 10, 13, Math.abs(j) * 5 + 1, 0.4, 0, Math.PI * 2);
        c.stroke();
      }
    });
  }

  // The weft line on the row being knotted.
  c.fillStyle = '#e6d8ba';
  if (row < ROWS) c.fillRect(MARGIN - 4, yFell - 2, KNOTS_ACROSS + 8, 2);

  const wood = (x: number, y: number, w: number, h: number, upright: boolean) => {
    const g = upright
      ? c.createLinearGradient(x, 0, x + w, 0)
      : c.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, '#8a5630');
    g.addColorStop(0.45, '#6a3d1f');
    g.addColorStop(1, '#41240f');
    c.fillStyle = g;
    c.fillRect(x, y, w, h);
  };
  wood(26, 0, 28, HEIGHT, true);
  wood(WIDTH - 54, 0, 28, HEIGHT, true);
  wood(8, 8, WIDTH - 16, BEAM, false);
  wood(8, HEIGHT - BEAM - 8, WIDTH - 16, BEAM, false);
}
