'use client';

import { carpetById, homePage } from '@gereh/shared';
import { useEffect, useEffectEvent, useRef, useState, type RefObject } from 'react';
import { CarpetCanvas } from '@/components/carpet/carpet-canvas';
import { useLang } from '@/lib/lang';
import { startScene, type SceneHandle } from '@/lib/scene';
import { usePrefersReducedMotion } from '@/lib/use-prefers-reduced-motion';
import { cn } from '@/lib/utils';
import { useCarpetChoice, type SceneId } from './carpet-choice';

const SCENES = ['yard', 'room'] as const;

/**
 * A new canvas for a scene. Each build gets its own: a canvas handed to a worker, or one whose
 * WebGL context was given up, can never be drawn on again.
 */
function sceneCanvas(id: SceneId, label: string) {
  const canvas = document.createElement('canvas');
  canvas.tabIndex = 0;
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', label);
  canvas.className = 'block size-full cursor-grab touch-pan-y active:cursor-grabbing';
  return canvas;
}

/** Frees every scene built, WebGL contexts and workers included. */
function disposeAll(handles: RefObject<Partial<Record<SceneId, SceneHandle>>>) {
  for (const handle of Object.values(handles.current)) handle.dispose();
  handles.current = {};
}

/** Runs `fn` when the browser is idle, or after a while where it cannot say. Returns a cancel. */
function whenIdle(fn: () => void) {
  if (typeof requestIdleCallback === 'function') {
    const id = requestIdleCallback(fn, { timeout: 4000 });
    return () => cancelIdleCallback(id);
  }
  const id = setTimeout(fn, 1500);
  return () => clearTimeout(id);
}

/**
 * The yard and the room behind the hero text, each drawn in its own worker where the browser
 * allows. The yard is built first; once it shows and the page is idle, the room is built too,
 * out of sight, so choosing it is instant. Both are kept until the page is left. A scene shows
 * once it has drawn a frame: until then the one before stays, or the stone color. Without
 * WebGL, a drawn carpet stands in for both.
 */
export function HeroScene() {
  const { carpet, dye, view, scene, webgl, reportNoWebgl } = useCarpetChoice();
  const { scenes } = homePage[useLang()];
  const reduced = usePrefersReducedMotion();
  const hosts = useRef<Partial<Record<SceneId, HTMLDivElement | null>>>({});
  const handles = useRef<Partial<Record<SceneId, SceneHandle>>>({});
  /** The scene on screen: the chosen one once it has drawn a frame. */
  const [shown, setShown] = useState<SceneId | null>(null);

  // Leaving the page frees every scene built, WebGL contexts and workers included.
  useEffect(() => () => disposeAll(handles), []);

  /** The scene, built with the choice as it is now if it was not built yet. */
  const ensure = useEffectEvent((id: SceneId) => {
    const host = hosts.current[id];
    if (!host) return null;
    handles.current[id] ??= startScene(
      id,
      host,
      () => sceneCanvas(id, scenes[id]),
      { carpet, dye, view, reduced },
      (error) => {
        console.warn('3D unavailable', error);
        disposeAll(handles);
        reportNoWebgl();
      },
    );
    return handles.current[id];
  });

  // Show the chosen scene once it has drawn; the one on screen runs until then, the rest pause.
  useEffect(() => {
    if (!webgl) return;
    const handle = ensure(scene);
    if (!handle) return;
    let current = true;
    handle.show(true, shown === scene ? undefined : () => current && setShown(scene));
    for (const id of SCENES) if (id !== scene && id !== shown) handles.current[id]?.show(false);
    return () => {
      current = false;
    };
  }, [webgl, scene, shown]);

  // Every scene built follows the choice. A scene out of sight lays the carpet down at once
  // where it runs in a worker, and when shown again where it runs on the page.
  useEffect(() => {
    for (const handle of Object.values(handles.current)) {
      handle.setCarpet(carpet, dye);
      handle.setView(view);
    }
  }, [carpet, dye, view]);

  // Once the yard shows, build the room when the page is idle, out of sight.
  useEffect(() => {
    if (!webgl || shown !== 'yard' || handles.current.room) return;
    return whenIdle(() => ensure('room')?.show(false));
  }, [webgl, shown]);

  // For the end-to-end tests only: the scene on screen's next frame.
  useEffect(() => {
    if (process.env.GEREH_TEST_HOOKS !== '1' || !shown) return;
    const handle = handles.current[shown];
    Object.assign(window, { gerehSceneFrame: () => handle?.readFrame() });
  }, [shown]);

  if (!webgl) {
    const { knotsAcross } = carpetById(carpet);
    return (
      // On the right in both languages: the hero's text stays on the left in Persian too.
      <CarpetCanvas
        carpetId={carpet}
        dye={dye}
        knotsAcross={Math.min(knotsAcross, 600)}
        pixelsPerKnot={1}
        label={scenes.flat}
        className="absolute top-[10%] right-[8%] -z-2 h-[80%] w-auto max-w-[46%] drop-shadow-[0_20px_20px_rgba(20,20,40,.3)]"
      />
    );
  }

  // Scenes out of sight stay laid out, invisible, so each is built at the size it shows at.
  return SCENES.map((id) => (
    <div
      key={id}
      ref={(el) => {
        hosts.current[id] = el;
      }}
      className={cn('absolute inset-0 -z-2', id !== shown && 'invisible')}
    />
  ));
}
