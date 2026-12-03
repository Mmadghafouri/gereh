import type * as React from 'react';
import { cn } from '@/lib/utils';

/** The demo's label wraps its field: the text above, in the soft color. */
function Label({ className, ...props }: React.ComponentProps<'label'>) {
  return (
    <label data-slot="label" className={cn('grid gap-[.3rem] text-soft', className)} {...props} />
  );
}

export { Label };
