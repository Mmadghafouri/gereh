import {
  brand,
  carpetById,
  carpetIds,
  carpetPage,
  carePage,
  collectionPage,
  craftPage,
  homePage,
  pageLinks,
  pageTitles,
  townsPage,
  visitPage,
  type CarpetId,
  type DyeId,
} from '@gereh/shared';
import type { Metadata } from 'next';

/** Every page that has its own share image, by the name of its image file in public/og/. */
export const shareCardIds = [
  'home',
  'collection',
  'craft',
  'towns',
  'care',
  'visit',
  ...carpetIds,
] as const;
export type ShareCardId = (typeof shareCardIds)[number];

export const SHARE_IMAGE = { width: 1200, height: 630 } as const;

interface ShareCard {
  /** The browser title, and the title of a shared link. */
  title: string;
  /** The page's own lede, used as its description. */
  description: string;
  /** The large line on the share image. */
  heading: string;
  /** The smaller line under it. */
  line?: string;
  carpetId: CarpetId;
  dye: DyeId;
}

const toranj: Pick<ShareCard, 'carpetId' | 'dye'> = { carpetId: 'toranj', dye: 'madder' };

function isCarpetId(id: ShareCardId): id is CarpetId {
  return (carpetIds as readonly string[]).includes(id);
}

/** What a page's share image and description say. */
export function shareCard(id: ShareCardId): ShareCard {
  if (isCarpetId(id)) {
    const carpet = carpetById(id);
    return {
      title: carpetPage.title(carpet.name),
      description: carpet.lede,
      heading: carpet.name,
      line: carpet.town,
      carpetId: carpet.id,
      dye: carpet.defaultDye,
    };
  }
  // An inner page's name, as the header shows it.
  const name = (page: string) => pageLinks.find((link) => link.href === `/${page}`)?.label ?? page;
  const pages = {
    home: { title: pageTitles.home, description: homePage.text, heading: homePage.heading },
    collection: {
      title: pageTitles.collection,
      description: collectionPage.lede,
      heading: name('collection'),
    },
    craft: { title: pageTitles.craft, description: craftPage.lede, heading: name('craft') },
    towns: { title: pageTitles.towns, description: townsPage.lede, heading: name('towns') },
    care: { title: pageTitles.care, description: carePage.lede, heading: name('care') },
    visit: { title: pageTitles.visit, description: visitPage.lede, heading: name('visit') },
  } satisfies Record<Exclude<ShareCardId, CarpetId>, Omit<ShareCard, 'carpetId' | 'dye'>>;
  return { ...pages[id], ...toranj };
}

/** A page's title, description and share image, for Next.js metadata. */
export function pageMetadata(id: ShareCardId): Metadata {
  const { title, description } = shareCard(id);
  const images = [{ url: `/og/${id}.png`, ...SHARE_IMAGE, alt: title }];
  return {
    title,
    description,
    openGraph: { type: 'website', siteName: brand, title, description, images },
    twitter: { card: 'summary_large_image', title, description, images },
  };
}
