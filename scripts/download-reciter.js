#!/usr/bin/env node
// Compatibility entry point; both download paths now use the maintained implementations.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseTimingArgs, downloadTimingRange } from './lib/timing-download.js';
import { main as downloadAudio } from './download-audio-range.js';
const args = process.argv.slice(2);
try {
  const noAudio = args.includes('--no-audio'),
    noTiming = args.includes('--no-timings');
  if (noAudio && noTiming) throw Error('Both download types disabled');
  const options = parseTimingArgs(
    args.filter((arg) => !['--no-audio', '--no-timings'].includes(arg)),
  );
  if (options.help)
    console.log(
      'download-reciter.js --reciter ID --from N --to N [--no-audio] [--no-timings] [--force] [--strict] [--dry-run]',
    );
  else {
    const root = path.resolve(
      path.dirname(fileURLToPath(import.meta.url)),
      '..',
    );
    if (!noTiming) {
      const result = await downloadTimingRange(options, { root });
      if (result.failed.length) process.exitCode = 1;
    }
    if (!noAudio && process.exitCode !== 1) await downloadAudio();
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
