/**
 * Downloads all Quran verse data (Arabic Uthmani text + English Sahih International translation)
 * - Arabic text: qurancdn.com API
 * - English translation: alquran.cloud API (Sahih International)
 * Saves one JSON file per chapter into public/data/verses/.
 * Also saves chapters metadata to public/data/chapters.json.
 *
 * Usage: node scripts/download-verses.js
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.join(__dirname, '..', 'public', 'data', 'verses');
const DATA_DIR = path.join(__dirname, '..', 'public', 'data');

const QDC_API = 'https://api.qurancdn.com/api/qdc';
const CLOUD_API = 'https://api.alquran.cloud/v1';
// Surahs 78-114 have local audio; others reference CDN
const LOCAL_AUDIO_SURAHS_START = 78;

async function fetchJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.json();
}

async function downloadChapters() {
  console.log('Fetching chapters metadata…');
  const data = await fetchJson(`${QDC_API}/chapters?language=en`);

  const chapters = data.chapters.map((c) => ({
    id: c.id,
    nameSimple: c.name_simple,
    nameArabic: c.name_arabic,
    nameComplex: c.name_complex,
    translatedName: c.translated_name?.name ?? '',
    versesCount: c.verses_count,
    revelationPlace: c.revelation_place,
    pages: c.pages,
  }));

  fs.writeFileSync(path.join(DATA_DIR, 'chapters.json'), JSON.stringify(chapters, null, 2));
  console.log(`  Saved ${chapters.length} chapters to public/data/chapters.json`);
  return chapters;
}

async function downloadAudioIndex(chapters) {
  const index = {};
  for (const chapter of chapters) {
    const { id } = chapter;
    const isLocal = id >= LOCAL_AUDIO_SURAHS_START;
    if (isLocal) {
      index[id] = `/audio/${id}.mp3`;
    } else {
      index[id] = `https://download.quranicaudio.com/qdc/mishari_al_afasy/murattal/${id}.mp3`;
    }
  }
  fs.writeFileSync(path.join(DATA_DIR, 'audio-index.json'), JSON.stringify(index, null, 2));
  console.log('  Saved audio-index.json');
}

/** Fetch Arabic text from qurancdn for one chapter, all pages. */
async function fetchArabic(chapterId, versesCount) {
  const verses = [];
  let page = 1;
  const perPage = 50;
  while (verses.length < versesCount) {
    const url =
      `${QDC_API}/verses/by_chapter/${chapterId}` +
      `?page=${page}&per_page=${perPage}&words=false&fields=text_uthmani`;
    const data = await fetchJson(url);
    for (const v of data.verses) {
      verses.push({ number: v.verse_number, arabic: v.text_uthmani });
    }
    if (data.verses.length < perPage) break;
    page++;
  }
  return verses;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** Fetch English (Sahih International) translation from alquran.cloud for one chapter. */
async function fetchTranslation(chapterId) {
  let lastErr;
  for (let attempt = 1; attempt <= 4; attempt++) {
    try {
      const data = await fetchJson(`${CLOUD_API}/surah/${chapterId}/en.sahih`);
      return data.data.ayahs.map((a) => ({ number: a.numberInSurah, translation: a.text }));
    } catch (err) {
      lastErr = err;
      if (err.message.includes('429')) {
        const wait = attempt * 3000;
        console.log(`    Rate limited, waiting ${wait / 1000}s before retry ${attempt}…`);
        await sleep(wait);
      } else {
        throw err;
      }
    }
  }
  throw lastErr;
}

async function downloadVerses(chapter) {
  const { id, versesCount, nameSimple } = chapter;
  const outFile = path.join(OUT_DIR, `${id}.json`);
  if (fs.existsSync(outFile)) {
    // Re-check if translation is empty and re-download if needed
    const existing = JSON.parse(fs.readFileSync(outFile, 'utf8'));
    if (existing.length > 0 && existing[0].translation) {
      console.log(`  Chapter ${id}: already complete, skipping`);
      return;
    }
  }

  const [arabicVerses, translationVerses] = await Promise.all([
    fetchArabic(id, versesCount),
    fetchTranslation(id),
  ]);

  const translationMap = new Map(translationVerses.map((v) => [v.number, v.translation]));

  const verses = arabicVerses.map((v, i) => ({
    id: (id - 1) * 10 + i + 1, // approximate global id
    number: v.number,
    key: `${id}:${v.number}`,
    arabic: v.arabic,
    translation: translationMap.get(v.number) ?? '',
  }));

  fs.writeFileSync(outFile, JSON.stringify(verses, null, 2));
  console.log(`  Chapter ${id} (${nameSimple}): ${verses.length} verses saved`);
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });

  const chapters = await downloadChapters();
  await downloadAudioIndex(chapters);

  console.log('\nDownloading verse data for all 114 chapters…');
  for (const chapter of chapters) {
    await downloadVerses(chapter);
    await sleep(300); // polite delay between chapters
  }

  console.log('\nDone! All verse data saved to public/data/verses/');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
