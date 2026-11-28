import type { ChapterTimings } from '../../src/types/index.ts';
export function checkChapterTiming(
  timings: ChapterTimings,
  chapter: number,
  count: number,
  toleranceMs = 250,
) {
  const issues: { verse: string; problem: string; detail?: number }[] = [];
  const flag = (verse: string, problem: string, detail?: number) =>
    issues.push({ verse, problem, detail });
  let previous: ChapterTimings[string] | undefined;
  for (let verse = 1; verse <= count; verse++) {
    const key = `${chapter}:${verse}`,
      timing = timings[key];
    if (!timing) {
      flag(key, 'missing verse');
      continue;
    }
    if (
      !Number.isFinite(timing.from) ||
      !Number.isFinite(timing.to) ||
      timing.from < 0 ||
      timing.to <= timing.from
    )
      flag(key, 'invalid verse interval');
    if (previous) {
      if (timing.from < previous.from)
        flag(key, 'verse starts before preceding verse');
      if (previous.to > timing.from + toleranceMs)
        flag(key, 'verse envelopes overlap', previous.to - timing.from);
    }
    const words = timing.words || [];
    if (!words.length) flag(key, 'no word timing');
    let lastStart = -Infinity;
    for (const [, start, end] of words) {
      if (
        !Number.isFinite(start) ||
        !Number.isFinite(end) ||
        start < 0 ||
        end <= start
      )
        flag(key, 'invalid word interval');
      if (start < lastStart) flag(key, 'word starts out of sequence');
      if (start < timing.from - toleranceMs || end > timing.to + toleranceMs)
        flag(key, 'word outside verse envelope');
      lastStart = start;
    }
    const next = timings[`${chapter}:${verse + 1}`];
    if (
      next &&
      words.some(
        ([, start, end]) =>
          start >= next.from + toleranceMs || end > next.to + toleranceMs,
      )
    )
      flag(key, 'word timing crosses into following verse');
    previous = timing;
  }
  const expected = new Set(
    Array.from({ length: count }, (_, i) => `${chapter}:${i + 1}`),
  );
  for (const key of Object.keys(timings))
    if (!expected.has(key)) flag(key, 'unexpected verse key');
  const first = timings[`${chapter}:1`],
    last = timings[`${chapter}:${count}`];
  const validWords = Object.values(timings)
    .flatMap((t) => t.words || [])
    .filter(([, s, e]) => Number.isFinite(s) && Number.isFinite(e) && e > s);
  if (first && validWords.some(([, start]) => start < first.from - toleranceMs))
    flag(`${chapter}:1`, 'word timing precedes first verse');
  if (last && validWords.some(([, , end]) => end > last.to + toleranceMs))
    flag(`${chapter}:${count}`, 'word timing exceeds last verse');
  return issues;
}
