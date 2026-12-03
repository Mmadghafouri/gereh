// The four designs, moved from legacy/site/loom.js. Each draws a quarter cartoon: the carpet
// is 1000 units wide, and the quarter runs from the outer corner (0, 0) to the centre (500, U).
// B is where the field starts inside the borders. Keep every number and call order: the
// pixel test compares this output with the demo's.
import type { CarpetId } from '@gereh/shared';
import { TAU, type Motifs } from './motifs';
import type { Palette } from './palette';

type Ctx = CanvasRenderingContext2D;
type Layer = [inset: number, color: string];

function moveOrLine(c: Ctx, first: boolean, x: number, y: number) {
  if (first) c.moveTo(x, y);
  else c.lineTo(x, y);
}

/** A closed outline with n lobes; d is how deep the lobes cut in. */
export function scallop(
  c: Ctx,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  n: number,
  d: number,
) {
  c.beginPath();
  for (let i = 0; i <= n * 16; i++) {
    const t = (i / (n * 16)) * TAU;
    const k = 1 - d * Math.pow(1 - Math.abs(Math.sin((t * n) / 2)), 1.8);
    moveOrLine(c, i === 0, cx + Math.cos(t) * rx * k, cy + Math.sin(t) * ry * k);
  }
  c.closePath();
}

/** Scallops filled inside one another, each layer inset from the last. */
function stack(
  c: Ctx,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  n: number,
  d: number,
  ls: Layer[],
) {
  ls.forEach((l) => {
    scallop(c, cx, cy, rx - l[0], ry - l[0], n, d);
    c.fillStyle = l[1];
    c.fill();
  });
}

type Design = (c: Ctx, p: Palette, M: Motifs, B: number, U: number) => void;

