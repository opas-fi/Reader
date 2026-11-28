#!/usr/bin/env node
import { atomicJson, requestJson } from './lib/timing-download.js';
import { createHash } from 'node:crypto';
/**
 * download-audio-range.js
 * ──────────────────────────────────────────────────────────────────────────────
 * Download a configurable range of Surah MP3 files for any reciter.
 *
 * USAGE
 *   node scripts/download-audio-range.js [options]
 *
 * OPTIONS
 *   --reciter <id>   Reciter ID (see table below). Default: 7
 *   --from    <n>    First Surah to download (1–114). Default: 1
 *   --to      <n>    Last  Surah to download (1–114). Default: 114
 *   --out     <dir>  Output directory. Default: public/audio/<reciter-slug>/
 *   --dry-run        Print what would be downloaded without saving anything
 *
 * EXAMPLES
 *   # Download Juz Amma (78–114) for Mishary Alafasy (default reciter)
 *   node scripts/download-audio-range.js --from 78 --to 114
 *
 *   # Download the full Quran for Al-Sudais (reciter id 3)
 *   node scripts/download-audio-range.js --reciter 3 --from 1 --to 114
 *
 *   # Download only Al-Fatihah to Al-Baqarah for Abu Bakr al-Shatri (id 4)
 *   node scripts/download-audio-range.js --reciter 4 --from 1 --to 2
 *
 *   # Dry-run: see what would be downloaded without saving
 *   node scripts/download-audio-range.js --reciter 3 --from 1 --to 5 --dry-run
 *
 * ──────────────────────────────────────────────────────────────────────────────
 * RECITER IDs  (source: api.qurancdn.com/api/qdc/audio/reciters)
 * ──────────────────────────────────────────────────────────────────────────────
 *  ID │ Name                            │ Style         │ CDN Slug
 * ────┼─────────────────────────────────┼───────────────┼──────────────────────────────
 *   7 │ Mishari Rashid al-Afasy         │ Murattal      │ mishari_al_afasy        ✅ DEFAULT
 *   3 │ Abdur-Rahman as-Sudais          │ Murattal      │ abdurrahmaan_as_sudais
 *   2 │ AbdulBaset AbdulSamad           │ Murattal      │ abdul_baset
 *   1 │ AbdulBaset AbdulSamad           │ Mujawwad      │ abdul_baset  (style: mujawwad)
 *   4 │ Abu Bakr al-Shatri              │ Murattal      │ abu_bakr_shatri
 *   5 │ Hani ar-Rifai                   │ Murattal      │ hani_ar_rifai
 *   6 │ Mahmoud Khalil Al-Husary        │ Murattal      │ khalil_al_husary
 *   9 │ Mohamed Siddiq al-Minshawi      │ Murattal      │ siddiq_minshawi
 *  10 │ Sa'ud ash-Shuraim               │ Murattal      │ saud_ash-shuraym
 *  12 │ Mahmoud Khalil Al-Husary        │ Muallim       │ khalil_al_husary (style: muallim)
 *  97 │ Yasser Ad Dussary               │ Murattal      │ (non-standard CDN path — see note)
 * 161 │ Khalifah Al Tunaiji             │ Murattal      │ khalifah_taniji
 * 168 │ Mohamed Siddiq al-Minshawi      │ Kids repeat   │ siddiq_minshawi (style: kids_repeat)
 * 173 │ Mishari Rashid al-Afasy         │ Streaming     │ mishari_al_afasy (style: streaming)
 *
 * NOTE on reciter 97 (Yasser Ad Dussary):
 *   Uses a legacy CDN path: https://download.quranicaudio.com/quran/yasser_ad-dussary/001.mp3
 *   (zero-padded 3-digit filename, different base URL). This script handles it automatically.
 *
 * NOTE on reciter 1 vs 2 (AbdulBaset):
 *   ID 2 = Murattal (measured pace, for learning)
 *   ID 1 = Mujawwad (melodic, performance recitation)
 *
 * ESTIMATED SIZES (full 114 chapters)
 *   ~800 MB per reciter. GitHub Pages soft limit is 1 GB per repo.
 *   Recommendation: download one reciter. For additional reciters, reference CDN URLs.
 * ──────────────────────────────────────────────────────────────────────────────
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const API = 'https://api.qurancdn.com/api/qdc';

// ─── Parse CLI arguments ──────────────────────────────────────────────────────
const args = process.argv.slice(2);
function getArg(name, defaultVal) {
  const i = args.indexOf(`--${name}`);
  return i !== -1 && args[i + 1] ? args[i + 1] : defaultVal;
}
const FORCE = args.includes('--force');
const DRY_RUN = args.includes('--dry-run');
const RECITER = Number(getArg('reciter', '7'));
const FROM = Number(getArg('from', '1'));
const TO = Number(getArg('to', '114'));
const OUT_OVERRIDE = getArg('out', null);

if (
  !Number.isInteger(RECITER) ||
  RECITER < 1 ||
  !Number.isInteger(FROM) ||
  !Number.isInteger(TO) ||
  FROM < 1 ||
  TO > 114 ||
  FROM > TO
) {
  console.error(
    'Invalid arguments: positive reciter ID and integer 1 <= from <= to <= 114 required.',
  );
  process.exit(1);
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function fetchJson(url) {
  return requestJson(url);
}

/** Resolve CDN audio URL for a given reciterId + chapterId via the API */
async function resolveAudioUrl(reciterId, chapterId) {
  const data = await fetchJson(
    `${API}/audio/reciters/${reciterId}/audio_files?chapter=${chapterId}`,
  );
  return data.audio_files?.[0]?.audio_url ?? null;
}

