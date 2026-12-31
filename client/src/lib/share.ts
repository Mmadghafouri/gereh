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
  type Lang,
} from '@gereh/shared';
import type { Metadata } from 'next';
import { pathIn } from './paths';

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

/** What a page's share image and description say, in `lang`. */
export function shareCard(id: ShareCardId, lang: Lang): ShareCard {
  if (isCarpetId(id)) {
    const carpet = carpetById(id, lang);
    return {
      title: carpetPage[lang].title(carpet.name),
      description: carpet.lede,
      heading: carpet.name,
      line: carpet.town,
      carpetId: carpet.id,
      dye: carpet.defaultDye,
    };
  }
  // An inner page's name, as the header shows it.
  const name = (page: string) =>
    pageLinks[lang].find((link) => link.href === `/${page}`)?.label ?? page;
  const titles = pageTitles[lang];
  const pages = {
    home: { title: titles.home, description: homePage[lang].text, heading: homePage[lang].heading },
    collection: {
      title: titles.collection,
      description: collectionPage[lang].lede,
      heading: name('collection'),
    },
    craft: { title: titles.craft, description: craftPage[lang].lede, heading: name('craft') },
    towns: { title: titles.towns, description: townsPage[lang].lede, heading: name('towns') },
    care: { title: titles.care, description: carePage[lang].lede, heading: name('care') },
    visit: { title: titles.visit, description: visitPage[lang].lede, heading: name('visit') },
  } satisfies Record<Exclude<ShareCardId, CarpetId>, Omit<ShareCard, 'carpetId' | 'dye'>>;
  return { ...pages[id], ...toranj };
}

/** A page's English address. */
function pagePath(id: ShareCardId): string {
  if (id === 'home') return '/';
  return isCarpetId(id) ? `/carpets/${id}` : `/${id}`;
}

/** A share image's file in public/: og/{page}.png in English, og/fa/{page}.png in Persian. */
export function shareImagePath(id: ShareCardId, lang: Lang): string {
  return lang === 'en' ? `/og/${id}.png` : `/og/${lang}/${id}.png`;
}

/**
 * A page's title, description and share image in `lang`, and the address of its copy in each
 * language, for Next.js metadata.
 */
export function pageMetadata(id: ShareCardId, lang: Lang): Metadata {
  const { title, description } = shareCard(id, lang);
  const images = [{ url: shareImagePath(id, lang), ...SHARE_IMAGE, alt: title }];
  const path = pagePath(id);
  return {
    title,
    description,
    alternates: { languages: { en: path, fa: pathIn('fa', path) } },
    openGraph: {
      type: 'website',
      siteName: brand[lang],
      locale: lang === 'fa' ? 'fa_IR' : 'en_US',
      title,
      description,
      images,
    },
    twitter: { card: 'summary_large_image', title, description, images },
  };
}
