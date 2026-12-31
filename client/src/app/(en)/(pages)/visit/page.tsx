import type { Metadata } from 'next';
import { VisitPage } from '@/components/pages/visit-page';
import { pageMetadata } from '@/lib/share';

export const metadata: Metadata = pageMetadata('visit', 'en');

export default async function Page({ searchParams }: PageProps<'/visit'>) {
  const { carpet, dye } = await searchParams;
  return <VisitPage lang="en" carpet={carpet} dye={dye} />;
}
