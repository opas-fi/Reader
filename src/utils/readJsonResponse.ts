import { applyTimingCorrections } from './timingCorrections';
import type { ChapterTimings } from '../types';
import { normalizeTimingPositions } from './normalizeTimingPositions';

/** Verify provider bytes before applying recording-bound reviewed corrections. */
export async function readJsonResponse(response: Response, url: string) {
  const resource = new URL(url, window.location.origin);
  const expected = resource.searchParams.get('v');
  const timing = resource.pathname.match(
    /^\/data\/timings\/(\d+)\/(\d+)\.json$/,
  );
  if (!expected) {
    const data = await response.json();
    return timing
      ? applyTimingCorrections(
          normalizeTimingPositions(data, Number(timing[1]), null),
          Number(timing[1]),
          Number(timing[2]),
          null,
        )
      : data;
  }
  if (!/^[a-f0-9]{64}$/.test(expected) || !globalThis.crypto?.subtle)
    throw new Error('Timing identity verification unavailable');
  const bytes = await response.arrayBuffer();
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  const actual = Array.from(new Uint8Array(digest), (byte) =>
    byte.toString(16).padStart(2, '0'),
  ).join('');
  if (actual !== expected) throw new Error('Timing identity checksum mismatch');
  const data = JSON.parse(new TextDecoder().decode(bytes));
  return timing
    ? applyTimingCorrections(
        normalizeTimingPositions(
          data as ChapterTimings,
          Number(timing[1]),
          expected,
        ),
        Number(timing[1]),
        Number(timing[2]),
        expected,
      )
    : data;
}
