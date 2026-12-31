import { SiteFooter } from '@/components/site/site-footer';
import { SiteHeader } from '@/components/site/site-header';

/** Every page except home: the shared header and footer around the page's own content. */
export default function PagesLayout({ children }: LayoutProps<'/'>) {
  return (
    <>
      <SiteHeader lang="en" />
      <main>{children}</main>
      <SiteFooter lang="en" />
    </>
  );
}
