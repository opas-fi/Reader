import {readFileSync} from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import { useWords } from '../hooks/useWords';
import { useReflections } from '../hooks/useReflections';
import { useTimings } from '../hooks/useTimings';
import { useVerses } from '../hooks/useVerses';
import { useTranslation } from '../hooks/useTranslation';
import { useMultiTranslation } from '../hooks/useMultiTranslation';
import { useChapters } from '../hooks/useChapters';
import { useAudioSource, resolveAudioSource } from '../hooks/useAudioSource';
import { RECITERS } from '../types';
const ok = (data: unknown) => ({ ok: true, json: async () => data });
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});
describe('Canonical word loader', () => {
  it('loads positions, caches successful results and clears stale chapter words', async () => {
    const data = { '1:1': [{ pos: 3, ar: 'word' }] };
    const fetcher = vi.fn(async () => ok(data));
    vi.stubGlobal('fetch', fetcher);
    const hook = renderHook(({ id }) => useWords(id), {
      initialProps: { id: 1 },
    });
    await waitFor(() => expect(hook.result.current).toEqual(data));
    hook.unmount();
    renderHook(() => useWords(1));
    expect(fetcher).toHaveBeenCalledTimes(1);
  });
  it('handles missing data and ignores a late response after chapter changes', async () => {
    let resolve: (v: unknown) => void = () => {};
    vi.stubGlobal(
      'fetch',
      vi.fn((path: string) =>
        path.includes('/2.json')
          ? new Promise((r) => {
              resolve = r;
            })
          : Promise.resolve({ ok: false }),
      ),
    );
    const { result, rerender } = renderHook(({ id }) => useWords(id), {
      initialProps: { id: 2 },
    });
    rerender({ id: 3 });
    await act(async () => {
      resolve(ok({ '2:1': [{ pos: 1, ar: 'old' }] }));
    });
    expect(result.current).toEqual({});
  });
  it('uses an empty fallback on a rejected request', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw Error('network');
      }),
    );
    const { result } = renderHook(() => useWords(4));
    await waitFor(() => expect(result.current).toEqual({}));
  });
});
describe('Reflections data', () => {
  it('loads and caches a partial reflection map', async () => {
    const fetcher = vi.fn(async () => ok({ '1': 'one', '6': 'six' }));
    vi.stubGlobal('fetch', fetcher);
    const hook = renderHook(() => useReflections(4, 'en'));
    await waitFor(() =>
      expect(hook.result.current.reflectionsLoaded).toBe(true),
    );
    expect(hook.result.current.reflections).toEqual({ '1': 'one', '6': 'six' });
    hook.unmount();
    renderHook(() => useReflections(4, 'en'));
    expect(fetcher).toHaveBeenCalledTimes(1);
  });
  it.each([
    ['empty', {}],
    ['array', []],
    ['null', null],
  ])('rejects invalid %s content', async (_name, data) => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ok(data)),
    );
    const { result } = renderHook(() =>
      useReflections(51 + String(_name).length, 'fi'),
    );
    await waitFor(() => expect(result.current.reflectionsLoaded).toBe(true));
    expect(result.current.reflections).toBeNull();
  });
  it('returns null for an unavailable chapter', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({ ok: false })),
    );
    const { result } = renderHook(() => useReflections(78, 'en'));
    await waitFor(() => expect(result.current.reflectionsLoaded).toBe(true));
    expect(result.current.reflections).toBeNull();
  });
});
describe('Timing loader', () => {
  it('keeps reciter caches separate', async () => {
    const data = { '6:1': { from: 0, to: 100, words: [[1, 0, 100]] } };
    const fetcher = vi.fn(async () => ok(data));
    vi.stubGlobal('fetch', fetcher);
    const { result, rerender } = renderHook(
      ({ reciter }) => useTimings(6, reciter),
      { initialProps: { reciter: 7 } },
    );
    await waitFor(() => expect(result.current.loadingTimings).toBe(false));
    rerender({ reciter: 3 });
    await waitFor(() => expect(result.current.loadingTimings).toBe(false));
    expect(fetcher.mock.calls.length).toBe(2);
    rerender({ reciter: 7 });
    expect(result.current.timings).toEqual(data);
    expect(fetcher).toHaveBeenCalledTimes(2);
  });
  it.each([false, true])(
    'handles failed timing loads (network=%s)',
    async (network) => {
      vi.stubGlobal(
        'fetch',
        vi.fn(async () => {
          if (network) throw Error();
          return { ok: false };
        }),
      );
      const { result } = renderHook(() => useTimings(network ? 111 : 112));
      await waitFor(() => expect(result.current.loadingTimings).toBe(false));
      expect(result.current.timings).toEqual({});
    },
  );
  it('ignores responses from a previous chapter', async () => {
    let resolve: (v: unknown) => void = () => {};
    vi.stubGlobal(
      'fetch',
      vi.fn((path: string) =>
        path.includes('/80.json')
          ? new Promise((r) => {
              resolve = r;
            })
          : Promise.resolve(ok({ '81:1': { from: 1, to: 2, words: [] } })),
      ),
    );
    const { result, rerender } = renderHook(({ id }) => useTimings(id), {
      initialProps: { id: 80 },
    });
    rerender({ id: 81 });
    await waitFor(() => expect(result.current.timings).toHaveProperty('81:1'));
    await act(async () => {
      resolve(ok({ '80:1': { from: 0, to: 1, words: [] } }));
    });
    expect(result.current.timings).toHaveProperty('81:1');
  });
});
describe('Verse and translation loaders', () => {
  it('loads verses and reuses the chapter cache', async () => {
    const data = JSON.parse(readFileSync('public/data/verses/1.json','utf8'));
    const fetcher = vi.fn(async () => ok(data));
    vi.stubGlobal('fetch', fetcher);
    const hook = renderHook(() => useVerses(1));
    await waitFor(() => expect(hook.result.current.loading).toBe(false));
    expect(hook.result.current.verses).toEqual(data);
    hook.unmount();
    renderHook(() => useVerses(1));
    expect(fetcher).toHaveBeenCalledTimes(1);
  });
  it('exposes verse HTTP failures', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({ ok: false, status: 404 })),
    );
    const { result } = renderHook(() => useVerses(99));
    await waitFor(() => expect(result.current.error).toBe('HTTP 404'));
  });
  it('English uses embedded verse data', async () => {
    const fetcher = vi.fn();
    vi.stubGlobal('fetch', fetcher);
    const { result } = renderHook(() => useTranslation(1, 'en'));
    expect(result.current.loadingTranslation).toBe(false);
    expect(fetcher).not.toHaveBeenCalled();
  });
  it('loads and caches other translations', async () => {
    const fetcher = vi.fn(async () => ok([{ number: 1, text: 'translation' }]));
    vi.stubGlobal('fetch', fetcher);
    const hook = renderHook(() => useTranslation(1, 'fi'));
    await waitFor(() =>
      expect(hook.result.current.loadingTranslation).toBe(false),
    );
    expect(hook.result.current.texts).toEqual(['translation']);
    hook.unmount();
    renderHook(() => useTranslation(1, 'fi'));
    expect(fetcher).toHaveBeenCalledTimes(1);
  });
  it.each([false, true])(
    'handles translation failures (network=%s)',
    async (network) => {
      vi.stubGlobal(
        'fetch',
        vi.fn(async () => {
          if (network) throw Error();
          return { ok: false };
        }),
      );
      const { result } = renderHook(() =>
        useTranslation(network ? 70 : 71, 'sv'),
      );
      await waitFor(() =>
        expect(result.current.loadingTranslation).toBe(false),
      );
      expect(result.current.texts).toEqual([]);
    },
  );
  it('combines English fallback and fetched translations', async () => {
    const fetcher = vi.fn(async () => ok([{ number: 1, text: 'fi' }]));
    vi.stubGlobal('fetch', fetcher);
    const { result, rerender } = renderHook(
      ({ langs }) => useMultiTranslation(8, langs, { 0: 'en' }),
      { initialProps: { langs: ['en', 'fi'] } },
    );
    await waitFor(() =>
      expect(result.current.texts).toEqual({ en: ['en'], fi: ['fi'] }),
    );
    rerender({ langs: ['fi'] });
    expect(result.current.texts).toEqual({ fi: ['fi'] });
  });
  it.each([false, true])(
    'handles multi-translation failures (network=%s)',
    async (network) => {
      vi.stubGlobal(
        'fetch',
        vi.fn(async () => {
          if (network) throw Error();
          return { ok: false };
        }),
      );
      const { result } = renderHook(() =>
        useMultiTranslation(network ? 60 : 61, ['sv']),
      );
      await waitFor(() => expect(result.current.texts).toEqual({ sv: [] }));
    },
  );
  it('does not fetch for no active translations', () => {
    const fetcher = vi.fn();
    vi.stubGlobal('fetch', fetcher);
    renderHook(() => useMultiTranslation(1, []));
    expect(fetcher).not.toHaveBeenCalled();
  });
  it('loads chapter metadata and reuses it', async () => {
    const fetcher = vi.fn(async () => ok(JSON.parse(readFileSync('public/data/chapters.json','utf8'))));
    vi.stubGlobal('fetch', fetcher);
    const hook = renderHook(() => useChapters());
    await waitFor(() => expect(hook.result.current.loading).toBe(false));
    hook.unmount();
    renderHook(() => useChapters());
    expect(fetcher).toHaveBeenCalledTimes(1);
  });
});
describe('Audio source hook', () => {
  it('updates source when the selected chapter changes', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ok(['/audio/mishari_al_afasy/6.mp3'])),
    );
    const { result, rerender } = renderHook(
      ({ id }) => useAudioSource(RECITERS[0], id),
      { initialProps: { id: 6 } },
    );
    await waitFor(() =>
      expect(result.current).toBe('/audio/mishari_al_afasy/6.mp3'),
    );
    rerender({ id: 7 });
    await waitFor(() =>
      expect(result.current).toBe(RECITERS[0].cdnBase + '7.mp3'),
    );
  });
  it('uses external audio for a reciter without a local directory', async () => {
    expect(
      await resolveAudioSource({ ...RECITERS[0], localBase: undefined }, 6),
    ).toBe(RECITERS[0].cdnBase + '6.mp3');
  });
  it.each([false, true])(
    'rejects missing or invalid inventories (%s)',
    async (invalid) => {
      vi.stubGlobal(
        'fetch',
        vi.fn(async () => (invalid ? ok({ not: 'inventory' }) : { ok: false })),
      );
      expect(await resolveAudioSource(RECITERS[0], 6)).toBe(
        RECITERS[0].cdnBase + '6.mp3',
      );
    },
  );
});
