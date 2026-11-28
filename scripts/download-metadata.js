/**
 * Downloads all supplementary JSON metadata needed for future features.
 * Safe to re-run — skips files that already exist.
 *
 * What is downloaded and WHY:
 *
 * 1. surah-info/{n}.json     — Surah introduction text (needed for info pages)
 * 2. words/{n}.json          — Word-by-word Arabic text with position metadata
 *                              (needed for exact word highlighting instead of space-split,
 *                               and for word-by-word translation display)
 * 3. reciters.json           — List of available reciters with IDs and slugs
 *                              (needed for reciter switcher)
 * 4. translations-index.json — List of all available translations with IDs
 *                              (needed for dynamic translation selector)
 * 5. juz-index.json          — Maps each juz (1-30) to its starting verse
 *                              (needed for Juz navigation)
 * 6. page-index.json         — Maps each mushaf page (1-604) to starting verse
 *                              (needed for mushaf/page view)
 *
 * Usage: node scripts/download-metadata.js
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, '..', 'public', 'data');
const API = 'https://api.qurancdn.com/api/qdc';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function fetchJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.json();
}

async function withRetry(fn, label) {
  for (let attempt = 1; attempt <= 4; attempt++) {
    try {
      return await fn();
    } catch (err) {
      if ((err.message.includes('429') || err.message.includes('503')) && attempt < 4) {
        const wait = attempt * 2500;
        console.log(`    [${label}] rate limited, waiting ${wait / 1000}s…`);
        await sleep(wait);
      } else {
        throw err;
      }
    }
  }
}

// ─── 1. Surah info (introduction text) ───────────────────────────────────────
// Used for: Surah detail page showing revelation history, themes, background.
async function downloadSurahInfo() {
  const dir = path.join(DATA_DIR, 'surah-info');
  fs.mkdirSync(dir, { recursive: true });

  const chapters = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'chapters.json'), 'utf8'));
  console.log('\n1. Downloading Surah info (introductory text)…');

  for (const ch of chapters) {
    const outFile = path.join(dir, `${ch.id}.json`);
    if (fs.existsSync(outFile)) { process.stdout.write('.'); continue; }

    await withRetry(async () => {
      const data = await fetchJson(`${API}/chapters/${ch.id}/info?language=en`);
      const info = data.chapter_info ?? {};
      fs.writeFileSync(outFile, JSON.stringify({
        id: ch.id,
        shortText: info.short_text ?? '',
        source: info.source ?? '',
        text: info.text ?? '',
      }, null, 2));
    }, `surah-info/${ch.id}`);

    await sleep(150);
    process.stdout.write(`${ch.id} `);
  }
  console.log('\n  ✓ Surah info saved to public/data/surah-info/');
}

// ─── 2. Word-by-word Arabic text with positions ───────────────────────────────
// Used for: Exact word-position matching with timing (not space-split),
//           word-by-word translation display, mushaf glyph layout.
async function downloadWords() {
  const dir = path.join(DATA_DIR, 'words');
  fs.mkdirSync(dir, { recursive: true });

  const chapters = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'chapters.json'), 'utf8'));
  console.log('\n2. Downloading word-by-word Arabic text…');

  for (const ch of chapters) {
    const outFile = path.join(dir, `${ch.id}.json`);
    if (fs.existsSync(outFile)) { process.stdout.write('.'); continue; }

    const verseWords = {};
    let page = 1;
    const perPage = 50;
    let fetched = 0;

    await withRetry(async () => {
      while (fetched < ch.versesCount) {
        const url = `${API}/verses/by_chapter/${ch.id}?page=${page}&per_page=${perPage}`
          + `&words=true&word_fields=text_uthmani,text_imlaei_simple&fields=text_uthmani`;
        const data = await fetchJson(url);

        for (const v of data.verses) {
          verseWords[v.verse_key] = (v.words ?? [])
            .filter((w) => w.char_type_name === 'word')
            .map((w) => ({
              pos: w.position,
              ar: w.text_uthmani,
              simple: w.text_imlaei_simple ?? '',
            }));
          fetched++;
        }
        if (data.verses.length < perPage) break;
        page++;
        await sleep(100);
      }
      fs.writeFileSync(outFile, JSON.stringify(verseWords));
    }, `words/${ch.id}`);

    process.stdout.write(`${ch.id} `);
    await sleep(200);
  }
  console.log('\n  ✓ Word data saved to public/data/words/');
}

// ─── 3. Reciters index ────────────────────────────────────────────────────────
// Used for: Reciter switcher UI showing all available reciters.
async function downloadReciters() {
  const outFile = path.join(DATA_DIR, 'reciters.json');
  if (fs.existsSync(outFile)) {
    console.log('\n3. reciters.json: already exists, skipping');
    return;
  }

  console.log('\n3. Downloading reciters list…');
  const data = await fetchJson(`${API}/audio/reciters?locale=en`);

  const reciters = (data.reciters ?? []).map((r) => ({
    id: r.id,
    name: r.name,
    style: r.style?.name ?? 'Murattal',
    // CDN slug derived from audio_url — fetch one chapter to find it
  }));

  // Enrich with CDN slug from chapter 1 audio URL
  for (const r of reciters.slice(0, 20)) {
    try {
      const af = await fetchJson(`${API}/audio/reciters/${r.id}/audio_files?chapter=1`);
      const url = af.audio_files?.[0]?.audio_url ?? '';
      // URL: https://download.quranicaudio.com/qdc/{slug}/murattal/1.mp3
      const match = url.match(/\/qdc\/([^/]+)\/murattal\//);
      r.slug = match?.[1] ?? '';
      r.cdnBase = r.slug
        ? `https://download.quranicaudio.com/qdc/${r.slug}/murattal/`
        : '';
      await sleep(100);
    } catch {
      r.slug = '';
      r.cdnBase = '';
    }
  }

  fs.writeFileSync(outFile, JSON.stringify(reciters, null, 2));
  console.log(`  ✓ ${reciters.length} reciters saved to public/data/reciters.json`);
}

// ─── 4. Translations index ────────────────────────────────────────────────────
// Used for: Dynamic translation selector showing all ~126 available translations.
async function downloadTranslationsIndex() {
  const outFile = path.join(DATA_DIR, 'translations-index.json');
  if (fs.existsSync(outFile)) {
    console.log('\n4. translations-index.json: already exists, skipping');
    return;
  }

  console.log('\n4. Downloading translations index…');
  const data = await fetchJson(`${API}/resources/translations?language=en`);

  const translations = (data.translations ?? []).map((t) => ({
    id: t.id,
    name: t.name,
    authorName: t.author_name ?? '',
    languageName: t.language_name ?? '',
    languageId: t.language_id ?? 0,
    slug: t.slug ?? '',
  }));

  fs.writeFileSync(outFile, JSON.stringify(translations, null, 2));
  console.log(`  ✓ ${translations.length} translations saved to public/data/translations-index.json`);
}

// ─── 5. Juz index ─────────────────────────────────────────────────────────────
// Used for: Juz (1-30) navigation, "Read Juz X" feature, Quran-in-a-month plan.
async function downloadJuzIndex() {
  const outFile = path.join(DATA_DIR, 'juz-index.json');
  if (fs.existsSync(outFile)) {
    console.log('\n5. juz-index.json: already exists, skipping');
    return;
  }

  console.log('\n5. Downloading Juz index…');
  const juzList = [];
  for (let juz = 1; juz <= 30; juz++) {
    const data = await fetchJson(`${API}/verses/by_juz/${juz}?per_page=1&fields=text_uthmani`);
    const first = data.verses?.[0];
    juzList.push({
      juz,
      firstVerseKey: first?.verse_key ?? '',
      firstChapter: first?.chapter_id ?? 0,
      firstVerse: first?.verse_number ?? 0,
    });
    await sleep(100);
    process.stdout.write(`${juz} `);
  }

  fs.writeFileSync(outFile, JSON.stringify(juzList, null, 2));
  console.log('\n  ✓ Juz index saved to public/data/juz-index.json');
}

// ─── 6. Page index ────────────────────────────────────────────────────────────
// Used for: Mushaf page view (604 pages), "Go to page X" navigation,
//           showing page numbers next to verses.
async function downloadPageIndex() {
  const outFile = path.join(DATA_DIR, 'page-index.json');
  if (fs.existsSync(outFile)) {
    console.log('\n6. page-index.json: already exists, skipping');
    return;
  }

  console.log('\n6. Downloading page index (604 pages)…');
  const pageList = [];
  for (let pg = 1; pg <= 604; pg++) {
    const data = await fetchJson(`${API}/verses/by_page/${pg}?per_page=1&fields=text_uthmani`);
    const first = data.verses?.[0];
    pageList.push({
      page: pg,
      firstVerseKey: first?.verse_key ?? '',
      chapterId: first?.chapter_id ?? 0,
    });
    await sleep(80);
    if (pg % 50 === 0) process.stdout.write(`${pg}/604 `);
  }

  fs.writeFileSync(outFile, JSON.stringify(pageList, null, 2));
  console.log('\n  ✓ Page index saved to public/data/page-index.json');
}

// ─── Main ─────────────────────────────────────────────────────────────────────
async function main() {
  console.log('Downloading all supplementary metadata…');
  console.log('(Safe to re-run — skips existing files)\n');

  await downloadReciters();
  await downloadTranslationsIndex();
  await downloadJuzIndex();
  await downloadPageIndex();
  await downloadSurahInfo();
  await downloadWords();        // largest download — runs last

  console.log('\n\n✅ All metadata downloaded!');
  console.log('Files saved in public/data/:');
  console.log('  reciters.json, translations-index.json, juz-index.json,');
  console.log('  page-index.json, surah-info/{n}.json, words/{n}.json');
}

main().catch((err) => { console.error('\n\nFATAL:', err.message); process.exit(1); });
