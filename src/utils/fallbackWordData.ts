import aliases from '../data/metadata/audio-word-aliases.json';
import { arabicWords } from './arabicWords';
import type { QuranWord } from '../hooks/useWords';
/** Fallback only; preserve reviewed composite-word grouping when word metadata cannot load. */
export function fallbackWordData(verse: string, text: string): QuranWord[] {
  const tokens = arabicWords(text);
  const groups = (
    aliases as Record<string, { fallbackTokenGroups?: number[][] }>
  )[verse]?.fallbackTokenGroups;
  if (groups && Math.max(...groups.flat()) === tokens.length)
    return groups.map((group, index) => ({
      pos: index + 1,
      ar: group.map((position) => tokens[position - 1]).join(' '),
    }));
  return tokens.map((ar, index) => ({ pos: index + 1, ar }));
}
