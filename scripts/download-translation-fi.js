/**
 * Downloads Finnish translations (id=30) from qurancdn.com API.
 * Saves one JSON file per chapter: public/data/translations/fi/{n}.json
 * Format: [{ "number": 1, "text": "..." }, ...]
 *
 * Usage: node scripts/download-translation-fi.js
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.join(__dirname, '..', 'public', 'data', 'translations', 'fi');
const API_BASE = 'https://api.qurancdn.com/api/qdc';
const TRANSLATION_ID = 30; // Finnish

fs.mkdirSync(OUT_DIR, { recursive: true });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function fetchJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.json();
}

async function downloadChapter(chapterId, versesCount) {
  const outFile = path.join(OUT_DIR, `${chapterId}.json`);
  if (fs.existsSync(outFile)) {
    const existing = JSON.parse(fs.readFileSync(outFile, 'utf8'));
    if (existing.length >= versesCount) {
      console.log(`  Chapter ${chapterId}: already complete, skipping`);
      return;
    }
  }

  let lastErr;
  for (let attempt = 1; attempt <= 4; attempt++) {
    try {
      const data = await fetchJson(
        `${API_BASE}/quran/translations/${TRANSLATION_ID}?chapter_number=${chapterId}`,
      );
      const verses = data.translations.map((t, i) => ({
        number: i + 1,
        text: t.text.replace(/^\uFEFF/, '').trim(), // strip BOM
      }));
      fs.writeFileSync(outFile, JSON.stringify(verses, null, 2));
      console.log(`  Chapter ${chapterId}: ${verses.length} verses saved`);
      return;
    } catch (err) {
      lastErr = err;
      if (err.message.includes('429') || err.message.includes('503')) {
        const wait = attempt * 2000;
        console.log(`    Rate limited, waiting ${wait / 1000}s…`);
        await sleep(wait);
      } else {
        throw err;
      }
    }
  }
  throw lastErr;
}

async function main() {
  const chaptersData = JSON.parse(
    fs.readFileSync(path.join(__dirname, '..', 'public', 'data', 'chapters.json'), 'utf8'),
  );

  console.log('Downloading Finnish translations (id=30)…\n');
  for (const ch of chaptersData) {
    await downloadChapter(ch.id, ch.versesCount);
    await sleep(250);
  }
  console.log('\nDone! Finnish translations saved to public/data/translations/fi/');
}

main().catch((err) => { console.error(err); process.exit(1); });