/** Kashan: sixteen-lobed toranj with pendants, quarter medallions in the corners. */
const toranj: Design = (c, p, M, B, U) => {
  const X = 500;
  const Y = U;
  let i: number, a: number;
  M.arabesque(X, Y, B, B, 70, 64, p.ground);
  const sx = 205;
  const sy = 262;
  stack(c, B, B, sx + 8, sy + 8, 16, 0.09, [
    [0, p.line],
    [2, p.gold],
    [7, p.line],
    [9, p.ivory],
    [12, p.line],
    [14, p.ground],
  ]);
  c.save();
  scallop(c, B, B, sx - 8, sy - 8, 16, 0.09);
  c.clip();
  M.arabesque(B + 252, B + 304, B - 60, B - 60, 63, 60, p.gold);
  stack(c, B, B, 110, 142, 12, 0.1, [
    [0, p.line],
    [2, p.gold],
    [5, p.line],
    [7, p.field],
  ]);
  for (i = 0; i < 16; i++) {
    a = ((i + 0.5) / 16) * TAU;
    M.shah(
      B + Math.cos(a) * 76,
      B + Math.sin(a) * 100,
      15,
      a + Math.PI / 2,
      p.ivory,
      p.rose,
      p.gold,
    );
  }
  stack(c, B, B, 48, 62, 8, 0.12, [
    [0, p.line],
    [2, p.gold],
    [4, p.ground],
  ]);
  M.ros(B, B, 32, 16, p.ivory, p.rose, p.gold);
  c.restore();
  for (i = 0; i < 16; i++) {
    a = ((i + 0.5) / 16) * TAU;
    M.ros(B + Math.cos(a) * (sx - 24), B + Math.sin(a) * (sy - 26), 9, 8, p.ivory, p.rose, p.gold);
  }
  const rx = 182;
  const ry = 250;
  c.fillStyle = p.gold;
  c.strokeStyle = p.line;
  c.lineWidth = 2.5;
  c.fillRect(X - 5, Y - ry - 120, 10, 140);
  c.strokeRect(X - 5, Y - ry - 120, 10, 140);
  stack(c, X, Y - ry - 28, 25, 20, 8, 0.12, [
    [0, p.line],
    [2, p.ivory],
    [4, p.line],
    [6, p.ground],
  ]);
  M.ros(X, Y - ry - 28, 11, 8, p.ivory, p.rose, p.gold);
  stack(c, X, Y - ry - 84, 46, 42, 12, 0.13, [
    [0, p.line],
    [2, p.gold],
    [5, p.line],
    [7, p.ground],
    [19, p.line],
    [21, p.ivory],
    [26, p.field],
  ]);
  M.ros(X, Y - ry - 84, 17, 10, p.ivory, p.rose, p.gold);
  for (i = 0; i < 12; i++) {
    a = ((i + 0.5) / 12) * TAU;
    M.ros(X + Math.cos(a) * 32, Y - ry - 84 + Math.sin(a) * 29, 4.5, 6, p.sky, p.sky, p.ivory);
  }
  M.shah(X, Y - ry - 142, 21, 0, p.rose, p.ivory, p.sky);
  stack(c, X, Y, rx + 8, ry + 8, 16, 0.09, [
    [0, p.line],
    [2, p.gold],
    [7, p.line],
    [9, p.ivory],
    [12, p.line],
    [14, p.ground],
  ]);
  c.save();
  scallop(c, X, Y, rx - 8, ry - 8, 16, 0.09);
  c.clip();
  M.arabesque(X, Y, X - rx, Y - ry, 63, 60, p.gold);
  c.restore();
  for (i = 0; i < 16; i++) {
    a = ((i + 0.5) / 16) * TAU;
    M.shah(
      X + Math.cos(a) * (rx - 27),
      Y + Math.sin(a) * (ry - 29),
      18,
      a + Math.PI / 2,
      p.rose,
      p.ivory,
      p.gold,
    );
  }
  stack(c, X, Y, rx - 58, ry - 82, 16, 0.08, [
    [0, p.line],
    [2, p.gold],
    [5, p.line],
    [7, p.field],
  ]);
  c.save();
  scallop(c, X, Y, rx - 67, ry - 91, 16, 0.08);
  c.clip();
  M.arabesque(X, Y, X - rx, Y - ry, 42, 42, p.ground);
  c.restore();
  for (i = 0; i < 16; i++) {
    a = (i / 16) * TAU;
    M.ros(X + Math.cos(a) * (rx - 78), Y + Math.sin(a) * (ry - 106), 9, 8, p.ivory, p.rose, p.gold);
  }
  stack(c, X, Y, 72, 96, 12, 0.1, [
    [0, p.line],
    [2, p.ivory],
    [6, p.line],
    [8, p.sky],
    [13, p.line],
    [15, p.ground],
  ]);
  for (i = 0; i < 12; i++) {
    a = ((i + 0.5) / 12) * TAU;
    M.shah(
      X + Math.cos(a) * 42,
      Y + Math.sin(a) * 58,
      12,
      a + Math.PI / 2,
      p.ivory,
      p.rose,
      p.gold,
    );
  }
  stack(c, X, Y, 30, 36, 8, 0.14, [
    [0, p.line],
    [2, p.gold],
    [4, p.field],
  ]);
  M.ros(X, Y, 23, 16, p.ivory, p.rose, p.gold);
};

