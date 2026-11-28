# Run, download and test commands

[GitHub Pages base configuration and tests](GITHUB-PAGES.md): placeholder /quran-reader/, root default unchanged.

Use Node 24, npm and PowerShell 7. Run from D:\Holy-Reader\quran-reader. [Release status](../RELEASE-STATUS.md) contains current results; [verification prerequisites and limits](PRODUCTION-READINESS.md) define acceptance.

## Install and develop

```powershell
npm ci
npm run dev -- --host 127.0.0.1 --port 5173 --strictPort
```

Open http://127.0.0.1:5173/#/chapter/1. Stop with Ctrl+C; restart after configuration changes. Do not run duplicate servers on the same port.

## Complete automated release verification

```powershell
npm run test:e2e:install
npm run verify:release
```

The first command installs the matching Chromium version. The second runs documentation/link/command checks, lint, strict types, tooling probes, data/source checks, strict full unit coverage, build and the production-browser suite. Keep ../ayah-timing-data available for source verification, and ../planning/prompts/new/metadata/verses.js for canonical page/juz verification. These are verification inputs; normal app builds use the published data. Reports, coverage and traces are in ../workspace/quran-reader-artifacts. A failed command stops verification; no automatic retry converts it into success.

## Focused checks

```powershell
npm run check:docs
npm run test:docs
npm run lint
npm run test:types
npm run test:tooling
npm run test:coverage:100
npm run test:e2e -- --workers=1 --grep "Reader cascade|ownership"
```

Focused browser checks use the dev server by default; the full release command builds and tests production. Focused checks do not replace the full release command. To inspect the last browser report:

```powershell
npx playwright show-report ../workspace/quran-reader-artifacts/playwright-report
```

## Build and preview

```powershell
npm run build
npm run preview -- --host 127.0.0.1 --port 4173 --strictPort
```

See [large-library deployment](AUDIO-DEPLOYMENT.md). Do not manually patch dist or assume a reused preview server proves artifact identity.

## Download and prepare verse audio

```powershell
node scripts/download-ayah-timings.js --reciters 7,3 --from 1 --to 114 --delay-ms 2000
npm run download:audio:ayah -- --reciters 7,3 --from 112 --to 114 --include-basmala --delay-ms 2000
npm run prepare:audio:ayah
npm run check:audio:ayah
```

7 is Mishari Alafasy; 3 is Sudais. Downloads are paced/resumable; retain raw receipts and matching MP3/timing identity. See [timing storage/options](AYAH-TIMING-DOWNLOAD.md), [audio source debugging](VERSE-AUDIO-DOWNLOAD.md), [new reciter procedure](ADD-RECITER-AYAH-MP3.md), [translation imports](ADD-SWEDISH.md) and [Finnish chapter names](CHAPTER-NAMES.md). Historical chapter-recording download commands are not the live verse-MP3 deployment workflow.

## Optional audio workbench

Requires the adjacent optional tools described in [workspace layout](WORKSPACE.md).

```powershell
npm run review:audio:ayah
npm run preview:verse-actions
npm run test:ayah-review
npm run test:verse-actions-preview
npm run test:chapter-review
```

The generated HTML lives under ../workspace/quran-reader-artifacts/reports. The chapter experiment remains separate from the runtime. See [audio review](AUDIO-REVIEW.md) and [examples](../examples/README.md).

## Real-media and long-session measurements

First run the dev server in one terminal. In a second terminal, after release tests finish:

```powershell
npm run measure:audio:handoff -- --reciter 7
npm run measure:audio:handoff -- --reciter 3
npm run profile:cache -- --chapters 24
```

The measurement scripts require http://127.0.0.1:5173; the release command's temporary preview on 4173 is a different server. Completed requests/preloads do not prove gapless playback or audible synchronization. See [R10](R10-VERIFICATION.md) and [R11](R11-VERIFICATION.md).

Dated command transcripts are preserved in [history](../history/TEST-COMMANDS.md-before-R14.md). Current commands above take precedence.

The reference release command uses one unit-test worker to bound CPU/memory contention on full-Surah DOM tests. It retains file isolation, every assertion and the same 15-second test timeout and 100% coverage gates. Faster focused commands may use the configured two workers; add --maxWorkers=1 when diagnosing a constrained machine.

R15: [safe historical-data relocation and packaging evidence](R15-VERIFICATION.md). `npm run test:packaging` checks all audio modes and real local HTTP delivery; it is included in release verification. `npm run check:legacy-archive` verifies the optional historical archive without changing files. See [deployment modes](AUDIO-DEPLOYMENT.md).

After Vite configuration/plugin changes, restart the existing dev server and hard-refresh. For the reported server on 5174: stop that terminal with Ctrl+C, run `npm run dev -- --port 5174 --strictPort`, then Ctrl+Shift+R in Firefox. The source module `/package.json?import` must be JavaScript, while fetched `/data/...` stays JSON. The packaging gate now checks this real dev-server behavior.

## N02 reading-position acceptance

N02 adds 47 unit/component cases and 12 desktop/mobile browser cases. The full matrix is 230 browser cases. Run the complete candidate check from quran-reader:

