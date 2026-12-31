import { ShareImage } from '@/components/site/share-image';
import { devPagesOnly } from '@/lib/dev-pages';

export const metadata = { title: 'Gereh share image (dev)' };

/** Scratch page: one page's English share image. `scripts/make-share-images.mts` screenshots it. */
export default async function DevSharePage({ params }: PageProps<'/dev/share/[card]'>) {
  devPagesOnly();
  return <ShareImage id={(await params).card} lang="en" />;
}
