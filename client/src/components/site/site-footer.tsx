import { brand, contact, demoNote, footerLinks, type Lang } from '@gereh/shared';
import { LangLink } from './lang-link';

export function SiteFooter({ lang }: { lang: Lang }) {
  return (
    <footer className="border-t border-line">
      <div className="wrap flex flex-wrap justify-between gap-x-16 gap-y-8 pt-12 pb-16">
        <div>
          <LangLink className="brand" href="/">
            {brand[lang]}
          </LangLink>
          <p className="mt-[.8rem] text-soft">
            {contact[lang].hours}
            <br />
            {contact[lang].email}
          </p>
        </div>
        <ul className="grid grid-cols-[repeat(2,auto)] gap-x-12 max-sm:gap-x-8">
          {footerLinks[lang].map((link) => (
            <li key={link.href}>
              <LangLink className="link-underline inline-block" href={link.href}>
                {link.label}
              </LangLink>
            </li>
          ))}
        </ul>
        <p className="flex-[1_1_100%] text-soft">{demoNote[lang]}</p>
      </div>
    </footer>
  );
}
