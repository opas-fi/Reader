import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { useState } from 'react';
import { setLanguage } from '../i18n';
import ReflectionControls from '../components/ReflectionControls';
import {
  cancelBasmala,
  needsBasmala,
  playChapterSegment,
} from '../utils/basmalaPlayback';
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  localStorage.clear();
});

describe('Basmala playback', () => {
  it('does not re-emit a transition failure after its session was cancelled', async () => {
    const audio = document.createElement('audio');
    vi.spyOn(audio, 'load').mockImplementation(() => {});
    vi.spyOn(audio, 'pause').mockImplementation(() => {});
    vi.spyOn(audio, 'play').mockResolvedValue();
    const failed = vi.fn();
    audio.addEventListener('error', failed);
    const pending = playChapterSegment(
      audio,
      { url: '/2.mp3', from: 0 },
      { url: '/1.mp3', from: 0, to: 6 },
    );
    fireEvent.loadedMetadata(audio);
    await pending;
    audio.currentTime = 6;
    fireEvent.timeUpdate(audio);
    fireEvent.error(audio);
    cancelBasmala(audio);
    await Promise.resolve();
    await Promise.resolve();
    expect(failed).toHaveBeenCalledOnce();
  });
  it('follows the actual media clock on frames and reports a failed chapter transition', async () => {
    const frames = new Map<number, FrameRequestCallback>();
    let id = 0;
    vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
      frames.set(++id, callback);
      return id;
    });
    vi.stubGlobal('cancelAnimationFrame', (key: number) => frames.delete(key));
    const audio = document.createElement('audio');
    Object.defineProperty(audio, 'paused', {
      configurable: true,
      value: false,
    });
    const play = vi
      .spyOn(audio, 'play')
      .mockResolvedValueOnce()
      .mockRejectedValue(Error('blocked'));
    vi.spyOn(audio, 'load').mockImplementation(() => {});
    vi.spyOn(audio, 'pause').mockImplementation(() => {});
    const failed = vi.fn();
    audio.addEventListener('error', failed);
    const pending = playChapterSegment(
      audio,
      { url: '/2.mp3', from: 0 },
      { url: '/1.mp3', from: 0, to: 6 },
    );
    fireEvent.loadedMetadata(audio);
    await pending;
    fireEvent.playing(audio);
    expect(frames.size).toBe(1);
    fireEvent.pause(audio);
    expect(frames.size).toBe(0);
    fireEvent.playing(audio);
    expect(frames.size).toBe(1);
    audio.currentTime = 6;
    const next = [...frames.values()][0];
    frames.clear();
    next(16);
    expect(audio.getAttribute('src')).toBe('/2.mp3');
    expect(frames.size).toBe(0);
    fireEvent.loadedMetadata(audio);
    await waitFor(() => expect(failed).toHaveBeenCalledOnce());
    expect(play).toHaveBeenCalledTimes(2);
    fireEvent.timeUpdate(audio);
    fireEvent.playing(audio);
    expect(frames.size).toBe(0);
    cancelBasmala(audio);
  });
  it('clears prefix state and propagates a media loading failure', async () => {
    const audio = document.createElement('audio');
    vi.spyOn(audio, 'load').mockImplementation(() => {});
    const pending = playChapterSegment(
      audio,
      { url: '/2.mp3', from: 0 },
      { url: '/1.mp3', from: 0, to: 6 },
    );
    const assertion = expect(pending).rejects.toThrow('Audio unavailable');
    fireEvent.error(audio);
    await assertion;
    expect(audio.dataset.basmala).toBeUndefined();
  });
  it('advances when the prefix ends before its scheduled boundary', async () => {
    const audio = document.createElement('audio');
    const play = vi.spyOn(audio, 'play').mockResolvedValue();
    vi.spyOn(audio, 'pause').mockImplementation(() => {});
    vi.spyOn(audio, 'load').mockImplementation(() => {});
    const pending = playChapterSegment(
      audio,
      { url: '/2.mp3', from: 3 },
      { url: '/1.mp3', from: 0, to: 6 },
    );
    fireEvent.loadedMetadata(audio);
    await pending;
    fireEvent.ended(audio);
    expect(audio.getAttribute('src')).toBe('/2.mp3');
    fireEvent.loadedMetadata(audio);
    await waitFor(() => expect(play).toHaveBeenCalledTimes(2));
    expect(audio.currentTime).toBe(3);
    cancelBasmala(audio);
  });
  it('adds an opening only for verse one outside chapters 1 and 9', () => {
    expect(needsBasmala(2, 1)).toBe(true);
    expect(needsBasmala(114, 1)).toBe(true);
    expect(needsBasmala(1, 1)).toBe(false);
    expect(needsBasmala(9, 1)).toBe(false);
    expect(needsBasmala(37, 130)).toBe(false);
  });
  it('plays the same-reciter opening then restores the original chapter clock', async () => {
    const audio = document.createElement('audio');
    audio.volume = 0.4;
    const play = vi.spyOn(audio, 'play').mockResolvedValue();
    vi.spyOn(audio, 'pause').mockImplementation(() => {});
    vi.spyOn(audio, 'load').mockImplementation(() => {});
    const promise = playChapterSegment(
      audio,
      { url: '/37.mp3', from: 0 },
      { url: '/1.mp3', from: 0, to: 6 },
    );
    expect(audio.dataset.basmala).toBe('true');
    expect(audio.getAttribute('src')).toBe('/1.mp3');
    fireEvent.loadedMetadata(audio);
    await promise;
    expect(play).toHaveBeenCalledTimes(1);
    audio.currentTime = 6;
    fireEvent.timeUpdate(audio);
    fireEvent.ended(audio);
    fireEvent.ended(audio);
    expect(audio.getAttribute('src')).toBe('/37.mp3');
    fireEvent.loadedMetadata(audio);
    await waitFor(() => expect(play).toHaveBeenCalledTimes(2));
    expect(audio.currentTime).toBe(0);
    expect(audio.volume).toBe(0.4);
    expect(audio.dataset.basmala).toBeUndefined();
    fireEvent.ended(audio);
    expect(play).toHaveBeenCalledTimes(2);
    cancelBasmala(audio);
  });
  it('does not start a cancelled chapter after its metadata arrives', async () => {
    const audio = document.createElement('audio');
    const play = vi.spyOn(audio, 'play').mockResolvedValue();
    vi.spyOn(audio, 'load').mockImplementation(() => {});
    const promise = playChapterSegment(
      audio,
      { url: '/2.mp3', from: 0 },
      { url: '/1.mp3', from: 0, to: 6 },
    );
    cancelBasmala(audio);
    fireEvent.loadedMetadata(audio);
    await promise;
    expect(play).not.toHaveBeenCalled();
    expect(audio.dataset.basmala).toBeUndefined();
  });
  it('seeks a later verse directly without a prelude', async () => {
    const audio = document.createElement('audio');
    audio.src = '/37.mp3';
    vi.spyOn(audio, 'load').mockImplementation(() => {});
    vi.spyOn(audio, 'play').mockResolvedValue();
    const pending = playChapterSegment(audio, { url: '/37.mp3', from: 618.88 });
    fireEvent.loadedMetadata(audio);
    await pending;
    expect(audio.currentTime).toBe(618.88);
    cancelBasmala(audio);
  });
});
describe('Reflection preferences', () => {
  it('keeps an explicitly saved English preference', () => {
    localStorage.setItem('reflectionPreferredLang', 'en');
    setLanguage('en');
    function Host() {
      const [value, setValue] = useState('none');
      return <ReflectionControls value={value} onChange={setValue} />;
    }
    render(<Host />);
    fireEvent.click(screen.getByRole('switch', { name: 'Show reflections' }));
    expect((screen.getByRole('combobox') as HTMLSelectElement).value).toBe(
      'en',
    );
  });
  it('separates visibility from language and remembers Finnish when switched off', () => {
    setLanguage('en');
    function Host() {
      const [value, setValue] = useState('none');
      return <ReflectionControls value={value} onChange={setValue} />;
    }
    render(<Host />);
    expect(screen.queryByRole('combobox')).toBeNull();
    fireEvent.click(screen.getByRole('switch', { name: 'Show reflections' }));
    expect((screen.getByRole('combobox') as HTMLSelectElement).value).toBe(
      'fi',
    );
    fireEvent.change(
      screen.getByRole('combobox', { name: 'Reflection language' }),
      { target: { value: 'fi' } },
    );
    fireEvent.click(screen.getByRole('switch'));
    expect(screen.queryByRole('combobox')).toBeNull();
    fireEvent.click(screen.getByRole('switch'));
    expect((screen.getByRole('combobox') as HTMLSelectElement).value).toBe(
      'fi',
    );
  });
});