/** Tabriz mahi (Herati): a rosette in a lozenge, four curled leaves around it. */
const mahi: Design = (c, p, M, B, U) => {
  const X = 500;
  const Y = U;
  const cw = 112;
  const ch = 112 * 1.12;
  let i: number, j: number;
  for (j = -1; j <= Math.ceil((Y - B) / ch) + 1; j++)
    for (i = -1; i <= Math.ceil((X - B) / cw) + 1; i++) {
      const x = X - i * cw;
      const y = Y - j * ch;
      const ij = i + j;
      const row = j;
      c.strokeStyle = p.gold;
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(x, y - ch * 0.36);
      c.lineTo(x + cw * 0.34, y);
      c.lineTo(x, y + ch * 0.36);
      c.lineTo(x - cw * 0.34, y);
      c.closePath();
      c.stroke();
      M.ros(x, y, 17, 8, p.ivory, p.rose, p.gold);
      [
        [0, -1],
        [0, 1],
        [1, 0],
        [-1, 0],
      ].forEach((d) =>
        M.ros(x + d[0]! * cw * 0.34, y + d[1]! * ch * 0.36, 7, 6, p.rose, p.ivory, p.gold),
      );
      [
        [1, 1],
        [1, -1],
        [-1, 1],
        [-1, -1],
      ].forEach((d) => {
        c.save();
        c.translate(x, y);
        c.scale(d[0]!, d[1]!);
        M.leaf(cw * 0.17, ch * 0.42, 44, -0.95, -0.3, ij % 2 ? p.rose : p.sky);
        M.bud(cw * 0.12, ch * 0.12, 6, 0.8, p.sky, p.ivory);
        c.restore();
      });
      M.shah(
        x + cw / 2,
        y + ch * 0.5,
        17,
        row % 2 ? Math.PI : 0,
        p.field === p.alt ? p.ivory : p.rose,
        p.ground,
        p.gold,
      );
      M.bud(x + cw / 2, y + ch * 0.17, 7, -Math.PI / 2, p.green, p.ivory);
      M.bud(x + cw / 2, y - ch * 0.17, 7, Math.PI / 2, p.green, p.ivory);
    }
  const ls: Layer[] = [
    [0, p.line],
    [2, p.ivory],
    [6, p.line],
    [8, p.ground],
  ];
  const rx = 170;
  const ry = 230;
  stack(c, X, Y, rx, ry, 12, 0.12, ls);
  c.save();
  scallop(c, X, Y, rx - 12, ry - 12, 12, 0.12);
  c.clip();
  M.arabesque(X, Y, X - rx, Y - ry, 60, 58, p.gold);
  c.restore();
  stack(c, X, Y, 96, 132, 12, 0.11, [
    [0, p.line],
    [2, p.gold],
    [6, p.line],
    [8, p.ivory],
  ]);
  for (i = 0; i < 12; i++) {
    const a = ((i + 0.5) / 12) * TAU;
    M.shah(
      X + Math.cos(a) * 66,
      Y + Math.sin(a) * 96,
      14,
      a + Math.PI / 2,
      p.rose,
      p.ground,
      p.gold,
    );
  }
  stack(c, X, Y, 42, 60, 8, 0.14, [
    [0, p.line],
    [2, p.gold],
    [5, p.field],
  ]);
  M.ros(X, Y, 28, 12, p.ivory, p.rose, p.gold);
};

