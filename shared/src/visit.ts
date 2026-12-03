import { carpetById } from './catalog';
import type { CarpetId } from './ids';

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
