import { afterEach, expect, it, vi } from 'vitest';
import { basmalaSegment } from '../utils/basmalaPlayback';
import { RECITERS } from '../types';
afterEach(() => vi.unstubAllGlobals());
it.each([
  [991, {}],
  [992, { '1:1': { from: 1000, to: 500, words: [] } }],
  [993, { '1:1': { from: 0, to: NaN, words: [] } }],
])(
  'refuses invalid Basmala boundaries instead of playing arbitrary audio (%s)',
  async (id, data) => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string) => ({
        ok: true,
        json: async () => (url.includes('/timings/') ? data : {}),
      })),
    );
    await expect(
      basmalaSegment({ ...RECITERS[0], id: Number(id), localBase: undefined }),
    ).rejects.toThrow('Basmala timing unavailable');
  },
);
