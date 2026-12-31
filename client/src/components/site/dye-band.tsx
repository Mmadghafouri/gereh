import { LangLink } from './lang-link';

interface DyeBandProps {
  heading: string;
  text: string;
  /** Most bands end with a link; Care's does not. */
  link?: { href: string; label: string };
}

/** A full-width section in the page's dye, fading to a new dye over 0.8s. */
export function DyeBand({ heading, text, link }: DyeBandProps) {
  return (
    <section className="bg-dye text-on-dye [transition:background_.8s,color_.8s]">
      <div className="wrap grid justify-items-start gap-[1.4rem] py-gap">
        <h2 className="max-w-[20ch] text-[clamp(1.9rem,1.2rem+3.1vw,3.9rem)]">{heading}</h2>
        <p className="max-w-[44ch] text-s2">{text}</p>
        {link && (
          <LangLink className="link" href={link.href}>
            {link.label}
          </LangLink>
        )}
      </div>
    </section>
  );
}
