import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
const source = fileURLToPath(new URL('../', import.meta.url));
const workspace = path.resolve(source, '..');
const version = process.argv[2];
if (!version || !/^V\d+\.\d+$/i.test(version))
  throw Error('Usage: node scripts/backup-source.js V0.95');
const destination = path.resolve(workspace, version);
if (path.dirname(destination) !== workspace || fs.existsSync(destination))
  throw Error(
    'Backup target must be a new version directory directly under the workspace',
  );
const excluded = new Set([
  'node_modules',
  '.git',
  '.npm-cache',
  '.cache',
  '.vite',
  '.tmp',
  'coverage',
  'reports',
  'test-results',
  'playwright-report',
]);
const files = [];
function copy(directory, relative = '') {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    if (entry.isSymbolicLink())
      throw Error(`Unexpected symbolic link: ${entry.name}`);
    if (
      entry.isDirectory() &&
      (excluded.has(entry.name) ||
        entry.name === 'dist' ||
        entry.name.startsWith('dist-'))
    )
      continue;
    if (entry.name.endsWith('.tsbuildinfo') || entry.name.endsWith('.log'))
      continue;
    const name = path.join(relative, entry.name),
      input = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      copy(input, name);
      continue;
    }
    const output = path.join(destination, 'quran-reader', name);
    fs.mkdirSync(path.dirname(output), { recursive: true });
    fs.copyFileSync(input, output);
    const hash = (file) =>
      createHash('sha256').update(fs.readFileSync(file)).digest('hex');
    const sha256 = hash(input);
    if (hash(output) !== sha256)
      throw Error(`Backup verification failed: ${name}`);
    files.push({
      path: `quran-reader/${name.replaceAll('\\', '/')}`,
      bytes: fs.statSync(output).size,
      sha256,
    });
  }
}
copy(source);
fs.writeFileSync(
  path.join(destination, 'BACKUP-MANIFEST.json'),
  JSON.stringify(
    {
      source,
      createdAt: new Date().toISOString(),
      exclusions: [...excluded, 'dist*', '*.tsbuildinfo', '*.log'],
      files,
    },
    null,
    2,
  ),
);
fs.writeFileSync(
  path.join(destination, 'README-RESTORE.md'),
  `# ${version} verified source backup\n\nIncludes app source, test suites, scripts, package lock and public data/audio. Excludes dependencies, build outputs, caches and generated test results. Planning documents are outside the requested app directory and are not included. Every copied file was SHA-256 verified; see BACKUP-MANIFEST.json.\n\nRestore into a new directory, then run npm ci, npm run test:e2e:install and npm run test:all inside quran-reader. Generate listening pages with npm run review:audio:ayah.\n`,
);
console.log(
  `Verified ${files.length} files (${files.reduce((sum, file) => sum + file.bytes, 0)} bytes) in ${destination}`,
);
