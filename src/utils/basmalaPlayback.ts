import type { ChapterTimings, ReciterEntry } from '../types';
import { resolveRecording, timingUrl } from '../hooks/useAudioSource';
import { loadJson } from '../hooks/useJsonResource';
import { verseStartMs } from './verseStartMs';
import { seekAndPlay } from './seekAudio';

export interface AudioSegment {
  url: string;
  from: number;
  to: number;
}
export function needsBasmala(chapter: number, verse: number) {
  return verse === 1 && chapter !== 1 && chapter !== 9;
}
export async function basmalaSegment(
  reciter: ReciterEntry,
): Promise<AudioSegment> {
  const recording = await resolveRecording(reciter, 1);
  const timings = await loadJson<ChapterTimings>(
    timingUrl(reciter.id, 1, recording.timingSha256),
  );
  const first = timings['1:1'];
  if (!first || !Number.isFinite(first.to) || first.to <= verseStartMs(first))
    throw Error('Basmala timing unavailable');
  return {
    url: recording.url,
    from: verseStartMs(first) / 1000,
    to: first.to / 1000,
  };
}

const sessions = new WeakMap<HTMLAudioElement, () => void>();
export function cancelBasmala(audio: HTMLAudioElement) {
  sessions.get(audio)?.();
  sessions.delete(audio);
  delete audio.dataset.basmala;
  audio.dispatchEvent(new Event('reader-basmala-change'));
}

/** Play an optional prefix on the same media element, then restore the chapter clock. */
export async function playChapterSegment(
  audio: HTMLAudioElement,
  main: { url: string; from: number },
  prefix?: AudioSegment,
) {
  cancelBasmala(audio);
  const controller = new AbortController();
  let cancelled = false,
    inPrefix = !!prefix,
    advancing = false;
  let frame = 0;
  let pendingCleanup: (() => void) | undefined;
  const finish = () => {
    cancelled = true;
    controller.abort();
    cancelAnimationFrame(frame);
    pendingCleanup?.();
    audio.removeEventListener('timeupdate', boundary, true);
    audio.removeEventListener('ended', ended, true);
    audio.removeEventListener('playing', watch);
    audio.removeEventListener('pause', stopWatch);
  };
  sessions.set(audio, finish);
  const load = (url: string, from: number) =>
    new Promise<void>((resolve, reject) => {
      const cleanup = () => {
        audio.removeEventListener('loadedmetadata', ready);
        audio.removeEventListener('error', fail);
        pendingCleanup = undefined;
      };
      const ready = () => {
        cleanup();
        void seekAndPlay(audio, from, controller.signal).then(resolve, reject);
      };
      const fail = () => {
        cleanup();
        reject(Error('Audio unavailable'));
      };
      pendingCleanup = () => {
        cleanup();
        resolve();
      };
      if (audio.getAttribute('src') === url && audio.readyState >= 1) ready();
      else {
        audio.addEventListener('loadedmetadata', ready);
        audio.addEventListener('error', fail);
        audio.src = url;
        audio.load();
      }
    });
  const advance = () => {
    if (cancelled || !inPrefix || advancing) return;
    advancing = true;
    cancelAnimationFrame(frame);
    // Keep the play control in the playing state while changing recordings.
    audio.pause();
    inPrefix = false;
    delete audio.dataset.basmala;
    audio.dispatchEvent(new Event('reader-basmala-change'));
    void load(main.url, main.from)
      .then(() => {
        advancing = false;
      })
      .catch(() => {
        if (!cancelled) audio.dispatchEvent(new Event('error'));
      });
  };
  function boundary(event: Event) {
    if (!inPrefix) return;
    event.stopImmediatePropagation();
    if (prefix && audio.currentTime >= prefix.to) advance();
  }
  function ended(event: Event) {
    if (inPrefix || advancing) {
      event.stopImmediatePropagation();
      advance();
    }
  }
  function stopWatch() {
    cancelAnimationFrame(frame);
  }
  function watch() {
    cancelAnimationFrame(frame);
    if (!inPrefix || cancelled || audio.paused) return;
    if (prefix && audio.currentTime >= prefix.to) advance();
    else frame = requestAnimationFrame(watch);
  }
  if (prefix) {
    audio.dataset.basmala = 'true';
    audio.dispatchEvent(new Event('reader-basmala-change'));
    audio.addEventListener('timeupdate', boundary, true);
    audio.addEventListener('ended', ended, true);
    audio.addEventListener('playing', watch);
    audio.addEventListener('pause', stopWatch);
  }
  try {
    await load(prefix?.url ?? main.url, prefix?.from ?? main.from);
  } catch (error) {
    cancelBasmala(audio);
    throw error;
  }
}
