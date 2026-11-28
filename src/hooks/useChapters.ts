import type { Chapter } from '../types';
import { useJsonResource } from './useJsonResource';
export function useChapters(revision = 0) {
  const result = useJsonResource<Chapter[]>('/data/chapters.json', revision);
  return {
    chapters: result.data ?? [],
    loading: result.loading,
    error: result.error,
  };
}
