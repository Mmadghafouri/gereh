import type * as React from 'react';
import { cn } from '@/lib/utils';
import { fieldClass } from './field';

/** A real <select>, keeping the browser's own arrow and the phone's own picker, as in the demo. */
function NativeSelect({ className, ...props }: React.ComponentProps<'select'>) {
  return <select data-slot="native-select" className={cn(fieldClass, className)} {...props} />;
}

function NativeSelectOption(props: React.ComponentProps<'option'>) {
  return <option data-slot="native-select-option" {...props} />;
}

export { NativeSelect, NativeSelectOption };
