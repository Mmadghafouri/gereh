import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { carpetPage, collectionPage } from './index';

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
