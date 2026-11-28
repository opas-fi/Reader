# Release status

Version **0.4.0 — pre-production beta**. This is the authoritative current verification summary. Historical directory/ZIP labels remain backup names, not stable-release certificates.

## Accepted Home checkpoint — 22 November 2026

The prior Home candidate is accepted with matched source/build receipt: 770 unit tests and 292 browser tests passed, zero skips/flakes. Results/receipt are archived with h35-user-770-passed, h35-browser-292-passed and h35-verified-release names.

Hero headings/icons and illustration now link to the validated saved Surah/verse or Al-Fatihah. A saved Page resume remains on the main Resume action; hero icons explicitly open the corresponding Chapter route. No autoplay or settings override. Inactive panel links are inert/not tabbable; a swipe-generated click is cancelled while keyboard activation stays usable.

Current local verification passes 778 unit cases / 94 files at strict 100% across 81 runtime modules; all previous 770 cases remain. Lint/types/build/docs and 32 focused checks pass. Browser discovery is 298 (six new actual navigation cases). The production-browser run subsequently passed all 298 cases with zero skips/flakes; its source/build receipt matches the live app. Reports are archived as h35-user-778-passed.json, h35-browser-298-passed.json and h35-accepted-release.json. User requested continuation. Verified source backup: V0.44 (1,485 files). Native Firefox inspection was unavailable; no agent-rendered visual acceptance is claimed. See [implementation/evidence](dev/HOME-READING-DESK.md). H06 and separate Safari/device/listening/hosted/editorial gates remain open.

## Accepted previous baseline — N01–N07

Accepted application baseline: 736 unit tests / 89 files at strict 100% coverage and 268 browser tests, zero skips/flakes, with matching release identity. N06 completed its 126-scenario mobile audit with zero errors. N07 completed four version-2 user profiling samples: only the active verse re-rendered, and all twelve wheel probes produced scrolling while audio advanced. No runtime optimization is justified. Eleven native profiling tests pass. The production artifact remains byte-identical to accepted N06. Frame outliers under profiling/4x throttle are documented; these results do not certify physical-device smoothness. Safari/device/audio/hosted/editorial gates remain open; Todo 33 Tafsir integration is separate. See [N07 evidence and decision](dev/N07-PERFORMANCE.md).

## Accepted test-only baseline — N05

N05 makes optional cache diagnostics independent of write permissions while keeping required release evidence strict. All 731 tests pass across 88 files at unchanged 100% coverage across 78 runtime modules; all 716 prior case identities remain. Six native docs/identity cases, lint/types/build/docs pass. All built files are identical to the accepted N04 artifact, whose 256 browser cases passed. Runtime/public/browser sources are unchanged; no new browser execution is claimed for the changed tests/docs. [N05 evidence and optional export commands](dev/N05-VERIFICATION.md). N06/N07 assessment remains, alongside the separate external release gates.

## Accepted baseline — N04

N04 localizes Home loading/recovery and preserves successful Page reflections when another published resource fails. A generated/validated catalog distinguishes unpublished content from recoverable failures. Retry preserves held healthy content and rejects stale responses; no technical errors or substitute text are shown. All 716 tests pass across 85 files at unchanged strict 100% coverage across 78 runtime modules, with all 688 previous identities retained. Catalog fixtures, lint/types/build/tooling, packaging and 3,345 real HTTP checks pass. The subsequent user release run passed all 716 unit and 256 browser cases, with no skips/flakes and a matching source/build receipt. N04 and quiet restore are Done. [N04 evidence](dev/N04-VERIFICATION.md) documents publisher commands and remaining acceptance.

## Quiet Page restore follow-up

Restoring a Page verse from a mode switch or Continue no longer opens its action panel automatically. Explicit verse clicks still open normal tools. The corrected isolated suite passes 688/688 tests at unchanged 100% coverage across 77 runtime modules; src/e2e and all built files match the main app exactly. Thirty main-app focused cases, lint/types/build and docs checks pass. [Follow-up evidence](dev/PAGE-ANCHOR-PANEL-FIX.md) records the isolated verification and pending fresh 242-case browser acceptance.

## Accepted baseline — N03

N03 persists independent Page display, translation and integer text-size preferences. The completed user release run passed 688/688 unit tests and all 242 browser cases with zero skips/flakes and verified source/build identity. Strict 100% coverage spans 77 runtime modules; all prior 677 cases remain. N02/N03 are Done for this accepted baseline. [N03 evidence](dev/N03-VERIFICATION.md) records the new preferences, corrected legacy resume assertions and required full release command. Only PageReader runtime code changed from N02; audio/data/CSS are unchanged.

## N02 implementation and browser follow-up

N02 restores the last validated mode and verse through Home/Continue, with legacy fallback and storage-denied session recovery. Deliberate/verse-boundary progress is deduplicated; manual scroll saves after settling with route-owner cancellation. Local verification passes 677/677 tests across 81 files at unchanged strict 100% coverage across 77 runtime modules; all prior 630 cases remain. Lint/types/build/docs pass. Twelve new browser cases bring discovery to 230. Execution here was blocked by spawn EPERM. [N02 evidence](dev/N02-VERIFICATION.md) records limitations and commands. Audio data/timing/preload and layout are unchanged.

