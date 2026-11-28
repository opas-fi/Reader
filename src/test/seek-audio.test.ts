import { afterEach, describe, expect, it, vi } from 'vitest';
import { seekAndPlay } from '../utils/seekAudio';
afterEach(() => vi.restoreAllMocks());
describe('Seeking before playback', () => {
  it('explicitly seeks a fresh verse to zero before playing', async () => {
    const audio=document.createElement('audio');
    const seek=vi.fn();
    Object.defineProperty(audio,'currentTime',{get:()=>0,set:seek});
    const play=vi.spyOn(audio,'play').mockResolvedValue();
    await seekAndPlay(audio,0);
    expect(seek).toHaveBeenCalledExactlyOnceWith(0);expect(play).toHaveBeenCalledOnce();
  });
  it('still waits when the browser is already seeking to zero', async () => {
    const audio=document.createElement('audio');
    Object.defineProperty(audio,'seeking',{value:true});
    const play=vi.spyOn(audio,'play').mockResolvedValue();
    const pending=seekAndPlay(audio,0);expect(play).not.toHaveBeenCalled();
    audio.dispatchEvent(new Event('seeked'));await pending;expect(play).toHaveBeenCalledOnce();
  });
  it('rewinds a nonzero clock before starting a verse at zero', async () => {
    const audio=document.createElement('audio');audio.currentTime=2;
    const play=vi.spyOn(audio,'play').mockResolvedValue();await seekAndPlay(audio,0);
    expect(audio.currentTime).toBe(0);expect(play).toHaveBeenCalledOnce();
  });
  it('does not play if cancellation occurs while the browser sets currentTime', async () => {
    const audio = document.createElement('audio');
    const controller = new AbortController();
    Object.defineProperty(audio, 'currentTime', {
      get: () => 12,
      set: () => {controller.abort();},
    });
    const play = vi.spyOn(audio, 'play').mockResolvedValue();
    await seekAndPlay(audio, 12, controller.signal);
    expect(play).not.toHaveBeenCalled();
  });
  it('leaves playback untouched when already cancelled', async () => {
    const audio = document.createElement('audio');
    const play = vi.spyOn(audio, 'play').mockResolvedValue();
    const controller = new AbortController();
    controller.abort();
    await seekAndPlay(audio, 20, controller.signal);
    expect(audio.currentTime).toBe(0);
    expect(play).not.toHaveBeenCalled();
  });
  it('pauses active playback before seeking and propagates play rejection', async () => {
    const audio = document.createElement('audio');
    Object.defineProperty(audio, 'paused', { value: false });
    const pause = vi.spyOn(audio, 'pause').mockImplementation(() => {});
    vi.spyOn(audio, 'play').mockRejectedValue(Error('Playback blocked'));
    await expect(seekAndPlay(audio, 12)).rejects.toThrow('Playback blocked');
    expect(pause).toHaveBeenCalledOnce();
  });
  it('reports media errors and removes pending seek listeners', async () => {
    const audio = document.createElement('audio');
    Object.defineProperty(audio, 'seeking', { value: true });
    const play = vi.spyOn(audio, 'play').mockResolvedValue();
    const pending = seekAndPlay(audio, 12);
    const assertion = expect(pending).rejects.toThrow('Audio seek failed');
    audio.dispatchEvent(new Event('error'));
    await assertion;
    audio.dispatchEvent(new Event('seeked'));
    expect(play).not.toHaveBeenCalled();
  });
  it('rejects a seek that never completes', async () => {
    vi.useFakeTimers();
    try {
      const audio = document.createElement('audio');
      Object.defineProperty(audio, 'seeking', { value: true });
      const pending = seekAndPlay(audio, 12);
      const assertion = expect(pending).rejects.toThrow('Audio seek failed');
      await vi.advanceTimersByTimeAsync(30000);
      await assertion;
    } finally {
      vi.useRealTimers();
    }
  });
  it('propagates a browser failure to set the seek position', async () => {
    const audio = document.createElement('audio');
    Object.defineProperty(audio, 'currentTime', {
      set() {
        throw Error('Unavailable media');
      },
    });
    await expect(seekAndPlay(audio, 12)).rejects.toThrow('Unavailable media');
  });
  it('does not play until the selected verse seek has finished', async () => {
    const audio = document.createElement('audio');
    const play = vi.spyOn(audio, 'play').mockResolvedValue();
    Object.defineProperty(audio, 'seeking', {
      configurable: true,
      value: true,
    });
    const pending = seekAndPlay(audio, 12.3);
    expect(audio.currentTime).toBe(12.3);
    expect(play).not.toHaveBeenCalled();
    audio.dispatchEvent(new Event('seeked'));
    await pending;
    expect(play).toHaveBeenCalledTimes(1);
  });
  it('cancels a pending seek when another verse or recording is requested', async () => {
    const audio = document.createElement('audio');
    const play = vi.spyOn(audio, 'play').mockResolvedValue();
    const controller = new AbortController();
    Object.defineProperty(audio, 'seeking', {
      configurable: true,
      value: true,
    });
    const pending = seekAndPlay(audio, 20, controller.signal);
    controller.abort();
    audio.dispatchEvent(new Event('seeked'));
    await pending;
    expect(play).not.toHaveBeenCalled();
  });
  it('reports a wrong seek position instead of silently playing another verse', async () => {
    const audio = document.createElement('audio');
    vi.spyOn(audio, 'play').mockResolvedValue();
    Object.defineProperty(audio, 'seeking', {
      configurable: true,
      value: true,
    });
    const pending = seekAndPlay(audio, 20);
    audio.currentTime = 0;
    audio.dispatchEvent(new Event('seeked'));
    await expect(pending).rejects.toThrow('selected verse');
  });
});
