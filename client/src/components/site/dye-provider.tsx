'use client';

import { defaultDyeId, type DyeId } from '@gereh/shared';
import { createContext, use, useEffect, useMemo, useState, type ReactNode } from 'react';
import { dyeStyle } from '@/lib/dye';
import { cn } from '@/lib/utils';

interface DyeState {
  dye: DyeId;
  /**
   * Changes the page's dye. `instant` skips the fades, for a dye the visitor didn't choose here,
   * such as one read from the address once the page has loaded.
   */
  setDye: (dye: DyeId, options?: { instant?: boolean }) => void;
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
  const [state, setState] = useState({ dye: initialDye, instant: false });

  // An instant change turns transitions off for the frame that paints it, then back on.
  useEffect(() => {
    if (!state.instant) return;
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => setState((s) => ({ ...s, instant: false })));
    });
    return () => cancelAnimationFrame(frame);
  }, [state.instant]);

  const value = useMemo<DyeState>(
    () => ({
      dye: state.dye,
      setDye: (dye, options) =>
        setState((s) => (s.dye === dye ? s : { dye, instant: options?.instant ?? false })),
    }),
    [state.dye],
  );

  return (
    <DyeContext value={value}>
      <div
        className={cn(
          'contents',
          state.instant && '**:transition-none! **:before:transition-none!',
        )}
        style={dyeStyle(state.dye)}
      >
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
