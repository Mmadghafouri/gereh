'use client';

import Link from 'next/link';
import type { ComponentProps } from 'react';
import { useLang } from '@/lib/lang';
import { pathIn } from '@/lib/paths';

/** A link to a page of the site in the page's own language: /visit is /fa/visit on Persian pages. */
export function LangLink({ href, ...props }: ComponentProps<typeof Link> & { href: string }) {
  return <Link href={pathIn(useLang(), href)} {...props} />;
}