/** Heriz: the same plan, squared off into steps. */
const heriz: Design = (c, p, M, B, U) => {
  const X = 500;
  const Y = U;
  let i: number;
  /** A stepped star of size s, filled with f. */
  function star(cx: number, cy: number, s: number, f: string) {
    const q: [number, number][] = [
      [0, -1],
      [0.16, -0.86],
      [0.16, -0.74],
      [0.36, -0.66],
      [0.36, -0.54],
      [0.56, -0.5],
      [0.56, -0.36],
      [0.78, -0.3],
      [0.78, -0.16],
      [1, 0],
    ];
    let k = q.concat(
      q
        .slice()
        .reverse()
        .map((a): [number, number] => [a[0], -a[1]]),
    );
    k = k.concat(
      k
        .slice()
        .reverse()
        .map((a): [number, number] => [-a[0], a[1]]),
    );
    c.fillStyle = f;
    c.beginPath();
    k.forEach((a, n) => moveOrLine(c, n === 0, cx + a[0] * s * 0.78, cy + a[1] * s));
    c.fill();
  }
  /** A diamond of radius r in f, with a centre in g. */
  function dia(x: number, y: number, r: number, f: string, g: string) {
    const layers: Layer[] = [
      [r + 3, p.line],
      [r, f],
      [r * 0.6, p.line],
      [r * 0.48, g],
    ];
    layers.forEach((l) => {
      c.fillStyle = l[1];
      c.beginPath();
      c.moveTo(x, y - l[0]);
      c.lineTo(x + l[0], y);
      c.lineTo(x, y + l[0]);
      c.lineTo(x - l[0], y);
      c.fill();
    });
  }
  for (i = 0; i < 60; i++) {
    const gx = X - ((i % 6) + 0.5) * 58 - (((i / 6) | 0) % 2) * 24;
    const gy = Y - (((i / 6) | 0) + 0.5) * 62;
    dia(gx, gy, 7.5, [p.ivory, p.gold, p.sky, p.rose][(i * 3 + ((i / 6) | 0)) % 4]!, p.ground);
    c.fillStyle = p.ground;
    c.fillRect(gx - 2, gy + 11, 4, 16);
    c.fillRect(gx - 11, gy + 17, 22, 4);
  }
  c.strokeStyle = p.gold;
  c.lineWidth = 4.5;
  c.lineJoin = 'miter';
  const stems: [number, number][][] = [
    [
      [430, 300],
      [430, 250],
      [330, 250],
      [330, 350],
      [250, 350],
      [250, 450],
    ],
    [
      [200, 640],
      [260, 640],
      [260, 560],
      [200, 560],
      [200, 480],
    ],
    [
      [470, 240],
      [470, 190],
      [360, 190],
    ],
    [
      [300, 480],
      [360, 480],
      [360, 420],
    ],
    [
      [190, 740],
      [300, 740],
      [300, 660],
    ],
  ];
  stems.forEach((l) => {
    c.beginPath();
    l.forEach((q, n) => moveOrLine(c, n === 0, q[0], q[1]));
    c.stroke();
  });
  const knots: [number, number, number][] = [
    [430, 300, 17],
    [330, 250, 15],
    [250, 350, 18],
    [250, 450, 14],
    [200, 640, 18],
    [200, 480, 14],
    [470, 190, 14],
    [360, 190, 13],
    [360, 420, 15],
    [300, 480, 16],
    [300, 660, 15],
    [190, 740, 15],
    [300, 740, 13],
    [400, 225, 10],
    [290, 300, 10],
    [215, 560, 10],
    [260, 600, 10],
    [330, 310, 9],
  ];
  knots.forEach((q, n) => {
    if (n % 3 === 1)
      M.shah(
        q[0],
        q[1],
        q[2] * 1.25,
        ((n % 4) * Math.PI) / 2,
        [p.ivory, p.rose, p.sky][n % 3]!,
        p.gold,
        p.ground,
      );
    else
      dia(
        q[0],
        q[1],
        q[2],
        [p.ivory, p.sky, p.rose, p.gold, p.green][n % 5]!,
        [p.ground, p.ivory][n % 2]!,
      );
  });
  const cornerStar: Layer[] = [
    [262, p.line],
    [256, p.ivory],
    [246, p.line],
    [240, p.alt === p.field ? p.ground : p.alt],
  ];
  cornerStar.forEach((l) => star(B, B, l[0], l[1]));
  c.strokeStyle = p.gold;
  c.lineWidth = 4;
  c.beginPath();
  c.moveTo(B + 20, B + 170);
  c.lineTo(B + 20, B + 95);
  c.lineTo(B + 75, B + 95);
  c.lineTo(B + 75, B + 20);
  c.lineTo(B + 130, B + 20);
  c.stroke();
  const cornerDia: [number, number, number][] = [
    [20, 170, 12],
    [75, 95, 17],
    [130, 20, 12],
    [38, 48, 15],
    [30, 125, 10],
    [100, 50, 10],
  ];
  cornerDia.forEach((q, n) =>
    dia(B + q[0], B + q[1], q[2], [p.rose, p.ivory, p.sky, p.gold][n % 4]!, p.field),
  );
  const centreStar: Layer[] = [
    [300, p.line],
    [293, p.ivory],
    [280, p.line],
    [273, p.ground],
    [196, p.line],
    [190, p.gold],
    [180, p.line],
    [174, p.field],
    [104, p.line],
    [98, p.ivory],
    [60, p.line],
    [54, p.sky],
    [30, p.line],
    [25, p.gold],
  ];
  centreStar.forEach((l) => star(X, Y, l[0], l[1]));
  for (i = 0; i < 8; i++) {
    const a = ((i + 0.5) / 8) * TAU;
    M.shah(
      X + Math.cos(a) * 128,
      Y + Math.sin(a) * 170,
      21,
      a + Math.PI / 2,
      p.ivory,
      p.rose,
      p.gold,
    );
    dia(X + Math.cos(a + 0.39) * 152, Y + Math.sin(a + 0.39) * 205, 13, p.sky, p.ivory);
    dia(X + Math.cos(a) * 74, Y + Math.sin(a) * 98, 12, p.ivory, p.ground);
    M.ros(X + Math.cos(a) * 46, Y + Math.sin(a) * 60, 8, 6, p.field, p.gold, p.gold);
  }
};

