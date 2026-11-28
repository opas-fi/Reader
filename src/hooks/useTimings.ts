import type { ChapterTimings } from '../types';
import { timingUrl } from './useAudioSource';
import { useJsonResource } from './useJsonResource';
export function useTimings(
  chapterId: number,
  reciterId: number = 7,
  sha?: string,
  enabled = true,
) {
  const result = useJsonResource<ChapterTimings>(
    enabled ? timingUrl(reciterId, chapterId, sha) : null,
  );
  return {
    timings: result.data ?? (result.loading ? null : {}),
    loadingTimings: result.loading,
    timingError: result.error,
  };
}
