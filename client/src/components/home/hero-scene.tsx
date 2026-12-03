'use client';

import { carpetById, homePage } from '@gereh/shared';
import { useEffect, useRef } from 'react';
import { CarpetCanvas } from '@/components/carpet/carpet-canvas';
import { createRoom, createYard, type SceneControls } from '@/lib/scene';
import { usePrefersReducedMotion } from '@/lib/use-prefers-reduced-motion';
import { useCarpetChoice, type SceneId } from './carpet-choice';

const build = { yard: createYard, room: createRoom };

interface Built {
  controls: SceneControls;
  canvas: HTMLCanvasElement;
}

/**
 * A new canvas for a scene. Each build gets its own: disposing a scene loses its WebGL context
 * for good, so its canvas can never hold another.
 */
function sceneCanvas(id: SceneId) {
  const canvas = document.createElement('canvas');
  canvas.tabIndex = 0;
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', homePage.scenes[id]);
  canvas.className = 'block size-full cursor-grab touch-pan-y active:cursor-grabbing';
  return canvas;
}

function disposeAll(built: Partial<Record<SceneId, Built>>) {
  for (const { controls, canvas } of Object.values(built)) {
    controls.dispose();
    canvas.remove();
  }
}

/**
 * The yard and the room behind the hero text. Each scene is built the first time it is shown
 * and kept until the page is left, and follows the carpet choice while it is shown. A scene
 * hidden during a change catches up when it is shown again. Without WebGL, a drawn carpet
 * stands in for both.
 */
export function HeroScene() {
  const { carpet, dye, view, scene, webgl, reportNoWebgl } = useCarpetChoice();
  const reduced = usePrefersReducedMotion();
  const hosts = useRef<Partial<Record<SceneId, HTMLDivElement | null>>>({});
  const built = useRef<Partial<Record<SceneId, Built>>>({});

  // Leaving the page frees every scene built, WebGL contexts included.
  useEffect(
    () => () => {
      disposeAll(built.current);
      built.current = {};
    },
    [],
  );

  useEffect(() => {
    if (!webgl) return;
    const host = hosts.current[scene];
    if (!host) return;
    let shown = built.current[scene];
    if (!shown) {
      const canvas = sceneCanvas(scene);
      host.append(canvas);
      try {
        shown = { controls: build[scene](canvas, { carpet, dye, view, reduced }), canvas };
      } catch (error) {
        console.warn('3D unavailable', error);
        canvas.remove();
        disposeAll(built.current);
        built.current = {};
        reportNoWebgl();
        return;
      }
      built.current[scene] = shown;
    }
    shown.controls.setCarpet(carpet, dye);
    shown.controls.setView(view);
  }, [webgl, scene, carpet, dye, view, reduced, reportNoWebgl]);

  if (!webgl) {
    const { knotsAcross } = carpetById(carpet);
    return (
      <CarpetCanvas
        carpetId={carpet}
        dye={dye}
        knotsAcross={Math.min(knotsAcross, 600)}
        pixelsPerKnot={1}
        label={homePage.scenes.flat}
        className="absolute top-[10%] right-[8%] -z-2 h-[80%] w-auto max-w-[46%] drop-shadow-[0_20px_20px_rgba(20,20,40,.3)]"
      />
    );
  }

  return (['yard', 'room'] as const).map((id) => (
    <div
      key={id}
      ref={(el) => {
        hosts.current[id] = el;
      }}
      hidden={id !== scene}
      className="absolute inset-0 -z-2"
    />
  ));
}
