'use client';

import dynamic from 'next/dynamic';

/**
 * The hero's scene, loaded in the browser only, after the page: Three.js stays out of the
 * server render and the first page bundle. Until it arrives the hero shows the stone color.
 */
export const LazyHeroScene = dynamic(() => import('./hero-scene').then((m) => m.HeroScene), {
  ssr: false,
});
