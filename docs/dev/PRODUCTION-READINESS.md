# Verification and remaining acceptance

[Release status](../RELEASE-STATUS.md) is the single current count/status summary. This page defines the verification contract, not another set of milestone counts.

## Reproduce the automated checks

Prerequisites: Node 24, npm, PowerShell 7, installed locked dependencies, Chromium installed with the project's Playwright version, and free port 4173. Stop old preview servers to ensure the newly built artifact is served. Run from the app directory:

```powershell
npm ci
npm run test:e2e:install
npm run verify:release
```

The source-comparison check requires ../ayah-timing-data with raw API JSON and receipts. Page metadata verification also requires the canonical input ../planning/prompts/new/metadata/verses.js. Keep that relative layout when restoring these verification inputs; planning board Markdown files are optional. Optional HTML review tools require ../workspace/quran-reader-tools. Neither is imported by the normal runtime/build. See [workspace layout](WORKSPACE.md) and [audio deployment](AUDIO-DEPLOYMENT.md). Local MP3s are optional for provider-only builds; real local-library regression/acceptance needs the documented pilot files.

The command fails on any required command failure. It runs documentation checks, lint, strict app/test/node types, native positive/negative gate probes, page metadata consistency, paired verse-MP3 source consistency, strict full coverage, a production build, then the production-preview browser suite. Reports go to ../workspace/quran-reader-artifacts. Release evidence records the candidate's source and built-file hashes; edits after that require a fresh run.

For an existing staging URL, pass -BaseUrl through the release script. This runs the browser suite against that host; it does not establish that the deployed artifact equals the local build. Compare published artifact receipts and complete hosted media acceptance separately.

```powershell
pwsh -NoProfile -File scripts/verify-release.ps1 -BaseUrl https://your-staging-host.example/
```

## Acceptance beyond automation

- Actual Safari/iPhone and intended desktop devices: verse selection, seek/pause, Basmala, continuous following, word highlighting, local/provider fallback, buffering and volume. Listen to both reciters and the known passages in 2:17, 37:130 and 60:11–13, plus mid-Surah 1 and first/last verses of 112–114.
- Real keyboard/screen-reader testing and the reported Firefox responsive/rotation layout check.
- A supplied HTTPS host: JSON/MP3 MIME, missing-resource recovery, byte ranges, cache/version behavior and actual deployed playback. Root hosting remains the default. Repository-path support is implemented but browser/actual-host acceptance remains pending; see [GitHub Pages](GITHUB-PAGES.md).
- Locked clean install/build evidence, explicit content/experimental-label/provider/font approval, identifiable backup and tested rollback.

No test count or coverage percentage replaces these checks. Technical diagnostics belong in development/debug Console; users receive neutral localized recovery controls.

Prior dated results remain in [historical verification notes](../history/PRODUCTION-READINESS.md-before-R14.md). The live app uses paired individual-verse MP3s; historical whole-Surah/FLAC audit flags are separate diagnostics, not current runtime offsets.

The reference release command uses one unit-test worker to bound CPU/memory contention on full-Surah DOM tests. It retains file isolation, every assertion and the same 15-second test timeout and 100% coverage gates. Faster focused commands may use the configured two workers; add --maxWorkers=1 when diagnosing a constrained machine.

## Final closure tooling — 22 November 2026

The full release command also runs native Home-assessment/rollback regressions, captures 45 Home scenarios and rehearses restoration of the exact receipt-bound artifact before publishing its final receipt. [Final acceptance](FINAL-ACCEPTANCE.md) lists evidence, local browser-launch restrictions and the remaining manual/host checklist. Tafsir app integration stays on hold. Original dated milestone prose does not override current release status.
