import { describe, expect, it } from 'vitest';
import { composeVisitMessage, type VisitAnswers } from './visit';

const blank: VisitAnswers = { name: '', carpet: '', when: '', room: '', note: '' };

// The expected messages are what the demo's compose() in legacy/site/site.js writes.
describe('composeVisitMessage', () => {
  it('writes the short message when nothing is filled in', () => {
    expect(composeVisitMessage(blank, 'en')).toBe(
      'Hello,\n\nI would like to arrange a viewing.\n\nThank you,',
    );
  });

  it('writes every answer in its place, trimmed', () => {
    expect(
      composeVisitMessage(
        {
          name: ' Sara ',
          carpet: 'heriz',
          when: 'Thursday afternoon ',
          room: '4 by 5 meters',
          note: '  Two children and a dog. ',
        },
        'en',
      ),
    ).toBe(
      'Hello,\n\nI would like to arrange a viewing of the Setareh.\nA good time for me: Thursday afternoon.\nMy room: 4 by 5 meters.\n\nTwo children and a dog.\n\nThank you,\nSara',
    );
  });

  it('names the carpet by its name, not its id', () => {
    expect(composeVisitMessage({ ...blank, carpet: 'toranj', name: 'Ali' }, 'en')).toBe(
      'Hello,\n\nI would like to arrange a viewing of the Toranj.\n\nThank you,\nAli',
    );
  });
});
