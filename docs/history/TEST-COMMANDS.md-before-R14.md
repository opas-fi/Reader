> Current app version: **v0.4.0** (pre-production beta). [Release status](../RELEASE-STATUS.md) contains the current verification/acceptance state; older dated results below remain historical.

# Run, build and test

For each fix, follow the [prioritized regression plan](../../../planning/todos/todo-32-prioritized-production-remediation.md): first demonstrate the defect with a regression test, then run focused checks, the full strict coverage suite and build. UI/audio changes also require relevant browser checks; the final candidate requires the full production-browser suite and device/listening acceptance. Preserve existing meaningful assertions and coverage thresholds. The dated audit probes asserting broken behavior are historical evidence, not passing acceptance tests. Record commands/results against the todo before marking it Done.

Use Node 24 and PowerShell 7. Run commands from the app directory. Run one dev server at a time; stop an older Vite process after changing configs.

```powershell
Set-Location D:\Holy-Reader\quran-reader
npm ci --offline=false
npm run dev -- --host 127.0.0.1 --port 5173 --strictPort
```

Open http://127.0.0.1:5173/#/chapter/1. Stop with Ctrl+C before running the production browser sequence.

## Commands to run now

The previous R11 candidate passed 194/194 browser cases and its real cache/heap profile, with source fingerprints matched. R12 enables strict types and enforced lint, corrects state/ref patterns and adds four ownership browser cases. Run these prerequisites, then full release verification:

```powershell
npm run lint
npm run test:types
npm run test:tooling
```

For focused browser diagnosis:

```powershell
npm run test:e2e -- --workers=1 --grep "ownership"
```

Then run full production verification. Real Safari/audio and screen-reader acceptance remain separate:

```powershell
npm run verify:release
```

The command enforces Node 24, then runs zero-warning lint, strict TypeScript, native tooling/failure-propagation probes, data checks, strict unit coverage, a fresh build and the production-preview browser suite, restoring its environment variables afterwards. See [R05 verification](R05-VERIFICATION.md) and [preference recovery contracts](PREFERENCE-RECOVERY.md). A failed browser launch is pending verification, not a pass. Real Safari/listening and hosting acceptance remain separate.

The pasted old failure references the removed mobile Close click. The current test asserts automatic sheet closure. For a focused rerun after confirming the updated file:

```powershell
npm run test:e2e -- --workers=1 --grep "Surah info typography|Preference recovery keeps reading"
```

For the mobile frame alone, use --grep "Mobile reader frame". See [R18 verification](R18-VERIFICATION.md) and [R17 verification](R17-VERIFICATION.md). The manual equivalent for the full browser phase is below (use a current build):

```powershell
npm run test:coverage:100 -- --maxWorkers=2
npm run build
npm run test:e2e:install
$env:READER_TEST_PRODUCTION = '1'
try {
  npm run test:e2e -- --workers=1
} finally {
  Remove-Item Env:READER_TEST_PRODUCTION -ErrorAction SilentlyContinue
}
```

For only the changed layout/copy/reflection tests, replace the browser command with:

```powershell
npm run test:e2e -- e2e/verse-actions.spec.ts --workers=1
```

Browser cases run in desktop/mobile Chromium emulation. See [real-media limitations and recovery policy](RECOVERY-AND-DIAGNOSTICS.md). New cases check verse-number matching for reordered imports, readable three-digit mobile page inputs at 320/390/768px in all UI languages, route-preserving skip focus, the green favicon, Page catalog Retry and selected-translation Retry. They check Arabic right/translation left in the same desktop row; Arabic before translation on mobile; reflections beneath both, before actions; disabled Reflection buttons for missing/blank JSON entries, with no empty inline rows or copy controls; actual copy SVG size; localized tooltips; translation choice order and Swedish removal; single-verse playback and Page controls. The full suite now has 134 cases, including R01–R04 recovery/contracts, R05 preference/startup/render recovery and R17 introduction typography and R18 mobile frames. Real listening remains separate from mocked browser playback.

