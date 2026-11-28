import { playbackPosition } from '../utils/playbackPosition';
import { filterChapters } from '../utils/filterChapters';
import { describe, it, expect } from 'vitest';
import type { ChapterTimings } from '../types';
import { getExternalAudioUrl, RECITERS } from '../types';

// ─── Verse timing lookup ──────────────────────────────────────────────────────
const sampleTimings: ChapterTimings = {
  '112:1': {
    from: 0,
    to: 3200,
    words: [
      [1, 0, 580],
      [2, 580, 1409],
      [3, 1409, 2502],
      [4, 2502, 3100],
    ],
  },
  '112:2': {
    from: 3200,
    to: 5800,
    words: [
      [1, 3200, 4000],
      [2, 4000, 5700],
    ],
  },
  '112:3': {
    from: 5800,
    to: 9100,
    words: [
      [1, 5800, 6900],
      [2, 6900, 7800],
      [3, 7800, 9000],
    ],
  },
  '112:4': {
    from: 9100,
    to: 13500,
    words: [
      [1, 9100, 9900],
      [2, 9900, 10700],
      [3, 10700, 11500],
      [4, 11500, 13400],
    ],
  },
};

describe('production playback position', () => {
  it('selects the first verse at zero', () =>
    expect(playbackPosition(sampleTimings, 0).verse).toBe('112:1'));
  it('selects the verse at each timestamp', () => {
    expect(playbackPosition(sampleTimings, 4000).verse).toBe('112:2');
    expect(playbackPosition(sampleTimings, 7000).verse).toBe('112:3');
  });
  it('moves to the next verse at the boundary', () =>
    expect(playbackPosition(sampleTimings, 3200).verse).toBe('112:2'));
  it('keeps the final verse after speech ends', () =>
    expect(playbackPosition(sampleTimings, 14000)).toEqual({
      verse: '112:4',
      word: null,
    }));
  it('does not select a verse before playback', () =>
    expect(playbackPosition(sampleTimings, -1)).toEqual({
      verse: null,
      word: null,
    }));
  it('selects the correct timed word', () =>
    expect(playbackPosition(sampleTimings, 600).word).toBe(2));
  it('selects the first word at zero', () =>
    expect(playbackPosition(sampleTimings, 0).word).toBe(1));
  it('does not keep a word highlighted in a pause', () =>
    expect(playbackPosition(sampleTimings, 3150).word).toBeNull());
  it('handles missing timings', () =>
    expect(playbackPosition({}, 0)).toEqual({ verse: null, word: null }));
});

// ─── Audio URL resolution ─────────────────────────────────────────────────────
describe('external recording URL fallback', () => {
  it('uses the configured Alafasy provider for any chapter', () =>
    expect(getExternalAudioUrl(RECITERS[0], 6)).toBe(
      RECITERS[0].cdnBase + '6.mp3',
    ));
  it('does not infer local availability from a chapter range', () =>
    expect(getExternalAudioUrl(RECITERS[0], 112)).toMatch(/^https:/));
  it('uses the selected reciter provider', () =>
    expect(getExternalAudioUrl(RECITERS[1], 112)).toBe(
      RECITERS[1].cdnBase + '112.mp3',
    ));
  it('retains the selected chapter number', () =>
    expect(getExternalAudioUrl(RECITERS[1], 2)).toContain('/2.mp3'));
});

// ─── Chapter search filter ────────────────────────────────────────────────────
describe('Chapter search filter', () => {
  const mockChapters = [
    {
      id: 1,
      nameSimple: 'Al-Fatihah',
      nameArabic: 'الفاتحة',
      translatedName: 'The Opener',
    },
    {
      id: 112,
      nameSimple: 'Al-Ikhlas',
      nameArabic: 'الإخلاص',
      translatedName: 'The Sincerity',
    },
    {
      id: 36,
      nameSimple: 'Ya-Sin',
      nameArabic: 'يس',
      translatedName: 'Ya Sin',
    },
  ];

  const filter = (query: string) => filterChapters(mockChapters, query);

  it('matches by English name (case-insensitive)', () => {
    expect(filter('ikhlas')).toHaveLength(1);
    expect(filter('FATIHAH')).toHaveLength(1);
  });

  it('matches by Arabic script', () => {
    expect(filter('الإخلاص')).toHaveLength(1);
  });

  it('matches by translated name', () => {
    expect(filter('opener')).toHaveLength(1);
  });

  it('matches by chapter number', () => {
    expect(filter('36')).toHaveLength(1);
    expect(filter('112')).toHaveLength(1);
  });

  it('returns all chapters for empty query', () => {
    expect(filter('')).toHaveLength(3);
  });

  it('returns nothing for no match', () => {
    expect(filter('zzz')).toHaveLength(0);
  });
});
