import { afterEach, expect, it, vi } from 'vitest';
import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import { useAudioSource, useResolvedRecording } from '../hooks/useAudioSource';
import { RECITERS } from '../types';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});
it('reports a current recording mismatch without making playback available', async () => {
  vi.stubGlobal(
    'fetch',
    vi.fn(
      async () =>
        new Response(
          JSON.stringify({ '7/2': { status: 'mismatch', error: 'checksum' } }),
        ),
    ),
  );
  const { result } = renderHook(() => useResolvedRecording(RECITERS[0], 2));
  await waitFor(() => expect(result.current.loading).toBe(false));
  expect(result.current.error).toContain('identity mismatch');
  expect(result.current.url).toBe('');
});
it('exposes the selected recording URL through the compatibility hook', async () => {
  vi.stubGlobal(
    'fetch',
    vi.fn(
      async () =>
        new Response(
          JSON.stringify({
            '7/2': {
              url: 'https://example.test/2.mp3',
              local: '/audio/2.flac',
              status: 'verified-local',
            },
          }),
        ),
    ),
  );
  const { result } = renderHook(() => useAudioSource(RECITERS[0], 2));
  await waitFor(() => expect(result.current).toBe('/audio/2.flac'));
});
it.each([false, true])(
  'ignores a stale recording response (mismatch: %s)',
  async (mismatch) => {
    let finish!: (response: Response) => void;
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockImplementationOnce(
          () =>
            new Promise((resolve) => {
              finish = resolve;
            }),
        )
        .mockResolvedValue(
          new Response(
            JSON.stringify({
              '7/3': {
                url: 'https://example.test/3.mp3',
                status: 'timing-bound',
              },
            }),
          ),
        ),
    );
    const { result, rerender } = renderHook(
      ({ chapter }) => useResolvedRecording(RECITERS[0], chapter),
      { initialProps: { chapter: 2 } },
    );
    rerender({ chapter: 3 });
    await waitFor(() =>
      expect(result.current.url).toBe('https://example.test/3.mp3'),
    );
    await act(async () =>
      finish(
        new Response(
          JSON.stringify({
            '7/2': mismatch
              ? { status: 'mismatch', error: 'checksum' }
              : { url: 'https://example.test/old.mp3', status: 'timing-bound' },
          }),
        ),
      ),
    );
    expect(result.current.url).toBe('https://example.test/3.mp3');
    expect(result.current.error).toBeNull();
  },
);