async function downloadFile(url, dest) {
  const res = await fetch(url, { signal: AbortSignal.timeout(600000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${url}`);
  const buffer = await res.arrayBuffer();
  if (
    !buffer.byteLength ||
    /text\/|application\/json/.test(res.headers.get('content-type') ?? '')
  )
    throw new Error('Response is not an audio file');
  const temporary = dest + '.part';
  try {
    fs.writeFileSync(temporary, Buffer.from(buffer));
    fs.renameSync(temporary, dest);
  } finally {
    if (fs.existsSync(temporary)) fs.unlinkSync(temporary);
  }
  return buffer.byteLength;
}

// ─── Main ─────────────────────────────────────────────────────────────────────
export async function main() {
  if (args.includes('--help')) {
    console.log(
      'download-audio-range.js --reciter ID --from N --to N [--out directory] [--force] [--dry-run]',
    );
    return;
  }
  console.log('Holy Quran Reader — Audio Downloader');
  console.log('=====================================');
  if (DRY_RUN) console.log('DRY RUN MODE — nothing will be saved\n');

  // 1. Resolve reciter info from API
  console.log(`Fetching reciter info for ID ${RECITER}…`);
  let reciterName = `Reciter ${RECITER}`;
  let audioUrl1;
  try {
    audioUrl1 = await resolveAudioUrl(RECITER, 1);
    if (!audioUrl1) throw new Error('No audio_url returned');
    // Extract name from reciters list if available
    const recitersFile = path.join(
      __dirname,
      '..',
      'public',
      'data',
      'reciters.json',
    );
    if (fs.existsSync(recitersFile)) {
      const reciters = JSON.parse(fs.readFileSync(recitersFile, 'utf8'));
      const found = reciters.find((r) => r.id === RECITER);
      if (found) reciterName = `${found.name} (${found.style ?? 'Murattal'})`;
    }
    console.log(`  Reciter: ${reciterName}`);
    console.log(`  Sample URL: ${audioUrl1}`);
  } catch (err) {
    console.error(`  Failed to resolve reciter ${RECITER}: ${err.message}`);
    console.error('  Check the reciter ID list in the script header.');
    process.exit(1);
  }

  // 2. Determine output directory
  // Extract CDN slug from URL pattern: .../qdc/{slug}/{style}/{n}.mp3
  const slugMatch = audioUrl1.match(/\/qdc\/([^/]+)\//);
  const slug = slugMatch?.[1] ?? `reciter-${RECITER}`;
  const outDir = OUT_OVERRIDE
    ? path.resolve(OUT_OVERRIDE)
    : path.join(__dirname, '..', 'public', 'audio', slug);

  console.log(`\nConfig:`);
  console.log(`  Surahs  : ${FROM} – ${TO}  (${TO - FROM + 1} files)`);
  console.log(`  Output  : ${outDir}`);
  console.log('');

  if (DRY_RUN) {
    console.log('URLs that would be downloaded:');
    for (let n = FROM; n <= TO; n++) {
      const url = n === 1 ? audioUrl1 : await resolveAudioUrl(RECITER, n);
      console.log(`  ${String(n).padStart(3, ' ')}. ${url}`);
    }
    console.log('\nDry run complete — no files written.');
    return;
  }

  // 3. Download
  fs.mkdirSync(outDir, { recursive: true });

  let downloaded = 0,
    skipped = 0,
    failed = 0,
    totalBytes = 0;

  for (let surah = FROM; surah <= TO; surah++) {
    // Resolve the URL for this specific surah (API call gives the real URL)
    let url;
    try {
      url = surah === 1 ? audioUrl1 : await resolveAudioUrl(RECITER, surah);
    } catch {
      url = null;
    }

    if (!url) {
      console.log(`  [${surah}] No URL — skipping`);
      failed++;
      continue;
    }

    const filename = `${surah}.mp3`; // Stable filename expected by the runtime inventory resolver.
    const dest = path.join(outDir, filename);

    if (!FORCE && fs.existsSync(dest) && fs.statSync(dest).size > 0) {
      const existingMB = (fs.statSync(dest).size / 1024 / 1024).toFixed(1);
      console.log(
        `  [${String(surah).padStart(3, ' ')}] Already exists: ${filename} (${existingMB} MB)`,
      );
      skipped++;
      continue;
    }

    try {
      const bytes = await downloadFile(url, dest);
      atomicJson(dest + '.source.json', {
        reciter: RECITER,
        chapter: surah,
        url,
        sha256: createHash('sha256')
          .update(fs.readFileSync(dest))
          .digest('hex'),
        downloadedAt: new Date().toISOString(),
      });
      totalBytes += bytes;
      const mb = (bytes / 1024 / 1024).toFixed(1);
      console.log(
        `  [${String(surah).padStart(3, ' ')}] ✓ ${filename} — ${mb} MB`,
      );
      downloaded++;
    } catch (err) {
      console.error(
        `  [${String(surah).padStart(3, ' ')}] ✗ FAILED: ${err.message}`,
      );
      failed++;
    }

    await sleep(100); // polite delay
  }

  // 4. Summary
  console.log('\n─────────────────────────────────────');
  console.log(
    `Downloaded : ${downloaded} files  (${(totalBytes / 1024 / 1024).toFixed(0)} MB)`,
  );
  console.log(`Skipped    : ${skipped} (already existed)`);
  console.log(`Failed     : ${failed}`);
  if (failed) process.exitCode = 1;
  console.log(`Output dir : ${outDir}`);

  if (downloaded > 0) {
    console.log(
      '\nAudio inventory updates automatically in development; rebuild production after adding files.',
    );
    console.log(`  Set surahs ${FROM}–${TO} to: /audio/${slug}/{n}.mp3`);
  }
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href
)
  main().catch((err) => {
    console.error('\nFATAL:', err.message);
    process.exit(1);
  });
