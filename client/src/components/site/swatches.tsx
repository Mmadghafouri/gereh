'use client';

import { dyeById, dyes, labels, type DyeId } from '@gereh/shared';
import type { CSSProperties } from 'react';
import { useLang } from '@/lib/lang';
import { useDye } from './dye-provider';

interface SwatchesProps {
  /** Give both to control the row yourself (the home page does); otherwise it uses DyeProvider. */
  value?: DyeId;
  onChange?: (dye: DyeId) => void;
}

/** The swatch row: "Dyed in {dye name}" and four round dye buttons. */
export function Swatches({ value, onChange }: SwatchesProps) {
  if (value !== undefined && onChange) return <SwatchRow value={value} onChange={onChange} />;
  return <ProvidedSwatches />;
}

function ProvidedSwatches() {
  const { dye, setDye } = useDye();
  return <SwatchRow value={dye} onChange={setDye} />;
}

function SwatchRow({ value, onChange }: { value: DyeId; onChange: (dye: DyeId) => void }) {
  const lang = useLang();
  return (
    <fieldset>
      <legend className="mb-[.35rem] text-soft">
        {labels[lang].dyedIn} <span>{dyeById(value, lang).name}</span>
      </legend>
      <div className="-ms-2 flex">
        {dyes[lang].map((dye) => (
          <button
            key={dye.id}
            type="button"
            aria-pressed={dye.id === value}
            aria-label={dye.name}
            title={dye.name}
            onClick={() => onChange(dye.id)}
            style={{ '--chip': dye.chip } as CSSProperties}
            className="grid size-11 cursor-pointer place-items-center focus-visible:outline-offset-[-2px] before:size-6 before:rounded-full before:bg-(--chip) before:[transition:box-shadow_.2s] before:content-[''] aria-pressed:before:shadow-[0_0_0_3px_var(--color-stone),0_0_0_5px_var(--color-ink)]"
          />
        ))}
      </div>
    </fieldset>
  );
}
