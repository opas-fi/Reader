import { useJsonResource } from './useJsonResource';
export interface QuranWord {
  pos: number;
  ar: string;
  simple?: string;
}
export type ChapterWords = Record<string, QuranWord[]>;
export function useWords(chapter: number) {
  const result = useJsonResource<ChapterWords>(`/data/words/${chapter}.json`);
  return result.data ?? {};
}