Generated coverage, JSON, HTML, screenshots and traces go to `../workspace/quran-reader-artifacts/`, outside the app. The suite files remain `src/test` and `e2e` so a source checkout retains reproducible tests. Strict coverage thresholds remain 100% for all four measures; they do not measure CSS appearance.

For only the audit fixes: `npm run test:e2e -- e2e/reliability.spec.ts --workers=1` (after build with READER_TEST_PRODUCTION=1).

## Extended source/reviewer checks

These need the adjacent raw timing archive and optional tools; ordinary build and application tests use the published runtime data already in the app.

```powershell
npm run metadata:pages:check
npm run check:audio:ayah
npm run test:ayah-review
npm run review:audio:ayah
npm run test:e2e:ayah-review
```

`npm run verify:release` runs canonical metadata verification, source-to-published audio verification, strict application coverage, build and the full production browser suite. It requires `../ayah-timing-data`. The optional reviewer has its own tests and is no longer a dependency of application release verification.

## Downloads

```powershell
node scripts/download-ayah-timings.js --reciters 7,3 --from 1 --to 114 --delay-ms 2000
npm run download:audio:ayah -- --reciters 7,3 --from 112 --to 114 --include-basmala --delay-ms 2000
npm run prepare:audio:ayah
npm run review:audio:ayah
Start-Process ..\workspace\quran-reader-artifacts\reports\audio-review.html
```

Downloads are sequential and resume verified files. Use the [new-reciter guide](ADD-RECITER-AYAH-MP3.md) before adding an ID outside 7/3; source, UI and manifest registrations must agree.

For source debugging in browser DevTools:

```javascript
document.querySelector('audio')?.currentSrc
```

A `/audio/ayah/` URL is local to the served library. A `https://verses.quran.com/...mp3` URL is the provider fallback. Whole-Surah MP3s and FLAC are not used by the live player.

## Standalone verse-action timing preview checks

```powershell
npm run preview:verse-actions
node ..\workspace\quran-reader-tools\scripts\lib\check-verse-actions.mjs
npm run review:audio:ayah
npm run test:ayah-review
```

These verify all-Surah coverage plus verse selection/source changes, animation-clock highlights, paused seek, grouped positions and gaps, including 37:130 and 60:12–13 for both reciters. Open docs/examples/audio-review.html for the full timing workbench, or docs/examples/verse-actions-preview.html for actions plus highlighting. Real listening is separate.

## Front-page translation-name checks

Finnish names are generated/verified with `npm run import:chapter-names:fi` and `npm run check:chapter-names:fi` (requires the original introduction source under planning/, or `--source PATH`). Normal builds use the bundled dictionary. For the changed desktop/mobile browser cases, after build and setting READER_TEST_PRODUCTION=1, run:

```powershell
npm run test:e2e -- --workers=1 --grep "front-page names"
```

The full browser suite now has 90 cases; prior 88/88 evidence predates the naming update.


## Inline reflection / reviewer changes (2026-11-17)

```powershell
npm test -- src/test/verse-actions.test.tsx src/test/ayah-reader-actions.test.tsx src/test/ayah-local-library.test.ts src/test/footer-playback.test.tsx
npm run test:ayah-review
npm run test:coverage:100
npm run test:e2e -- --workers=1
npm run build
```

The local-library test checks the installed exact-source files for both reciters, all verses of 112–114. The reviewer preload experiment still needs real browser/audio acceptance.


## Preload and reflection toggle regression checks

```powershell
npm test -- src/test/ayah-preloader.test.ts src/test/ayah-playback.test.ts src/test/ayah-reader-actions.test.tsx
npm run test:ayah-review
npm run test:verse-actions-preview
npm run test:coverage:100
npm run test:e2e -- --workers=1
npm run build
```

The DOM suites verify exactly two warm elements and their actual sources, reuse/cleanup, reciter/end boundaries, preview continuous playback and scrolling. App tests verify the bounded preload pool, stale async cancellation, source failures, unchanged foreground time/volume and Reflection toggles in both readers. Browser mocks cannot prove actual downloaded byte counts or audible gap lengths; verify those with DevTools Network and listening.


