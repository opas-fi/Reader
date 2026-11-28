# N03 — persistent Page display preferences

Status: implemented; local verification passed; browser acceptance pending. No change to audio timing/source/preload or the reader viewport.

## N02 browser follow-up

The user's run passed 677 unit cases and 228/230 browser cases. The only failures were the desktop/mobile copies of the adapted Continue reading test. Its old assertions required #/chapter/19 and chapter/19 at reload; N02 correctly returns #/chapter/19?verse=1. Update both assertions to that exact anchored destination, retaining chapter/reload checks and every test. This is an expectation migration for intended behavior, not a weaker regex or removal. The 12 new N02 browser cases passed. Reports, both failure traces and screenshots are preserved outside the app under n02-browser-228-pass-2-fail and its JSON report. A fresh browser run remains required; N02 is not marked Done from the partial run.

## Preference contract

- pageDisplayMode: arabic or translation; default arabic.
- pageTranslation: a currently supported translation code from TRANSLATION_LANGUAGES; default fi. Unsupported/removed codes fall back to fi without mislabelling another translation as the old code.
- pageFontLevel: integer 0–6, default 0; requested Page scale is 1 + level/10. Store steps rather than incrementing fractional scales repeatedly. Invalid, fractional and out-of-range saved values use the default.

Preferences initialize through the existing validated/session-safe helpers and persist on actual state changes. Leaving Page mode, changing pages, Home navigation and reload retain them when storage is available. Read/write/getter denial retains changed values in memory for in-app remounts; persistence across a full reload is not promised when storage is denied.

These Page-specific keys do not change Chapter fontLevel or activeTranslations, UI language, reflection language or future Tafsir preferences. Existing desktop fit-to-page may reduce the actual scale below the requested maximum; mobile permits the normal scrolling text. Persist the requested level, not the computed fit scale. Existing default behavior is preserved for installations without Page keys.

## Regression cases

Before-fix remount regression failed in n03-before.txt. New component cases cover saved display/language/size across remount, missing/invalid/removed settings, all three supported translations and correct content language, zoom bounds and page changes, Chapter/reflection independence, and each storage-denied path. Keep existing Page recovery/navigation/audio tests intact.

Browser cases cover EN/FI/AR UI, Page-to-Chapter-to-Page round trips, Home/reload/Continue, independent Chapter preferences, no autoplay and storage read/write/getter denial on desktop and mobile. Discovery is not browser execution. Full source/build acceptance is still required after the N02 test expectation correction.

From quran-reader:

```powershell
npm run test -- src/test/page-preferences.test.tsx src/test/page-reader.test.tsx src/test/page-reader-settings.test.tsx --maxWorkers=1
npm run verify:release
```

No thresholds, retries, test timeouts or existing assertions are reduced. Technical storage diagnostics remain in development/debug Console; no new reader errors are displayed.

## Local suite follow-up

The first full run passed 687/688 cases; the existing N02 flow test asserted persisted progress immediately after its controls appeared. Wait for the same expected saved verse, using the existing waitFor timeout, before changing selection. No assertion, case identity or timeout was removed/weakened and no runtime change was needed. The 13 resume/preferences focused cases then passed; the full strict run was restarted. First-run evidence is n03-first-unit-687-pass-1-fail.json.

## Final local verification — 22 November 2026

688/688 tests across 82 files pass, with all 677 prior test identities retained and 11 new preference cases. Coverage remains 100% across all 77 runtime modules: statements 1800/1800, branches 1441/1441, functions 538/538 and lines 1426/1426. Existing assertions, timeouts, retries and coverage scope/thresholds remain intact; the N02 async check now awaits its expected value. Lint, strict types, production build, documentation checks and five docs/identity tests pass.

Twelve new browser cases bring discovery to 242 total. A production-browser attempt for corrected adapted cases and Page preferences was blocked by spawn EPERM; no fresh browser pass is claimed. Run npm run verify:release for complete production/source/build acceptance. Evidence: n03-unit-results.json, n03-coverage-run.txt, n03-browser-attempt.txt and n03-verification.json outside the app. Public assets, CSS, audio engine/timing/preload and saved-position runtime logic are unchanged from N02; PageReader.tsx is the only runtime change. N04 is next after browser acceptance.

## User acceptance and quiet-restore follow-up

The subsequent user release run passed all 688 unit / 242 browser cases, zero skips/flakes, with verified source/build identity. N02/N03 are Done for that candidate. Reports and receipt are archived with n03-user-688-passed, n03-browser-242-passed and n03-verified-release names. A separately reported unwanted Page action panel is corrected in [the quiet-restore follow-up](PAGE-ANCHOR-PANEL-FIX.md); that changed candidate needs its own fresh browser acceptance.
