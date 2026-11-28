import reviewed from '../data/metadata/timing-corrections.json' with { type: 'json' };
import type { ChapterTimings } from '../types';

export interface TimingCorrection {
  reciter: number;
  chapter: number;
  verse: string;
  sourceTimingSha256: string;
  segmentIndex: number;
  before: [number, number, number];
  after: [number, number, number];
  reason: string;
  reviewed: string;
  evidence: string;
}

/** Corrections are overlays: provider bytes remain unchanged and verifiable. */
export function applyTimingCorrections(
  timings: ChapterTimings,
  reciter: number,
  chapter: number,
  sha: string | null,
  corrections: readonly TimingCorrection[] = reviewed.corrections as unknown as readonly TimingCorrection[],
): ChapterTimings {
  const matching = corrections.filter(
    (entry) => entry.reciter === reciter && entry.chapter === chapter,
  );
  if (!matching.length) return timings;
  const result = structuredClone(timings);
  const edited = new Set<string>();
  for (const entry of matching) {
    const key = `${entry.verse}/${entry.segmentIndex}`;
    const original = result[entry.verse]?.words?.[entry.segmentIndex];
    const valid =
      sha &&
      entry.sourceTimingSha256 === sha &&
      entry.verse.startsWith(`${chapter}:`) &&
      Number.isInteger(entry.segmentIndex) &&
      entry.segmentIndex >= 0 &&
      entry.before.length === 3 &&
      entry.after.length === 3 &&
      original?.every((value, index) => value === entry.before[index]) &&
      entry.after.every(Number.isFinite) &&
      Number.isInteger(entry.after[0]) &&
      entry.after[0] > 0 &&
      entry.after[1] >= 0 &&
      entry.after[2] > entry.after[1] &&
      entry.reason.trim() &&
      entry.evidence.trim() &&
      /^\d{4}-\d{2}-\d{2}$/.test(entry.reviewed) &&
      !edited.has(key);
    if (!valid)
      throw new Error(
        `Timing correction requires review: ${reciter}/${entry.verse}`,
      );
    edited.add(key);
    result[entry.verse].words![entry.segmentIndex] = [...entry.after];
  }
  return result;
}
