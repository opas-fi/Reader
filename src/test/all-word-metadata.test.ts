import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import type { ChapterWords } from '../hooks/useWords';
import type { Verse } from '../types';
describe('Complete local Quran word-position metadata', () => {
  it('provides ordered explicit positions and Arabic text for all 6236 verses', () => {
    let count = 0;
    for (let chapter = 1; chapter <= 114; chapter++) {
      const words: ChapterWords = JSON.parse(
        readFileSync(`public/data/words/${chapter}.json`, 'utf8'),
      );
      const verses: Verse[] = JSON.parse(
        readFileSync(`public/data/verses/${chapter}.json`, 'utf8'),
      );
      for (const verse of verses) {
        expect(words[verse.key]?.length, verse.key).toBeGreaterThan(0);
        words[verse.key].forEach((word, i) => {
          expect(word.pos, verse.key).toBe(i + 1);
          expect(word.ar.trim(), verse.key).not.toBe('');
        });
        count++;
      }
    }
    expect(count).toBe(6236);
  });
});
