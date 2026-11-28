import { describe, expect, it } from 'vitest';
import { playbackPosition } from '../utils/playbackPosition';
import sudais from './fixtures/legacy-chapter/3/37.json';
import alafasy from './fixtures/legacy-chapter/7/37.json';
import type { ChapterTimings } from '../types';
describe('Audio clock position', () => {
  const timing = {
    '1:1': {
      from: 0,
      to: 6090,
      words: [
        [1, 0, 580],
        [2, 580, 1409],
      ] as [number, number, number][],
    },
    '1:2': {
      from: 6090,
      to: 11680,
      words: [[1, 6025, 7025]] as [number, number, number][],
    },
  };
  it('uses the next word even when its verse timestamp starts later', () => {
    expect(playbackPosition(timing, 6030)).toEqual({ verse: '1:2', word: 1 });
  });
  it('keeps the verse during a pause without highlighting a stale word', () => {
    expect(playbackPosition(timing, 2000)).toEqual({
      verse: '1:1',
      word: null,
    });
  });
  it('uses media time after seeks without a startup offset', () => {
    expect(playbackPosition(timing, 600)).toEqual({ verse: '1:1', word: 2 });
    expect(playbackPosition(timing, 0)).toEqual({ verse: '1:1', word: 1 });
  });
  it('chooses the later-starting word when provider intervals overlap', () => {
    const overlapping = {
      '1:1': {
        from: 0,
        to: 300,
        words: [
          [1, 0, 200],
          [2, 100, 300],
        ],
      },
    } as ChapterTimings;
    expect(playbackPosition(overlapping, 150)).toEqual({
      verse: '1:1',
      word: 2,
    });
    expect(playbackPosition(overlapping, 300)).toEqual({
      verse: '1:1',
      word: null,
    });
  });
  it('ignores reversed, zero-position and nonfinite intervals without inventing times', () => {
    const invalid = {
      '1:1': {
        from: 0,
        to: 300,
        words: [
          [1, 200, 100],
          [0, 0, 300],
          [2, NaN, 300],
        ],
      },
    } as ChapterTimings;
    expect(playbackPosition(invalid, 150)).toEqual({
      verse: '1:1',
      word: null,
    });
    expect(playbackPosition(invalid, NaN)).toEqual({ verse: null, word: null });
    expect(playbackPosition(invalid, -1)).toEqual({ verse: null, word: null });
  });
  it.each([
    ['Sudais', sudais],
    ['Alafasy', alafasy],
  ])('maps every saved segment around 37:130 for %s', (_name, data) => {
    for (const key of ['37:129', '37:130', '37:131'] as const) {
      for (const [pos, from, to] of data[key].words) {
        expect(
          playbackPosition(data as unknown as ChapterTimings, (from + to) / 2),
        ).toEqual({
          verse: key,
          word: key === '37:130' && pos === 4 ? 3 : pos,
        });
      }
    }
  });
});
