import { describe, expect, it } from 'vitest';
import {
  applyTimingCorrections,
  type TimingCorrection,
} from '../utils/timingCorrections';
import { playbackPosition } from '../utils/playbackPosition';

const source = {
  '1:1': { from: 0, to: 100, words: [[1, 50, 30] as [number, number, number]] },
};
const correction: TimingCorrection = {
  reciter: 7,
  chapter: 1,
  verse: '1:1',
  segmentIndex: 0,
  sourceTimingSha256: 'a'.repeat(64),
  before: [1, 50, 30],
  after: [1, 10, 30],
  reason: 'Fixture correction',
  reviewed: '2026-11-14',
  evidence: 'Synthetic test fixture; not provider data',
};
describe('Reviewed timestamp corrections', () => {
  it('changes effective timestamps without changing provider data', () => {
    const result = applyTimingCorrections(source, 7, 1, 'a'.repeat(64), [
      correction,
    ]);
    expect(result['1:1'].words[0]).toEqual([1, 10, 30]);
    expect(source['1:1'].words[0]).toEqual([1, 50, 30]);
    expect(playbackPosition(result, 20).word).toBe(1);
    expect(playbackPosition(source, 20).word).toBeNull();
  });
  it('leaves another recording untouched', () => {
    expect(applyTimingCorrections(source, 3, 1, null, [correction])).toBe(
      source,
    );
  });
  it.each([null, 'b'.repeat(64)])(
    'rejects an unverified or changed source: %s',
    (sha) => {
      expect(() =>
        applyTimingCorrections(source, 7, 1, sha, [correction]),
      ).toThrow('requires review');
    },
  );
  it.each([
    { before: [1, 49, 30] },
    { after: [1, 40, 20] },
    { after: [0, 10, 20] },
    { after: [1, -1, 20] },
    { reason: '' },
    { evidence: '' },
    { segmentIndex: 5 },
  ])('rejects invalid or stale edits: %j', (change) => {
    expect(() =>
      applyTimingCorrections(source, 7, 1, 'a'.repeat(64), [
        { ...correction, ...change } as TimingCorrection,
      ]),
    ).toThrow('requires review');
  });
  it('rejects duplicate edits to a segment', () => {
    expect(() =>
      applyTimingCorrections(source, 7, 1, 'a'.repeat(64), [
        correction,
        correction,
      ]),
    ).toThrow('requires review');
  });
});
