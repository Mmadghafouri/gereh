/**
 * Text and links that every page shares, in both languages. The English is copied exactly from
 * legacy/build.mjs.
 */
import { inLangs } from './lang';

export interface NavLink {
  href: string;
  label: string;
}

export const brand = inLangs({ en: 'Gereh', fa: 'گره' });

/** The inner pages, in the order the header lists them. */
export const pageLinks = inLangs<readonly NavLink[]>({
  en: [
    { href: '/collection', label: 'Collection' },
    { href: '/craft', label: 'Craft' },
    { href: '/towns', label: 'Towns' },
    { href: '/care', label: 'Care' },
    { href: '/visit', label: 'Visit' },
  ],
  fa: [
    { href: '/collection', label: 'مجموعه' },
    { href: '/craft', label: 'بافت' },
    { href: '/towns', label: 'شهرها' },
    { href: '/care', label: 'نگهداری' },
    { href: '/visit', label: 'بازدید' },
  ],
});

/** The footer's links: home, then the inner pages. */
export const footerLinks = inLangs<readonly NavLink[]>({
  en: [{ href: '/', label: 'Home' }, ...pageLinks.en],
  fa: [{ href: '/', label: 'خانه' }, ...pageLinks.fa],
});

export const contact = inLangs({
  en: { hours: 'Viewings by appointment', email: 'hello@example.com' },
  fa: { hours: 'بازدید با وقت قبلی', email: 'hello@example.com' },
});

export const demoNote = inLangs({
  en: 'Design demo. The carpets and their details are examples.',
  fa: 'نمونهٔ طراحی. فرش‌ها و جزئیاتشان نمونه‌اند.',
});

/** Browser tab titles. Carpet pages are "Gereh {carpet name}". */
export const pageTitles = inLangs({
  en: {
    home: 'Gereh Carpets',
    collection: 'Gereh Collection',
    craft: 'Gereh Craft',
    towns: 'Gereh Towns',
    care: 'Gereh Care',
    visit: 'Gereh Visit',
  },
  fa: {
    home: 'فرش گره',
    collection: 'گره | مجموعه',
    craft: 'گره | بافت',
    towns: 'گره | شهرها',
    care: 'گره | نگهداری',
    visit: 'گره | بازدید',
  },
});

/** Labels several pages share, which the demo wrote into its markup. */
export const labels = inLangs({
  en: {
    /** The header's navigation. */
    mainNav: 'Main',
    /** The carpet page's links to its neighbors. */
    otherCarpets: 'Other carpets',
    /** Before the dye name, over the swatch row. */
    dyedIn: 'Dyed in',
    /** A carpet drawn in one dye, as its image's text alternative. */
    carpetInDye: (carpet: string, dye: string) => `${carpet} in ${dye}`,
  },
  fa: {
    mainNav: 'اصلی',
    otherCarpets: 'فرش‌های دیگر',
    dyedIn: 'رنگ‌شده با',
    carpetInDye: (carpet: string, dye: string) => `${carpet} با رنگ ${dye}`,
  },
});