## Accepted baseline — N01

N01 preserves verse identity between Chapter and Page modes. The user passed 630/630 tests across 77 files and all 218 browser cases with no skips/flakes. Source hashes matched before N02. Strict 100% coverage across 75 runtime modules and all 617 previous case identities were retained. N01 is Done. [N01 evidence](dev/N01-VERIFICATION.md) records scope and commands. No audio timing/source/preload or public-data change.

## Accepted baseline — R15, 21 November 2026

**617/617 application tests across 75 files pass at 100% statements, branches, functions and lines across 75 runtime modules.** The full suite and build passed from a clean source copy with no external historical chapter archive or old public timing folders. It reused the verified R14 locked dependency installation; this was not another npm install. All 616 prior cases remain, with one redirected-download regression added.

Lint, strict types, ten native packaging/archive tests, five documentation/identity tests, and 3,342 real local HTTP checks pass. Bundled, provider-only and external-library manifests match their delivered media. App JS/CSS is unchanged across these modes and from the accepted reader. A real Vite dev check now covers package.json?import and App.tsx JavaScript MIME; this fixes the reported overly broad asset-guard regression. An existing dev process must restart to load that fix.

R15 removed 456 verified duplicate historical chapter files (29,220,890 bytes); the original archive remains unchanged. All 1,110 retained public assets, including current verse timings and MP3 receipts, matched before and after relocation. Optional diagnostics/review pages still work through the verified archive. No timestamps or audio clocks changed.

**R15 passed 617 unit tests and 214/214 browser cases, with no skips or flakes.** All source hashes matched before these documentation updates. R15 is Done; reports and receipt are preserved outside the app as r15-user-617-passed.json, r15-browser-214-passed.json and r15-verified-release.json. Run [release verification](dev/TEST-COMMANDS.md). See [R15 evidence](dev/R15-VERIFICATION.md) and [deployment modes](dev/AUDIO-DEPLOYMENT.md). Root hosting is supported; subpaths are explicitly rejected.

## Accepted baseline before R15

The user's R14 release run passed 616 unit tests and 210/210 browser cases without skips/flakes. All source hashes matched, and verified-release.json recorded the actual source/build identity. R14 is Done. Reports are preserved as r14-user-616-passed.json, r14-browser-210-passed.json and r14-verified-release.json outside the app.

## Remaining acceptance

There are four unfinished R-items: acceptance for R07 (real screen reader), R10 (provider/listening), R16 (content/font/provider approval and hosted rollback) and R18 (manual Firefox layout). The optional workspace board ../planning/todos/README.md tracks execution order. Six release gates and two separate chapter-audio experiments are outside that count.

Production is not approved. Safari/device audio, actual hosted HTTPS/media behavior, final backup/rollback and content/provider/font-policy acceptance remain open. No deployment host has been supplied. Chromium mobile emulation, coverage and HTTP checks do not certify audible synchronization or Safari. See [the acceptance contract](dev/PRODUCTION-READINESS.md).

Prior milestone notes remain in [historical status](history/RELEASE-STATUS.md-before-R14.md); their counts describe their named revisions.

## R16 technical checks

Dependency audit reports zero vulnerabilities; paired audio metadata, Finnish names and page/Juz consistency pass. A local artifact restore matches all 1,114 accepted build files and rejects a damaged candidate. No runtime behavior changed. [R16 evidence and outstanding acceptance](dev/R16-VERIFICATION.md) distinguish local checks from actual-host rollback and owner/device approval.

## Optional Tafsir pilot

The English Surah 1 pilot passes validation and standalone preview tests. Main-app Tafsir remains disabled. Source extraction and edition details still need verification. See [pilot preparation](dev/TAFSIR-PILOT.md). R16 technical work is complete; external acceptance remains pending.

## New reviewer follow-up queue

Seven planned N01–N07 items cover reading continuity/resume, Page preferences, localized partial recovery, test-report permissions, mobile usability assessment and measured highlighting performance. The optional workspace plan is planning/todos/todo-34-reading-continuity-review.md. These are new work, separate from the four R acceptance items and six release gates; N01–N03 are Done. Quiet-restore follow-up is implemented with browser acceptance pending; N01–N05 and quiet restore are Done; N06/N07 are not started. Address them before main-app Tafsir integration. Preserve mobile mode selection in Settings and greyed unavailable Tafsir actions.

## N06 assessment preparation

The mobile-controls audit is ready for a 126-scenario screenshot/geometry/focus assessment, with five native geometry tests and an owned temporary preview server. Browser launch is blocked here; no UI findings or no-change acceptance are claimed. The application artifact is unchanged. [Run the audit](dev/N06-ASSESSMENT.md) to collect evidence before selecting changes. N06/N07 remain unfinished.

## N06 acceptance and N07 preparation

Accepted N06: 736 unit tests, 268 browser tests, zero skips/flakes, matching source/build identity, and a completed 126-scenario version-2 mobile audit with zero errors. Compact header size recommendations are documented. Native profiling tooling is now added for N07; it does not alter runtime code or production artifacts. N07 awaits real Chromium traces; Safari/device/audio/hosted gates remain open. See [N07 performance procedure](dev/N07-PERFORMANCE.md).
