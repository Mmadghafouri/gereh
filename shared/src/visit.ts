import { z } from 'zod';
import { carpetById } from './catalog';
import { CarpetId, DyeId } from './ids';
import type { Lang } from './lang';
import { visitPage } from './pages';

/** What a visitor has typed into the visit form. Empty strings for fields left blank. */
export interface VisitAnswers {
  name: string;
  /** A carpet id, or empty for "Not sure yet". */
  carpet: CarpetId | '';
  when: string;
  room: string;
  note: string;
}

/** The lines of the message, in each language. */
const message = {
  en: {
    hello: 'Hello,',
    viewing: (carpet: string | null) =>
      `I would like to arrange a viewing${carpet ? ` of the ${carpet}` : ''}.`,
    when: (when: string) => `A good time for me: ${when}.`,
    room: (room: string) => `My room: ${room}.`,
    thanks: 'Thank you,',
  },
  fa: {
    hello: 'سلام،',
    viewing: (carpet: string | null) =>
      carpet ? `می‌خواهم برای دیدن فرش ${carpet} وقت بگیرم.` : 'می‌خواهم برای بازدید وقت بگیرم.',
    when: (when: string) => `زمان مناسب برای من: ${when}.`,
    room: (room: string) => `اتاق من: ${room}.`,
    thanks: 'با سپاس،',
  },
} satisfies Record<Lang, unknown>;

/**
 * The message the visit form writes from the answers. In English, character for character as the
 * demo's compose() in legacy/site/site.js does; in Persian, the same lines in Persian.
 */
export function composeVisitMessage(answers: VisitAnswers, lang: Lang): string {
  const name = answers.name.trim();
  const when = answers.when.trim();
  const room = answers.room.trim();
  const note = answers.note.trim();
  const t = message[lang];
  const carpet = answers.carpet ? carpetById(answers.carpet, lang).name : null;

  const lines = [t.hello, '', t.viewing(carpet)];
  if (when) lines.push(t.when(when));
  if (room) lines.push(t.room(room));
  if (note) lines.push('', note);
  lines.push('', t.thanks, name);
  return lines.join('\n').trim();
}

type VisitErrors = (typeof visitPage)[Lang]['errors'];

function text(max: number, errors: VisitErrors) {
  return z
    .string()
    .trim()
    .max(max, { error: errors.tooLong(max) })
    .default('');
}

/** A carpet or dye id, or nothing: blank, null, missing and "Not sure yet" all become null. */
function optionalId<T extends z.ZodEnum>(ids: T) {
  return z
    .union([ids, z.literal('')])
    .nullish()
    .transform((id) => id || null);
}

/** The visit request's rules, with the messages a visitor reads beside each field. */
function visitRequestWith(errors: VisitErrors) {
  return z.object({
    name: z
      .string()
      .trim()
      .min(1, { error: errors.name })
      .max(80, { error: errors.tooLong(80) }),
    email: z
      .string()
      .trim()
      .max(254, { error: errors.email })
      .pipe(z.email({ error: errors.email })),
    carpetId: optionalId(CarpetId),
    dyeId: optionalId(DyeId),
    when: text(120, errors),
    room: text(120, errors),
    note: text(500, errors),
  });
}

/**
 * POST /api/visit-requests body, and the visit form's checks: the same rules on both sides.
 * Its messages are English; the form checks with `visitRequestIn` for the page's language.
 */
export const VisitRequest = visitRequestWith(visitPage.en.errors);

/** The visit form's checks in each language: the same rules, with messages in that language. */
export const visitRequestIn: Record<Lang, typeof VisitRequest> = {
  en: VisitRequest,
  fa: visitRequestWith(visitPage.fa.errors),
};

/** What the form holds and the API receives. */
export type VisitRequestInput = z.input<typeof VisitRequest>;
/** What the server saves. */
export type VisitRequest = z.output<typeof VisitRequest>;

/** POST /api/visit-requests answer, with status 201. */
export const VisitRequestCreated = z.object({ id: z.string() });
export type VisitRequestCreated = z.infer<typeof VisitRequestCreated>;
