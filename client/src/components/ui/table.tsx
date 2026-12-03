import type * as React from 'react';
import { cn } from '@/lib/utils';

/** The demo's table: full width, a line above each row, no column lines. */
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
      className={cn('[&_th]:border-0 [&_th]:font-normal [&_th]:text-soft', className)}
      {...props}
    />
  );
}

function TableBody(props: React.ComponentProps<'tbody'>) {
  return <tbody data-slot="table-body" {...props} />;
}

function TableRow(props: React.ComponentProps<'tr'>) {
  return <tr data-slot="table-row" {...props} />;
}

const cellClass = 'border-t border-line py-[.9rem] pr-6 pl-0 text-left align-top';

function TableHead({ className, ...props }: React.ComponentProps<'th'>) {
  return (
    <th data-slot="table-head" className={cn(cellClass, 'font-medium', className)} {...props} />
  );
}

function TableCell({ className, ...props }: React.ComponentProps<'td'>) {
  return <td data-slot="table-cell" className={cn(cellClass, className)} {...props} />;
}

export { Table, TableBody, TableCell, TableHead, TableHeader, TableRow };
