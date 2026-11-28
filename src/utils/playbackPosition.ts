import aliases from '../data/metadata/audio-word-aliases.json';
import type { ChapterTimings } from '../types';
export function playbackPosition(timings: ChapterTimings, ms: number) {
  if (!Number.isFinite(ms) || ms < 0) return { verse: null, word: null };
  let verse: string | null = null;
  let verseStart = -Infinity;
  let wordVerse: string | null = null;
  let wordStart = -Infinity;
  let rawWord: number | null = null;
  for (const [key, timing] of Object.entries(timings)) {
    if (
      Number.isFinite(timing.from) &&
      timing.from <= ms &&
      timing.from > verseStart
    ) {
      verse = key;
      verseStart = timing.from;
    }
    // A later-starting valid segment wins an overlap. Never manufacture a
    // duration for reversed intervals or treat position zero as a text word.
    for (const [pos, from, to] of timing.words ?? []) {
      if (
        Number.isInteger(pos) &&
        pos > 0 &&
        Number.isFinite(from) &&
        Number.isFinite(to) &&
        from >= 0 &&
        to > from &&
        ms >= from &&
        ms < to &&
        from > wordStart
      ) {
        wordVerse = key;
        rawWord = pos;
        wordStart = from;
      }
    }
  }
  // Word boundaries may precede the enclosing verse marker slightly.
  verse = wordVerse ?? verse;
  const mapping = verse
    ? (aliases as Record<string, { timingToText: Record<string, number> }>)[
        verse
      ]?.timingToText
    : undefined;
  return {
    verse,
    word: rawWord === null ? null : (mapping?.[String(rawWord)] ?? rawWord),
  };
}
