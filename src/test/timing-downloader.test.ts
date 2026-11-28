import { afterEach, describe, expect, it, vi } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import {
  parseTimingArgs,
  requestJson,
  normalizeTiming,
  downloadTimingRange,
} from '../../scripts/lib/timing-download.js';
const base = path.resolve('node_modules/.tmp/timing-downloader-tests');
const roots: string[] = [];
const words = {
  '1:1': [
    { pos: 1, ar: 'one' },
    { pos: 2, ar: 'two' },
  ],
};
const audio = {
  chapter_id: 1,
  audio_url: 'https://example.test/recording.mp3',
  verse_timings: [
    {
      verse_key: '1:1',
      timestamp_from: 0,
      timestamp_to: 20,
      segments: [
        [1, 0, 10],
        [2, 10, 20],
      ],
    },
  ],
};
function root() {
  fs.mkdirSync(base, { recursive: true });
  const dir = fs.mkdtempSync(path.join(base, 'case-'));
  roots.push(dir);
  fs.mkdirSync(path.join(dir, 'public/data/words'), { recursive: true });
  fs.writeFileSync(
    path.join(dir, 'public/data/words/1.json'),
    JSON.stringify(words),
  );
  return dir;
}
afterEach(() => {
  for (const dir of roots.splice(0)) {
    if (!path.resolve(dir).startsWith(base + path.sep))
      throw Error('Unsafe test cleanup');
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
describe('Timing downloader CLI and validation', () => {
  it('accepts an explicit reciter/range and legacy positional ID', () => {
    expect(
      parseTimingArgs([
        '--reciter',
        '3',
        '--from',
        '78',
        '--to',
        '114',
        '--strict',
        '--force',
      ]),
    ).toMatchObject({
      reciter: 3,
      from: 78,
      to: 114,
      strict: true,
      force: true,
    });
    expect(parseTimingArgs(['7']).reciter).toBe(7);
    expect(parseTimingArgs(['--help']).help).toBe(true);
  });
  it.each([
    ['--from', '0'],
    ['--to', '115'],
    ['--from', '7', '--to', '6'],
    ['--reciter', 'NaN'],
    ['--reciter', '2.5'],
    ['--from'],
    ['--unknown'],
  ])('rejects invalid arguments %j', (...args) => {
    expect(() => parseTimingArgs(args)).toThrow();
  });
  it('preserves valid segments and reports invalid source data without inventing corrections', () => {
    const result = normalizeTiming(
      {
        ...audio,
        verse_timings: [
          {
            ...audio.verse_timings[0],
            segments: [[1, 20, 10], [9, 0, 10], [1]],
          },
        ],
      },
      1,
      words,
    );
    expect(result.issues).toHaveLength(3);
    expect(result.timings['1:1'].words[0]).toEqual([1, 20, 10]);
  });
  it('rejects incomplete chapters and absent timing data', () => {
    expect(() => normalizeTiming({}, 1, words)).toThrow();
    expect(() =>
      normalizeTiming(audio, 1, { ...words, '1:2': [{ pos: 1, ar: 'next' }] }),
    ).toThrow(/missing 1:2/);
  });
  it('retries rate limits but not terminal HTTP errors', async () => {
    const fetcher = vi
      .fn()
      .mockResolvedValueOnce({ ok: false, status: 429 })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: true }),
      });
    const pause = vi.fn();
    expect(
      await requestJson('https://example.test', { fetchImpl: fetcher, pause }),
    ).toEqual({ success: true });
    expect(pause).toHaveBeenCalledWith(1000);
    const missing = vi.fn(async () => ({
      ok: false,
      status: 404,
      json: async () => ({}),
    }));
    await expect(
      requestJson('https://example.test', { fetchImpl: missing, pause }),
    ).rejects.toThrow('404');
    expect(missing).toHaveBeenCalledTimes(1);
  });
  it('dry-run performs no network requests or writes', async () => {
    const dir = root(),
      fetcher = vi.fn();
    await downloadTimingRange(
      parseTimingArgs(['--dry-run', '--from', '1', '--to', '1']),
      { root: dir, fetchImpl: fetcher, log: vi.fn() },
    );
    expect(fetcher).not.toHaveBeenCalled();
    expect(fs.existsSync(path.join(dir, 'public/data/timings'))).toBe(false);
  });
  it('saves normalized timings plus exact audio identity and raw provider response', async () => {
    const dir = root();
    const response = { audio_files: [audio] };
    const fetcher = vi.fn(async () => ({
      ok: true,
      json: async () => response,
    }));
    const options = parseTimingArgs(['--from', '1', '--to', '1']);
    const result = await downloadTimingRange(options, {
      root: dir,
      fetchImpl: fetcher,
      pause: vi.fn(),
      log: vi.fn(),
    });
    expect(result.downloaded).toEqual([1]);
    const source = JSON.parse(
      fs.readFileSync(
        path.join(dir, 'public/data/timing-sources/7/1.json'),
        'utf8',
      ),
    );
    expect(source.audioUrl).toBe(audio.audio_url);
    expect(source.response).toEqual(response);
    const second = await downloadTimingRange(options, {
      root: dir,
      fetchImpl: fetcher,
      pause: vi.fn(),
      log: vi.fn(),
    });
    expect(second.skipped).toEqual([1]);
    expect(fetcher).toHaveBeenCalledTimes(1);
  });
  it('strict refresh keeps existing timing files when provider data is invalid', async () => {
    const dir = root(),
      file = path.join(dir, 'public/data/timings/7/1.json');
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, '{"original":true}');
    const invalid = {
      ...audio,
      verse_timings: [{ ...audio.verse_timings[0], segments: [[1, 20, 10]] }],
    };
    const result = await downloadTimingRange(
      parseTimingArgs(['--from', '1', '--to', '1', '--force', '--strict']),
      {
        root: dir,
        fetchImpl: vi.fn(async () => ({
          ok: true,
          json: async () => ({ audio_files: [invalid] }),
        })),
        pause: vi.fn(),
        log: vi.fn(),
      },
    );
    expect(result.failed).toHaveLength(1);
    expect(fs.readFileSync(file, 'utf8')).toBe('{"original":true}');
    expect(
      JSON.parse(
        fs.readFileSync(
          path.join(dir, 'public/data/timing-sources/7/1.rejected.json'),
          'utf8',
        ),
      ).rejected,
    ).toBe(true);
  });
  it('downloads missing shared word metadata before the reciter timings', async () => {
    const dir = root();
    fs.unlinkSync(path.join(dir, 'public/data/words/1.json'));
    const fetcher = vi.fn(async (url: string) => ({
      ok: true,
      json: async () =>
        url.includes('/verses/')
          ? {
              verses: [
                {
                  verse_key: '1:1',
                  words: [
                    {
                      position: 1,
                      text_uthmani: 'one',
                      char_type_name: 'word',
                    },
                    {
                      position: 2,
                      text_uthmani: 'two',
                      char_type_name: 'word',
                    },
                    { position: 3, char_type_name: 'end' },
                  ],
                },
              ],
              pagination: { next_page: null },
            }
          : { audio_files: [audio] },
    }));
    const result = await downloadTimingRange(
      parseTimingArgs(['--from', '1', '--to', '1']),
      { root: dir, fetchImpl: fetcher, pause: vi.fn(), log: vi.fn() },
    );
    expect(result.downloaded).toEqual([1]);
    expect(
      JSON.parse(
        fs.readFileSync(path.join(dir, 'public/data/words/1.json'), 'utf8'),
      )['1:1'],
    ).toHaveLength(2);
  });
});

it('keeps explicitly redirected historical chapter outputs outside served public data',async()=>{const dir=root(),chapterDataRoot=path.join(dir,'diagnostics');const result=await downloadTimingRange(parseTimingArgs(['7','--from','1','--to','1']),{root:dir,chapterDataRoot,fetchImpl:vi.fn(async()=>({ok:true,json:async()=>({audio_files:[audio]})})),pause:()=>{},log:()=>{}});expect(result.downloaded).toEqual([1]);expect(fs.existsSync(path.join(chapterDataRoot,'timings/7/1.json'))).toBe(true);expect(fs.existsSync(path.join(chapterDataRoot,'timing-sources/7/1.json'))).toBe(true);expect(fs.existsSync(path.join(dir,'public/data/timings'))).toBe(false);expect(fs.existsSync(path.join(dir,'public/data/timing-sources'))).toBe(false);});
