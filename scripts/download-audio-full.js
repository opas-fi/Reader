#!/usr/bin/env node
// Retains old slug arguments, but resolves the correct current provider ID and exact chapter URL.
const args = process.argv.slice(2);
if (args[0] && !args[0].startsWith('--')) {
  const ids = {
    mishari_al_afasy: 7,
    abdurrahmaan_as_sudais: 3,
    abu_bakr_al_shatri: 4,
    abu_bakr_shatri: 4,
    mahmoud_khalil_al_husary: 6,
    khalil_al_husary: 6,
  };
  const slug = args.shift(),
    id = ids[slug];
  if (!id) {
    console.error(
      'Unknown legacy slug; use --reciter ID with download-audio-range.js',
    );
    process.exit(1);
  }
  if (!args.includes('--reciter')) args.push('--reciter', String(id));
}
for (const [flag, value] of [
  ['--reciter', '7'],
  ['--from', '1'],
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
