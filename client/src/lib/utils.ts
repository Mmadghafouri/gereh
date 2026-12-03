import { createCn } from 'cn/config';

/**
 * Joins class names and drops conflicting Tailwind classes. The demo's text sizes are
 * registered so that, for example, `text-s2` and `text-ink` are not read as the same kind.
 */
export const cn = createCn({
  extend: { classGroups: { 'font-size': [{ text: ['s1', 's2', 's3', 's4'] }] } },
});
