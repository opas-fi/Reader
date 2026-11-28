# N02 — resume reading position and mode

Status: implementation complete; local verification passed; browser acceptance pending. N01 was accepted: 630 unit and 218 browser cases passed, with no browser skips/flakes; all N01 source hashes matched before N02 edits. Accepted reports/receipt are preserved outside the app as n01-user-630-passed.json, n01-browser-218-passed.json and n01-verified-release.json.

## Resume contract

The readingPosition preference is a versioned record containing schemaVersion: 1, mode (chapter/page), chapter, verse and the canonical containing page. Validate chapter/verse bounds and page membership on read. Ignore malformed JSON, unsupported schema/mode, invalid numbers and mismatched pages. Home falls back to the validated legacy lastChapterId when no valid new record exists. Continue uses the record's mode and exact verse anchor; the separate Page entry remains a start-at-page-one link.

Save only after valid content is readable. Save deliberate selection/route changes and verse-boundary playback progress; identical records do not write again. Explicit Page selection keeps precedence over playback while its tools are open, matching N01's navigation policy. With no explicit selection, Page follows the playback verse. Word ticks are not a dependency. Keep lastChapterId as a legacy fallback, updating only when the chapter changes.

Manual wheel, touch, pointer/scrollbar and scrolling-key input arms scroll recording. After scrolling settles for 500ms, save the first verse intersecting the actual reading viewport. Chapter listens to its inner content and document scrolling; Page uses its inner paper. Automatic anchor reveal and playback-follow scroll do not arm recording. While audio plays, the audio/selection verse is authoritative and scroll sampling is disabled. Editable-control keys do not arm scrolling. Coalesce repeated scroll events; cancel pending saves on route owner, selection/readiness/playback changes and unmount so old readers cannot overwrite new progress.

The existing preference helper retains progress in memory if persistent storage access or writes fail. That survives in-app navigation, not closing/reloading a browser when persistence is denied. No claim of persistent recovery is made in that condition. No autoplay, source, timing, preload, extra toolbar row or reader viewport change is introduced.

## Tests and verification

Regressions cover exact mode/verse resume; first/last/long-Surah boundaries; malformed records and legacy fallback; all read/write/getter denial paths; duplicate-write counts; loading/null root; manual versus automatic scroll; keyboard/editable inputs; visible/absent targets; selection/route/unmount cancellation; and real Chapter/Page Home/Continue/remount flows without autoplay.

Browser cases add both-mode Home/reload/Continue and all three storage-denied in-session flows on desktop and mobile. Actual browser execution remains required; discovery is not a pass. Before-fix Home regressions failed in n02-before.txt. Reports live under workspace/quran-reader-artifacts/reports.

```powershell
npm run test -- src/test/reading-position.test.ts src/test/reading-progress.test.tsx src/test/reading-resume.test.tsx src/test/reading-resume-flow.test.tsx --maxWorkers=1
npm run verify:release
```

Run from quran-reader. Full release verification retains all previous tests/coverage thresholds and produces a fresh source/build receipt. Remaining manual/Safari/host gates stay open. N03 Page display preferences are separate and not implemented here.

## Final local verification — 22 November 2026

677/677 tests across 81 files pass; all 630 accepted test identities remain with multiplicity and 47 cases were added. Strict coverage remains 100% across all 77 runtime modules: statements 1789/1789, branches 1441/1441, functions 531/531, lines 1422/1422. No coverage thresholds/scope or previous assertions were reduced. Lint, strict types, production build, documentation checks and five docs/identity tests pass.

Twelve new desktop/mobile browser cases are discovered, bringing the full matrix to 230. Actual execution was attempted but blocked by spawn EPERM; no browser pass is claimed. Unit/coverage output: n02-unit-results.json and n02-coverage-run.txt; blocked attempt: n02-browser-attempt.txt. Source/build hashes are recorded in n02-verification.json. Public data, CSS/layout and audio engine/timing/preload code remain unchanged from N01. Run npm run verify:release from the app for fresh production-browser/source/build acceptance before N03.

## Subsequent browser result and expectation correction

The user passed 677 unit / 228 of 230 browser cases, including all 12 new N02 cases. Only two adapted Continue tests failed because their old exact destination omitted the now-intended ?verse=1 anchor. Updated both link and reload URL assertions to preserve the exact chapter/verse contract. Reports and both failure traces/screenshots are archived as n02-browser-228-pass-2-fail. Fresh browser verification is required; this partial run is not a full pass. N03 proceeds at the user’s request.
