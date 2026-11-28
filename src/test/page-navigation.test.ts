import { describe, it, expect } from 'vitest';
import {
  pagePositions,
  pageForVerse,
  juzForVerse,
  pageStarts,
  juzStarts,
  verseCounts,
} from '../utils/pageNavigation';
describe('Page reader boundaries', () => {
  it('partitions all 6236 verses exactly once in canonical order', () => {
    const actual = pageStarts.flatMap((p) =>
      pagePositions(p.page).map((v) => `${v.surah}:${v.verse}`),
    );
    const expected = verseCounts.flatMap((count, i) =>
      Array.from({ length: count }, (_, j) => `${i + 1}:${j + 1}`),
    );
    expect(actual).toEqual(expected);
    expect(new Set(actual).size).toBe(6236);
  });
  it('resolves every page and juz boundary', () => {
    for (const p of pageStarts) {
      expect(pagePositions(p.page)[0]).toEqual({
        surah: p.surah,
        verse: p.verse,
      });
      for (const v of pagePositions(p.page))
        expect(pageForVerse(v)).toBe(p.page);
    }
    for (const j of juzStarts) {
      expect(juzForVerse(j)).toBe(j.juz);
      const before =
        j.verse > 1
          ? { surah: j.surah, verse: j.verse - 1 }
          : { surah: j.surah - 1, verse: verseCounts[j.surah - 2] };
      if (j.juz > 1) expect(juzForVerse(before)).toBe(j.juz - 1);
    }
  });
  it('handles the first, last and cross-chapter pages', () => {
    expect(pagePositions(1)).toHaveLength(7);
    expect(pagePositions(50)[0]).toEqual({ surah: 3, verse: 1 });
    expect([...new Set(pagePositions(604).map((v) => v.surah))]).toEqual([
      112, 113, 114,
    ]);
    expect(pagePositions(604).at(-1)).toEqual({ surah: 114, verse: 6 });
    expect(pagePositions(305)).toHaveLength(11);
  });
  it('rejects invalid pages', () => {
    for (const p of [0, 605, 1.5, NaN])
      expect(() => pagePositions(p)).toThrow(RangeError);
  });
});
