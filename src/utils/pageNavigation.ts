// Boundaries generated from planning/prompts/new/metadata/verses.js.
import metadata from './pageMetadata.json';
export const pageStarts = metadata.pages;
export const juzStarts = metadata.juz;
export const verseCounts = metadata.counts;
export interface Position {
  surah: number;
  verse: number;
}
export const comparePosition = (a: Position, b: Position) =>
  a.surah - b.surah || a.verse - b.verse;
export function pageForVerse(position: Position) {
  return (
    pageStarts.findLast((entry) => comparePosition(entry, position) <= 0)
      ?.page ?? 1
  );
}
export function juzForVerse(position: Position) {
  return (
    juzStarts.findLast((entry) => comparePosition(entry, position) <= 0)?.juz ??
    1
  );
}
export function pagePositions(page: number): Position[] {
  if (!Number.isInteger(page) || page < 1 || page > 604)
    throw new RangeError('Page must be 1–604');
  const start = pageStarts[page - 1];
  const end = pageStarts[page] ?? { surah: 115, verse: 1 };
  const positions: Position[] = [];
  for (let surah = start.surah; surah <= Math.min(end.surah, 114); surah++) {
    for (
      let verse = surah === start.surah ? start.verse : 1;
      verse <= verseCounts[surah - 1];
      verse++
    ) {
      if (comparePosition({ surah, verse }, end) >= 0) break;
      positions.push({ surah, verse });
    }
  }
  return positions;
}

/** Page anchors carry both Surah and verse, including on pages spanning chapters. */
export function pageAnchor(page:number,search:string):Position|null {
 if(!Number.isInteger(page)||page<1||page>604)return null;
 const values=new URLSearchParams(search).getAll('verse');
 if(values.length!==1||!/^([1-9]\d{0,2}):([1-9]\d{0,2})$/.test(values[0]))return null;
 const [surah,verse]=values[0].split(':').map(Number);
 return pagePositions(page).find(p=>p.surah===surah&&p.verse===verse)??null;
}
