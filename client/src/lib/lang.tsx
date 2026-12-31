'use client';

import { DirectionProvider } from '@base-ui/react/direction-provider';
import type { Lang } from '@gereh/shared';
import { createContext, use, type ReactNode } from 'react';

const LangContext = createContext<Lang>('en');

/**
 * The page's language for the client components below it. Each language's root layout sets it.
 * Base UI components, such as the craft page's slider, also need to be told the direction.
 */
export function LangProvider({ lang, children }: { lang: Lang; children: ReactNode }) {
  return (
    <LangContext value={lang}>
      <DirectionProvider direction={lang === 'fa' ? 'rtl' : 'ltr'}>{children}</DirectionProvider>
    </LangContext>
  );
}

/** The page's language, in a client component. Server components take it as a prop. */
export function useLang(): Lang {
  return use(LangContext);
}
