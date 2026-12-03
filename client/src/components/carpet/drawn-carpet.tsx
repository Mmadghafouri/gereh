'use client';

import { carpetById, type CarpetId } from '@gereh/shared';
import { createContext, use, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { PointerEvent, ReactNode } from 'react';
import { useDye } from '@/components/site/dye-provider';
import { fullDetail, knottedSize } from '@/lib/loom';
import { CarpetCanvas } from './carpet-canvas';

/**
 * The carpet page draws its carpet once, large, and every other picture of it on the page (the
 * three close crops and the carpet in the room) is copied from that drawing, as in the demo.
 */
interface DrawnCarpet {
  carpetId: CarpetId;
  /** The large carpet's canvas once drawn, with a new object for each new drawing. */
  drawing: { canvas: HTMLCanvasElement } | null;
  setDrawn: (canvas: HTMLCanvasElement) => void;
}

const DrawnCarpetContext = createContext<DrawnCarpet | null>(null);

function useDrawnCarpet(): DrawnCarpet {
  const value = use(DrawnCarpetContext);
  if (!value) throw new Error('Use the carpet pictures inside a DrawnCarpetProvider');
  return value;
}

export function DrawnCarpetProvider({
  carpetId,
  children,
}: {
  carpetId: CarpetId;
  children: ReactNode;
}) {
  const [drawing, setDrawing] = useState<DrawnCarpet['drawing']>(null);
  const setDrawn = useCallback((canvas: HTMLCanvasElement) => setDrawing({ canvas }), []);
  const value = useMemo(() => ({ carpetId, drawing, setDrawn }), [carpetId, drawing, setDrawn]);
  return <DrawnCarpetContext value={value}>{children}</DrawnCarpetContext>;
}

/** The magnifier's share of the carpet's width, shown 190px across. */
const LOUPE_SHARE = 0.13;

/** The large carpet, in the page's dye. Moving over it or tapping it shows the knots up close. */
export function LargeCarpet({ label }: { label: string }) {
  const { carpetId, drawing, setDrawn } = useDrawnCarpet();
  const { dye } = useDye();
  const { knotsAcross, pixelsPerKnot } = fullDetail(carpetById(carpetId));
  const loupeRef = useRef<HTMLCanvasElement>(null);

  // Drawn straight onto the canvas on each move, as the demo does, without a React render.
  const look = (event: PointerEvent<HTMLDivElement>) => {
    const loupe = loupeRef.current;
    if (!loupe || !drawing) return;
    const big = drawing.canvas;
    const box = big.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width;
    const y = (event.clientY - box.top) / box.height;
    if (x < 0 || y < 0 || x > 1 || y > 1) {
      loupe.hidden = true;
      return;
    }
    const n = Math.round(big.width * LOUPE_SHARE);
    const g = loupe.getContext('2d');
    if (!g) return;
    loupe.width = loupe.height = n;
    loupe.hidden = false;
    g.fillStyle = '#e7e3de';
    g.fillRect(0, 0, n, n);
    g.drawImage(
      big,
      Math.round(x * big.width - n / 2),
      Math.round(y * big.height - n / 2),
      n,
      n,
      0,
      0,
      n,
      n,
    );
    loupe.style.left = `${event.clientX - box.left}px`;
    loupe.style.top = `${event.clientY - box.top}px`;
  };

  const hide = () => {
    if (loupeRef.current) loupeRef.current.hidden = true;
  };

  return (
    <div
      className="relative w-full max-w-[520px] cursor-crosshair touch-pan-y justify-self-center"
      onPointerMove={look}
      onPointerDown={look}
      onPointerLeave={hide}
    >
      <CarpetCanvas
        carpetId={carpetId}
        dye={dye}
        knotsAcross={knotsAcross}
        pixelsPerKnot={pixelsPerKnot}
        label={label}
        className="carpet-shadow w-full"
        onDrawn={setDrawn}
      />
      <canvas
        ref={loupeRef}
        hidden
        className="pointer-events-none absolute size-[190px] -translate-1/2 rounded-full border-3 border-stone shadow-[0_0_0_1px_var(--color-ink),0_10px_24px_rgba(20,20,40,.35)] [image-rendering:pixelated]"
      />
    </div>
  );
}

/**
 * Where each close crop sits, in shares of the large carpet: left, top and size. The center
 * crop is centered on the carpet whatever its shape. From the demo's lay().
 */
const CROPS = {
  border: () => ({ x: 0, y: 0.012, size: 0.2 }),
  field: () => ({ x: 0.26, y: 0.3, size: 0.2 }),
  centre: (big: HTMLCanvasElement) => ({
    x: 0.4,
    y: 0.5 - (0.1 * big.width) / big.height,
    size: 0.2,
  }),
};

/** A square close crop of the large carpet, copied pixel for pixel each time it is drawn. */
export function CarpetCrop({ part, label }: { part: keyof typeof CROPS; label: string }) {
  const { drawing } = useDrawnCarpet();
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || !drawing) return;
    const big = drawing.canvas;
    const { x, y, size } = CROPS[part](big);
    const n = Math.round(big.width * size);
    canvas.width = canvas.height = n;
    canvas
      .getContext('2d')
      ?.drawImage(big, Math.round(big.width * x), Math.round(big.height * y), n, n, 0, 0, n, n);
  }, [drawing, part]);

  return (
    <canvas
      ref={ref}
      role="img"
      aria-label={label}
      className="aspect-square w-full [image-rendering:pixelated]"
    />
  );
}

/** The room the carpet is shown in, in meters: 4 wide, 5 long. */
const ROOM_WIDTH_M = 4;

/** The carpet to scale in the middle of a 4 by 5 meter room, on a plank floor. */
export function CarpetInRoom({
  label,
  widthLabel,
  lengthLabel,
}: {
  label: string;
  widthLabel: string;
  lengthLabel: string;
}) {
  const { carpetId, drawing } = useDrawnCarpet();
  const carpet = carpetById(carpetId);
  const { knotsAcross, pixelsPerKnot } = fullDetail(carpet);
  const { width, height } = knottedSize(carpet, knotsAcross, pixelsPerKnot);
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || !drawing) return;
    const big = drawing.canvas;
    canvas.width = big.width;
    canvas.height = big.height;
    canvas.getContext('2d')?.drawImage(big, 0, 0);
  }, [drawing]);

  return (
    <div className="relative aspect-[4/5] w-full max-w-[400px] justify-self-center border-6 border-ink bg-[repeating-linear-gradient(90deg,#d3c6b2_0_38px,#c9bba5_38px_40px)]">
      <canvas
        ref={ref}
        role="img"
        aria-label={label}
        className="absolute top-1/2 left-1/2 -translate-1/2"
        style={{
          width: `${(carpet.widthM / ROOM_WIDTH_M) * 100}%`,
          aspectRatio: `${width} / ${height}`,
        }}
      />
      <span className="absolute -bottom-4 left-1/2 -translate-x-1/2 bg-stone px-[.4rem] text-[1rem] leading-[1.5]">
        {widthLabel}
      </span>
      <span className="absolute top-1/2 -left-1.5 -translate-1/2 -rotate-90 bg-stone px-[.4rem] text-[1rem] leading-[1.5]">
        {lengthLabel}
      </span>
    </div>
  );
}
