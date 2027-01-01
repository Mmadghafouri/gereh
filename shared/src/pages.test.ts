import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  carePage,
  carpetPage,
  collectionPage,
  craftPage,
  homePage,
  townsPage,
  visitPage,
} from './index';

// Every text here must appear in the demo's build script word for word.
const build = readFileSync(new URL('../../legacy/build.mjs', import.meta.url), 'utf8');

describe('collection page text', () => {
  it('copies the heading, lede and dye band exactly', () => {
    expect(build).toContain(
      `<h1>${collectionPage.en.heading}</h1><p class="lede">${collectionPage.en.lede}</p>`,
    );
    const { heading, text, link } = collectionPage.en.band;
    expect(build).toContain(`band('${heading}','${text}','visit.html','${link.label}')`);
    expect(build).toContain('>See ${P[k].n}</a>');
    expect(collectionPage.en.seeCarpet('Setareh')).toBe('See Setareh');
  });
});

describe('carpet page text', () => {
  it('copies the copy column exactly', () => {
    expect(build).toContain(`<p class="soft">${carpetPage.en.hint}</p>`);
    expect(build).toContain(
      `<a class="link" href="visit.html">${carpetPage.en.visitLink.label}</a>`,
    );
    const { design, size, knots } = carpetPage.en.facts;
    expect(build).toContain(`<dt>${design}</dt><dd>\${q.town}</dd><dt>${size}</dt>`);
    expect(build).toContain(`<dt>${knots}</dt><dd id="knots">`);
    expect(build).toContain('aria-label="${q.n} carpet, ${q.town}"');
    expect(carpetPage.en.carpetLabel('Mahi', 'Tabriz')).toBe('Mahi carpet, Tabriz');
    expect(carpetPage.en.title('Setareh')).toBe('Gereh Setareh');
  });

  it('copies the close crops exactly', () => {
    expect(build).toContain(`>${carpetPage.en.upClose}</h2>`);
    const { border, field, centre } = carpetPage.en.crops;
    expect(build).toContain(
      `aria-label="${border.label}"></canvas><figcaption><h3>${border.title}</h3><p class="soft">${border.text}</p>`,
    );
    expect(build).toContain(
      `aria-label="${field.label}"></canvas><figcaption><h3>${field.title}</h3>`,
    );
    expect(build).toContain(
      `aria-label="${centre.label}"></canvas><figcaption><h3>${centre.title}</h3>`,
    );
  });

  it('copies the room and the links exactly', () => {
    const { room } = carpetPage.en;
    expect(build).toContain(`<h2>${room.heading}</h2>`);
    expect(build).toContain(`>${room.lede}</p>`);
    expect(build).toContain('aria-label="${q.n} to scale in a room 4 by 5 meters"');
    expect(room.label('Boteh')).toBe('Boteh to scale in a room 4 by 5 meters');
    expect(build).toContain(
      `<span class="w">${room.width}</span><span class="h">${room.length}</span>`,
    );
    expect(build).toContain(`href="collection.html">${carpetPage.en.collectionLink}</a>`);
  });
});

describe('craft page text', () => {
  it('copies the head, loom and knots exactly', () => {
    expect(build).toContain(
      `<h1>${craftPage.en.heading}</h1><p class="lede">${craftPage.en.lede}</p>`,
    );
    expect(build).toContain(`aria-label="${craftPage.en.weaveLabel}"`);
    expect(build).toContain(`aria-label="${craftPage.en.loomLabel}"`);
    expect(build).toContain(`>${craftPage.en.knotsHeading}</h2>`);
    for (const knot of Object.values(craftPage.en.knots)) {
      expect(build).toContain(`'${knot.label}'`);
      expect(build).toContain(`<h3>${knot.title}</h3><p class="soft">${knot.text}</p>`);
    }
    expect(build).toContain(`>${craftPage.en.knotsNote}</p>`);
    expect(build).toContain(`<section aria-label="${craftPage.en.dyesLabel}">`);
    expect(build).toContain(`<h2>${craftPage.en.stepsHeading}</h2>`);
    const { heading, text, link } = craftPage.en.band;
    expect(build).toContain(`band('${heading}','${text}','collection.html','${link.label}')`);
    expect(craftPage.en.rowCount(1270, 1290, 546100)).toBe(
      'Row 1,270 of 1,290, 546,100 knots tied',
    );
  });
});

describe('towns page text', () => {
  it('copies the head, map and band exactly', () => {
    expect(build).toContain(
      `<h1>${townsPage.en.heading}</h1><p class="lede">${townsPage.en.lede}</p>`,
    );
    expect(build).toContain(`aria-label="${townsPage.en.mapLabel}"`);
    expect(build).toContain('>See ${P[t[0]].n}</a>');
    expect(build).toContain('aria-label="Detail of the ${P[t[0]].n} carpet"');
    expect(townsPage.en.cropLabel('Setareh')).toBe('Detail of the Setareh carpet');
    const { heading, text, link } = townsPage.en.band;
    expect(build).toContain(`band('${heading}','${text}','craft.html','${link.label}')`);
  });
});

