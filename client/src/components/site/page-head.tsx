import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/** An inner page's heading and lede, with anything that follows them, such as the email. */
export function PageHead({
  heading,
  lede,
  className,
  children,
}: {
  heading: string;
  lede: string;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <div
      className={cn(
        'grid gap-[1.4rem] pt-[clamp(2rem,5vw,4rem)] pb-[clamp(2.5rem,5vw,4rem)]',
        className,
      )}
    >
      <h1 className="max-w-[16ch]">{heading}</h1>
      <p className="max-w-[44ch] text-s2 text-soft">{lede}</p>
      {children}
    </div>
  );
}
