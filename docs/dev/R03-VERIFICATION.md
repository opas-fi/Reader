# R03 — retry unusable Page content

20 November 2026. **Done:** implementation, focused/full unit coverage, build and data checks pass. The user’s browser run started at 11:58:11 UTC on 20 November 2026 and passed all 12 related cases, with no skips, failures, flakes or report errors. Source hashes matched before R04 edits. Both R02’s corrected assertion and R03’s desktop/mobile cases passed. Evidence: `workspace/quran-reader-artifacts/reports/r03-2026-11-20/browser-user-passed.json`.

## Change

Page mode now uses `loadPageContentRows` to index dependencies by explicit verse number and require every verse needed for the current page. It rejects malformed containers, empty arrays, null rows, invalid/duplicate numbers, unusable Arabic or verse identity, and blank/non-string selected translations. Reordered valid records are accepted and rendered in canonical page order.

When content is unusable, only that URL is evicted from the shared JSON cache. Explicit Retry therefore fetches corrected server content rather than reading the same invalid HTTP-200 response again. Healthy verse/word resources and other Surahs' translations remain cached. An invalid embedded English translation evicts its verse file. The page, selected language and existing neutral Retry behavior are preserved; no other language is substituted. This is Page-required validation; broader catalog/word/reflection/audio contracts remain R04.

No timing metadata, audio source selection or playback controller changed. Public assets remain unchanged. The pre-R01 backup in `D:/Holy-Reader/zip/V02` remains untouched.

## Tests and evidence

All 11 initial new recovery cases failed before the fix: incomplete/duplicate/wrong-container content could remain cached indefinitely; blank or wrong-typed content could be accepted. After the fix, 18 new component cases pass, including null/invalid-number rows, corrected reordered entries, embedded English recovery, cache reuse across display toggles and selective invalidation on multi-Surah page 604.

Full suite: **390 tests / 57 files**, strict **100%** coverage across **61 runtime modules**: 1514 statements, 1156 branches, 437 functions and 1247 lines. All existing tests, coverage scope and thresholds retained. Production build passes. Page/Juz source check, all 228 audio metadata files / 12,472 verse pairs, and 114 Finnish chapter names verify successfully.

```powershell
npm run test:coverage:100 -- --reporter=dot
npm run build
npm run metadata:pages:check
npm run check:audio:ayah
npm run check:chapter-names:fi
```

R02 follow-up: the user's prior browser run had six passes and two failures caused solely by the new test's incorrect exact label `Pause` instead of the existing `Pause audio`. The corrected assertion retains exact matching and the same runtime behavior. Original results are preserved in the R02 evidence directory. The follow-up 12/12 run passed.

## Browser command to run now

```powershell
npm run test:e2e -- --workers=1 --grep "Chapter catalog|Page content Retry|Page Retry|stalled audio metadata"
```

This discovers **12 cases** across desktop/mobile: corrected R02 recovery/settings/playback and pending-navigation cases, R03 incomplete-Finnish and missing-verse cases, prior Page catalog retry, and R01 stalled audio readiness. R03 checks refetch corrected bytes, retain language/route, preserve healthy cache and restore canonical content. The full browser suite now contains 102 cases; the final candidate still needs `npm run verify:release` and the separate device/listening/hosting gates.

Fingerprints, coverage and command outcomes: `workspace/quran-reader-artifacts/reports/r03-2026-11-20/verification.json`. R04 is the next implementation item; this item’s browser acceptance is complete.