describe('care page text', () => {
  it('copies the head, band, table and note exactly', () => {
    expect(build).toContain(
      `<h1>${carePage.en.heading}</h1><p class="lede">${carePage.en.lede}</p>`,
    );
    expect(build).toContain(`<h2>${carePage.en.band.heading}</h2><p>${carePage.en.band.text}</p>`);
    expect(build).toContain(`<h2>${carePage.en.spillsHeading}</h2>`);
    const { spill, todo } = carePage.en.columns;
    expect(build).toContain(`<th scope="col">${spill}</th><th scope="col">${todo}</th>`);
    expect(build).toContain(`>${carePage.en.note}</p>`);
  });
});

describe('visit page text', () => {
  it('copies the head, form and band exactly', () => {
    expect(build).toContain(
      `<h1>${visitPage.en.heading}</h1><p class="lede">${visitPage.en.lede}</p>`,
    );
    expect(build).toContain(`<h2>${visitPage.en.formHeading}</h2>`);
    const { fields, placeholders } = visitPage.en;
    expect(build).toContain(`>${fields.name}<input`);
    expect(build).toContain(`>${fields.carpet}<select`);
    expect(build).toContain(
      `>${fields.when}<input id="v-when" placeholder="${placeholders.when}">`,
    );
    expect(build).toContain(
      `>${fields.room}<input id="v-room" placeholder="${placeholders.room}">`,
    );
    expect(build).toContain(`>${fields.note}<input`);
    expect(build).toContain(`>${fields.message}<textarea`);
    expect(build).toContain(`<option value="">${visitPage.en.notSure}</option>`);
    expect(build).toContain('>${P[k].n}, ${P[k].town}</option>');
    expect(build).toContain(`type="submit">${visitPage.en.copy}</button>`);
    expect(build).toContain(
      `<h2>${visitPage.en.band.heading}</h2><p>${visitPage.en.band.text}</p>`,
    );
  });

  it('copies the copy messages exactly', () => {
    const script = readFileSync(new URL('../../legacy/site/site.js', import.meta.url), 'utf8');
    expect(script).toContain(`ok?'${visitPage.en.copied}':'${visitPage.en.copyFailed}'`);
    expect(script).toContain(`'Placed by latitude and longitude. Tabriz to Kashan is about '`);
    expect(townsPage.en.mapNote(1000)).toBe(
      'Placed by latitude and longitude. Tabriz to Kashan is about 1000 km in a straight line.',
    );
  });
});

describe('home page text', () => {
  const home = readFileSync(new URL('../../legacy/site/index.html', import.meta.url), 'utf8');

  it('copies the hero exactly', () => {
    const { nav } = homePage.en;
    expect(home).toContain(
      `<a href="${nav.carpets.href}">${nav.carpets.label}</a><a href="${nav.visit.href}">${nav.visit.label}</a><a class="more" href="${nav.more.href}">${nav.more.label}</a>`,
    );
    expect(home).toContain(`<h1>${homePage.en.heading}</h1>`);
    expect(home).toContain(`<p>${homePage.en.text}</p>`);
    expect(home).toContain(`role="group" aria-label="${homePage.en.viewsLabel}"`);
    for (const [id, label] of Object.entries(homePage.en.views)) {
      expect(home).toContain(`data-v="${id}">${label}</button>`);
    }
  });

  it('copies the scene text alternatives exactly', () => {
    const { yard, room, flat } = homePage.en.scenes;
    expect(home).toContain(`id="hallYard" tabindex="0" role="img" aria-label="${yard}"`);
    expect(home).toContain(`id="hallRoom" hidden tabindex="0" role="img" aria-label="${room}"`);
    expect(home).toContain(`n.setAttribute('aria-label','${flat}')`);
  });

  it('copies the loom, carpets, visit and page list exactly', () => {
    const [first, second] = homePage.en.loom.lines;
    expect(home).toContain(`<h2><span>${first}</span> <span>${second}</span></h2>`);
    expect(home).toContain(`<p>${homePage.en.loom.text}</p>`);
    expect(home).toContain(`<h2>${homePage.en.carpets.heading}</h2>`);
    expect(home).toContain(`>${homePage.en.carpets.caption}</p>`);
    const { visit } = homePage.en;
    expect(home).toContain(`<h2>${visit.heading}</h2>`);
    expect(home).toContain(
      `<p>${visit.text}</p><a class="btn" href="visit.html">${visit.link.label}</a>`,
    );
    expect(home).toContain(`aria-label="${homePage.en.pagesLabel}"`);
    expect(home).toContain(`href="visit.html">${homePage.en.visitPageLabel}</a></nav></footer>`);
  });
});
