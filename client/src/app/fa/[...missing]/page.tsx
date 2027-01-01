import { notFound } from 'next/navigation';

/**
 * Any address under /fa that matches no page. With a root layout per language there is no
 * single layout for a global not-found page, so each language answers not found in its own.
 */
export default function Missing() {
  notFound();
}
