#!/usr/bin/env node
// Compatibility wrapper: Juz Amma, Alafasy. Uses the same URL/provenance implementation as all range downloads.
const args = process.argv.slice(2);
for (const [flag, value] of [
  ['--reciter', '7'],
  ['--from', '78'],
  ['--to', '114'],
])
  if (!args.includes(flag)) args.push(flag, value);
process.argv = [process.argv[0], process.argv[1], ...args];
try {
  const { main } = await import('./download-audio-range.js');
  await main();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
