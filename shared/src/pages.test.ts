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
      `<h1>${collectionPage.heading}</h1><p class="lede">${collectionPage.lede}</p>`,
    );
    const { heading, text, link } = collectionPage.band;
    expect(build).toContain(`band('${heading}','${text}','visit.html','${link.label}')`);
    expect(build).toContain('>See ${P[k].n}</a>');
    expect(collectionPage.seeCarpet('Setareh')).toBe('See Setareh');
  });
});

describe('carpet page text', () => {
  it('copies the copy column exactly', () => {
    expect(build).toContain(`<p class="soft">${carpetPage.hint}</p>`);
    expect(build).toContain(`<a class="link" href="visit.html">${carpetPage.visitLink.label}</a>`);
    const { design, size, knots } = carpetPage.facts;
    expect(build).toContain(`<dt>${design}</dt><dd>\${q.town}</dd><dt>${size}</dt>`);
    expect(build).toContain(`<dt>${knots}</dt><dd id="knots">`);
    expect(build).toContain('aria-label="${q.n} carpet, ${q.town}"');
    expect(carpetPage.carpetLabel('Mahi', 'Tabriz')).toBe('Mahi carpet, Tabriz');
    expect(carpetPage.title('Setareh')).toBe('Gereh Setareh');
  });

  it('copies the close crops exactly', () => {
    expect(build).toContain(`>${carpetPage.upClose}</h2>`);
    const { border, field, centre } = carpetPage.crops;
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
    const { room } = carpetPage;
    expect(build).toContain(`<h2>${room.heading}</h2>`);
    expect(build).toContain(`>${room.lede}</p>`);
    expect(build).toContain('aria-label="${q.n} to scale in a room 4 by 5 meters"');
    expect(room.label('Boteh')).toBe('Boteh to scale in a room 4 by 5 meters');
    expect(build).toContain(
      `<span class="w">${room.width}</span><span class="h">${room.length}</span>`,
    );
    expect(build).toContain(`href="collection.html">${carpetPage.collectionLink}</a>`);
  });
});

describe('craft page text', () => {
  it('copies the head, loom and knots exactly', () => {
    expect(build).toContain(`<h1>${craftPage.heading}</h1><p class="lede">${craftPage.lede}</p>`);
    expect(build).toContain(`aria-label="${craftPage.weaveLabel}"`);
    expect(build).toContain(`aria-label="${craftPage.loomLabel}"`);
    expect(build).toContain(`>${craftPage.knotsHeading}</h2>`);
    for (const knot of Object.values(craftPage.knots)) {
      expect(build).toContain(`'${knot.label}'`);
      expect(build).toContain(`<h3>${knot.title}</h3><p class="soft">${knot.text}</p>`);
    }
    expect(build).toContain(`>${craftPage.knotsNote}</p>`);
    expect(build).toContain(`<section aria-label="${craftPage.dyesLabel}">`);
    expect(build).toContain(`<h2>${craftPage.stepsHeading}</h2>`);
    const { heading, text, link } = craftPage.band;
    expect(build).toContain(`band('${heading}','${text}','collection.html','${link.label}')`);
    expect(craftPage.rowCount(1270, 1290, 546100)).toBe('Row 1,270 of 1,290, 546,100 knots tied');
  });
});

describe('towns page text', () => {
  it('copies the head, map and band exactly', () => {
    expect(build).toContain(`<h1>${townsPage.heading}</h1><p class="lede">${townsPage.lede}</p>`);
    expect(build).toContain(`aria-label="${townsPage.mapLabel}"`);
    expect(build).toContain('>See ${P[t[0]].n}</a>');
    expect(build).toContain('aria-label="Detail of the ${P[t[0]].n} carpet"');
    expect(townsPage.cropLabel('Setareh')).toBe('Detail of the Setareh carpet');
    const { heading, text, link } = townsPage.band;
    expect(build).toContain(`band('${heading}','${text}','craft.html','${link.label}')`);
  });
});

