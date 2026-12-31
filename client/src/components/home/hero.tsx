import { homePage, type Lang } from '@gereh/shared';
import { HeroControls } from './hero-controls';
import { HomeHeader } from './home-header';
import { LazyHeroScene } from './lazy-hero-scene';

/**
 * The top of the home page. The scene fills it from behind, under a veil that keeps the text
 * readable; until the scene loads, the space stays in the stone color.
 */
export function Hero({ lang }: { lang: Lang }) {
  const t = homePage[lang];
  return (
    <section
      id="top"
      className="relative isolate flex min-h-[clamp(600px,92vh,860px)] flex-col overflow-hidden max-md:min-h-[880px]"
    >
      <LazyHeroScene />
      <div className="pointer-events-none absolute inset-0 -z-1 bg-[linear-gradient(90deg,rgba(231,227,222,.96)_0,rgba(231,227,222,.88)_26%,rgba(231,227,222,0)_45%),linear-gradient(rgba(231,227,222,.8),rgba(231,227,222,0)_84px)] max-md:bg-[linear-gradient(rgba(231,227,222,.95)_0,rgba(231,227,222,.91)_50%,rgba(231,227,222,0)_66%)]" />
      <HomeHeader lang={lang} />
      <div className="pointer-events-none flex flex-1 items-center pt-4 pb-16 max-md:items-start">
        <div className="wrap">
          {/* On the left in Persian too, where the veil is: the scenes are framed around it. */}
          <div className="mr-auto grid max-w-[min(31rem,41vw)] justify-items-start gap-[1.6rem] *:pointer-events-auto max-md:max-w-[29rem] max-md:gap-[1.2rem]">
            <h1>{t.heading}</h1>
            <p className="max-w-[23rem] text-s2 text-soft">{t.text}</p>
            <HeroControls />
          </div>
        </div>
      </div>
    </section>
  );
}
