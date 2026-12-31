import { defaultDyeId } from '@gereh/shared';
import type { Metadata, Viewport } from 'next';
import { Figtree, Marcellus } from 'next/font/google';
import { dyeStyle } from '@/lib/dye';
import { LangProvider } from '@/lib/lang';
import { pageMetadata } from '@/lib/share';
import { siteUrl } from '@/lib/site-url';
import '../globals.css';

const marcellus = Marcellus({ weight: '400', subsets: ['latin'], variable: '--font-marcellus' });
const figtree = Figtree({
  weight: ['400', '500', '700'],
  subsets: ['latin'],
  variable: '--font-figtree',
});

export const metadata: Metadata = {
  // Share images and the sitemap need full addresses.
  metadataBase: siteUrl,
  ...pageMetadata('home', 'en'),
};

// Cover the whole screen on notched phones; the page width keeps text clear of the insets.
export const viewport: Viewport = {
  viewportFit: 'cover',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang="en"
      // Smooth scrolling is for in-page anchors; Next.js then jumps instead on route changes.
      data-scroll-behavior="smooth"
      className={`${marcellus.variable} ${figtree.variable}`}
      style={dyeStyle(defaultDyeId)}
    >
      <body>
        <LangProvider lang="en">{children}</LangProvider>
      </body>
    </html>
  );
}
