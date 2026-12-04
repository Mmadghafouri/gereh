import { z } from 'zod';
import { carpetById } from './catalog';
import { CarpetId, DyeId } from './ids';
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

/**
 * The message the visit form writes from the answers, character for character as the demo's
 * compose() in legacy/site/site.js does.
 */
export function composeVisitMessage(answers: VisitAnswers): string {
  const name = answers.name.trim();
  const when = answers.when.trim();
  const room = answers.room.trim();
  const note = answers.note.trim();
  const carpet = answers.carpet ? ` of the ${carpetById(answers.carpet).name}` : '';

  const lines = ['Hello,', '', `I would like to arrange a viewing${carpet}.`];
  if (when) lines.push(`A good time for me: ${when}.`);
  if (room) lines.push(`My room: ${room}.`);
  if (note) lines.push('', note);
  lines.push('', 'Thank you,', name);
  return lines.join('\n').trim();
}

const { errors } = visitPage;

function text(max: number) {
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

/**
 * POST /api/visit-requests body, and the visit form's checks: the same rules on both sides,
 * with messages a visitor reads beside each field.
 */
export const VisitRequest = z.object({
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
  when: text(120),
  room: text(120),
  note: text(500),
});
/** What the form holds and the API receives. */
export type VisitRequestInput = z.input<typeof VisitRequest>;
/** What the server saves. */
export type VisitRequest = z.output<typeof VisitRequest>;

/** POST /api/visit-requests answer, with status 201. */
export const VisitRequestCreated = z.object({ id: z.string() });
export type VisitRequestCreated = z.infer<typeof VisitRequestCreated>;
