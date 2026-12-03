import { brand, contact, demoNote, footerLinks } from '@gereh/shared';
import Link from 'next/link';

export function SiteFooter() {
  return (
    <footer className="border-t border-line">
      <div className="wrap flex flex-wrap justify-between gap-x-16 gap-y-8 pt-12 pb-16">
        <div>
          <Link className="brand" href="/">
            {brand}
          </Link>
          <p className="mt-[.8rem] text-soft">
            {contact.hours}
            <br />
            {contact.email}
          </p>
        </div>
        <ul className="grid grid-cols-[repeat(2,auto)] gap-x-12 max-sm:gap-x-8">
          {footerLinks.map((link) => (
            <li key={link.href}>
              <Link className="link-underline inline-block" href={link.href}>
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
        <p className="flex-[1_1_100%] text-soft">{demoNote}</p>
      </div>
    </footer>
  );
}
