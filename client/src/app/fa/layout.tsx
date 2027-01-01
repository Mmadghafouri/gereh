import { defaultDyeId } from '@gereh/shared';
import type { Metadata, Viewport } from 'next';
import { Vazirmatn } from 'next/font/google';
import { dyeStyle } from '@/lib/dye';
import { LangProvider } from '@/lib/lang';
import { pageMetadata } from '@/lib/share';
import { siteUrl } from '@/lib/site-url';
import '../globals.css';

// Marcellus and Figtree have no Persian letters, so Vazirmatn sets all of a Persian page's text.
const vazirmatn = Vazirmatn({
  weight: ['400', '500', '700'],
  subsets: ['arabic', 'latin'],
  variable: '--font-vazirmatn',
});

export const metadata: Metadata = {
  metadataBase: siteUrl,
  ...pageMetadata('home', 'fa'),
};

export const viewport: Viewport = {
  viewportFit: 'cover',
};

/** The root of every Persian page: right to left, in Vazirmatn. */
export default function PersianLayout({ children }: LayoutProps<'/fa'>) {
  return (
    <html
      lang="fa"
      dir="rtl"
      data-scroll-behavior="smooth"
      className={vazirmatn.variable}
      style={dyeStyle(defaultDyeId)}
    >
      <body>
        <LangProvider lang="fa">{children}</LangProvider>
      </body>
    </html>
  );
}
