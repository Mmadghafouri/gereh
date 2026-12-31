import { brand, type Lang } from '@gereh/shared';
import { notFound } from 'next/navigation';
import { SHARE_IMAGE, shareCard, shareCardIds, type ShareCardId } from '@/lib/share';
import { ShareCarpet } from './share-carpet';

/**
 * One page's share image at 1200 × 630, in `lang`, with that language's fonts and a carpet drawn
 * by the loom code. For the scratch pages dev/share and fa/dev/share, which
 * `scripts/make-share-images.mts` screenshots into public/og/.
 */
export function ShareImage({ id, lang }: { id: string; lang: Lang }) {
  if (!(shareCardIds as readonly string[]).includes(id)) notFound();
  const card = shareCard(id as ShareCardId, lang);

  return (
    <div
      id="share"
      className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-[72px] overflow-hidden bg-stone px-[88px] text-ink"
      style={SHARE_IMAGE}
    >
      <ShareCarpet carpetId={card.carpetId} dye={card.dye} />
      <div className="grid gap-[20px]">
        <p className="font-display text-[44px] leading-none">{brand[lang]}</p>
        <p className="font-display text-[80px] leading-[1.05]">{card.heading}</p>
        {card.line && <p className="text-[36px] text-soft">{card.line}</p>}
      </div>
    </div>
  );
}
