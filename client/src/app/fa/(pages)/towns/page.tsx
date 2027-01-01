import type { Metadata } from 'next';
import { TownsPage } from '@/components/pages/towns-page';
import { pageMetadata } from '@/lib/share';

export const metadata: Metadata = pageMetadata('towns', 'fa');

export default function Page() {
  return <TownsPage lang="fa" />;
}
