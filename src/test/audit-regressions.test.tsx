import {readFileSync} from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  act,
  cleanup,
  fireEvent,
  render,
  renderHook,
  screen,
  waitFor,
} from '@testing-library/react';
import { useRef, useState } from 'react';
import VolumeControl from '../components/VolumeControl';
import CopyButton from '../components/CopyButton';
import { useAudioVolume } from '../hooks/useAudioVolume';
import { useModalDialog } from '../hooks/useModalDialog';
import { useVerses } from '../hooks/useVerses';
import { useReflections } from '../hooks/useReflections';
import { useMultiTranslation } from '../hooks/useMultiTranslation';
import { setLanguage } from '../i18n';
import { playbackPosition } from '../utils/playbackPosition';
import t3 from './fixtures/legacy-chapter/3/37.json';
import t7 from './fixtures/legacy-chapter/7/37.json';
beforeEach(() => {
  localStorage.clear();
  setLanguage('en');
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
function VolumePlayer() {
  const ref = useRef<HTMLAudioElement>(null);
  useAudioVolume(ref);
  return (
    <>
      <audio ref={ref} />
      <VolumeControl />
    </>
  );
}
function Modal() {
  const [open, setOpen] = useState(false),
    ref = useRef<HTMLDivElement>(null);
  useModalDialog(ref, open, () => setOpen(false));
  return (
    <>
      <button onClick={() => setOpen(true)}>Open</button>
      {open && (
        <div ref={ref} role="dialog">
          <button onClick={() => setOpen(false)}>Close</button>
          <input aria-label="Last" />
        </div>
      )}
    </>
  );
}
describe('Audit regression fixes', () => {
  it('adjusts and persists real media volume, with mute/unmute and Escape', () => {
    const { container } = render(<VolumePlayer />);
    fireEvent.click(screen.getByRole('button', { name: 'Volume' }));
    fireEvent.change(screen.getByRole('slider'), { target: { value: '35' } });
    expect(container.querySelector('audio')!.volume).toBe(0.35);
    expect(localStorage.getItem('audioVolume')).toBe('0.35');
    fireEvent.click(screen.getByRole('button', { name: 'Mute' }));
    expect(container.querySelector('audio')!.muted).toBe(true);
    fireEvent.click(screen.getByRole('button', { name: 'Unmute' }));
    expect(container.querySelector('audio')!.volume).toBe(0.35);
    fireEvent.keyDown(screen.getByRole('slider'), { key: 'Escape' });
    expect(screen.queryByRole('slider')).toBeNull();
  });
  it('handles clipboard denial with visible feedback and no unhandled rejection', async () => {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: vi.fn().mockRejectedValue(new Error('permission')) },
    });
    render(<CopyButton text="text" label="Copy" className="copy-test" />);
    fireEvent.click(screen.getByRole('button', { name: 'Copy' }));
    expect((await screen.findByRole('status')).textContent).toContain(
      'Copy was blocked',
    );
  });
  it('traps keyboard focus and restores it when a settings dialog closes', () => {
    render(<Modal />);
    const open = screen.getByRole('button', { name: 'Open' });
    open.focus();
    fireEvent.click(open);
    const close = screen.getByRole('button', { name: 'Close' }),
      last = screen.getByRole('textbox');
    expect(document.activeElement).toBe(close);
    fireEvent.keyDown(document, { key: 'Tab', shiftKey: true });
    expect(document.activeElement).toBe(last);
    fireEvent.keyDown(document, { key: 'Tab' });
    expect(document.activeElement).toBe(close);
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.activeElement).toBe(open);
  });
  it.each([
    [3, t3],
    [7, t7],
  ])(
    'maps both spoken portions of 37:130 to the grouped text word (reciter %s)',
    (_id, timings) => {
      const timing = timings['37:130'];
      for (const word of timing.words.filter((w) => w[0] === 3 || w[0] === 4))
        expect(
          playbackPosition(timings as never, (word[1] + word[2]) / 2),
        ).toEqual({ verse: '37:130', word: 3 });
    },
  );
  it('ignores old verse responses and clears an error when navigating successfully', async () => {
    let finish: (value: unknown) => void = () => {};
    vi.stubGlobal(
      'fetch',
      vi.fn((url: string) =>
        url.includes('/91.json')
          ? new Promise((resolve) => {
              finish = resolve;
            })
          : Promise.resolve(
              url.includes('/92.json')
                ? { ok: false, status: 404 }
                : { ok: true, json: async () => JSON.parse(readFileSync('public/data/verses/93.json','utf8')) },
            ),
      ),
    );
    const { result, rerender } = renderHook(({ id }) => useVerses(id), {
      initialProps: { id: 91 },
    });
    rerender({ id: 92 });
    await waitFor(() => expect(result.current.error).toBe('HTTP 404'));
    rerender({ id: 93 });
    await waitFor(() => expect(result.current.verses[0]?.key).toBe('93:1'));
    await act(async () =>
      finish({ ok: true, json: async () => JSON.parse(readFileSync('public/data/verses/91.json','utf8')) }),
    );
    expect(result.current.verses[0].key).toBe('93:1');
    expect(result.current.error).toBeNull();
  });
  it('does not leave old reflection content when the new chapter has no data', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string) =>
        url.includes('/94.json')
          ? { ok: true, json: async () => ({ '1': 'old reflection' }) }
          : { ok: false, status: 404 },
      ),
    );
    const { result, rerender } = renderHook(
      ({ id }) => useReflections(id, 'en'),
      { initialProps: { id: 94 } },
    );
    await waitFor(() =>
      expect(result.current.reflections?.['1']).toBe('old reflection'),
    );
    rerender({ id: 95 });
    expect(result.current.reflections).toBeNull();
    await waitFor(() => expect(result.current.reflectionsLoaded).toBe(true));
  });
  it('rejects a stale multi-translation result while keeping the current English fallback', async () => {
    let finish: (value: unknown) => void = () => {};
    vi.stubGlobal(
      'fetch',
      vi.fn((url: string) =>
        url.includes('/96.json')
          ? new Promise((resolve) => {
              finish = resolve;
            })
          : Promise.resolve({
              ok: true,
              json: async () => [{ number: 1, text: 'new' }],
            }),
      ),
    );
    const { result, rerender } = renderHook(
      ({ id, en }) => useMultiTranslation(id, ['en', 'fi'], { 0: en }),
      { initialProps: { id: 96, en: 'old en' } },
    );
    rerender({ id: 97, en: 'new en' });
    await waitFor(() => expect(result.current.texts.fi).toEqual(['new']));
    await act(async () =>
      finish({ ok: true, json: async () => [{ number: 1, text: 'old' }] }),
    );
    expect(result.current.texts).toEqual({ en: ['new en'], fi: ['new'] });
  });
});
