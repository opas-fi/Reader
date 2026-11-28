import { useJsonResource } from './useJsonResource';
type ReflectionMap = Record<string, string>;
export function useReflections(chapterId: number, lang: string) {
  const result = useJsonResource<ReflectionMap>(
    `/data/reflections/${lang}/${chapterId}.json`,
  );
  const valid =
    result.data &&
    Object.keys(result.data).length > 0;
  return {
    reflections: valid ? result.data : null,
    reflectionsLoaded: !result.loading,
  };
}
