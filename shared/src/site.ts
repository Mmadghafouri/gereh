/** Text and links that every page shares. Copied exactly from legacy/build.mjs. */

export const brand = 'Gereh';

export interface NavLink {
  href: string;
  label: string;
}

/** The inner pages, in the order the header lists them. */
export const pageLinks: readonly NavLink[] = [
  { href: '/collection', label: 'Collection' },
  { href: '/craft', label: 'Craft' },
  { href: '/towns', label: 'Towns' },
  { href: '/care', label: 'Care' },
  { href: '/visit', label: 'Visit' },
];

/** The footer's links: home, then the inner pages. */
export const footerLinks: readonly NavLink[] = [{ href: '/', label: 'Home' }, ...pageLinks];

export const contact = {
  hours: 'Viewings by appointment',
  email: 'hello@example.com',
};

export const demoNote = 'Design demo. The carpets and their details are examples.';

/** Browser tab titles. Carpet pages are "Gereh {carpet name}". */
export const pageTitles = {
  home: 'Gereh Carpets',
  collection: 'Gereh Collection',
  craft: 'Gereh Craft',
  towns: 'Gereh Towns',
  care: 'Gereh Care',
  visit: 'Gereh Visit',
} as const;
