import type { Metadata } from 'next';
import { TownsPage } from '@/components/pages/towns-page';
import { pageMetadata } from '@/lib/share';

export const metadata: Metadata = pageMetadata('towns', 'en');

export default function Page() {
  return <TownsPage lang="en" />;
}
