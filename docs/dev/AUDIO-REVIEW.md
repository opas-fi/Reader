> Current app version: **v0.4.0** (pre-production beta). [Release status](../RELEASE-STATUS.md) contains the current verification/acceptance state; older dated results below remain historical.

> Maintained copy, updated for the V1.0 cleanup. Optional reviewer/debug tools now live in ../../workspace/quran-reader-tools relative to the app; generated reports are outside the app. See [workspace layout](WORKSPACE.md) and [current checks](TEST-COMMANDS.md). Historical verification counts below describe their named revision.

# Inspect paired verse MP3 and timings

The review page uses downloaded individual-verse MP3 URLs and matching relative timings. The same source strategy is now integrated into both app readers; see [migration status and remaining acceptance checks](AYAH-PLAYBACK-MIGRATION.md). This replaces the chapter-seek/FLAC approach.

```powershell
Set-Location D:\Holy-Reader\quran-reader
npm run review:audio:ayah
Start-Process .\..\workspace\quran-reader-artifacts\reports\audio-review.html
```

The page includes all **currently complete** downloaded chapters, for reciters 7 and 3. Re-run the command as more chapters finish. The first five are already available for both reciters. Generation checks every raw page hash and compares the compact data with the raw source. It never changes the timing archive.

Choose Reciter, Surah and Verse. Selection pauses and loads that verse's MP3. `Play from verse start` starts at zero; native controls provide pause/resume, seek and volume. Optional continuous playback advances only within the selected Surah. At its end playback stops.

The current Arabic verse and audio controls stay at the bottom while the intervals and notes scroll. Interval `Cue` pauses at its recorded start. Multi-word ranges highlight together; words with no supplied timing remain unhighlighted. Written pause signs do not consume spoken positions, and split written names such as 37:130 map their spoken tokens to the same written word. Unmappable ranges disable highlighting and show a warning instead of guessing.

Verified local verse MP3s are now preferred when present at generation time; otherwise the exact provider MP3 is used. See [local download and `currentSrc` checks](VERSE-AUDIO-DOWNLOAD.md). Rebuild after downloading and reopen the HTML. The old whole-Surah MP3 library is not used by this review page.

Save a listening result (`Passed listening`, `Timing issue`, or `Unreviewed`) and a note for each verse/reciter. Results are tied to the compact source hash, so a changed file does not inherit previous acceptance. Local browser storage is convenient, but **Export results** is the portable record; export before moving or regenerating the page. Import restores an exported result file. The page does not write timestamp corrections.

`../workspace/quran-reader-artifacts/reports/ayah-audio-review.html` is an identical copy with a stable separate filename. Both `review:audio` and `review:audio:ayah` generate this new page; retired generators have been archived. The source label beneath the controls shows the actual URL and local/external classification; see [debug instructions](AUDIO-ARCHIVE-AND-DEBUG.md).

## Checks for this new workbench

```powershell
npm run test:ayah-review
npm run test:e2e:ayah-review
```

The first passes model/hash checks and DOM controls with simulated media. The second regenerates the page and runs its isolated Chromium UI test, without requiring Vite. Run it on your machine: this agent environment cannot spawn Playwright's worker (`EPERM`). Neither simulated playback nor structural checks establish audible alignment.

For listening, check the opening, middle and ending of each verse, direct starts versus continuous playback, switching verses while audio plays, and grouped-word intervals. No FLAC or chapter recording fallback is used.

See [download/storage instructions](AYAH-TIMING-DOWNLOAD.md).



## Preserved workbench and action-preview copies

The original timing workbench is also available at [docs/examples/audio-review.html](../examples/audio-review.html) and workspace/examples/audio-review.html. The separate [verse-actions-preview.html](../examples/verse-actions-preview.html) now offers verse selection and word highlighting too, using the same shared timing model and source intervals. Both generators refresh all copies. Only audio-review.html has the full listening-observation/export workflow.


## Playback controls and preload proof of concept — 2026-11-17

