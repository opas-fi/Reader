# R02 — Chapter catalog recovery

20 November 2026. **Done:** implementation, unit coverage and build pass. The user’s follow-up browser run passed all 12 related checks across desktop/mobile, with no skips, failures or flakes. Source hashes matched the R03 verification snapshot before R04 edits. Package version remains 0.4.0.

Follow-up: the user's eight-case recovery run had six passes and two failures, both at the final R02 playback label assertion. The test incorrectly expected `Pause`; the app correctly rendered its established English label `Pause audio`. Corrected the exact expectation to `Pause audio`; all earlier assertions (same route/verse, restored settings, selected MP3) had passed in both projects. This corrects a test mistake, not an application behavior contract, and retains the exact accessible-label assertion. The original report is preserved as `workspace/quran-reader-artifacts/reports/r02-2026-11-20/browser-user-label-failure.json`. The subsequent 12/12 run passed, closing this gap. Evidence: `workspace/quran-reader-artifacts/reports/r02-2026-11-20/browser-user-passed.json`.

## Behavior

Chapter mode now handles chapter-catalog loading and failure explicitly. When chapter details are unavailable, a compact header keeps the chapter-list link available. Loading uses the existing localized status; failure shows neutral localized Retry, with no HTTP codes or technical error text. Already-loaded verse text remains readable.

Catalog and verse failures share one Retry that updates the existing resource revision. Failed requests are fetched again; healthy cached content is retained. The full header, settings, audio element and footer return for the current route and selected verse without reloading the tab. A catalog response arriving after navigation is applied to the current chapter, not the previous one. Pending-request deduplication is preserved. Page mode is unchanged. Audio source selection, timestamps, Basmala and playback logic are unchanged.

## Regression evidence

Before the fix, three new cases failed: no header navigation during catalog failure, no Retry after a catalog failure, and no loading status while the catalog stayed pending. The healthy Home-to-Chapter cache case already passed.

Eight new unit/component cases now pass in `src/test/chapter-catalog-recovery.test.tsx`: recovery preserves requested verse and restores settings/player, repeated failure still allows Home navigation, navigation during loading follows the new chapter, healthy Home navigation reuses the catalog, localized recovery in EN/FI/AR, and one Retry recovers simultaneous catalog/verse failures. Existing Page catalog retry and the prior failure/playback suites remain intact.

Focused Chapter/catalog/reliability run: 31 passed before adding the four localization/combined-failure cases. Final focused catalog run: 8/8 passed. Full strict suite: **372 tests across 56 files**, **100% coverage** across 60 runtime modules: statements 1497/1497, branches 1137/1137, functions 434/434, lines 1232/1232. Production TypeScript/Vite build passes. No existing assertions, coverage scope or thresholds were weakened, and no tests were removed/skipped.

```powershell
npm run test:coverage:100 -- --reporter=dot
npm run build
```

## Browser acceptance completed

Two new scenarios run in desktop and mobile projects (four new cases): catalog Retry restores selected verse/settings/player on the same route; navigation during a pending catalog load keeps the new chapter. All four are discovered by Playwright. The local attempt stopped at `spawn EPERM`; the user subsequently passed both scenarios in both projects in the saved 12-case run.

Run these along with the related Page retry and already-passing R01 regressions:

```powershell
npm run test:e2e -- --workers=1 --grep "Chapter catalog|Page Retry|stalled audio metadata"
```

The first new scenario uses mocked media to verify controller/UI recovery. It does not certify audible playback, Safari behavior or actual buffering. Full production-browser/device/hosting release gates remain separate. R03 also passed in that run; R04 follows.

R01 was closed after inspecting the user's saved results: desktop/mobile 2/2 passed, no skips/failures/flakes, and the R01 source/test hashes matched before R02 edits. Its report was preserved before another browser invocation could overwrite the default report; see [R01 verification](R01-VERIFICATION.md).

R02 source fingerprints and the coverage summary are recorded in `workspace/quran-reader-artifacts/reports/r02-2026-11-20/verification.json`. The pre-R01 backup remains untouched in `D:/Holy-Reader/zip/V02`.
