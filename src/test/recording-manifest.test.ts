import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { afterEach, describe, expect, it } from 'vitest';
import { buildRecordingManifest } from '../../recording-manifest';
const base = path.resolve('node_modules/.tmp/recording-manifest-tests'),
  roots: string[] = [];
function fixture() {
  fs.mkdirSync(base, { recursive: true });
  const root = fs.mkdtempSync(path.join(base, 'case-'));
  roots.push(root);
  const timing = JSON.stringify({
    '1:1': { from: 0, to: 1000, words: [[1, 0, 1000]] },
  });
  const bytes = Buffer.from('test audio bytes');
  const url = 'https://example.test/exact.mp3';
  const files: Record<string, string | Buffer> = {
    'public/data/timings/7/1.json': timing,
    'public/data/timing-sources/7/1.json': JSON.stringify({
      reciter: 7,
      chapter: 1,
      audioUrl: url,
      timingSha256: createHash('sha256').update(timing).digest('hex'),
    }),
    'public/audio/mishari_al_afasy/1.mp3': bytes,
    'public/audio/mishari_al_afasy/1.mp3.source.json': JSON.stringify({
      reciter: 7,
      chapter: 1,
      url,
      sha256: createHash('sha256').update(bytes).digest('hex'),
    }),
  };
  for (const [file, value] of Object.entries(files)) {
    const target = path.join(root, file);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, value);
  }
  return root;
}
afterEach(() => {
  for (const root of roots.splice(0)) {
    if (!root.startsWith(base + path.sep)) throw Error('Unsafe cleanup');
    fs.rmSync(root, { recursive: true, force: true });
  }
});
describe('Recording provenance manifest', () => {
  function addIndexed(root: string) {
    const input = path.join(root, 'public/audio/mishari_al_afasy/1.mp3');
    const output = input.replace(/\.mp3$/, '.flac'),
      bytes = Buffer.from('fLaC indexed fixture');
    fs.writeFileSync(output, bytes);
    fs.writeFileSync(
      output + '.source.json',
      JSON.stringify({
        reciter: 7,
        chapter: 1,
        url: 'https://example.test/exact.mp3',
        format: 'indexed-flac',
        sourceSha256: createHash('sha256')
          .update(fs.readFileSync(input))
          .digest('hex'),
        sha256: createHash('sha256').update(bytes).digest('hex'),
        checks: [
          { lagMs: 0, correlation: 1 },
          { lagMs: 0, correlation: 1 },
        ],
      }),
    );
    return output;
  }
  it('prefers an indexed copy bound to the original recording and verified bytes', () => {
    const root = fixture();
    addIndexed(root);
    const record = buildRecordingManifest(root)['7/1'];
    expect(record.local).toBe('/audio/mishari_al_afasy/1.flac');
    expect(record.originalLocal).toBe('/audio/mishari_al_afasy/1.mp3');
    expect(record.status).toBe('verified-local');
  });
  it('rejects changed indexed audio instead of silently using it', () => {
    const root = fixture(),
      output = addIndexed(root);
    fs.appendFileSync(output, 'tampered');
    expect(buildRecordingManifest(root)['7/1'].error).toContain('derivative');
  });
  it('publishes external-library URLs without copying audio into the app', () => {
    const root = fixture();
    addIndexed(root);
    const external = path.join(root, 'library');
    fs.renameSync(path.join(root, 'public/audio'), external);
    const record = buildRecordingManifest(root, {
      audioRoot: external,
      audioBaseUrl: 'https://audio.example.test/quran/',
    })['7/1'];
    expect(record.local).toBe(
      'https://audio.example.test/quran/mishari_al_afasy/1.flac',
    );
    expect(record.status).toBe('verified-local');
    expect(fs.existsSync(path.join(root, 'public/audio'))).toBe(false);
  });
  it('binds the exact audio URL, timing digest and local bytes', () => {
    const record = buildRecordingManifest(fixture())['7/1'];
    expect(record.status).toBe('verified-local');
    expect(record.local).toBe('/audio/mishari_al_afasy/1.mp3');
    expect(record.url).toBe('https://example.test/exact.mp3');
    expect(record.error).toBeUndefined();
  });
  it('rejects changed local bytes', () => {
    const root = fixture();
    fs.appendFileSync(
      path.join(root, 'public/audio/mishari_al_afasy/1.mp3'),
      'changed',
    );
    expect(buildRecordingManifest(root)['7/1'].status).toBe('mismatch');
  });
  it('rejects a timing file changed independently of its recording snapshot', () => {
    const root = fixture();
    fs.appendFileSync(path.join(root, 'public/data/timings/7/1.json'), ' ');
    expect(buildRecordingManifest(root)['7/1'].error).toContain(
      'Timing checksum',
    );
  });
});
