import { carpetIds } from '@gereh/shared';
import type { Metadata } from 'next';
import { CarpetPage, carpetIdFrom } from '@/components/pages/carpet-page';
import { pageMetadata } from '@/lib/share';

// The four carpet pages are built ahead; any other id is not found.
export const dynamicParams = false;

export function generateStaticParams() {
  return carpetIds.map((id) => ({ id }));
}

export async function generateMetadata({
  params,
}: PageProps<'/fa/carpets/[id]'>): Promise<Metadata> {
  return pageMetadata(carpetIdFrom((await params).id), 'fa');
}

export default async function Page({ params }: PageProps<'/fa/carpets/[id]'>) {
  return <CarpetPage id={carpetIdFrom((await params).id)} lang="fa" />;
}
