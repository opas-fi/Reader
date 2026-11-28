import { describe, expect, it } from 'vitest';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import { normalizeTimingPositions } from '../utils/normalizeTimingPositions';
import { playbackPosition } from '../utils/playbackPosition';
import type { ChapterTimings } from '../types';
const bytes = fs.readFileSync('src/test/fixtures/legacy-chapter/7/60.json');
const sha = createHash('sha256').update(bytes).digest('hex');
const raw = JSON.parse(bytes.toString()) as ChapterTimings;
describe('Alafasy 60:12 zero-based source positions', () => {
  it('maps all 38 positions to canonical words without changing any timestamp', () => {
    const corrected = normalizeTimingPositions(raw, 7, sha);
    expect(corrected['60:12'].words!.map(([pos]) => pos)).toEqual(
      Array.from({ length: 38 }, (_, i) => i + 1),
    );
    expect(corrected['60:12'].words!.map(([, from, to]) => [from, to])).toEqual(
      raw['60:12'].words!.map(([, from, to]) => [from, to]),
    );
    expect(raw['60:12'].words![0][0]).toBe(0);
    expect(playbackPosition(corrected, 365000)).toEqual({
      verse: '60:12',
      word: 1,
    });
    expect(playbackPosition(corrected, 412000)).toEqual({
      verse: '60:12',
      word: 38,
    });
  });
  it('does not change another reciter', () => {
    expect(normalizeTimingPositions(raw, 3, sha)).toBe(raw);
  });
  it('is idempotent for cached normalized data', () => {
    const once = normalizeTimingPositions(raw, 7, sha);
    expect(normalizeTimingPositions(once, 7, sha)).toEqual(once);
  });
  it('requires the reviewed source hash', () => {
    expect(() => normalizeTimingPositions(raw, 7, '0'.repeat(64))).toThrow(
      'source review',
    );
  });
  it('rejects an unexpected source sequence', () => {
    const changed = structuredClone(raw);
    changed['60:12'].words![3][0] = 99;
    expect(() => normalizeTimingPositions(changed, 7, sha)).toThrow(
      'sequence changed',
    );
  });
});
