import { createHash } from 'node:crypto';
import aliases from '../../src/data/metadata/audio-word-aliases.json' with { type: 'json' };
import fs from 'node:fs';
import path from 'node:path';
export const API = 'https://api.qurancdn.com/api/qdc';
export function parseTimingArgs(args) {
  const options = {
    reciter: 7,
    from: 1,
    to: 114,
    force: false,
    dryRun: false,
    strict: false,
    refreshWords: false,
  };
  const flags = {
    '--force': 'force',
    '--dry-run': 'dryRun',
    '--strict': 'strict',
    '--refresh-words': 'refreshWords',
  };
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === '--help') return { ...options, help: true };
    if (arg in flags) {
      options[flags[arg]] = true;
      continue;
    }
    if (['--reciter', '--from', '--to'].includes(arg)) {
      const value = args[++i];
      if (!value || value.startsWith('--'))
        throw Error(`Missing value for ${arg}`);
      options[arg.slice(2)] = Number(value);
      continue;
    }
    if (i === 0 && !arg.startsWith('-')) {
      options.reciter = Number(arg);
      continue;
    }
    throw Error(`Unknown option: ${arg}`);
  }
  for (const key of ['reciter', 'from', 'to'])
    if (!Number.isInteger(options[key]) || options[key] < 1)
      throw Error(`Invalid ${key}: expected a positive integer`);
  if (options.to > 114 || options.from > 114 || options.from > options.to)
    throw Error('Expected 1 <= from <= to <= 114');
  return options;
}
export async function requestJson(
  url,
  {
    fetchImpl = fetch,
    pause = (ms) => new Promise((r) => setTimeout(r, ms)),
    attempts = 4,
  } = {},
) {
  for (let attempt = 0; attempt < attempts; attempt++) {
    try {
      const response = await fetchImpl(url, {
        signal: AbortSignal.timeout(30000),
      });
      if (response.ok) return await response.json();
      const error = Object.assign(Error(`HTTP ${response.status}: ${url}`), {
        retryable: response.status === 429 || response.status >= 500,
      });
      throw error;
    } catch (error) {
      if (error.retryable === false || attempt === attempts - 1) throw error;
      await pause(Math.min(1000 * 2 ** attempt, 8000));
    }
  }
}
export function atomicJson(file, data) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const temp = `${file}.${process.pid}.tmp`;
  try {
    fs.writeFileSync(temp, JSON.stringify(data, null, 2) + '\n');
    fs.renameSync(temp, file);
  } finally {
    if (fs.existsSync(temp)) fs.unlinkSync(temp);
  }
}
export function normalizeTiming(audio, chapter, words) {
  if (
    !audio?.audio_url ||
    !Array.isArray(audio.verse_timings) ||
    !audio.verse_timings.length
  )
    throw Error('Provider returned no chapter audio/timings');
  const timings = {},
    issues = [];
  const keys = Object.keys(words);
  for (const verse of audio.verse_timings) {
    const key = verse.verse_key;
    if (
      !/^\d+:\d+$/.test(key) ||
      Number(key.split(':')[0]) !== chapter ||
      !words[key]
    )
      throw Error(`Unexpected verse key ${key}`);
    if (timings[key]) throw Error(`Duplicate verse key ${key}`);
    if (
      !Number.isFinite(verse.timestamp_from) ||
      !Number.isFinite(verse.timestamp_to) ||
      verse.timestamp_from < 0 ||
      verse.timestamp_to < verse.timestamp_from
    )
      throw Error(`Invalid verse interval ${key}`);
    const segments = [];
    if (!Array.isArray(verse.segments) || !verse.segments.length)
      issues.push({ verse: key, problem: 'missing word segments' });
    for (const segment of verse.segments ?? []) {
      if (
        !Array.isArray(segment) ||
        segment.length !== 3 ||
        !segment.every(Number.isFinite)
      ) {
        issues.push({ verse: key, segment, problem: 'malformed word segment' });
        continue;
      }
      const [pos, from, to] = segment;
      if (
        !Number.isInteger(pos) ||
        !words[key].some(
          (w) => w.pos === (aliases[key]?.timingToText?.[pos] ?? pos),
        )
      )
        issues.push({ verse: key, segment, problem: 'unknown word position' });
      if (from < 0 || to < from)
        issues.push({ verse: key, segment, problem: 'invalid word interval' });
      segments.push(segment);
    }
    timings[key] = {
      from: verse.timestamp_from,
      to: verse.timestamp_to,
      words: segments,
    };
  }
  for (const key of keys)
    if (!timings[key]) throw Error(`Incomplete chapter: missing ${key}`);
  return { timings, issues };
}
export async function loadCanonicalWords(
  chapter,
  root,
  { refresh = false, ...deps } = {},
) {
  const file = path.join(root, 'public/data/words', `${chapter}.json`);
  if (!refresh && fs.existsSync(file)) {
    const existing = JSON.parse(fs.readFileSync(file, 'utf8'));
    validateWords(existing, chapter);
    validateWordCount(existing, chapter, root);
    return existing;
  }
  const words = {};
  let page = 1;
  for (;;) {
    const data = await requestJson(
      `${API}/verses/by_chapter/${chapter}?page=${page}&per_page=50&words=true&word_fields=text_uthmani,text_imlaei_simple&fields=text_uthmani`,
      deps,
    );
    if (!Array.isArray(data.verses) || !data.verses.length)
      throw Error(`Missing canonical words for chapter ${chapter}`);
    for (const verse of data.verses) {
      if (words[verse.verse_key])
        throw Error(`Duplicate canonical verse ${verse.verse_key}`);
      words[verse.verse_key] = (verse.words ?? [])
        .filter((w) => w.char_type_name === 'word')
        .map((w) => ({
          pos: w.position,
          ar: w.text_uthmani,
          simple: w.text_imlaei_simple ?? '',
        }));
    }
    const next = data.pagination?.next_page;
    if (!next) break;
    if (!Number.isInteger(next) || next <= page)
      throw Error('Invalid provider pagination');
    page = next;
  }
  validateWords(words, chapter);
  validateWordCount(words, chapter, root);
  atomicJson(file, words);
  return words;
}
function validateWords(words, chapter) {
  if (
    !words ||
    typeof words !== 'object' ||
    Array.isArray(words) ||
    !Object.keys(words).length
  )
    throw Error(`Empty word metadata for chapter ${chapter}`);
  for (const [key, list] of Object.entries(words)) {
    if (
      !/^\d+:\d+$/.test(key) ||
      Number(key.split(':')[0]) !== chapter ||
      !Array.isArray(list) ||
      !list.length ||
      list.some(
        (w, i) => w.pos !== i + 1 || typeof w.ar !== 'string' || !w.ar.trim(),
      )
    )
      throw Error(`Invalid canonical words: ${key}`);
  }
}
function validateWordCount(words, chapter, root) {
  const chaptersFile = path.join(root, 'public/data/chapters.json');
  if (!fs.existsSync(chaptersFile)) return;
  const expected = JSON.parse(fs.readFileSync(chaptersFile, 'utf8')).find(
    (c) => c.id === chapter,
  )?.versesCount;
  if (
    expected &&
    (Object.keys(words).length !== expected ||
      Array.from({ length: expected }, (_, i) => chapter + ':' + (i + 1)).some(
        (key) => !words[key],
      ))
  )
    throw Error('Incomplete canonical words: chapter ' + chapter);
}
export async function downloadTimingRange(
  options,
  {
    root,
    chapterDataRoot,
    fetchImpl = fetch,
    pause = (ms) => new Promise((r) => setTimeout(r, ms)),
    log = console.log,
  } = {},
) {
  if (!root) throw Error('Missing project root');
  const chapterRoot=chapterDataRoot??path.join(root,'public/data');
  const result = { downloaded: [], skipped: [], failed: [], issues: [] };
  for (let chapter = options.from; chapter <= options.to; chapter++) {
    const url = `${API}/audio/reciters/${options.reciter}/audio_files?chapter=${chapter}&segments=true`;
    if (options.dryRun) {
      log(
        `[dry-run] ${url}; ensure shared words/${chapter}.json; no network or writes`,
      );
      continue;
    }
    try {
      const file = path.join(
        chapterRoot,
        'timings',
        String(options.reciter),
        `${chapter}.json`,
      );
      const words = await loadCanonicalWords(chapter, root, {
        refresh: options.refreshWords,
        fetchImpl,
        pause,
      });
      if (fs.existsSync(file) && !options.force) {
        const existing = JSON.parse(fs.readFileSync(file, 'utf8'));
        // Validate old data using the same path, without inventing a source URL.
        const checked = normalizeTiming(
          {
            audio_url: 'existing-unverified',
            verse_timings: Object.entries(existing).map(([verse_key, t]) => ({
              verse_key,
              timestamp_from: t.from,
              timestamp_to: t.to,
              segments: t.words,
            })),
          },
          chapter,
          words,
        );
        result.issues.push(
          ...checked.issues.map((issue) => ({ chapter, ...issue })),
        );
        if (options.strict && checked.issues.length)
          throw Error(
            `Existing data has ${checked.issues.length} timing issues; use --force after review`,
          );
        result.skipped.push(chapter);
        log(
          `[${chapter}] existing timing verified structurally; ${checked.issues.length} issues (use --force to refresh provenance)`,
        );
        continue;
      }
      const data = await requestJson(url, { fetchImpl, pause });
      const audio =
        data.audio_files?.find((a) => a.chapter_id === chapter) ??
        data.audio_files?.[0];
      if (audio?.chapter_id !== undefined && audio.chapter_id !== chapter)
        throw Error('Provider returned the wrong chapter');
      const { timings, issues } = normalizeTiming(audio, chapter, words);
      result.issues.push(...issues.map((issue) => ({ chapter, ...issue })));
      if (options.strict && issues.length) {
        atomicJson(
          path.join(
            chapterRoot,
            'timing-sources',
            String(options.reciter),
            chapter + '.rejected.json',
          ),
          {
            reciter: options.reciter,
            chapter,
            endpoint: url,
            fetchedAt: new Date().toISOString(),
            audioUrl: audio.audio_url,
            rejected: true,
            issues,
            response: data,
          },
        );
        throw Error(
          `Rejected ${issues.length} timing issues; existing timing kept; raw response saved as ${chapter}.rejected.json`,
        );
      }
      // Save provider response and source identity for independent review.
      atomicJson(
        path.join(
          chapterRoot,
          'timing-sources',
          String(options.reciter),
          `${chapter}.json`,
        ),
        {
          reciter: options.reciter,
          chapter,
          endpoint: url,
          fetchedAt: new Date().toISOString(),
          audioUrl: audio.audio_url,
          timingSha256: createHash('sha256')
            .update(JSON.stringify(timings, null, 2) + '\n')
            .digest('hex'),
          issues,
          response: data,
        },
      );
      atomicJson(file, timings);
      result.downloaded.push(chapter);
      log(
        `[${chapter}] saved ${Object.keys(timings).length} verses; ${issues.length} issues`,
      );
    } catch (error) {
      result.failed.push({ chapter, error: error.message });
      log(`[${chapter}] FAILED: ${error.message}`);
    }
    await pause(150);
  }
  return result;
}
