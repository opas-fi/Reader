/** Wait for the browser to finish a real media seek before requesting playback. */
export function seekAndPlay(
  audio: HTMLAudioElement,
  seconds: number,
  signal?: AbortSignal,
): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      resolve();
      return;
    }
    let timer: ReturnType<typeof setTimeout>;
    const cleanup = () => {
      clearTimeout(timer);
      audio.removeEventListener('seeked', seeked);
      audio.removeEventListener('error', failed);
      signal?.removeEventListener('abort', aborted);
    };
    const aborted = () => {
      cleanup();
      resolve();
    };
    const failed = () => {
      cleanup();
      reject(Error('Audio seek failed'));
    };
    const seeked = () => {
      cleanup();
      if (signal?.aborted) {
        resolve();
        return;
      }
      if (Math.abs(audio.currentTime - seconds) > 0.25) {
        reject(Error('Audio seek did not reach the selected verse'));
        return;
      }
      void audio.play().then(resolve, reject);
    };
    audio.addEventListener('seeked', seeked);
    audio.addEventListener('error', failed);
    signal?.addEventListener('abort', aborted, { once: true });
    timer = setTimeout(failed, 30000);
    try {
      if (!audio.paused) audio.pause();
      audio.currentTime = seconds;
      if (!audio.seeking) seeked();
    } catch (error) {
      cleanup();
      reject(error);
    }
  });
}
