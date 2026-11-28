/**
 * import-translation.js
 * ──────────────────────────────────────────────────────────────────────────────
 * Import a local JSON translation file into the app's translation store.
 *
 * SUPPORTED INPUT FORMATS
 * ───────────────────────
 * The script auto-detects your JSON structure. Any of these work:
 *
 *   Format A — Plain array of strings (verse texts in order):
 *   ["In the name of Allah...", "All praise is due to Allah..."]
 *
 *   Format B — Array of objects with a text field:
 *   [{ "number": 1, "text": "In the name..." }, { "number": 2, "text": "..." }]
 *   [{ "verse": 1, "translation": "In the name..." }]
 *   [{ "id": 1, "content": "..." }]
 *
 *   Format C — Object keyed by verse number:
 *   { "1": "In the name of Allah...", "2": "All praise..." }
 *
 *   Format D — Object with chapter numbers as top-level keys (whole Quran):
 *   { "1": { "1": "...", "2": "..." }, "2": { "1": "...", ... } }
 *
 * USAGE
 * ──────
 *   # Import a single chapter (surah 1) from a file:
 *   node scripts/import-translation.js --file path/to/al-fatihah.json --lang sv --surah 1
 *
 *   # Import a whole-Quran JSON (Format D) — splits into 114 files automatically:
 *   node scripts/import-translation.js --file path/to/whole-quran.json --lang sv
 *
 *   # Import a directory of JSON files (one per surah, named 1.json … 114.json):
 *   node scripts/import-translation.js --dir path/to/translations/ --lang sv
 *
 *   # Dry run — preview without writing:
 *   node scripts/import-translation.js --file path/to/file.json --lang sv --surah 1 --dry-run
 *
 * AFTER IMPORTING
 * ───────────────
 * 1. Add the new language to src/types/index.ts → TRANSLATION_LANGUAGES:
 *    { code: 'sv', label: 'Svenska — Your Translation Name', resourceId: 0, author: 'Author Name' }
 * 2. Reload the app — the new language appears in the Translation dropdown automatically.
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_BASE = path.join(__dirname, '..', 'public', 'data', 'translations');

// ─── Parse CLI arguments ──────────────────────────────────────────────────────
const args = process.argv.slice(2);
function getArg(name) {
  const i = args.indexOf(`--${name}`);
  return i !== -1 && args[i + 1] ? args[i + 1] : null;
}
const DRY_RUN   = args.includes('--dry-run');
const LANG      = getArg('lang');
const FILE      = getArg('file');
const DIR       = getArg('dir');
const SURAH_ARG = getArg('surah') ? Number(getArg('surah')) : null;

if (!LANG) {
  console.error('Missing --lang <code>  (e.g. --lang sv)');
  process.exit(1);
}
if (!FILE && !DIR) {
  console.error('Provide --file <path> or --dir <path>');
  process.exit(1);
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
/** Normalise any supported format to [{ number, text }] */
function normalise(raw) {
  // Format A: plain array of strings
  if (Array.isArray(raw) && (raw.length === 0 || typeof raw[0] === 'string')) {
    return raw.map((text, i) => ({ number: i + 1, text: String(text).trim() }));
  }

  // Format B: array of objects
  if (Array.isArray(raw) && typeof raw[0] === 'object') {
    return raw.map((item, i) => {
      const num =
        item.number ?? item.verse ?? item.verseNumber ?? item.id ?? item.ayah ?? i + 1;
      const text =
        item.text ?? item.translation ?? item.content ?? item.value ?? '';
      return { number: Number(num), text: String(text).trim() };
    });
  }

  // Format C: { "1": "...", "2": "..." }
  if (typeof raw === 'object' && !Array.isArray(raw)) {
    const keys = Object.keys(raw);
    // Format D: whole Quran { "1": { "1": "..." }, "2": {...} }
    if (typeof raw[keys[0]] === 'object') return null; // handled separately
    return keys
      .map((k) => ({ number: Number(k), text: String(raw[k]).trim() }))
      .sort((a, b) => a.number - b.number);
  }

  return null;
}

function writeChapter(lang, surahId, verses) {
  const outDir = path.join(OUT_BASE, lang);
  const outFile = path.join(outDir, `${surahId}.json`);
  if (DRY_RUN) {
    console.log(`  [DRY-RUN] Would write ${verses.length} verses → ${outFile}`);
    return;
  }
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(outFile, JSON.stringify(verses, null, 2));
  console.log(`  ✓ Surah ${surahId}: ${verses.length} verses → ${outFile}`);
}

// ─── Main ─────────────────────────────────────────────────────────────────────
function processFile(filePath, surahId) {
  if (!fs.existsSync(filePath)) {
    console.error(`File not found: ${filePath}`);
    return false;
  }
  let raw;
  try {
    raw = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch (err) {
    console.error(`Invalid JSON in ${filePath}: ${err.message}`);
    return false;
  }

  // Format D: whole Quran object { "1": {...}, "2": {...} }
  if (
    typeof raw === 'object' &&
    !Array.isArray(raw) &&
    typeof raw[Object.keys(raw)[0]] === 'object'
  ) {
    console.log(`  Detected whole-Quran format (Format D) — splitting into chapters…`);
    let count = 0;
    for (const [ch, verses] of Object.entries(raw)) {
      const normalised = normalise(verses);
      if (normalised) {
        writeChapter(LANG, Number(ch), normalised);
        count++;
      }
    }
    console.log(`  Processed ${count} chapters.`);
    return true;
  }

  const verses = normalise(raw);
  if (!verses) {
    console.error(`Could not detect JSON format in ${filePath}`);
    return false;
  }

  if (!surahId) {
    // Try to infer from filename: "1.json", "al-fatihah.json", etc.
    const basename = path.basename(filePath, '.json');
    const n = Number(basename);
    if (!isNaN(n) && n >= 1 && n <= 114) {
      surahId = n;
    } else {
      console.error('Cannot infer surah number. Use --surah <n>');
      return false;
    }
  }

  writeChapter(LANG, surahId, verses);
  return true;
}

function main() {
  console.log(`Import Translation — lang: ${LANG}${DRY_RUN ? '  [DRY-RUN]' : ''}`);
  console.log('─────────────────────────────────────────────────────');

  if (FILE) {
    processFile(path.resolve(FILE), SURAH_ARG);
  } else if (DIR) {
    const dirPath = path.resolve(DIR);
    if (!fs.existsSync(dirPath)) {
      console.error(`Directory not found: ${dirPath}`);
      process.exit(1);
    }
    const files = fs.readdirSync(dirPath)
      .filter((f) => f.endsWith('.json'))
      .sort();
    console.log(`Found ${files.length} JSON files in ${dirPath}`);
    for (const f of files) {
      processFile(path.join(dirPath, f), null);
    }
  }

  if (!DRY_RUN) {
    console.log('\n─────────────────────────────────────────────────────');
    console.log(`✅ Done! Add "${LANG}" to src/types/index.ts → TRANSLATION_LANGUAGES:`);
    console.log(`   { code: '${LANG}', label: '${LANG.toUpperCase()} — Your Translation', resourceId: 0, author: 'Author' }`);
    console.log('Then reload the app — it appears in the Translation dropdown automatically.');
  }
}

main();
