// Shared checks for every page: console messages and accessibility.
import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';

/** Collects console errors and warnings, and uncaught errors, from now on. */
export function watchConsole(page: Page): string[] {
  const messages: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error' || message.type() === 'warning') {
      messages.push(`${message.type()}: ${message.text()}`);
    }
  });
  page.on('pageerror', (error) => messages.push(`uncaught: ${error.message}`));
  return messages;
}

/** What axe reports against WCAG 2.2 A and AA, as readable lines: one per failing element. */
export async function accessibilityProblems(page: Page): Promise<string[]> {
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
    .analyze();
  return violations.flatMap((violation) =>
    violation.nodes.map((node) => `${violation.id}: ${node.target.join(' ')} (${violation.help})`),
  );
}

/** How many pixels the page is wider than the window: 0 when nothing scrolls sideways. */
export function sidewaysOverflow(page: Page): Promise<number> {
  return page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
}

/** The two widths every page is checked at: a phone and a laptop. */
export const WIDTHS = [
  { width: 375, height: 812 },
  { width: 1280, height: 900 },
] as const;

/** What may stay in Latin letters on a Persian page: the shop's address and the switch's EN. */
export const LATIN_ALLOWED = ['hello@example.com', 'EN', 'English'];

/**
 * The words with Latin letters that a visitor meets on the page: in its title and its visible
 * text, and in the labels, titles, text alternatives and placeholders read out or shown on hover.
 * The words in `allowed` are left out.
 */
export function latinWords(page: Page, allowed: readonly string[]): Promise<string[]> {
  return page.evaluate((allowed) => {
    const attributes = ['aria-label', 'title', 'alt', 'placeholder'];
    const texts = [document.title, document.body.innerText];
    for (const el of document.body.querySelectorAll('*')) {
      for (const name of attributes) texts.push(el.getAttribute(name) ?? '');
    }
    const words = texts.join(' ').split(/\s+/);
    return [...new Set(words.filter((w) => /[A-Za-z]/.test(w) && !allowed.includes(w)))];
  }, allowed);
}
