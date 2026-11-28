#!/usr/bin/env node
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseTimingArgs, downloadTimingRange } from './lib/timing-download.js';
try {
  const options = parseTimingArgs(process.argv.slice(2));
  if (options.help) {
    console.log(
      'node scripts/download-timings.js --reciter ID --from 1 --to 114 [--force] [--refresh-words] [--strict] [--dry-run]\nHistorical output goes to ../workspace/quran-reader-tools/data/chapter-audio, not public. Legacy positional reciter ID is also supported. Existing timings are validated/skipped; --force refreshes. Missing shared Arabic word metadata is downloaded automatically. --strict preserves existing timings when provider word segments are invalid.',
    );
  } else {
    const root = path.resolve(
      path.dirname(fileURLToPath(import.meta.url)),
      '..',
    );
    const result = await downloadTimingRange(options, { root, chapterDataRoot:path.resolve(root,'../workspace/quran-reader-tools/data/chapter-audio') });
    console.log(JSON.stringify(result, null, 2));
    if (result.failed.length) process.exitCode = 1;
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
