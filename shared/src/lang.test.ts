import { describe, expect, it } from 'vitest';
import * as shared from './index';
import { carpetById, carpetPage, composeVisitMessage, formatNumber, formatSize } from './index';

/** Keys whose values are addresses, ids or colors, never words. */
const notWords = new Set([
  'href',
  'email',
  'id',
  'carpetId',
  'dyeId',
  'defaultDye',
  'chip',
  'onChip',
]);

/** Every word a text holds, with where it is. Functions are called with numbers for their slots. */
function words(value: unknown, path: string): [string, string][] {
  if (typeof value === 'string') return [[path, value]];
  if (typeof value === 'function') return words(value(1, 2, 3), `${path}()`);
  if (Array.isArray(value)) return value.flatMap((item, i) => words(item, `${path}[${i}]`));
  // Plain objects only: the visit form's schemas are in both languages too, but are not text.
  if (value && Object.getPrototypeOf(value) === Object.prototype) {
    return Object.entries(value).flatMap(([key, item]) =>
      notWords.has(key) ? [] : words(item, `${path}.${key}`),
    );
  }
  return [];
}

/** Each export that holds a text in both languages, by its name. */
const bilingual = Object.entries(shared).filter(
  ([, value]) => value && typeof value === 'object' && 'en' in value && 'fa' in value,
) as [string, { en: unknown; fa: unknown }][];

describe('Persian text', () => {
  it('covers every text the site has in both languages', () => {
    expect(bilingual.map(([name]) => name)).toEqual(
      expect.arrayContaining(['homePage', 'visitPage', 'carpets', 'dyes', 'towns', 'labels']),
    );
  });

  it('has no Latin letters, so no English is left untranslated', () => {
    const latin = bilingual
      .flatMap(([name, text]) => words(text.fa, name))
      .filter(([, word]) => /[A-Za-z]/.test(word));
    expect(latin).toEqual([]);
  });
});

describe('numbers in Persian', () => {
  it('writes digits and separators the Persian way', () => {
    expect(formatNumber(1234567, 'fa')).toBe('۱٬۲۳۴٬۵۶۷');
    expect(formatSize(carpetById('toranj'), 'fa')).toBe('۳٫۰ × ۲٫۰ متر');
    expect(carpetPage.fa.knotCount(300, 450)).toBe('۳۰۰ در عرض، ۴۵۰ در طول، روی هم ۱۳۵٬۰۰۰');
  });
});

describe('composeVisitMessage in Persian', () => {
  it('writes every answer in its place, naming the carpet by its Persian name', () => {
    expect(
      composeVisitMessage(
        { name: ' سارا ', carpet: 'heriz', when: 'پنجشنبه', room: '', note: 'دو بچه داریم.' },
        'fa',
      ),
    ).toBe(
      'سلام،\n\nمی‌خواهم برای دیدن فرش ستاره وقت بگیرم.\nزمان مناسب برای من: پنجشنبه.\n\nدو بچه داریم.\n\nبا سپاس،\nسارا',
    );
  });

  it('asks for a visit without a carpet when none is chosen', () => {
    expect(composeVisitMessage({ name: '', carpet: '', when: '', room: '', note: '' }, 'fa')).toBe(
      'سلام،\n\nمی‌خواهم برای بازدید وقت بگیرم.\n\nبا سپاس،',
    );
  });
});
