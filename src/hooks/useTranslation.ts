import type { TranslationLang } from '../types';
import { useJsonResource } from './useJsonResource';
export function useTranslation(chapterId: number, lang: TranslationLang) {
  const result = useJsonResource<{ number: number; text: string }[]>(
    lang === 'en' ? null : `/data/translations/${lang}/${chapterId}.json`,
  );
  return {
    texts: result.data?.map((v) => v.text) ?? [],
    loadingTranslation: result.loading,
  };
}
