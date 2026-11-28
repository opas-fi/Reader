import { useRef } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render } from '@testing-library/react';
import { useAudioClock } from '../hooks/useAudioClock';
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
function Clock({
  tick,
  empty = false,
}: {
  tick?: (ms: number) => void;
  empty?: boolean;
}) {
  const ref = useRef<HTMLAudioElement>(null);
  useAudioClock(ref, tick);
  return empty ? null : <audio ref={ref} />;
}
describe('Frame-synchronized media clock', () => {
  it('starts immediately when mounted around already-playing media', () => {
    vi.spyOn(HTMLMediaElement.prototype, 'paused', 'get').mockReturnValue(
      false,
    );
    const frame = vi.fn(() => 1),
      cancel = vi.fn(),
      tick = vi.fn();
    vi.stubGlobal('requestAnimationFrame', frame);
    vi.stubGlobal('cancelAnimationFrame', cancel);
    const { unmount } = render(<Clock tick={tick} />);
    expect(tick).toHaveBeenCalledWith(0);
    expect(frame).toHaveBeenCalledOnce();
    unmount();
    expect(cancel).toHaveBeenCalledWith(1);
  });
  it('reads currentTime on frames and seeks, then stops on pause', () => {
    const frames = new Map<number, FrameRequestCallback>();
    let id = 0;
    vi.stubGlobal(
      'requestAnimationFrame',
      vi.fn((fn: FrameRequestCallback) => {
        frames.set(++id, fn);
        return id;
      }),
    );
    vi.stubGlobal(
      'cancelAnimationFrame',
      vi.fn((key: number) => frames.delete(key)),
    );
    const tick = vi.fn();
    const { container } = render(<Clock tick={tick} />);
    const audio = container.querySelector('audio')!;
    let paused = false;
    Object.defineProperty(audio, 'paused', { get: () => paused });
    audio.currentTime = 0.15;
    act(() => audio.dispatchEvent(new Event('playing')));
    expect(tick).toHaveBeenLastCalledWith(150);
    audio.currentTime = 0.22;
    act(() => {
      const fn = [...frames.values()].at(-1)!;
      frames.clear();
      fn(16);
    });
    expect(tick).toHaveBeenLastCalledWith(220);
    act(() => audio.dispatchEvent(new Event('timeupdate')));
    expect(frames.size).toBe(1);
    paused = true;
    act(() => audio.dispatchEvent(new Event('pause')));
    expect(frames.size).toBe(0);
    audio.currentTime = 3;
    act(() => audio.dispatchEvent(new Event('seeked')));
    expect(tick).toHaveBeenLastCalledWith(3000);
    expect(frames.size).toBe(0);
    act(() => audio.dispatchEvent(new Event('timeupdate')));
    expect(tick).toHaveBeenLastCalledWith(3000);
  });
  it('supports no mounted audio element and no callback', () => {
    const { rerender } = render(<Clock empty />);
    rerender(<Clock />);
  });
  it('does not schedule more frames after the media ends', () => {
    const schedule = vi.fn();
    vi.stubGlobal('requestAnimationFrame', schedule);
    vi.stubGlobal('cancelAnimationFrame', vi.fn());
    const { container } = render(<Clock />);
    const audio = container.querySelector('audio')!;
    Object.defineProperty(audio, 'paused', { value: false });
    Object.defineProperty(audio, 'ended', { value: true });
    act(() => audio.dispatchEvent(new Event('playing')));
    expect(schedule).not.toHaveBeenCalled();
    act(() => audio.dispatchEvent(new Event('pause')));
  });
});
