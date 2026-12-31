import { notFoundPage } from '@gereh/shared';
import type { Metadata } from 'next';
import { NotFoundPage } from '@/components/pages/not-found-page';

export const metadata: Metadata = { title: notFoundPage.en.title, robots: { index: false } };

export default function NotFound() {
  return <NotFoundPage lang="en" />;
}
