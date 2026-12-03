import { afterEach, describe, expect, it, vi } from 'vitest';
import { enqueueDraw } from './queue';

afterEach(() => {
  vi.useRealTimers();
});

describe('enqueueDraw', () => {
  it('runs jobs one at a time, yielding between them', () => {
    vi.useFakeTimers();
    const ran: string[] = [];
    enqueueDraw(() => ran.push('a'));
    enqueueDraw(() => ran.push('b'));
    expect(ran).toEqual([]);
    vi.advanceTimersToNextTimer();
    expect(ran).toEqual(['a']);
    vi.advanceTimersToNextTimer();
    expect(ran).toEqual(['a', 'b']);
    // Let the queue see it is empty, so the next test starts with an idle queue.
    vi.runAllTimers();
  });

  it('drops a job taken out before its turn', () => {
    vi.useFakeTimers();
    const ran: string[] = [];
    enqueueDraw(() => ran.push('a'));
    const cancel = enqueueDraw(() => ran.push('b'));
    enqueueDraw(() => ran.push('c'));
    cancel();
    vi.runAllTimers();
    expect(ran).toEqual(['a', 'c']);
  });
});
