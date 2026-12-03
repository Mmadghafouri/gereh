// Measures how smooth the home page is, from a production build with a graphics card:
//   npx next build && npx next start -p 3100     (in client/)
//   node scripts/measure-home.mjs [base URL]     (default http://localhost:3100)
// Prints JSON. For each moment (loading, a dye change, opening the room, each view):
//   longest   the longest task on the page's main thread, in ms: what freezes scrolling and input
//   scene     the longest gap between two frames of the scene, in ms, on whichever thread draws it
//   frameJs   the median time of the main thread's work per animation frame, in ms
// The browser draws with the machine's graphics card (ANGLE on Direct3D 11 on Windows), unlike
// the end-to-end tests, which may draw in software.
import { chromium } from '@playwright/test';

const base = process.argv[2] ?? 'http://localhost:3100';
const browser = await chromium.launch({
  args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'],
});
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
const cdp = await page.context().newCDPSession(page);
const errors = [];
page.on('console', (m) => {
  if (m.type() === 'error' || m.type() === 'warning') errors.push(m.text());
});

/** Records a trace while `act` runs and `ms` after, and sums it up. */
async function measure(act, ms) {
  const events = [];
  const collect = (e) => events.push(...e.value);
  cdp.on('Tracing.dataCollected', collect);
  const complete = new Promise((resolve) => cdp.once('Tracing.tracingComplete', resolve));
  await cdp.send('Tracing.start', {
    categories: 'devtools.timeline,disabled-by-default-devtools.timeline',
    transferMode: 'ReportEvents',
  });
  await act();
  await page.waitForTimeout(ms);
  await cdp.send('Tracing.end');
  await complete;
  cdp.off('Tracing.dataCollected', collect);

  const threads = new Map();
  for (const e of events)
    if (e.name === 'thread_name') threads.set(`${e.pid}:${e.tid}`, e.args.name);
  const on = (e, name) => threads.get(`${e.pid}:${e.tid}`)?.startsWith(name);
  const main = events.filter((e) => on(e, 'CrRendererMain'));
  const longest = Math.max(
    0,
    ...main.filter((e) => e.name === 'RunTask' && e.ph === 'X').map((e) => e.dur / 1000),
  );
  const frameJs = main
    .filter((e) => e.name === 'FireAnimationFrame' && e.ph === 'X')
    .map((e) => e.dur / 1000)
    .sort((a, b) => a - b);
  // The scene's frames: animation frames on the thread that draws it, the page's own or a
  // worker's, whichever had more.
  const byThread = new Map();
  for (const e of events)
    if (e.name === 'FireAnimationFrame' && e.ph === 'X') {
      const k = `${e.pid}:${e.tid}`;
      if (on(e, 'CrRendererMain') || on(e, 'DedicatedWorker'))
        byThread.set(k, [...(byThread.get(k) ?? []), e.ts / 1000]);
    }
  const frames = [...byThread.values()].sort((a, b) => b.length - a.length)[0] ?? [];
  frames.sort((a, b) => a - b);
  const scene = Math.max(0, ...frames.slice(1).map((t, i) => t - frames[i]));
  const r = (v) => Math.round(v * 10) / 10;
  return {
    longest: r(longest),
    scene: r(scene),
    frameJs: r(frameJs[frameJs.length >> 1] ?? 0),
  };
}

const out = {};
const button = (name) => page.getByRole('button', { name, exact: true }).first();
out.gpu = 'unknown';
out.load = await measure(() => page.goto(base), 8000);
out.gpu = await page.evaluate(() => {
  const gl = document.createElement('canvas').getContext('webgl');
  const i = gl?.getExtension('WEBGL_debug_renderer_info');
  return i ? gl.getParameter(i.UNMASKED_RENDERER_WEBGL) : 'none';
});
out.yardIdle = await measure(async () => {}, 3000);
for (const dye of ['indigo', 'turquoise', 'weld gold', 'madder'])
  out[`yard ${dye}`] = await measure(() => button(dye).click(), 3000);
out.room = await measure(() => button('The room').click(), 4000);
out.roomIdle = await measure(async () => {}, 3000);
out['room indigo'] = await measure(() => button('indigo').click(), 3000);
out['room carpet'] = await measure(() => button('The carpet').click(), 3000);
out['room weave'] = await measure(() => button('The weave').click(), 3000);
out['yard again'] = await measure(() => button('The yard').click(), 3000);
out['yard carpet'] = await measure(() => button('The carpet').click(), 3000);
out.errors = errors;
await browser.close();
console.log(JSON.stringify(out, null, 1));
