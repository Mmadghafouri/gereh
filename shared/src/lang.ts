/** The site's languages: English, the original, and Persian, whose pages are under /fa. */
export const langs = ['en', 'fa'] as const;
export type Lang = (typeof langs)[number];

/** Each language's name in itself, read out by the language switch. */
export const langNames: Record<Lang, string> = { en: 'English', fa: 'فارسی' };

/** Each language's short name in itself, shown by the language switch: EN | فا. */
export const langCodes: Record<Lang, string> = { en: 'EN', fa: 'فا' };

/** Keys whose values are not words, which a translation keeps exactly: addresses and ids. */
type Fixed = 'href' | 'id' | 'carpetId' | 'dyeId';

/**
 * What a translation of `T` must provide: the same shape, with any words. Numbers, and the
 * values of the keys in Fixed, stay exactly as in `T`.
 */
export type Translation<T> = T extends string
  ? string
  : T extends (...args: infer A) => infer R
    ? (...args: A) => Translation<R>
    : T extends object
      ? { readonly [K in keyof T]: K extends Fixed ? T[K] : Translation<T[K]> }
      : T;

/**
 * Text in both languages, side by side: the English, and the Persian in its shape. TypeScript
 * rejects a Persian text with a string missing, added or out of place.
 */
export function inLangs<const T>(text: {
  en: T;
  fa: NoInfer<Translation<T>>;
}): Record<Lang, Translation<T>> {
  return text as unknown as Record<Lang, Translation<T>>;
}

/** A number as each language writes it: 1,234 in English and ۱٬۲۳۴ in Persian. */
export function formatNumber(n: number, lang: Lang, options?: Intl.NumberFormatOptions): string {
  return n.toLocaleString(lang === 'fa' ? 'fa-IR' : 'en-US', options);
}
