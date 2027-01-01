import type * as React from 'react';
import { cn } from '@/lib/utils';

/**
 * The demo's table: full width, a line above each row, no column lines. Below 560px each row
 * becomes a stacked block and the column headings hide.
 */
function Table({ className, ...props }: React.ComponentProps<'table'>) {
  return (
    <table data-slot="table" className={cn('mt-8 w-full border-collapse', className)} {...props} />
  );
}

/** Column headings: in the soft color and regular weight, without the line above. */
function TableHeader({ className, ...props }: React.ComponentProps<'thead'>) {
  return (
    <thead
      data-slot="table-header"
      className={cn('[&_th]:border-0 [&_th]:font-normal [&_th]:text-soft max-sm:hidden', className)}
      {...props}
    />
  );
}

function TableBody(props: React.ComponentProps<'tbody'>) {
  return <tbody data-slot="table-body" {...props} />;
}

function TableRow({ className, ...props }: React.ComponentProps<'tr'>) {
  return (
    <tr
      data-slot="table-row"
      className={cn('max-sm:block max-sm:border-t max-sm:border-line max-sm:py-4', className)}
      {...props}
    />
  );
}

const cellClass =
  'border-t border-line py-[.9rem] ps-0 pe-6 text-start align-top max-sm:block max-sm:border-0 max-sm:py-[.1rem] max-sm:pe-0';

function TableHead({ className, ...props }: React.ComponentProps<'th'>) {
  return (
    <th data-slot="table-head" className={cn(cellClass, 'font-medium', className)} {...props} />
  );
}

function TableCell({ className, ...props }: React.ComponentProps<'td'>) {
  return <td data-slot="table-cell" className={cn(cellClass, className)} {...props} />;
}

export { Table, TableBody, TableCell, TableHead, TableHeader, TableRow };
