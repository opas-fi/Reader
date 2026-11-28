import { describe, expect, it } from 'vitest';
import { verseStartMs } from '../utils/verseStartMs';
describe('Verse seek position', () => {
  it('does not clip the first syllable when the word begins before the verse marker', () =>
    expect(
      verseStartMs({ from: 6090, to: 11680, words: [[1, 6025, 7025]] }),
    ).toBe(6025));
  it('preserves a leading pause when the marker precedes the first word', () =>
    expect(verseStartMs({ from: 100, to: 1000, words: [[1, 120, 500]] })).toBe(
      100,
    ));
  it('ignores reversed word intervals and falls back to the verse marker', () =>
    expect(verseStartMs({ from: 100, to: 1000, words: [[1, 200, 150]] })).toBe(
      100,
    ));
});
