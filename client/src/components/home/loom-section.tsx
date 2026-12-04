'use client';

import { useEffect, useEffectEvent, useRef, useState, type ReactNode } from 'react';
import { drawRisingLoom, weaveRisingCarpet, type Drawing } from '@/lib/loom';
import { usePrefersReducedMotion } from '@/lib/use-prefers-reduced-motion';
import { useCarpetChoice } from './carpet-choice';

/** How far ahead of the screen the carpet starts being drawn. */
const DRAW_AHEAD = '700px';

/**
 * A tall section whose content stays in place while the page scrolls through it, as the Toranj,
 * in the chosen dye, rises on the loom behind the text. The carpet is drawn only once the
 * section comes near; each frame after that only copies part of it.
 */
export function LoomSection({ children }: { children: ReactNode }) {
  const { dye } = useCarpetChoice();
  const reduced = usePrefersReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const rugRef = useRef<Drawing | null>(null);
  const frameRef = useRef(0);
  const [near, setNear] = useState(false);

  // At most one drawing per frame, however many scroll and resize events arrive.
  const draw = useEffectEvent(() => {
    frameRef.current = 0;
    const [section, canvas, text] = [sectionRef.current, canvasRef.current, textRef.current];
    if (section && canvas && text)
      drawRisingLoom(canvas, rugRef.current, { section, text, reduced });
  });
  const kick = useEffectEvent(() => {
    if (!frameRef.current) frameRef.current = requestAnimationFrame(() => draw());
  });

  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    if (!section || !canvas) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          io.disconnect();
          setNear(true);
        }
      },
      { rootMargin: DRAW_AHEAD },
    );
    io.observe(section);
    const resize = new ResizeObserver(() => kick());
    resize.observe(canvas);
    addEventListener('scroll', kick, { passive: true });
    void document.fonts?.ready.then(() => kick());
    draw();
    return () => {
      io.disconnect();
      resize.disconnect();
      removeEventListener('scroll', kick);
      cancelAnimationFrame(frameRef.current);
      frameRef.current = 0;
    };
  }, []);

  // Weave the carpet once near, and again in each new dye. The carpet before stays until the
  // new one arrives.
  useEffect(() => {
    if (!near) return;
    let current = true;
    void weaveRisingCarpet(dye).then((rug) => {
      if (!current) return;
      rugRef.current = rug;
      kick();
    });
    return () => {
      current = false;
    };
  }, [near, dye]);

  // A change in reduced motion changes how far the carpet is woven.
  useEffect(() => kick(), [reduced]);

  return (
    <section ref={sectionRef} id="loom" className="h-[210vh] bg-warp motion-reduce:h-auto">
      <div className="sticky top-0 h-screen min-h-[560px] overflow-hidden motion-reduce:relative">
        <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 size-full" />
        <div
          ref={textRef}
          className="wrap relative isolate grid justify-items-center gap-[1.2rem] pt-[clamp(3rem,9vh,6rem)] text-center before:absolute before:inset-[0_0_-2rem] before:-z-1 before:bg-[radial-gradient(closest-side,#d8cdbc_55%,rgba(216,205,188,0))] before:content-['']"
        >
          {children}
        </div>
      </div>
    </section>
  );
}