The sticky player dock contains Continuous play within Surah, Follow words / scroll (initially on), and Preload next 2 verses (opt-in). Continuous playback stops at the Surah boundary. Follow keeps the active timing row and word visible. Preloading requests only the next two exact-source verse files, preferring verified local files. Requests are released when disabled, on source changes or page exit. Native browser buffering and cache reuse are browser controlled; this does not guarantee gapless playback. The foreground audio element and its clock are preserved. This experiment is only in audio-review.html, pending listening before main-app adoption.


## Two-verse preloading — 2026-11-17

Continuous playback in Chapter and Page modes requests up to two upcoming MP3s within the current reading range. Single-verse Play does not preload unrelated verses. Source resolution uses the same verified-local-first rule as foreground playback. The foreground element, volume and relative word clock remain unchanged. Source changes, stop, failure and unmount release speculative elements; late metadata resolutions cannot resurrect them. Preload failures do not interrupt the current verse. Native preload/cache reuse is controlled by the browser, so this reduces waiting where supported but does not promise gapless playback or complete offline availability.

Both standalone HTML pages now provide Continuous play within Surah, Follow words / scroll, and opt-in Preload next 2 verses in the fixed player dock. Their prefetch pools retain overlap, stop at the Surah boundary, prefer exact local sources and release old requests on changes, disable or page exit. The verse-actions preview keeps its historical reflection dialog; the live app uses inline toggled reflections.


See [repeated-word review and word listening](REPEATED-WORD-REVIEW.md) for the review-only Mishari 2:17 candidate, comparison switch and occurrence playback. Main-app published timings are unchanged. See [data size audit](PUBLIC-DATA-SIZE.md) for the public data breakdown.


## Direct-source POC ready for listening — 2026-11-17

Both HTML pages now provide Playback source: Verse MP3 (the default for comparison) or Chapter MP3 + original metadata. Select the chapter option, then Mishari → Surah 2 → verse 17. Chapter playback uses the exact original MP3 URL and absolute source timestamps, including repeated words 10–12. The waveform-transfer candidate is withdrawn from active generation and preserved only in historical-timing-candidates.json. Sudais has no explicit repeat entries, so none are added. Arabic word/occurrence listening in audio-review uses the chosen recording clock and supplied boundaries. No extra Basmala clip is inserted in chapter mode; it uses only the selected chapter source.

The projection validates all 228 chapter sources / 12,472 reciter-verse entries and preserves every provider segment array exactly. It flags 122 entries as unsafe for playback or highlighting; this is a structural validation count, not a listening failure count. Details: workspace/quran-reader-artifacts/reports/chapter-review-validation.json. Malformed segments remain in raw/projection evidence, but unsafe highlights are disabled. Ambiguous playback ranges are withheld with disabled play controls. No guessed replacements or silent source switches.

Chapter mode streams the original chapter URL; it does not substitute local verse MP3s. It reuses a single chapter element/buffer across verse changes, and disables the next-two-verse preloader. Large chapter files may require more bandwidth; real browser seeking/buffering still needs listening acceptance. Verse mode retains verified local-first individual MP3 playback and next-two preloading.

A full verified metadata archive exists at D:/Holy-Reader/archive/chapter-metadata-direct-review-2026-11-17: 456 files, 29,220,890 bytes, with a SHA-256 manifest. Public originals remain until their consumers are migrated. App playback, published timing data and V0.41 are unchanged.

Run from quran-reader:

```powershell
npm run test:chapter-review
npm run test:ayah-review
npm run test:verse-actions-preview
npm run check:audio:ayah
```

The first command regenerates both pages and checks exact original metadata preservation plus both page UIs. Checks cover repeated highlights, word-boundary stopping, continuous source reuse, selected-verse pinning, canceled stale metadata seeks, source switching, Surah 1 middle-verse starts, 9 and 112–114 boundaries, and withholding unsafe 37/60 sources. Mocked media verifies logic, not audible seek precision or actual network buffering.

User acceptance still required: listen to the repeated phrase in Mishari 2:17 in both pages; check original Sudais behavior without expecting missing repeats to appear; test seek/pause/continuous play and word occurrences on intended devices. If any source is withheld, record it rather than editing its timestamps. App development starts only after the user tests and accepts the pages.
