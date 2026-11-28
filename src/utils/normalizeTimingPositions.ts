import registry from '../data/metadata/position-normalizations.json' with { type: 'json' };
import type { ChapterTimings } from '../types';
/** Reviewed source-position corrections; preserve timestamps and verify the source identity. */
export function normalizeTimingPositions(
  timings: ChapterTimings,
  reciter: number,
  sha: string | null,
): ChapterTimings {
  const entries = registry.normalizations.filter(
    (entry) => entry.reciter === reciter && timings[entry.verse],
  );
  if (!entries.length) return timings;
  const result = structuredClone(timings);
  for (const entry of entries) {
    const words = result[entry.verse].words;
    if (
      !sha ||
      entry.sourceTimingSha256 !== sha ||
      !words ||
      words.length !== entry.count
    )
      throw Error('Timing position normalization requires source review');
    if (words.every(([position], index) => position === index + entry.offset))
      continue;
    if (!words.every(([position], index) => position === index))
      throw Error('Timing position sequence changed; review normalization');
    result[entry.verse].words = words.map(([position, from, to]) => [
      position + entry.offset,
      from,
      to,
    ]);
  }
  return result;
}
