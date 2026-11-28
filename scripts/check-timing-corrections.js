#!/usr/bin/env node
import {readArchivedChapterData} from './lib/legacy-data.js';
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { applyTimingCorrections } from '../src/utils/timingCorrections.ts';
import { normalizeTimingPositions } from '../src/utils/normalizeTimingPositions.ts';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const aliases = JSON.parse(
  fs.readFileSync(
    path.join(root, 'src/data/metadata/audio-word-aliases.json'),
    'utf8',
  ),
);
try {
  const args = process.argv.slice(2);
  if (args.length && (args.length !== 2 || args[0] !== '--file'))
    throw Error(
      'Usage: node scripts/check-timing-corrections.js [--file proposal.json]',
    );
  const file = args.length
    ? path.resolve(args[1])
    : path.join(root, 'src/data/metadata/timing-corrections.json');
  const data = JSON.parse(fs.readFileSync(file, 'utf8'));
  if (data.version !== 1 || !Array.isArray(data.corrections))
    throw Error('Invalid correction registry');
  const groups = new Map();
  for (const entry of data.corrections) {
    if (
      !Number.isInteger(entry.reciter) ||
      entry.reciter < 1 ||
      !Number.isInteger(entry.chapter) ||
      entry.chapter < 1 ||
      entry.chapter > 114
    )
      throw Error('Invalid reciter/chapter');
    const key = `${entry.reciter}/${entry.chapter}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(entry);
  }
  for (const [key, entries] of groups) {
    const [reciter, chapter] = key.split('/').map(Number);
    const bytes = readArchivedChapterData(root, `timings/${key}.json`);
    const sha = createHash('sha256').update(bytes).digest('hex');
    applyTimingCorrections(
      normalizeTimingPositions(JSON.parse(bytes), reciter, sha),
      reciter,
      chapter,
      sha,
      entries,
    );
    const words = JSON.parse(
      fs.readFileSync(path.join(root, `public/data/words/${chapter}.json`)),
    );
    for (const entry of entries)
      if (
        !words[entry.verse]?.some(
          (word) =>
            word.pos ===
            (aliases[entry.verse]?.timingToText?.[entry.after[0]] ??
              entry.after[0]),
        )
      )
        throw Error(`Unknown canonical word position: ${entry.verse}`);
  }
  console.log(
    `Validated ${data.corrections.length} corrections. This checks identity and structure, not audible accuracy. No files changed.`,
  );
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