```powershell
npm run verify:release
```

See [N02 evidence](N02-VERIFICATION.md) for focused commands and session-storage limitations. Browser discovery or a blocked launch is not acceptance.

## N03 and corrected N02 browser acceptance

The current full browser matrix has 242 cases. Two legacy Continue assertions now expect the intended verse anchor. Run the complete candidate verification from quran-reader:

```powershell
npm run verify:release
```

Local unit result: 688/688, strict 100% coverage. Fresh browser execution remains required. See [N03 evidence](N03-VERIFICATION.md).

## N04 recovery and reflection publishing

Current candidate: 716 unit cases, 256 discovered browser cases. After adding/removing reflection chapter files, regenerate the catalog before release:

```powershell
npm run metadata:reflections
npm run metadata:reflections:check
npm run test:reflection-catalog
npm run verify:release
```

[Recovery contract and evidence](N04-VERIFICATION.md). Normal builds also reject a stale catalog.

## Cache diagnostics — N05

Cache correctness runs without writing a diagnostic file by default. Focused tests include successful and denied optional export plus the full traversal:

```powershell
npm run test -- cache-session --maxWorkers=1
npm run test:docs
```

[Optional export instructions](N05-VERIFICATION.md). Required release source/build/report writes remain strict; the optional flag does not disable them.

## N06 mobile controls evidence

After other verification runs finish, collect the focused assessment (the command owns and closes a temporary preview server):

```powershell
npm run build
npm run assess:mobile
```

Optional first pass: npm run assess:mobile -- --languages fi. Native geometry checks: npm run test:mobile-audit. [Matrix, output and interpretation](N06-ASSESSMENT.md). A blocked audit or zero scenarios is not acceptance.

## N06 measured fixes — follow-up

The initial audit is reviewed. Run the changed candidate’s 268-case browser suite, then collect the corrected version-2 assessment:

```powershell
npm run verify:release
npm run assess:mobile
```

Local unit result: 736/736 at strict 100%; native geometry: nine cases. [Findings, fixes and measurement corrections](N06-ASSESSMENT.md). The default browser assessment still covers 126 scenarios.

### N07 long-Surah performance measurement

```powershell
npm run test:highlighting-profile
npm run profile:highlighting
npm run profile:highlighting -- --reflection fi
```

No separate server is needed. Run profiles sequentially after release tests finish; each owns an isolated build/preview and writes evidence outside the app. See [measurement procedure](N07-PERFORMANCE.md). These are real-media measurements, not deterministic browser assertions or audible acceptance.

### Home reading desk (Todo 35, option A)

```powershell
npm run test -- src/test/home-reading-desk.test.tsx src/test/home-appearance.test.tsx src/test/reading-resume.test.tsx src/test/system-theme.test.tsx src/test/app-workflows.test.tsx
npm run verify:release
```

Run the full release command after other tests finish. It builds and starts its own production preview; no separate server is needed. The browser suite includes 18 new Home cases across desktop/mobile and EN/FI/AR, plus the existing suite. Home cases attach phone screenshots for visual review. Also inspect both palettes and first/saved Chapter/saved Page states at your usual device/text zoom. [Implementation and acceptance scope](HOME-READING-DESK.md).

Home description/header follow-up has focused coverage in src/test/home-description.test.tsx. Run npm run verify:release for the complete candidate. Inspect the expanded language popup manually in your browser: native OS hover/selection painting may differ from CSS-computed option colors. The localized hero text is maintained in src/config/app-description.json.

### Sliding hero / Home palette browser follow-up

```powershell
npm run test -- src/test/home-hero.test.tsx src/test/home-description.test.tsx
npm run verify:release
```

The corrected full browser matrix has 292 cases, including the previous ten failures and six new carousel/favicon cases. Carousel tests attach screenshots. Native hover and actual mobile swipe/Safari remain manual acceptance; this does not weaken existing geometry/storage/cross-tab assertions. Run jobs sequentially.

### Hero reader-entry links

```powershell
npm run test -- src/test/hero-entry-links.test.tsx src/test/home-hero.test.tsx
npm run verify:release
```

The complete browser suite now discovers 298 cases, including six new first/Chapter/Page hero-link navigation cases. Wait until a verification finishes before applying source changes; independent preparation and isolated workspace tests can continue. Main app and lab outputs stay separate.

## Final Home and rollback evidence

```powershell
npm run test:release-acceptance
npm run build
npm run assess:home
npm run verify:release
```

Use the focused commands when diagnosing; normally run just verify:release once other jobs finish. Full verification now includes the 45-scenario Home assessment and exact-artifact rollback rehearsal. It starts its own servers. Screenshots require manual review; a browser-launch permission error is an incomplete automated run. See [final acceptance](FINAL-ACCEPTANCE.md). No Tafsir feature is being added during this closure.

## Comparison / copy / volume follow-up

```powershell
npm test -- src/test/comparison-feedback-focus.test.tsx --maxWorkers=1
npm run verify:release
```

The full command includes the current browser suite; focused checks alone do not accept the changed candidate. See [the implementation record](COMPARISON-COPY-VOLUME.md). Actual screen-reader announcements still require manual acceptance.
