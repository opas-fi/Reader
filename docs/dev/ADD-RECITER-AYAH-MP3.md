> Current app version: **v0.4.0** (pre-production beta). [Release status](../RELEASE-STATUS.md) contains the current verification/acceptance state; older dated results below remain historical.

> Maintained copy, updated for the V1.0 cleanup. Optional reviewer/debug tools now live in ../../workspace/quran-reader-tools relative to the app; generated reports are outside the app. See [workspace layout](WORKSPACE.md) and [current checks](TEST-COMMANDS.md). Historical verification counts below describe their named revision.

# Add a reciter using paired verse MP3 timings

Use this workflow for new playback integration. The old chapter-recording/FLAC procedure in Todo 13 is historical and must not supply audio for the new relative verse timings.

## 1. Find the ayah-recitation ID

```powershell
Set-Location D:\Holy-Reader\quran-reader
$recitations = Invoke-RestMethod 'https://api.qurancdn.com/api/v4/resources/recitations?language=en'
$recitations.recitations | Format-Table id, reciter_name, style
```

Choose the intended reciter **and recording/style** from this ayah catalog. Do not assume a chapter-reciter catalog ID identifies the same recording. Existing accepted IDs are 7 (Alafasy) and 3 (Sudais). Before adding another, inspect one verse response:

```powershell
$newReciterId = 4 # Example only: replace with the verified ayah-catalog ID.
$pilot = Invoke-RestMethod "https://api.qurancdn.com/api/v4/verses/by_key/1:1?audio=$newReciterId&words=true&word_fields=text_uthmani"
$pilot.verse.audio | ConvertTo-Json -Depth 8
```

Check for a verse MP3 URL and four-value relative timing segments. A familiar reciter name does not establish an identical performance.

## 2. Register support in the download/review tools

**Current limitation:** the tools intentionally support IDs 7 and 3 only. A new ID is not discovered automatically. Before running its download, make these small registration changes:

1. `quran-reader/scripts/lib/ayah-timing-download.js`: extend the allowed reciter-ID validation in `parseArgs` and its error message. The default `[7,3]` can stay unchanged when the new ID is supplied explicitly with `--reciters`.
2. `quran-reader/scripts/lib/ayah-review.js`: add the ID to the reciter list in `loadReview`.
3. `quran-reader/scripts/templates/ayah-review.html`: add a named option to the `reciter` selector.
   For local verse downloads, also extend the supported-ID validation in `scripts/lib/ayah-audio.js`.
4. Add a download/review test using the registered ID. If more reciters are added regularly, consolidate these registrations into one ayah-reciter catalog rather than maintaining multiple lists.
5. Register the verified verse-reciter folder in `src/utils/resourceContracts.ts` (`providers`), and test exact URLs for both a correct and incorrect verse/reciter. The runtime rejects unconfigured reciters and mismatched filenames even when the host is `verses.quran.com`. See [resource contracts](RESOURCE-CONTRACTS.md).

For the migrated app, also extend the reciter list in `ayah-audio-manifest.ts` and the expected catalog size in `scripts/prepare-ayah-playback.js` (currently 2 × 114). Register the UI entry in `src/types/index.ts`, then publish/check the new chapter documents. The live player uses that entry's ID/name and the metadata MP3 URL after verifying it matches the registered verse provider and requested verse; it does not use the retained legacy chapter CDN fields for verse playback.

The old `RECITERS` chapter URL fields alone do not register a verse source. Keep all registrations and associated tests consistent before adding the reciter to a release.

## 3. Download a pilot, then regenerate the review page

After registration:

```powershell
node scripts/download-ayah-timings.js --reciters $newReciterId --from 1 --to 5 --delay-ms 2000
npm run review:audio:ayah
Start-Process .\..\workspace\quran-reader-artifacts\reports\ayah-audio-review.html
```

The new reciter appears in the review selector. The generator includes every complete, registered reciter/Surah file currently in `D:\Holy-Reader\ayah-timing-data`; it does not download anything. Run it again whenever more chapters finish or a verified source is refreshed. `../workspace/quran-reader-artifacts/reports/audio-review.html` and `ayah-audio-review.html` are identical outputs; retired generators are archived.

Preserve raw API JSON and receipts; compact chapter JSON is derived from them. Do not pretty-print or edit files in `raw/`: hashes protect exact response bytes. Make a separate copy for inspection. Generation verifies the raw hashes and compares compact records against the source.

The timing downloader saves MP3 URLs but **does not download audio**. Use the separate `download:audio:ayah` command for exact verse MP3s and source/hash receipts; see [local verse audio](VERSE-AUDIO-DOWNLOAD.md). Rebuild the review page to prefer verified local files. Do not use `download-audio-range.js`'s chapter MP3s with these timestamps; the chapter downloader is not interchangeable.

## 4. Listen and save evidence

Check direct starts, first/middle/final words, switching verses during playback and continuous playback. Include grouped-word segments and Surahs 37/60 if they are part of the intended pilot. For an initial five-Surah pilot, inspect the first and last verse of every Surah plus several longer/interior verses. Full-catalog acceptance is a separate scope.

Grouped ranges highlight all their written words together; no individual timestamps are invented. Missing or unmappable word ranges remain visible as warnings. Save each listening result and export the JSON before regenerating/moving the page. Import previous exports to resume. Results are tied to the compact source hash.

```powershell
node --test --test-isolation=none scripts/lib/check-ayah-timing-download.mjs
npm run test:ayah-review
npm run test:e2e:ayah-review
```

The browser command regenerates the page. Automated tests establish structure and control behavior; listening establishes audible alignment for the tested recording/verses.

## 5. Expand the download and rebuild

```powershell
node scripts/download-ayah-timings.js --reciters $newReciterId --from 6 --to 114 --delay-ms 2000
npm run review:audio:ayah
```

Rerunning a download resumes verified cached pages. Rebuilding includes all newly completed chapters; it does not clear previously exported listening evidence.

## 6. Add to the app after review acceptance

Use an explicit ayah-reciter identity and the **same verse MP3/relative-timing pair** used in review. Test Chapter and Page modes, play-from-selected-verse, pause/resume, next/previous, continuous playback, cancellation during source loading, Basmala handling, word highlighting and mobile follow-scroll. Ensure no full-chapter recording or FLAC fallback is selected with relative verse timings. Run the full application coverage/build/browser gates before release.

Current status (2026-11-15): both existing reciters have all 114 Surahs / 6,236 verses downloaded. The user accepted Surahs 37 and 60 in the review workbench and approved migration, now implemented in Chapter and Page modes. The new main-app browser/listening acceptance is pending; no broad audible acceptance beyond reviewed passages is implied. See [migration architecture and checks](AYAH-PLAYBACK-MIGRATION.md).

Related: [download/storage guide](AYAH-TIMING-DOWNLOAD.md), [review guide](AUDIO-REVIEW.md), [API chapter/ayah recording distinction](https://api-docs.quran.com/docs/content_apis_versioned/4.0.0/verses-by-chapter-number/).
