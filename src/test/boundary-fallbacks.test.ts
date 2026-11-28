import { describe, expect, it } from 'vitest';
import { pageForVerse, juzForVerse } from '../utils/pageNavigation';
import { playbackPosition } from '../utils/playbackPosition';
import { activeReadingElement } from '../utils/readingScroll';
import { arabicWords } from '../utils/arabicWords';
import { getExternalAudioUrl, RECITERS } from '../types';
describe('Boundary and fallback behavior', () => {
  it('defaults navigation before the first verse to the opening page and juz', () => {
    expect(pageForVerse({ surah: 0, verse: 0 })).toBe(1);
    expect(juzForVerse({ surah: 0, verse: 0 })).toBe(1);
  });
  it('handles absent words and empty timing data', () => {
    expect(playbackPosition({}, 0)).toEqual({ verse: null, word: null });
    expect(
      playbackPosition({ '1:1': { from: 0, to: 100, words: [] } }, 10),
    ).toEqual({ verse: '1:1', word: null });
  });
  it('uses the active verse only when no word is highlighted', () => {
    const root = document.createElement('article');
    expect(activeReadingElement(root)).toBeNull();
    root.innerHTML = '<span class="verse-active">verse</span>';
    expect(activeReadingElement(root)?.textContent).toBe('verse');
  });
  it('chooses external URLs when a reciter has no local directory', () => {
    expect(
      getExternalAudioUrl({ ...RECITERS[0], localBase: undefined }, 6),
    ).toBe(RECITERS[0].cdnBase + '6.mp3');
  });
  it('groups standalone signs and ignores empty text without inventing positions', () => {
    expect(arabicWords('')).toEqual([]);
    expect(arabicWords('ۖ الحمد ۖ لله')).toEqual(['ۖ الحمد ۖ', 'لله']);
  });
});
