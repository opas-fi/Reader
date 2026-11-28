# v0.4.0 — pre-production beta

This is the current application version, recorded consistently in package.json and package-lock.json. It is suitable for beta evaluation. Production acceptance is not yet complete.

Why this name: the user selected the more conservative pre-1.0 milestone **0.4**. Package metadata uses its three-part form **0.4.0**. The release remains a pre-production beta; a minor number does not certify production acceptance. The first stable release can be 1.0.0 after its acceptance gates are complete.

Historical directories named V0.99 and V1.0 are preserved source-backup names, not published release claims. They are not renamed or rewritten. No production-ready V1.1 release has been made.

## Current remediation status — 2026-11-21

R11 passed 194/194 production-browser cases, 599 unit tests and a real 24-chapter cache/heap profile, with source fingerprints matched. R12 now has 604 passing unit tests / strict 100% coverage, zero-warning lint across 201 files, strict app/test/build type checks, native gate probes and a passing build. Its changed 198-case browser candidate is pending execution. These checks do not close Safari/audio, actual screen-reader, Firefox manual-layout, hosting or owner release gates. See the [current todo board](../../planning/todos/README.md) and [R12 record](dev/R12-VERIFICATION.md).

## Verified baseline — 2026-11-15

- Full browser run: **88/88 passed**, no skips/flakes, starting 14:18:19 UTC. Saved evidence: workspace/quran-reader-artifacts/reports/user-browser-run-2026-11-15-88-green.json.
- Application tests: **336 tests in 51 files**, strict 100% coverage across 56 runtime modules; statements 1382, branches 1068, functions 403, lines 1170. Production build passes.
- All 342 current translation files validate, and the loader binds text by explicit verse number.
- The current documentation/version/example-copy update changes no reader runtime logic.

Still required for stable production sign-off: real Safari/iPhone and desktop audio acceptance, visual approval on the intended devices, and deployed HTTPS/data/media acceptance when hosting exists. Chromium iPhone emulation and mocked media are useful regression checks but do not close these gates. No deployment host has been supplied.

See [developer checks](dev/TEST-COMMANDS.md), [production acceptance](dev/PRODUCTION-READINESS.md), [user guide](user/README.md) and [learning proposal](dev/CONTEXT-LEARNING.md).

## v0.4.0 preview and backup milestone

Before the V0.4 backup, the verse-actions preview was expanded from two pilot Surahs to all 114 Surahs, every verse, and both reciters (12,472 reciter-verse records). Only the selected Surah is rendered at a time. Main reader runtime logic is unchanged. The backup includes app source/tests/docs/public data/audio and separately verified optional-tool/example sources; generated results, dependencies and builds are excluded.

The refreshed V0.4 snapshot also includes the original audio-review workbench and an enhanced action preview with an explicit verse selector, live playback clock and timed/grouped word highlights. At the earlier word-highlighting refresh, the previous V0.4 directory was absent, so no archive move was performed then. Existing ZIP archives were left untouched. These are debug/example improvements, not changes to main-reader timing data or playback logic.

The latest example-only correction gives preview select controls/options explicit dark text on white backgrounds, fixing the invisible closed selection reported in the screenshot. The V0.4 backup is refreshed after preview checks. Main-reader runtime remains unchanged.

## Front-page translated-name update

All 114 Finnish names now come from the supplied introduction titles. Front-page translated names, Continue reading and search follow the primary translation (Finnish/Legacy or English), independently of UI labels. Current application verification: 340 tests / 52 files, strict 100% across 57 runtime modules (1386 statements, 1074 branches, 405 functions, 1173 lines), source check and build pass. The prior 88/88 browser baseline remains historical; updated scope is 90 cases, with the naming cases pending user execution.


## Inline reflection / reviewer verification — 2026-11-17

343 application tests passed across 53 files; strict statements/branches/functions/lines coverage is 100% across 57 runtime files. Production build and standalone reviewer checks pass. Real local-library checks cover all 30 verses of Surahs 112–114 for both reciters. Individual reflections now expand inline, global reflections hide their actions, and footer Here is removed. Reviewer has sticky continuous/follow controls and opt-in next-two native preload; main-app preloading is not enabled. Browser launch here failed with spawn EPERM, so updated browser tests and real-device listening remain pending.


## Preload and toggle verification — 2026-11-17

348 application tests passed across 54 files; strict coverage is 100% across 58 runtime files (1449 statements, 1123 branches, 420 functions, 1196 lines). Production build passes. Both standalone DOM suites pass including two-verse preload sources/lifecycle and preview follow-scroll/continuous checks. Saved user browser failures were obsolete expectations for hidden global-reflection actions and removed Here; those tests are updated. The attempted full browser launch here returned spawn EPERM; the updated browser suite and audible buffering acceptance remain pending. Source version remains 0.4.0.


## V0.41 source snapshot — 2026-11-17

User reports the updated browser tests pass. Local-source and preload verification: 17 focused tests pass, including all 30 verses of Surahs 112–114 across both reciters, plus preloading real local files through the source resolver. Build passes. App continuous playback requests up to two upcoming exact-source MP3s; native buffering remains browser controlled. Backup label V0.41 is a snapshot name; package version remains 0.4.0.


## Direct chapter-source prototype — 2026-11-17

Delivered only in audio-review.html and verse-actions-preview.html. New npm run test:chapter-review passes exact source-array checks for 228 chapter documents / 12,472 verse entries and DOM playback tests for both pages; existing reviewer/preview checks and production build pass. 122 source entries are structurally unsafe: 40 withheld playback ranges and 82 disabled word-highlighting entries. These are validation findings, not audible failure counts. Provider duration rounding is retained and checked against actual loaded media duration. Waveform-transfer candidates are inactive. Full original metadata copied and hash verified under archive/chapter-metadata-direct-review-2026-11-17 (456 files); current public copies retained for dependencies. Main reader playback/public timing data remain unchanged. User listening and intended-device acceptance of both pages are required before app adapter development.


## AR-FI colour palette — 2026-11-20

Forest green (the preceding reader palette) is the default; Classic light green remains selectable with softened header/footer backgrounds. Choices are saved across Home/Chapter/Page. Independent light/dark and background preferences are retained. All 353 unit tests across 55 files pass with strict 100% coverage (60 modules: 1467 statements, 1125 branches, 428 functions, 1209 lines), build passes, and 12,472 published verse/audio pairs revalidate unchanged. New palette browser test could not start here (spawn EPERM); browser/visual approval pending. Audio prototype acceptance and app audio adapter integration remain pending; no playback change is part of this palette update.
