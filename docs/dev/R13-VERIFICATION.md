# R13 reader orchestration and CSS verification

Status: verification in progress. Browser acceptance requires a fresh run.

The audio component now delegates foreground-player lifetime to useAyahController. Notifications use callbacks from the latest committed render; a suspended render cannot replace a live player's callbacks. Chapter selection, requested-verse validation and playback ownership live in useChapterPlayback. The controlled ChapterSettingsSheet retains the existing DOM, preference ownership, modal focus and dismissal behavior.

Removed 28 overridden header media-rule lines. The new Reader cascade browser cases restore those exact rules last, then compare geometry and screenshots with/without them on the same candidate. They cover EN/FI/AR, both palettes and 390/820/1280 widths, plus settings sheets. This is a reproducible cascade comparison, not a claim that an old application build was visually executed.

The foreground playback engine, source selection, word timing and preloader are unchanged. New component regressions cover suspended commits, callback replacement, lifecycle disposal, reciter/range changes, stale chapter notifications, selected-verse commands and mobile-sheet actions/focus.

During verification a new test initially reused chapter-playback.test.tsx. The six original tests were restored byte-for-byte (SHA256 4e94e1884c6c82ebfea49d211c7e582ec813a3d09e4a9a0414c1e9a40b0f6660); the two new tests live in chapter-playback-owner.test.tsx. Compare the final report with R12 to prove all previous cases remain.

R12's user run passed 196/198 browser cases. Both failures expected literal Pause instead of the established English Pause audio label. The test now uses en.chapter.pause and retains the playing-class assertion. Archived evidence is in workspace/quran-reader-artifacts/reports/r12-browser-196-pass-2-fail.

Run from D:\Holy-Reader\quran-reader:

```powershell
npm run verify:release
```

Focused browser diagnosis:

```powershell
npm run test:e2e -- --workers=1 --grep "Reader cascade|ownership"
```

The current full browser suite has 210 cases. Browser discovery is not execution. Real Safari/audio, screen-reader, Firefox manual layout and hosted acceptance remain separate. Next implementation item: R14 documentation/release consolidation.

Full-run stabilization: initial coverage run had three 15-second timeouts in broad accessibility queries on large Surahs. Queries now target the owning header/footer without changing assertions or limits. A subsequent run passed 610/611; the invalid-link Play source check passed all 17 file cases in isolation, and now awaits async React act before checking source assignment. Failed reports are retained as r13-unit-before-scoped-queries.json and r13-unit-before-seek-check.json. Final run below determines acceptance.

Final local verification: 611/611 tests across 75 files; 100% statements (1702), branches (1337), functions (515) and lines (1372), across 75 runtime modules. All 604 prior cases are retained with multiplicity; seven added. Strict types, zero-warning lint, production build and native tooling probes pass. Playback engine/timing utility and restored original six-test file match R12 hashes. Evidence: r13-unit.json and r13-verification.json with current source fingerprints. Browser discovery confirms 210 cases; execution remains pending.

R13 readiness follow-up: user release verification stopped at 610/611 unit tests (invalid-link 999, missing first audio source); report retained as r13-user-610-pass-1-fail.json. The previous async-act change did not reliably resolve the failure. A deterministic controller regression now reproduces an imperative Play command during the commit that changes the verse range from empty to ready. With passive controller installation the command uses the empty range and no source is assigned. Install/dispose the controller in a layout effect, after committed callback publication and before ready controls can be used. The regression failed before and all 21 focused cases pass after. No timeout, coverage threshold, playback engine, source metadata or word timing changes. Lint, strict types and production build pass. Full coverage verification in progress. Evidence r13-ready-race-before.json and r13-ready-race-focused.json.

R13 readiness follow-up final verification: 612/612 tests across 75 files, 100% statements/branches/functions/lines across all 75 runtime modules. All 611 prior cases retained with multiplicity; one deterministic readiness regression added. Lint/strict types/build pass. Reflection Close lookup is scoped to its section, preserving the full Surah fixture and assertions with unchanged timeouts. Evidence: r13-ready-final-unit.json and r13-ready-verification.json (source hashes). Fresh production-browser acceptance remains pending; run npm run verify:release.

Diagnostic note: the one-file coverage probe passed all 17 cases but correctly exited nonzero against the unchanged global 100% threshold because it did not execute the other test files. The final full run above is the coverage acceptance result.

Acceptance recorded 21 November: user full release run passed 612 unit cases and 210 production-browser cases without skips/flakes; all r13-ready-verification.json hashes matched. R12/R13 are Done. Evidence retained as r13-user-612-passed.json and r13-browser-210-passed.json. Subsequent R14 edits require fresh acceptance and do not inherit this pass.
