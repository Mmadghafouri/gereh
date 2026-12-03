'use client';

import { defaultDyeId, type DyeId } from '@gereh/shared';
import { createContext, use, useMemo, useState, type ReactNode } from 'react';
import { dyeStyle } from '@/lib/dye';

interface DyeState {
  dye: DyeId;
  setDye: (dye: DyeId) => void;
}

const DyeContext = createContext<DyeState | null>(null);

/**
 * The page's dye. Each page renders its own, so every page starts in its own dye and a
 * choice does not carry over to the next page, as in the demo. The wrapper sets --dye and
 * --on-dye in the server's HTML, so the first paint already has the right colors.
 */
export function DyeProvider({
  initialDye = defaultDyeId,
  children,
}: {
  initialDye?: DyeId;
  children: ReactNode;
}) {
  const [dye, setDye] = useState(initialDye);
  const value = useMemo(() => ({ dye, setDye }), [dye]);
  return (
    <DyeContext value={value}>
      <div className="contents" style={dyeStyle(dye)}>
        {children}
      </div>
    </DyeContext>
  );
}

export function useDye(): DyeState {
  const state = use(DyeContext);
  if (!state) throw new Error('useDye must be used inside a DyeProvider');
  return state;
}
