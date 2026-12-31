import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  carpetById,
  carpetNeighbours,
  carpetIds,
  carpets,
  careTips,
  craftSteps,
  dyeIds,
  dyePanels,
  formatSize,
  spills,
  towns,
} from './index';

// The demo's sources: every text here must appear in them word for word.
const legacy = (file: string) =>
  readFileSync(new URL(`../../legacy/${file}`, import.meta.url), 'utf8');
const build = legacy('build.mjs');
const loom = legacy('site/loom.js');
const siteJs = legacy('site/site.js');

describe('catalog', () => {
  it('lists every carpet id once, in order', () => {
    expect(carpets.en.map((carpet) => carpet.id)).toEqual([...carpetIds]);
  });

  it.each(carpets.en)('$id matches the demo', (carpet) => {
    // loom.js: {n:'Toranj',d:'toranj',p:'madder',w:2,h:3,town:'Kashan',k:860}
    expect(loom).toContain(
      `{n:'${carpet.name}',d:'${carpet.id}',p:'${carpet.defaultDye}',w:${carpet.widthM},h:${carpet.lengthM},town:'${carpet.town}',k:${carpet.knotsAcross}}`,
    );
    // build.mjs: size string, lede, field and centre texts
    expect(build).toContain(
      `${carpet.id}:{n:'${carpet.name}',town:'${carpet.town}',size:'${formatSize(carpet, 'en')}',dye:'${carpet.defaultDye}',`,
    );
    for (const text of [carpet.lede, carpet.field, carpet.centre])
      expect(build).toContain(`'${text}'`);
  });

  it('loops through the carpets as the demo links them', () => {
    // build.mjs: a=keys[(i+3)%4], b=keys[(i+1)%4]
    const names = (id: (typeof carpetIds)[number]) => {
      const { previous, next } = carpetNeighbours(id, 'en');
      return [previous.id, next.id];
    };
    expect(names('toranj')).toEqual(['boteh', 'mahi']);
    expect(names('mahi')).toEqual(['toranj', 'heriz']);
    expect(names('boteh')).toEqual(['heriz', 'toranj']);
  });

  it('formats sizes as length × width', () => {
    expect(formatSize(carpetById('toranj'), 'en')).toBe('3.0 × 2.0 m');
    expect(formatSize(carpetById('boteh'), 'en')).toBe('1.5 × 1.0 m');
  });
});

describe('content', () => {
  it('copies the towns exactly', () => {
    for (const t of towns.en) {
      const { x, y, size } = t.crop;
      const crop = [x, y, size].map((n) => String(n).replace(/^0/, '')).join(' ');
      expect(build).toContain(`['${t.carpetId}','${t.name}','${t.text}','${crop}']`);
      expect(siteJs).toContain(`['${t.name}',${t.lat},${t.lon},'${t.carpetId}']`);
    }
  });

  it('copies the care tips and spills exactly, in order', () => {
    const list = (items: readonly { title: string; text: string }[]) =>
      `[${items.map((i) => `['${i.title}','${i.text}']`).join(',')}]`;
    expect(build).toContain(`const CARE=${list(careTips.en)};`);
    expect(build).toContain(`const SPILL=${list(spills.en)};`);
  });

  it('copies the craft steps and dye panels exactly', () => {
    for (const step of craftSteps.en) {
      expect(build).toContain(`<div><h3>${step.title}</h3><p class="soft">${step.text}</p></div>`);
    }
    expect(dyePanels.en.map((panel) => panel.dyeId)).toEqual([...dyeIds]);
    for (const panel of dyePanels.en) {
      expect(build).toContain(`<h3>${panel.title}</h3><p>${panel.text}</p>`);
    }
  });
});
