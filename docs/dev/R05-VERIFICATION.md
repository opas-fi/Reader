> Current status: **Done** for R05. The user’s full production-browser run passed this item’s cases (12 preference/recovery; 16 verse-action cases including six R06 localized cases). Overall run: 170 passed / six unrelated R17/R08 failures, so this is not overall release acceptance. Evidence: workspace/quran-reader-artifacts/reports/r08-browser-170-pass-6-fail/report.json; source identity: r08-verification.json. Earlier pending notes below are historical.

# R05 — storage resilience and render recovery

20 November 2026. **Verification pending:** implementation, focused/full unit suite, strict coverage, build and metadata checks pass. Browser launch here returns `spawn EPERM`. Because this changes startup and preferences across the app, run the full production-browser verification before closing the item. Package version remains 0.4.0.

## Follow-up after the user's full run

Current follow-up: test discovery is now console-only, protecting execution reports from `--list` overwrites. Two reporter-selection regressions pass, and an actual discovery run preserved the JSON report hash. The current combined R05/R17 suite is **561 tests / 64 files, strict 100% coverage**; build passes. R17 also changes introduction CSS, so use the current build for the next browser run (126 cases). See [R17 verification](R17-VERIFICATION.md). The historical counts and unchanged-build statement below describe the earlier mobile-test correction before R17.

The user's production run passed all 556 unit tests and **119/122 browser cases**, with no skips or flakes. The remaining three were the mobile read/write/getter-denial scenarios, all waiting for Close after selecting a reciter. The existing mobile selector intentionally closes the sheet itself. The new test step was wrong; app behavior was correct.

The tests now explicitly require the dialog to disappear after selection, then continue their playback/volume/navigation assertions. Three component regressions verify automatic close, the correct reciter MP3, retained selection when reopening, and manual Close after reopening under all denial modes. No runtime code, styles, data or build bytes changed. The full suite now passes **559 tests**, still strict 100% coverage; build passes. No test assertion was skipped or loosened.

The original browser report, unit results, screenshots, contexts and traces are preserved under `workspace/quran-reader-artifacts/reports/r05-2026-11-20/` (`browser-user-119-passed-3-test-flow-failures.json`, `user-release-unit-556-passed.json`, `failed-browser-evidence/`). Updated unit results: `r05-mobile-followup-unit.json` in the reports directory. The corrected browser cases still need a successful run; the local retry again returned `spawn EPERM`.

## Change

All runtime preference reads/writes now use protected storage access with an in-memory fallback. Denied storage getters, security exceptions and quota failures no longer prevent startup, reading/listening or changes to settings. Failed writes retain the new session choice over older persisted data. Healthy storage reads/removals and cross-tab palette updates remain visible. The session fallback is not persistent across reloads or shared with other tabs.

Saved values are checked before use: supported language/theme/reciter/background/palette/translation/reflection choices, bounded font/recent-chapter numbers and valid volume defaults. Invalid UI language codes now select Finnish rather than persisting an unsupported language. Language initialization is protected before React mounts.

The root render boundary offers localized Retry and Chapters controls without technical details. Retry remounts the subtree on the same route; Chapters changes the route before remounting. Preferences are retained. Caught render diagnostics are console-only in development or explicit debug mode. This boundary handles render/lifecycle faults; it does not replace async/event/startup protection. See [architecture and limits](PREFERENCE-RECOVERY.md).

## Tests

Three regressions failed before the fix: denied reads, denied writes, and a denied storage getter during i18n initialization. Evidence: `workspace/quran-reader-artifacts/reports/r05-before.json`. The same cases now pass, including reciter/volume/palette changes and navigation with storage unavailable.

New cases cover fallback precedence, last known values, successful persistence resuming, missing/invalid/ranged/enumerated preferences, console policy, invalid saved settings in the real App, startup language changes, localized boundary focus, same-route Retry, Home recovery and preservation of settings. Existing palette synchronization, volume/mute, translation preference, reading and audio suites remain in the full run.

The older language-initialization expectations now require the explicitly agreed supported-language default (Finnish) instead of accepting/persisting an unsupported code. Empty saved-volume cases were added to its existing invalid-value table. A redundant Chapter reciter fallback was removed after validation established that state contains a registered ID; saved-invalid-reciter and selection tests remain. No test was removed/skipped and no thresholds or coverage scope were weakened.

Full suite after the follow-up: **559 tests / 63 files**, strict **100% coverage across 64 runtime modules**: statements 1628/1628, branches 1282/1282, functions 487/487, lines 1313/1313. Build passes. Page/Juz metadata matches; all 228 audio documents / 12,472 verse pairs and 114 Finnish names verify. Public data/audio and timing values are unchanged.

```powershell
npm run test:coverage:100 -- --reporter=dot
npm run build
npm run metadata:pages:check
npm run check:audio:ayah
npm run check:chapter-names:fi
```

## Browser acceptance still required

Run from the app directory:

```powershell
npm run verify:release
```

This checks data/unit coverage, builds, then runs all **122 browser cases** against the production preview, restoring environment variables afterwards. It includes 12 new R05 cases across desktop/mobile: read/write/getter denial, invalid saved defaults, actual two-tab palette synchronization and independent theme/background, and render Retry/Home recovery. The storage scenarios exercise the reader with mocked media; they do not certify actual Safari/device volume or audible timing. These existing release gates remain separate.

For focused diagnosis only:

```powershell
npm run test:e2e -- --workers=1 --grep "Preference recovery"
```

To isolate the three previously failed cases, add `--project=mobile` and use `--grep "Preference recovery keeps reading"`. The full production verification command above remains the simplest way to rerun with a fresh production build and automatic environment cleanup.

The focused attempt here stopped at `spawn EPERM`; discovery confirms 12 cases but is not a passing run. Original unit JSON is `workspace/quran-reader-artifacts/reports/r05-final-unit.json`; current results are `r05-mobile-followup-unit.json`. Current fingerprints and follow-up details are in `r05-2026-11-20/verification.json`.

Before R05 edits, the user's previous browser run passed all 20 R01–R04 recovery cases with no skips/failures/flakes, and all R04 source hashes matched. Preserved report: `workspace/quran-reader-artifacts/reports/r04-2026-11-20/browser-user-passed.json`; R04 is Done. After R05 acceptance, **11 implementation items remain (R06–R16)**, plus the separate release gates and optional experiments.
