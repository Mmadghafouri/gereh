import type { Metadata } from 'next';
import { CarePage } from '@/components/pages/care-page';
import { pageMetadata } from '@/lib/share';

export const metadata: Metadata = pageMetadata('care', 'fa');

export default function Page() {
  return <CarePage lang="fa" />;
}
