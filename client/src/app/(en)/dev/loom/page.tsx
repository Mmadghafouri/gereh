import { Suspense } from 'react';
import { devPagesOnly } from '@/lib/dev-pages';
import { LoomCheck } from './loom-check';

export const metadata = { title: 'Gereh loom (dev)' };

/**
 * Scratch page for the pixel test: /dev/loom?carpet=mahi&dye=weld&k=760&s=2 draws one carpet
 * with the new module into #new. The test then draws the same carpet with the demo's loom.js
 * and compares the pixels.
 */
export default function DevLoomPage() {
  devPagesOnly();
  return (
    <main className="wrap py-12">
      <Suspense>
        <LoomCheck />
      </Suspense>
    </main>
  );
}
