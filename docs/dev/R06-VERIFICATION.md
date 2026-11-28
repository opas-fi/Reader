> Current status: **Done** for R06. The user’s full production-browser run passed this item’s cases (12 preference/recovery; 16 verse-action cases including six R06 localized cases). Overall run: 170 passed / six unrelated R17/R08 failures, so this is not overall release acceptance. Evidence: workspace/quran-reader-artifacts/reports/r08-browser-170-pass-6-fail/report.json; source identity: r08-verification.json. Earlier pending notes below are historical.

# R06 — Page verse playback actions

20 November 2026. Status: verification pending browser acceptance.

Page verse actions previously omitted the playing prop, so the action retained Play even when its verse was playing. AyahPlayback now publishes its requested targetVerse with each state notification. PageReader derives the action from playing plus exact target identity. This remains valid during Basmala even when word-position notifications are empty. Selecting another verse does not inherit Pause; paused, ended and reciter-reset playback shows Play. No media clocks, timestamps, source selection or playlist semantics changed.

Four new component regressions failed before the implementation with Play instead of Pause. They cover EN/FI/AR, single playback, pause/resume, footer continuous advance, selection changes, reciter change and a separate Basmala-to-main transition with empty word-position updates. Focused suite: 14 passed. Red and focused evidence: workspace/quran-reader-artifacts/reports/r06-before.json and r06-focused.json. Production build passes.

Three localized browser tests, run in both existing browser projects, check Basmala, pause/resume, selection identity, handoff and single-verse ending. Test discovery passes: 30 focused cases including the revised R18 frame suite. Browser execution is pending; discovery does not establish playback acceptance.

R18 trace: one of eight cases timed out at 30 seconds while progressing through its eighth viewport; seven passed. The exact viewport assertions now run as separate phone, rotation and tablet groups under the original timeout. No assertions, browser dimensions or coverage thresholds were removed. The Firefox-specific manual report remains open; the user confirms Chrome and Edge inspector behavior is correct.

Run from the app directory:

```powershell
npm run test:e2e -- --workers=1 --grep "Mobile reader frame|Page verse playback state"
npm run verify:release
```

Full verification: **570 tests across 65 files passed**, strict **100% coverage** across 64 runtime modules (1643 statements, 1300 branches, 489 functions, 1325 lines). Unit report: `workspace/quran-reader-artifacts/reports/r06-unit.json`. Current source fingerprints: `r06-verification.json` in the same reports directory.
