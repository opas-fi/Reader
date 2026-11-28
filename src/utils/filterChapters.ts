interface SearchableChapter {
  id: number;
  nameSimple: string;
  nameArabic: string;
  translatedName: string;
}
/** Search copies only: never change displayed names or scripture. */
const arabicSearch = (value: string) => value
  .replace(/\p{M}|\u0640/gu, '')
  .replace(/[٠-٩۰-۹]/gu, digit => String(digit.charCodeAt(0) - (digit.charCodeAt(0) >= 0x6f0 ? 0x6f0 : 0x660)));
export function filterChapters<T extends SearchableChapter>(
  chapters: T[],
  query: string,
): T[] {
  const normalized = query.toLowerCase().trim();
  if (!normalized) return chapters;
  const transliteration = normalized.replace(/[\s\-‐‑–—'’ʼ]+/gu, '');
  const arabicQuery = arabicSearch(normalized);
  return chapters.filter(
    (ch) =>
      (transliteration.length > 0 && ch.nameSimple.toLowerCase().replace(/[\s\-‐‑–—'’ʼ]+/gu, '').includes(transliteration)) ||
      (arabicQuery.length > 0 && arabicSearch(ch.nameArabic).includes(arabicQuery)) ||
      ch.translatedName.toLowerCase().includes(normalized) ||
      String(ch.id) === arabicQuery,
  );
}
