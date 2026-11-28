> Current app version: **v0.4.0** (pre-production beta). [Release status](../RELEASE-STATUS.md) contains the current verification/acceptance state; older dated results below remain historical.

> Maintained copy, updated for the V1.0 cleanup. Optional reviewer/debug tools now live in ../../workspace/quran-reader-tools relative to the app; generated reports are outside the app. See [workspace layout](WORKSPACE.md) and [current checks](TEST-COMMANDS.md). Historical verification counts below describe their named revision.

# Download paired MP3 word timings

Storage decision: retain untouched API JSON as an archive **and** generate compact app JSON. These are the individual-verse MP3 recordings and matching relative timings that passed the standalone listening check for the reported passages. Full-Quran listening acceptance remains separate.

## Run the download

No new packages are needed. Use the project's current Node version (Node 24).

```powershell
Set-Location D:\Holy-Reader\quran-reader
node scripts/download-ayah-timings.js --reciters 7,3 --from 1 --to 114 --delay-ms 2000
```

Reciter 7 is Mishari Alafasy; reciter 3 is Abdur Rahman as Sudais. This is a **metadata-only** download: MP3 URLs are retained, but no audio files or FLAC files are downloaded. It does not change either reader's playback or the existing review page yet.

The downloader completes each chapter for both reciters before moving to the next. It logs `FIRST FIVE SURAHS READY...` after chapter 5. At that point, review-page integration can proceed while the rest downloads. Leave the downloader running; do not run two instances against the same output directory.

If you prefer a separate first-five batch:

```powershell
node scripts/download-ayah-timings.js --reciters 7,3 --from 1 --to 5 --delay-ms 2000
node scripts/download-ayah-timings.js --reciters 7,3 --from 6 --to 114 --delay-ms 2000
```

Press Ctrl+C to stop. Run the same command again to resume. Saved pages are checked against their endpoint and SHA-256 receipt, then reused. Completed chapter files are regenerated from those pages without another request. `progress.json` describes the current run; completed compact chapter files remain available from previous runs.

## Server load and failures

One request runs at a time, with a two-second delay before every request. The API returns up to 50 verses per page. HTTP 429, server errors and connection failures retry up to four times after the first attempt, with exponential backoff and respect for `Retry-After`. Other HTTP errors stop immediately. Requests have a 45-second timeout. Failure exits nonzero; already verified pages remain resumable.

Increase the delay if needed with `--delay-ms 5000`. To deliberately fetch a fresh copy, use `--refresh` and a narrow chapter range. A damaged cache receipt stops the script rather than silently trusting the file; `--refresh` re-fetches the selected range. Keep a separate copy before refreshing if you want historical snapshots.

With the current chapter counts, both reciters require about 380 requests (36 for the first five Surahs). Two-second pacing adds about 13 minutes for the full run, plus transfer time and any retries.

## Output

Default destination: `D:\Holy-Reader\ayah-timing-data`, outside the app's public directory and build output.

```text
ayah-timing-data/
  raw/7/1/page-1.json                 untouched response body
  raw/7/1/page-1.json.receipt.json    endpoint, fetch time, SHA-256
  raw/3/1/...
  compact/7/1.json                   one complete Surah for one reciter
  compact/3/1.json
  progress.json
```

Override with `--output D:\Holy-Reader\another-timing-directory`. Relative output paths resolve from the app directory, regardless of the shell's working directory.

## Review the structure

Compare [raw 7 / 60:13](examples/ayah-timings/raw-7-60-13.json) and [compact 7 / 60:13](examples/ayah-timings/compact-7-60-13.json). These examples use the accepted standalone source. The compact example contains a single verse; the downloader's chapter document additionally includes `verseCount`, `issues`, and a `sources` list containing each raw page's endpoint and SHA-256.

The compact chapter format has:

- `schemaVersion`, `kind`, reciter/chapter IDs, time unit and segment field names.
- `sources`: raw page URLs and hashes linking back to the archive.
- `verses`: verse key, absolute MP3 URL, provider segments, Arabic word positions/text and any review flags.
- `issues`: a summary of verses requiring inspection.

Each segment keeps all four provider values (the first two position fields remain neutral provider values until the review adapter handles grouped words): `[providerPosition0, providerPosition1, startMs, endMs]`. Numeric strings are converted to numbers. Timings remain relative to the individual verse MP3. No offsets, duration estimates, spoken-word aliases or timestamp corrections are applied. Do not combine these timings with the old full-chapter MP3 files.

Unknown spoken positions, missing timings, invalid intervals, overlaps and incomplete written-word coverage are flagged. They are not silently repaired. For example, 37:130's spoken/written grouping can legitimately require a display alias; the download preserves it for the reader to handle explicitly. `READY` means the expected verses and all API pages have arrived, not that every flag has been resolved or that audible alignment is proven. Do not treat flagged verse data as automatically safe for word highlighting.

Original responses retain the omitted IDs, translations, layout metadata and other provider fields for future transformations without a new download. The compact structure is versioned so it can evolve independently.

## Check the script

```powershell
node --test --test-isolation=none scripts/lib/check-ayah-timing-download.mjs
node scripts/download-ayah-timings.js --to 5 --dry-run
```

Checks cover argument validation, numeric normalization, flagged malformed data, both reciters, pagination, exact raw preservation, hashes, resumability, incomplete chapter handling, pacing and rate-limit retry. `--dry-run` makes no network requests or filesystem changes.

Live smoke check: chapter 1 downloaded for both reciters. Alafasy has no structural flags; Sudais 1:1 and 1:7 have position gaps suggesting grouped-word segments (for example `[1,4,740,3082]`). The archive and compact JSON preserve those tuples; the future review adapter must inspect their range semantics rather than inventing separate word times. Successful download is not a claim of per-word coverage.

Current status: both reciters have all 114 Surahs / 6,236 verses downloaded. The user accepted Surahs 37 and 60 in review and approved main-app migration, now implemented in both readers. See [migration notes and validation gates](AYAH-PLAYBACK-MIGRATION.md). v0.97 and the fresh verified v0.98 checkpoint are retained. FLAC is not part of this pipeline. See [new-reciter onboarding](ADD-RECITER-AYAH-MP3.md).

API reference: [Quran Foundation — verses by chapter](https://api-docs.quran.com/docs/content_apis_versioned/4.0.0/verses-by-chapter-number/).
