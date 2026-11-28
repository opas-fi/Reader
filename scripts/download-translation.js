/**
 * download-translation.js
 * ──────────────────────────────────────────────────────────────────────────────
 * Download a Quran translation from the API and save to public/data/translations/{lang}/
 *
 * SOURCES
 * ────────
 * Source A — alquran.cloud (simple, free, many languages):
 *   URL: https://api.alquran.cloud/v1/surah/{n}/{identifier}
 *   Find identifier: https://api.alquran.cloud/v1/edition?type=translation
 *   Examples: en.sahih, sv.bernstrom, fi.finnish, tr.diyanet, de.bubenheim
 *
 * Source B — qurancdn.com (more translations, uses numeric ID):
 *   URL: https://api.qurancdn.com/api/qdc/quran/translations/{id}?chapter_number={n}
 *   Find IDs: public/data/translations-index.json  (downloaded by download-metadata.js)
 *   Examples: 131=en Sahih, 30=Finnish, 48=Swedish, 77=Turkish, 31=French, 27=German
 *
 * USAGE
 * ──────
 *   # Download Swedish (alquran.cloud)
 *   node scripts/download-translation.js --lang sv --identifier sv.bernstrom
 *
 *   # Download Turkish (alquran.cloud)
 *   node scripts/download-translation.js --lang tr --identifier tr.diyanet
 *
 *   # Download German (alquran.cloud)
 *   node scripts/download-translation.js --lang de --identifier de.bubenheim
 *
 *   # Download Finnish legacy (alquran.cloud)
 *   node scripts/download-translation.js --lang fi-legacy --identifier fi.finnish
 *
 *   # Download Swedish via qurancdn (ID 48)
 *   node scripts/download-translation.js --lang sv --qdc-id 48
 *
 *   # Dry run
 *   node scripts/download-translation.js --lang sv --identifier sv.bernstrom --dry-run
 *
 * AFTER DOWNLOADING
 * ──────────────────
 * Add an entry to src/types/index.ts → TRANSLATION_LANGUAGES:
 *   { code: 'sv', label: 'Svenska — Bernström', resourceId: 48, author: 'Knut Bernström' }
 * The translation dropdown updates automatically.
 *
 * ── COMMON IDENTIFIERS (alquran.cloud) ──────────────────────────────────────
 *  en.sahih        English — Sahih International
 *  en.yusufali     English — Yusuf Ali
 *  en.pickthall    English — Pickthall
 *  sv.bernstrom    Swedish — Knut Bernström
 *  fi.finnish      Finnish (legacy)
 *  tr.diyanet      Turkish — Diyanet İşleri
 *  fr.hamidullah   French — Muhammad Hamidullah
 *  de.bubenheim    German — Frank Bubenheim
 *  nl.keyzer       Dutch — Salomo Keyzer
 *  es.asad         Spanish — Muhammad Asad
 *  it.piccardo     Italian — Hamza Roberto Piccardo
 *  pt.elhayek      Portuguese — El-Hayek
 *  ru.kuliev       Russian — Elmir Kuliev
 *  id.indonesian   Indonesian — Ministry of Religious Affairs
 *  ms.basmeih      Malay — Abdullah Muhammad Basmeih
 *  ur.maududi      Urdu — Maududi
 *  bn.bengali      Bengali — Muhiuddin Khan
 *  zh.jian         Chinese (Simplified)
 *  ja.japanese     Japanese — Ryoichi Mita
 *  ko.korean       Korean
 *  ar.muyassar     Arabic — Al-Muyassar Tafsir
 *
 * ── COMMON IDs (qurancdn.com — use --qdc-id) ────────────────────────────────
 *  131  English — Sahih International
 *   30  Finnish
 *   48  Swedish — Bernström
 *   77  Turkish — Diyanet
 *   31  French — Hamidullah
 *   27  German — Bubenheim
 *   43  Portuguese — Samir
 *   45  Russian — Kuliev
 *   33  Indonesian
 *   54  Urdu — Junagarhi
 *   56  Chinese (Simplified)
 * ──────────────────────────────────────────────────────────────────────────────
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const args = process.argv.slice(2);
function getArg(name) {
  const i = args.indexOf(`--${name}`);
  return i !== -1 && args[i + 1] ? args[i + 1] : null;
}

const LANG       = getArg('lang');
const IDENTIFIER = getArg('identifier');   // alquran.cloud edition identifier
const QDC_ID     = getArg('qdc-id');       // qurancdn translation ID
const DRY_RUN    = args.includes('--dry-run');

if (!LANG) { console.error('--lang <code> is required'); process.exit(1); }
if (!IDENTIFIER && !QDC_ID) {
  console.error('Provide --identifier <cloud-id>  OR  --qdc-id <n>');
  process.exit(1);
}

const OUT_DIR = path.join(__dirname, '..', 'public', 'data', 'translations', LANG);
const CHAPTERS_FILE = path.join(__dirname, '..', 'public', 'data', 'chapters.json');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function fetchFromCloud(chapterId) {
  const url = `https://api.alquran.cloud/v1/surah/${chapterId}/${IDENTIFIER}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  const data = await res.json();
  return data.data.ayahs.map((a) => ({ number: a.numberInSurah, text: a.text }));
}

async function fetchFromQDC(chapterId) {
  const url = `https://api.qurancdn.com/api/qdc/quran/translations/${QDC_ID}?chapter_number=${chapterId}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  const data = await res.json();
  // Strip BOM if present
  return (data.translations ?? []).map((t, i) => ({
    number: i + 1,
    text: (t.text ?? '').replace(/^\uFEFF/, '').trim(),
  }));
}

async function downloadChapter(ch) {
  const outFile = path.join(OUT_DIR, `${ch.id}.json`);
  if (fs.existsSync(outFile)) {
    const existing = JSON.parse(fs.readFileSync(outFile, 'utf8'));
    if (existing.length >= ch.versesCount) return 'skipped';
  }

  for (let attempt = 1; attempt <= 4; attempt++) {
    try {
      const verses = IDENTIFIER ? await fetchFromCloud(ch.id) : await fetchFromQDC(ch.id);
      if (!DRY_RUN) {
        fs.mkdirSync(OUT_DIR, { recursive: true });
        fs.writeFileSync(outFile, JSON.stringify(verses, null, 2));
      }
      return `${verses.length} verses`;
    } catch (err) {
      if (attempt < 4) {
        await sleep(attempt * 2500);
      } else {
        throw err;
      }
    }
  }
}

async function main() {
  const chapters = JSON.parse(fs.readFileSync(CHAPTERS_FILE, 'utf8'));
  const source = IDENTIFIER ? `alquran.cloud (${IDENTIFIER})` : `qurancdn.com (ID ${QDC_ID})`;

  console.log(`Download Translation`);
  console.log(`════════════════════`);
  console.log(`Language: ${LANG}`);
  console.log(`Source  : ${source}`);
  console.log(`Output  : ${OUT_DIR}`);
  if (DRY_RUN) console.log(`DRY RUN — nothing will be saved\n`);
  console.log('');

  let downloaded = 0, skipped = 0, failed = 0;

  for (const ch of chapters) {
    try {
      const result = await downloadChapter(ch);
      if (result === 'skipped') { process.stdout.write('.'); skipped++; }
      else { process.stdout.write(`${ch.id} `); downloaded++; }
    } catch (err) {
      process.stdout.write(`\n  ✗ Surah ${ch.id}: ${err.message}\n`);
      failed++;
    }
    await sleep(280);
  }

  console.log(`\n\n════════════════════`);
  console.log(`Downloaded: ${downloaded}  Skipped: ${skipped}  Failed: ${failed}`);

  if (!DRY_RUN && downloaded > 0) {
    console.log(`\n✅ Done! Now add to src/types/index.ts → TRANSLATION_LANGUAGES:`);
    console.log(`   { code: '${LANG}', label: '${LANG.toUpperCase()} — Translation Name', resourceId: ${QDC_ID ?? 0}, author: 'Author Name' }`);
  }
}

main().catch((err) => { console.error('FATAL:', err.message); process.exit(1); });
