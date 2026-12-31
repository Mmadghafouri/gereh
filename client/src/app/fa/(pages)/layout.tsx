import { SiteFooter } from '@/components/site/site-footer';
import { SiteHeader } from '@/components/site/site-header';

/** Every page except home: the shared header and footer around the page's own content. */
export default function PagesLayout({ children }: LayoutProps<'/fa'>) {
  return (
    <>
      <SiteHeader lang="fa" />
      <main>{children}</main>
      <SiteFooter lang="fa" />
    </>
  );
}
