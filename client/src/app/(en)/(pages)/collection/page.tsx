import type { Metadata } from 'next';
import { CollectionPage } from '@/components/pages/collection-page';
import { pageMetadata } from '@/lib/share';

export const metadata: Metadata = pageMetadata('collection', 'en');

export default function Page() {
  return <CollectionPage lang="en" />;
}
