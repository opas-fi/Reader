import type { VerseTiming } from '../types';
/** Preserve the beginning of a spoken verse when its first word leads the verse marker. */
export function verseStartMs(timing: VerseTiming) {
  const first = timing.words?.find(
    ([position, from, to]) =>
      position === 1 &&
      Number.isFinite(from) &&
      Number.isFinite(to) &&
      from >= 0 &&
      to >= from,
  );
  return Math.max(0, first ? Math.min(timing.from, first[1]) : timing.from);
}
