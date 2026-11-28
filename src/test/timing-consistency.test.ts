import { expect, it } from 'vitest';
import { checkChapterTiming } from '../../scripts/lib/timing-consistency';
import source from './fixtures/legacy-chapter/7/60.json';
import type { ChapterTimings } from '../types';

it('accepts ordered complete intervals with a permitted small word lead-in', () => {
  expect(
    checkChapterTiming(
      {
        '1:1': { from: 1000, to: 2000, words: [[1, 900, 1900]] },
        '1:2': { from: 2000, to: 3000, words: [[1, 2000, 3000]] },
      },
      1,
      2,
    ),
  ).toEqual([]);
});
it('detects the actual Alafasy 60:12/13 source conflict without changing timestamps', () => {
  const before = JSON.stringify(source);
  const issues = checkChapterTiming(
    source as unknown as ChapterTimings,
    60,
    13,
  );
  expect(issues).toContainEqual(
    expect.objectContaining({
      verse: '60:12',
      problem: 'verse envelopes overlap',
    }),
  );
  expect(issues).toContainEqual(
    expect.objectContaining({
      verse: '60:13',
      problem: 'word outside verse envelope',
    }),
  );
  expect(JSON.stringify(source)).toBe(before);
});
it('reports missing/extra verses, reversed/nonfinite intervals and reordered words', () => {
  const issues = checkChapterTiming(
    {
      '2:1': {
        from: 100,
        to: 50,
        words: [
          [1, 90, 80],
          [2, 70, 95],
          [3, NaN, 100],
        ],
      },
      '2:3': { from: 0, to: Infinity, words: [] },
      '9:1': { from: 0, to: 10, words: [[1, 0, 10]] },
    },
    2,
    3,
  );
  for (const problem of [
    'invalid verse interval',
    'invalid word interval',
    'word starts out of sequence',
    'missing verse',
    'unexpected verse key',
    'verse starts before preceding verse',
    'no word timing',
  ])
    expect(issues.some((issue) => issue.problem === problem)).toBe(true);
});