Local audio and preload integration check (includes installed 112–114 files for both reciters):

```powershell
npm test -- src/test/ayah-local-library.test.ts src/test/ayah-preloader.test.ts src/test/ayah-playback.test.ts
```


Repeated-word review and isolated-word listening checks:

```powershell
npm run review:audio:ayah
npm run test:ayah-review
npm run test:verse-actions-preview
npm run check:audio:ayah
```

The first two reviewer suites check source-bound repeated positions, original/candidate comparison, separate saved observations, word/group clip boundaries, repeat occurrence selection, continuous-play isolation and canceled pending cues. These checks do not certify audible linguistic boundaries; follow [the listening procedure](REPEATED-WORD-REVIEW.md).


## Direct chapter recording + original metadata POC

```powershell
npm run test:chapter-review
```

Regenerates both HTML pages, verifies every extracted provider interval across all 228 sources, and runs both standalone page DOM tests for direct chapter playback. Choose Playback source → Chapter MP3 + original metadata in the HTML pages to listen. The live app is unchanged. See [the current plan](CHAPTER-AUDIO-REPETITION-PLAN.md).


## Classic light-green / original palette

```powershell
npm test -- src/test/color-palette.test.tsx
npm run test:coverage:100
npm run test:e2e -- e2e/color-palette.spec.ts --workers=1
npm run build
```

2026-11-20: 353 unit tests in 55 files passed; strict 100% coverage across 60 runtime modules. Build passed. Browser test launch here returned spawn EPERM; visual/browser acceptance remains pending. Full browser scope now includes the two palette cases.

## Real preload measurements

Keep npm run dev running, then use another terminal:

```powershell
npm run measure:audio:handoff -- --reciter 7 --chapter 112 --verse 2 --seconds 20
npm run measure:audio:handoff -- --reciter 3 --chapter 112 --verse 2 --seconds 20
```

These use real Chromium media/network rather than mocked playback. Reports go outside the app under workspace/quran-reader-artifacts/reports/audio-handoff. Provider comparison and limitations: [R10 record](R10-VERIFICATION.md). Audible/Safari acceptance remains separate.

## Measurement server prerequisite

Wait for `npm run verify:release` to finish before starting these measurements. Verification owns a temporary production-preview server on port 4173; it is separate from the measurement tool’s default port 5173 and may stop when verification exits.

In terminal A, from the app directory:

```powershell
npm run dev -- --host 127.0.0.1 --port 5173 --strictPort
```

Keep it running. In terminal B:

```powershell
npm run measure:audio:handoff -- --reciter 7
npm run measure:audio:handoff -- --reciter 3
```

Run the measurements sequentially. The explicit host avoids a localhost/IPv6 binding mismatch. If another server is already running at a different address, pass its exact `--url`; do not assume the temporary verification server is still available. Connection refusal means the app URL could not be reached before playback, not a reciter or timing failure. The tool now performs a bounded HTTP preflight and prints these startup instructions instead of a raw browser-navigation stack. Syntax check and an unavailable-port regression check passed; no playback measurement was claimed.

## Long-session cache profile

After verification finishes, keep the explicit Vite dev server running as described above, then in another terminal:

```powershell
npm run profile:cache -- --chapters 24
```

Use --chapters 114 for broader coverage. Reports are outside the app under workspace/quran-reader-artifacts/reports/json-cache. [Policy, measurement scope and limits](R11-VERIFICATION.md).

R12 scope: [strict types, lint and native negative/positive probes](R12-VERIFICATION.md). Install dependencies using npm ci; Oxlint is a locked dev dependency. The Node major is declared in package.json and enforced by release verification. Native probe artifacts are outside the app and are not production assets.

R13 current verification: [reader orchestration and CSS record](R13-VERIFICATION.md). Run `npm run verify:release` for the full current candidate (210 browser cases); focused diagnosis: `npm run test:e2e -- --workers=1 --grep "Reader cascade|ownership"`. R12’s two incorrect Pause-label expectations are corrected; a fresh browser result is required.
