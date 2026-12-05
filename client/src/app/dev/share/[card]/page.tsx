import { brand } from '@gereh/shared';
import { notFound } from 'next/navigation';
import { ShareCarpet } from '@/components/site/share-carpet';
import { devPagesOnly } from '@/lib/dev-pages';
import { SHARE_IMAGE, shareCard, shareCardIds, type ShareCardId } from '@/lib/share';

export const metadata = { title: 'Gereh share image (dev)' };

/**
 * Scratch page: one page's share image at 1200 × 630, with the site's fonts and a carpet drawn
 * by the loom code. `scripts/make-share-images.mjs` screenshots it into public/og/.
 */
export default async function DevSharePage({ params }: PageProps<'/dev/share/[card]'>) {
  devPagesOnly();
  const id = (await params).card;
  if (!(shareCardIds as readonly string[]).includes(id)) notFound();
  const card = shareCard(id as ShareCardId);

  return (
    <div
      id="share"
      className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-[72px] overflow-hidden bg-stone px-[88px] text-ink"
      style={SHARE_IMAGE}
    >
      <ShareCarpet carpetId={card.carpetId} dye={card.dye} />
      <div className="grid gap-[20px]">
        <p className="font-display text-[44px] leading-none">{brand}</p>
        <p className="font-display text-[80px] leading-[1.05]">{card.heading}</p>
        {card.line && <p className="text-[36px] text-soft">{card.line}</p>}
      </div>
    </div>
  );
}