/** Boteh faces one way, so its field is drawn whole by botehField instead of as a mirrored quarter. */
const boteh: Design = () => {};

export const DESIGNS: Record<CarpetId, Design> = { toranj, mahi, heriz, boteh };

/** Boteh's field: rows of boteh, turned left in one row and right in the next, drawn whole. */
export function botehField(c: Ctx, p: Palette, M: Motifs, B: number, U: number) {
  const n = 8;
  const s = (1000 - 2 * B) / n;
  const rows = Math.ceil((2 * U - 2 * B) / (s * 1.3));
  const ks = [p.ground, p.alt, p.sky, p.rose, p.green];
  for (let j = 0; j <= rows; j++)
    for (let i = -1; i <= n; i++) {
      const x = B + (i + 0.5 + (j % 2) * 0.5) * s;
      const y = B + (j + 0.45) * s * 1.3;
      const k = ks[(((i + j * 2) % 5) + 5) % 5]!;
      const k2 = ks[(((i + j * 2 + 3) % 5) + 5) % 5]!;
      c.save();
      c.translate(x, y);
      if (j % 2) c.scale(-1, 1);
      const layers: Layer[] = [
        [1.08, p.line],
        [1.02, p.ivory],
        [0.9, p.line],
        [0.86, k],
        [0.55, p.line],
        [0.5, p.gold],
        [0.36, k2],
      ];
      layers.forEach((l) => {
        const z = s * l[0];
        c.fillStyle = l[1];
        c.beginPath();
        c.moveTo(0, z * 0.5);
        c.bezierCurveTo(z * 0.44, z * 0.5, z * 0.46, z * 0.05, z * 0.18, -z * 0.2);
        c.bezierCurveTo(0, -z * 0.38, z * 0.1, -z * 0.52, z * 0.32, -z * 0.44);
        c.bezierCurveTo(-z * 0.04, -z * 0.66, -z * 0.2, -z * 0.3, -z * 0.27, -z * 0.1);
        c.bezierCurveTo(-z * 0.42, z * 0.1, -z * 0.44, z * 0.5, 0, z * 0.5);
        c.fill();
      });
      M.ros(0, s * 0.16, s * 0.13, 8, p.ivory, p.rose, p.gold);
      c.restore();
      const fx = x + s * 0.5;
      const fy = y + s * 0.04;
      M.leaf(fx, fy + 9, 13, -0.5, 0.2, p.green);
      M.leaf(fx, fy + 9, 13, -2.64, -0.2, p.green);
      M.ros(fx, fy, 6.5, 6, p.ivory, p.rose, p.ground);
    }
}
