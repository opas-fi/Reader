import { useEffect, useLayoutEffect, useRef } from 'react';
import type { RefObject } from 'react';
/** Read the media clock every frame while playing; never advance a separate wall clock. */
export function useAudioClock(
  ref: RefObject<HTMLAudioElement | null>,
  onTick?: (ms: number) => void,
) {
  const callback = useRef(onTick);
  useLayoutEffect(()=>{callback.current=onTick;},[onTick]);
  useEffect(() => {
    const audio = ref.current;
    if (!audio) return;
    let frame = 0;
    const tick = () => {
      callback.current?.(audio.currentTime * 1000);
      if (!audio.paused && !audio.ended) frame = requestAnimationFrame(tick);
    };
    const start = () => {
      cancelAnimationFrame(frame);
      tick();
    };
    const stop = () => {
      cancelAnimationFrame(frame);
      callback.current?.(audio.currentTime * 1000);
    };
    audio.addEventListener('playing', start);
    audio.addEventListener('pause', stop);
    audio.addEventListener('seeked', start);
    const stopIfPaused = () => {
      if (audio.paused) stop();
    };
    audio.addEventListener('timeupdate', stopIfPaused);
    if (!audio.paused) start();
    return () => {
      cancelAnimationFrame(frame);
      audio.removeEventListener('playing', start);
      audio.removeEventListener('pause', stop);
      audio.removeEventListener('seeked', start);
      audio.removeEventListener('timeupdate', stopIfPaused);
    };
  }, [ref]);
}
