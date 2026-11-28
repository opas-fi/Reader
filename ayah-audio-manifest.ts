import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { verifyLocalAudio } from './scripts/lib/ayah-audio.js';

/** Verify files that actually exist, rather than probing all 12,472 verse paths. */
export function buildAyahAudioManifest(root: string,audioRoot=resolve(root,'public/audio/ayah')) {
  const result: Record<string, { url: string; providerUrl: string; sha256: string }> = {};
  for (const reciter of [7, 3]) {
    const library = resolve(audioRoot, String(reciter));
    if (!existsSync(library)) continue;
    const chapters = new Map<number, { verses: { verseKey: string; audioUrl: string }[] }>();
    for (const file of readdirSync(library).filter(file => file.endsWith('.mp3'))) {
      const match = /^(\d{3})(\d{3})\.mp3$/.exec(file);
      if (!match) throw Error('Unexpected verse audio filename: ' + file);
      const chapter = Number(match[1]);
      const key = chapter + ':' + Number(match[2]);
      if (!chapters.has(chapter)) {
        chapters.set(chapter, JSON.parse(readFileSync(resolve(root, 'public/data/ayah-audio', String(reciter), chapter + '.json'), 'utf8')));
      }
      const verse = chapters.get(chapter)!.verses.find(verse => verse.verseKey === key);
      if (!verse) throw Error('Local MP3 has no matching verse metadata: ' + key);
      const local = verifyLocalAudio(audioRoot, { ...verse, reciter })!;
      result[reciter + '/' + key] = { url: '/audio/ayah/' + local.relative, providerUrl: verse.audioUrl, sha256: local.sha256 };
    }
  }
  return result;
}
