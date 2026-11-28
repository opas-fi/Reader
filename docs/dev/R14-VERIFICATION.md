# R14 documentation and release reproducibility

Status: verification pending (current full production-browser run). R13 accepted baseline: 612 unit cases, 210 production-browser cases, no skips/flakes; source hashes matched. Evidence retained as r13-browser-210-passed.json and r13-user-612-passed.json outside the app.

Current status is centralized in docs/RELEASE-STATUS.md. README and run/acceptance guides link to that status instead of repeating milestone counts. Earlier status/command transcripts are copied verbatim to docs/history; their links are interpreted relative to the original file location. Current doc-link and npm-command validation excludes dated history and checks six maintained entry points, with positive/negative fixture tests.

The footer interpolates package.json's version in EN/FI/AR. Release verification rejects reuse of an old production preview server, captures source/public/config and dist hashes, and checks identity again after tests before publishing a successful receipt. External staging URLs remain externally served and require separate artifact matching.

Native gate probes retain failed-command propagation checks. A separate isolated copy is used for npm ci/build without altering the live node_modules or servers. The first workspace-cache attempt lacked Oxlint and failed honestly with ENOTCACHED; a second isolated attempt uses a copy of the user's populated npm cache. No dependency versions are changed.

Commands:

```powershell
npm run check:docs
npm run test:docs
npm run verify:release
```

Full current browser acceptance, real Safari/listening, screen reader, Firefox manual layout, hosted acceptance and owner release gates remain separate.

Isolated locked installation/build passed, using Node 24.14.1/npm 11.21.0 and npm ci --offline against copied cached tarballs (lockfile integrity checked). The final isolated package/lock hashes match the main source; compiled JS/CSS hashes match exactly. No live node_modules, local MP3 library, optional workbench or raw archive was used by that build. Receipt: workspace/quran-reader-artifacts/reports/r14-clean-build.json. The first ENOTCACHED attempt remains a failed attempt, not part of the successful receipt.

Five native documentation/identity fixture tests pass, including invalid commands, missing scripts, broken links and changed/added/deleted artifact detection. Actual config probes confirm production preview reuse is disabled and development reuse retained; release exit propagation still rejects real child exit 19. Current doc checker passes all six maintained entry points. Footer regressions fail against v0.1 in EN/FI/AR (r14-footer-before.json), and the fixed workflow file passed 16 cases before the deliberate red check. Full current coverage acceptance pending.

First full R14 run: 613/615 passed, with 15-second timeouts in the existing full-Surah missing-reflection and Home catalog-error tests. Worker startup averaged 19.41 seconds versus roughly 2–3 seconds in earlier runs; report r14-unit.json retained. No new version test failed. Reference release verification now bounds unit concurrency to one worker; isolation, assertions, timeout and coverage thresholds stay unchanged. Focused and full reruns determine acceptance.

Test reliability follow-up: retain the failed full r14-unit.json run (613/615) and r14-resource-focused.json. A subsequent one-worker full run was stopped after the existing 286-verse language fixture exceeded the unchanged 15-second timeout; it is not a full-suite pass. Reflection availability now uses the complete seven-verse Surah with controlled missing/blank/available reflection content and cache cleanup; all original semantic assertions remain. Language tags/control labels use complete Surah 112, actual legacy/English translations and controlled Finnish reflection, with both valid navigation-link assertions retained. Full-chapter browser cases are unchanged. Catalog recovery now awaits React async commits while still asserting all 114 cards and exactly two requests. Focused results: 19/19 actions/recovery and 6/6 language cases pass. Reports: r14-stable-focused.json and r14-language-focused.json. No timeout or coverage threshold increase; no disabled tests.

Cold tooling reproduction: the isolated source had no report directory. The previous standalone tool command failed at WriteAllText with DirectoryNotFound; creating the output parent now allows all native lint/type/config/failure-propagation probes to pass from that fresh source. Evidence r14-cold-tooling-before.txt, r14-cold-tooling-after.txt, r14-cold-tooling.json and r14-tooling-probes.json. Release verification also creates its output directory explicitly.

Final test stabilization: existing verse memoization was confirmed; no renderer/audio optimization was introduced. The real Surah 6 position-render assertion and selected-verse/header/Basmala workflow are now separate focused cases. All original assertions and the original workflow case remain, and the new position-render case adds one test. Focused diagnostic r14-canonical-focused.json ran those two cases; nonmatching cases were filtered, not permanently skipped.

Final local result: 616/616 tests / 75 files, strict 100% across all 75 runtime modules (1702 statements, 1337 branches, 515 functions, 1372 lines), unchanged scope/thresholds. Full final report r14-final-unit.json; failed and interrupted attempts are retained/described above. Four cases added to the accepted 612-case baseline. Lint/types/build, five native documentation/identity fixtures, isolated cold-start tooling and locked install/build pass. Current 210-case production-browser run remains pending; R14 is not Done. No timing, playback-engine, CSS, preloader or resource-contract source changes.

Portable documentation: current entry points no longer require optional planning-board Markdown files. Full verification still explicitly needs the canonical input ../planning/prompts/new/metadata/verses.js and raw ../ayah-timing-data archive. Normal builds use published assets and need neither.

Accepted 21 November: user full run passed 616 unit tests and 210 browser cases without skips/flakes, with all recorded source hashes matched and a successful source/build receipt. R14 is Done. Reports retained as r14-user-616-passed.json, r14-browser-210-passed.json and r14-verified-release.json. Later R15 changes require new acceptance.
