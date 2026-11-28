#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { atomicJson } from './lib/timing-download.js';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url),
  { QuranData: data } = require(
    path.resolve(root, '../planning/prompts/new/metadata/verses.js'),
  );
const metadata = {
  pages: data.Page.slice(1)
    .filter(([surah]) => surah <= 114)
    .map(([surah, verse], i) => ({ page: i + 1, surah, verse })),
  juz: data.Juz.slice(1)
    .filter(([surah]) => surah <= 114)
    .map(([surah, verse], i) => ({ juz: i + 1, surah, verse })),
  counts: data.Sura.slice(1, 115).map((entry) => entry[1]),
};
if (
  metadata.pages.length !== 604 ||
  metadata.juz.length !== 30 ||
  metadata.counts.reduce((a, b) => a + b, 0) !== 6236
)
  throw Error('Unexpected page/juz/verse metadata');
const outputs = {
  'src/utils/pageMetadata.json': metadata,
  'public/data/metadata/pages.json': metadata.pages,
  'public/data/metadata/juz.json': metadata.juz,
};
for (const [file, value] of Object.entries(outputs)) {
  const target = path.join(root, file);
  if (process.argv.includes('--check')) {
    if (
      !fs.existsSync(target) ||
      JSON.stringify(JSON.parse(fs.readFileSync(target, 'utf8'))) !==
        JSON.stringify(value)
    )
      throw Error('Metadata drift: ' + file);
  } else atomicJson(target, value);
}
console.log(
  process.argv.includes('--check')
    ? 'Canonical page/juz metadata matches its source.'
    : 'Generated canonical page/juz metadata.',
);