describe('care page text', () => {
  it('copies the head, band, table and note exactly', () => {
    expect(build).toContain(`<h1>${carePage.heading}</h1><p class="lede">${carePage.lede}</p>`);
    expect(build).toContain(`<h2>${carePage.band.heading}</h2><p>${carePage.band.text}</p>`);
    expect(build).toContain(`<h2>${carePage.spillsHeading}</h2>`);
    const { spill, todo } = carePage.columns;
    expect(build).toContain(`<th scope="col">${spill}</th><th scope="col">${todo}</th>`);
    expect(build).toContain(`>${carePage.note}</p>`);
  });
});

describe('visit page text', () => {
  it('copies the head, form and band exactly', () => {
    expect(build).toContain(`<h1>${visitPage.heading}</h1><p class="lede">${visitPage.lede}</p>`);
    expect(build).toContain(`<h2>${visitPage.formHeading}</h2>`);
    const { fields, placeholders } = visitPage;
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
    expect(build).toContain(`<option value="">${visitPage.notSure}</option>`);
    expect(build).toContain('>${P[k].n}, ${P[k].town}</option>');
    expect(build).toContain(`type="submit">${visitPage.copy}</button>`);
    expect(build).toContain(`role="status">${visitPage.noEmail}</p>`);
    expect(build).toContain(`<h2>${visitPage.band.heading}</h2><p>${visitPage.band.text}</p>`);
  });

  it('copies the copy messages exactly', () => {
    const script = readFileSync(new URL('../../legacy/site/site.js', import.meta.url), 'utf8');
    expect(script).toContain(`ok?'${visitPage.copied}':'${visitPage.copyFailed}'`);
    expect(script).toContain(`'Placed by latitude and longitude. Tabriz to Kashan is about '`);
    expect(townsPage.mapNote(1000)).toBe(
      'Placed by latitude and longitude. Tabriz to Kashan is about 1000 km in a straight line.',
    );
  });
});

describe('home page text', () => {
  const home = readFileSync(new URL('../../legacy/site/index.html', import.meta.url), 'utf8');

  it('copies the hero exactly', () => {
    const { nav } = homePage;
    expect(home).toContain(
      `<a href="${nav.carpets.href}">${nav.carpets.label}</a><a href="${nav.visit.href}">${nav.visit.label}</a><a class="more" href="${nav.more.href}">${nav.more.label}</a>`,
    );
    expect(home).toContain(`<h1>${homePage.heading}</h1>`);
    expect(home).toContain(`<p>${homePage.text}</p>`);
    expect(home).toContain(`role="group" aria-label="${homePage.viewsLabel}"`);
    for (const [id, label] of Object.entries(homePage.views)) {
      expect(home).toContain(`data-v="${id}">${label}</button>`);
    }
  });

  it('copies the scene text alternatives exactly', () => {
    const { yard, room, flat } = homePage.scenes;
    expect(home).toContain(`id="hallYard" tabindex="0" role="img" aria-label="${yard}"`);
    expect(home).toContain(`id="hallRoom" hidden tabindex="0" role="img" aria-label="${room}"`);
    expect(home).toContain(`n.setAttribute('aria-label','${flat}')`);
  });

  it('copies the loom, carpets, visit and page list exactly', () => {
    const [first, second] = homePage.loom.lines;
    expect(home).toContain(`<h2><span>${first}</span> <span>${second}</span></h2>`);
    expect(home).toContain(`<p>${homePage.loom.text}</p>`);
    expect(home).toContain(`<h2>${homePage.carpets.heading}</h2>`);
    expect(home).toContain(`>${homePage.carpets.caption}</p>`);
    const { visit } = homePage;
    expect(home).toContain(`<h2>${visit.heading}</h2>`);
    expect(home).toContain(
      `<p>${visit.text}</p><a class="btn" href="visit.html">${visit.link.label}</a>`,
    );
    expect(home).toContain(`aria-label="${homePage.pagesLabel}"`);
    expect(home).toContain(`href="visit.html">${homePage.visitPageLabel}</a></nav></footer>`);
  });
});
