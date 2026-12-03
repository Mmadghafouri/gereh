'use client';

import { carpetById, type CarpetId, type DyeId, type ViewId } from '@gereh/shared';
import { createContext, use, useMemo, useState, type ReactNode } from 'react';
import { dyeStyle } from '@/lib/dye';

/** The two 3D places; the other two views look at the carpet inside whichever is open. */
export type SceneId = Extract<ViewId, 'yard' | 'room'>;

interface CarpetChoiceState {
  carpet: CarpetId;
  dye: DyeId;
  view: ViewId;
  /** The scene last opened: the yard or the room. */
  scene: SceneId;
  /**
   * False once a scene could not start for want of WebGL: the hero then shows a drawn carpet,
   * and the view buttons are hidden.
   */
  webgl: boolean;
  setDye: (dye: DyeId) => void;
  setView: (view: ViewId) => void;
  /**
   * Lays a carpet down in its default dye, and goes back to the open scene's own view, even
   * from The carpet or The weave.
   */
  chooseCarpet: (carpet: CarpetId) => void;
  reportNoWebgl: () => void;
}

const CarpetChoiceContext = createContext<CarpetChoiceState | null>(null);

const isScene = (view: ViewId): view is SceneId => view === 'yard' || view === 'room';

/**
 * The home page's chosen carpet, dye and view, which the swatches, view buttons, rail, loom,
 * advisor and scene all share. It colors the page in the chosen dye. Starts as the demo does:
 * the Toranj, in madder, in the yard.
 */
export function CarpetChoiceProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState({
    carpet: 'toranj' as CarpetId,
    dye: 'madder' as DyeId,
    view: 'yard' as ViewId,
    scene: 'yard' as SceneId,
    webgl: true,
  });

  const value = useMemo<CarpetChoiceState>(
    () => ({
      ...state,
      setDye: (dye) => setState((s) => ({ ...s, dye })),
      setView: (view) => setState((s) => ({ ...s, view, scene: isScene(view) ? view : s.scene })),
      chooseCarpet: (carpet) =>
        setState((s) => ({ ...s, carpet, dye: carpetById(carpet).defaultDye, view: s.scene })),
      reportNoWebgl: () => setState((s) => ({ ...s, webgl: false })),
    }),
    [state],
  );

  return (
    <CarpetChoiceContext value={value}>
      <div className="contents" style={dyeStyle(state.dye)}>
        {children}
      </div>
    </CarpetChoiceContext>
  );
}

export function useCarpetChoice(): CarpetChoiceState {
  const state = use(CarpetChoiceContext);
  if (!state) throw new Error('useCarpetChoice must be used inside a CarpetChoiceProvider');
  return state;
}
