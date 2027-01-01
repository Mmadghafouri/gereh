import type { Metadata } from 'next';
import { VisitPage } from '@/components/pages/visit-page';
import { pageMetadata } from '@/lib/share';

export const metadata: Metadata = pageMetadata('visit', 'fa');

export default async function Page({ searchParams }: PageProps<'/fa/visit'>) {
  const { carpet, dye } = await searchParams;
  return <VisitPage lang="fa" carpet={carpet} dye={dye} />;
}
