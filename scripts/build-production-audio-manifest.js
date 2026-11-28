#!/usr/bin/env node
import {verifyLegacyArchive} from './lib/legacy-data.js';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildRecordingManifest } from '../recording-manifest.ts';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const options = {};
for (let i = 2; i < process.argv.length; i += 2) {
  const key = process.argv[i],
    value = process.argv[i + 1];
  if (!['--audio-dir', '--out-dir', '--base-url'].includes(key) || !value)
    throw Error('Usage: --audio-dir PATH --out-dir dist --base-url /audio/');
  options[key] = value;
}
if (!options['--audio-dir'] || !options['--base-url'])
  throw Error('Audio directory and public base URL are required');
const audioRoot = path.resolve(options['--audio-dir']),
  out = path.resolve(options['--out-dir'] ?? path.join(root, 'dist'));
const base = options['--base-url'];
if (!/^\/(?!\/)/.test(base) && !/^https:\/\//.test(base))
  throw Error('Base URL must be a same-origin absolute path or HTTPS URL');
if (!fs.existsSync(audioRoot) || !fs.existsSync(path.join(out, 'index.html')))
  throw Error('Audio library or completed app build is missing');
const manifest = buildRecordingManifest(root, {
  chapterDataRoot: verifyLegacyArchive(root).directory,
  audioRoot,
  audioBaseUrl: base,
});
const failures = Object.entries(manifest).filter(
  ([, entry]) =>
    entry.error || (entry.local && entry.status !== 'verified-local'),
);
if (failures.length)
  throw Error(
    'Audio manifest verification failed: ' +
      failures
        .map(
          ([key, entry]) =>
            key +
            ': ' +
            (entry.error ?? 'local audio lacks verified provenance'),
        )
        .join('; '),
  );
const inventory = [
  ...new Set(
    Object.values(manifest).flatMap((entry) =>
      [entry.local, entry.originalLocal].filter(Boolean),
    ),
  ),
];
fs.writeFileSync(
  path.join(out, 'recording-manifest.json'),
  JSON.stringify(manifest),
);
fs.writeFileSync(
  path.join(out, 'audio-inventory.json'),
  JSON.stringify(inventory),
);
console.log(
  `Registered ${inventory.length} audio URLs from ${audioRoot}. No audio files copied. Serve that directory at ${base}. Missing chapters retain their provider URL.`,
);
