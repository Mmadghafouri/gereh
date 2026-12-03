import { Slider as SliderPrimitive } from '@base-ui/react/slider';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/**
 * The demo's slider: a 3px ink track in a 44px tall touch area, and a 28px thumb in the
 * page's dye with a stone border and an ink ring. One thumb only, named by `label`.
 */
function Slider({
  className,
  label,
  ...props
}: SliderPrimitive.Root.Props & {
  /** Shown above the track, and read out as the slider's name. */
  label?: ReactNode;
}) {
  return (
    <SliderPrimitive.Root
      data-slot="slider"
      className={cn('w-full', className)}
      thumbAlignment="edge"
      {...props}
    >
      {label && <SliderPrimitive.Label>{label}</SliderPrimitive.Label>}
      <SliderPrimitive.Control className="relative flex h-11 w-full cursor-pointer touch-none items-center select-none">
        <SliderPrimitive.Track data-slot="slider-track" className="h-[3px] w-full bg-ink" />
        <SliderPrimitive.Thumb
          data-slot="slider-thumb"
          className="block size-7 rounded-full border-3 border-stone bg-dye shadow-[0_0_0_1px_var(--color-ink)] has-focus-visible:outline-2 has-focus-visible:outline-offset-4 has-focus-visible:outline-ink"
        />
      </SliderPrimitive.Control>
    </SliderPrimitive.Root>
  );
}

export { Slider };
