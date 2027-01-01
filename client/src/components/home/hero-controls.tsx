'use client';

import { homePage, viewIds } from '@gereh/shared';
import { Swatches } from '@/components/site/swatches';
import { useLang } from '@/lib/lang';
import { useCarpetChoice } from './carpet-choice';

/** The hero's swatch row and view buttons, both reading and writing the carpet choice. */
export function HeroControls() {
  const { dye, setDye, view, setView, webgl } = useCarpetChoice();
  const t = homePage[useLang()];
  return (
    <>
      <Swatches value={dye} onChange={setDye} />
      <div
        role="group"
        aria-label={t.viewsLabel}
        // Without WebGL there is nothing to look around.
        hidden={!webgl}
        className="flex flex-wrap gap-x-[1.6rem] gap-y-1 max-md:gap-x-[.7rem] max-md:text-[1rem]"
      >
        {viewIds.map((id) => (
          <button
            key={id}
            type="button"
            aria-pressed={id === view}
            onClick={() => setView(id)}
            className="cursor-pointer bg-[linear-gradient(currentColor,currentColor)] bg-size-[0_1px] bg-position-[0_calc(100%-.4rem)] bg-no-repeat rtl:bg-position-[100%_calc(100%-.4rem)] py-[.6rem] text-soft [transition:background-size_.3s,color_.2s] hover:bg-size-[100%_1px] hover:text-ink aria-pressed:bg-size-[100%_1px] aria-pressed:text-ink"
          >
            {t.views[id]}
          </button>
        ))}
      </div>
    </>
  );
}
