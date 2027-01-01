import type { Metadata } from 'next';
import { CraftPage } from '@/components/pages/craft-page';
import { pageMetadata } from '@/lib/share';

export const metadata: Metadata = pageMetadata('craft', 'en');

export default function Page() {
  return <CraftPage lang="en" />;
}
