import type * as React from 'react';
import { cn } from '@/lib/utils';
import { fieldClass } from './field';

function Textarea({ className, ...props }: React.ComponentProps<'textarea'>) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(fieldClass, 'min-h-60 resize-y leading-[1.5]', className)}
      {...props}
    />
  );
}

export { Textarea };
