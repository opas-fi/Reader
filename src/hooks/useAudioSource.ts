import {publicAssetUrl} from '../utils/publicAssetUrl';
import { useEffect, useState } from 'react';
import { getExternalAudioUrl } from '../types';
import type { ReciterEntry } from '../types';
export interface Recording {
  url: string;
  local?: string;
  status: string;
  timingSha256?: string;
  error?: string;
}
export async function resolveRecording(
  reciter: ReciterEntry,
  chapter: number,
): Promise<Recording> {
  let record: Recording | undefined;
  try {
    const response = await fetch(publicAssetUrl('/recording-manifest.json'), {
      cache: 'no-cache',
    });
    if (response.ok) {
      const data = await response.json();
      if (data && typeof data === 'object' && !Array.isArray(data))
        record = data[`${reciter.id}/${chapter}`];
    }
  } catch {
    /* Compatibility with static deployments predating the manifest. */
  }
  if (record?.error || record?.status === 'mismatch')
    throw new Error('Recording and timing identity mismatch');
  if (record && /^https:\/\//.test(record.url))
    return { ...record, url: publicAssetUrl(record.local ?? record.url) };
  const external = getExternalAudioUrl(reciter, chapter);
  if (!reciter.localBase) return { url: external, status: 'legacy-unverified' };
  const local = `${reciter.localBase}${chapter}.mp3`;
  try {
    const response = await fetch(publicAssetUrl('/audio-inventory.json'), {
      cache: 'no-cache',
    });
    if (!response.ok) return { url: external, status: 'legacy-unverified' };
    const inventory: unknown = await response.json();
    return {
      url:
        Array.isArray(inventory) && inventory.includes(local)
          ? publicAssetUrl(local)
          : external,
      status: 'legacy-unverified',
    };
  } catch {
    return { url: external, status: 'legacy-unverified' };
  }
}
export async function resolveAudioSource(
  reciter: ReciterEntry,
  chapter: number,
) {
  return (await resolveRecording(reciter, chapter)).url;
}
export function timingUrl(reciter: number, chapter: number, sha?: string) {
  return `/data/timings/${reciter}/${chapter}.json` + (sha ? '?v=' + sha : '');
}
export function useResolvedRecording(reciter: ReciterEntry, chapter: number) {
  const [source, setSource] = useState<{
    key: string;
    url: string;
    timingSha256?: string;
    error: string | null;
  }>({ key: '', url: '', error: null });
  const key = `${reciter.id}/${chapter}`;
  useEffect(() => {
    let cancelled = false;
    void resolveRecording(reciter, chapter)
      .then((record) => {
        if (!cancelled)
          setSource({
            key,
            url: record.url,
            timingSha256: record.timingSha256,
            error: null,
          });
      })
      .catch((error) => {
        if (!cancelled) setSource({ key, url: '', error: String(error) });
      });
    return () => {
      cancelled = true;
    };
  }, [reciter, chapter, key]);
  return source.key === key
    ? {
        url: source.url,
        loading: false,
        error: source.error,
        timingSha256: source.timingSha256,
      }
    : { url: '', loading: true, error: null, timingSha256: undefined };
}
export function useAudioSource(reciter: ReciterEntry, chapter: number) {
  return useResolvedRecording(reciter, chapter).url;
}
