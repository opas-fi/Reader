# N05 — optional cache diagnostics and strict release evidence

Status: **Done — full local verification passed.** This change is confined to test/helper/documentation files. No application, public asset, browser case, dependency or configuration change.

## Accepted baseline

The completed N04 user run passed 716 unit cases and all 256 browser cases, with no skips/flakes. Its verified source/build receipt matched every source file before N05 changes. Reports are archived outside the app as n04-user-716-passed.json, n04-browser-256-passed.json and n04-verified-release.json. N04 and the quiet Page restore follow-up are accepted.

## Diagnostic export contract

The complete cache-session regression used to write r11-profile-current.json before checking its cache assertions. A denied file open prevented those assertions from running. A deterministic EPERM regression reproduces this exact old failure; evidence is n05-cache-permission-before.txt.

The cache traversal now always runs independently of diagnostic export. It covers 922 real loader resources, including the reflection catalog. Every existing fetch-count, 64-entry / 8MiB bound, active-object identity and refetch assertion remains. Test transport state is isolated by invalidating its inventory before traversal; no runtime cache policy changes.

By default no cache diagnostic file is written. To request one, set READER_CACHE_REPORT to a writable output path before running the test. Only EACCES, EPERM and EROFS from optional export are classified as unavailable; the test console records the result and all cache assertions continue. Report serialization defects and unexpected I/O errors still propagate. A failed optional write may leave an older file untouched, so use a new filename or verify its timestamp before treating it as current evidence.

This test-only helper is under src/test and is not imported into the reader or required release tools. It must never wrap required release receipts or reports. Required release identity/source/build writes retain their existing fail-on-error behavior. A native regression makes the required receipt destination unwritable and proves failure propagates even when optional cache export is configured. The release wrapper's strict failure behavior remains unchanged.

## Verification

The real full cache traversal is exercised three ways: default/no export, requested successful export and requested export with deterministic EPERM. The same cache assertions execute in every case; the permission test verifies an export was attempted. Helper cases cover all three permission codes, parent-directory denial, successful exact serialization, no-write default, unexpected errors and invalid serialization. Required receipt writes are tested separately.

An actual requested filesystem export also passed: 922 resources/fetches, 64 retained entries and 216,724 retained serialized bytes. This is serialized JSON retention, not browser heap size. Its file is n05-cache-diagnostic.json outside the app. No default report-write dependency remains in this regression; other required test fixtures and release outputs still require their own writable locations.

Commands from quran-reader:

```powershell
npm run test -- cache-session --maxWorkers=1
npm run test:docs
```

Optional export in PowerShell (choose a new writable filename):

```powershell
$cacheReportPrevious = $env:READER_CACHE_REPORT
try {
  $env:READER_CACHE_REPORT = '../workspace/quran-reader-artifacts/reports/cache-diagnostic-manual.json'
  npm run test -- src/test/json-cache-session.test.ts --maxWorkers=1
} finally {
  if ($null -eq $cacheReportPrevious) { Remove-Item Env:READER_CACHE_REPORT -ErrorAction SilentlyContinue }
  else { $env:READER_CACHE_REPORT = $cacheReportPrevious }
}
```

For a new complete source/build release receipt, run npm run verify:release. No new browser behavior needs acceptance for N05: every built file is byte-for-byte identical to the user's accepted N04 artifact. This reuses that artifact's browser evidence and does not claim a new browser execution against changed tests/docs.

## Final evidence — 22 November 2026

731/731 tests across 88 files pass; all 716 accepted test identities remain with multiplicity and 15 cases were added. The runtime scope remains unchanged: strict 100% across 78 modules (statements 1832/1832, branches 1481/1481, functions 551/551, lines 1436/1436). Six native documentation/identity cases, lint, strict types/build and documentation checks pass. No thresholds, assertions, timeouts, retries or release-write policy were weakened.

Every production file matches n04-verified-release.json by path, byte count and SHA-256. Runtime source/public assets and browser tests are unchanged. That artifact already passed all 256 browser cases; no new browser run is claimed for changed tests/docs. A fresh whole-source receipt remains the responsibility of npm run verify:release at the next release verification.

Reports outside the app: n05-cache-permission-before.txt (original EPERM reproduction), n05-unit-results.json, n05-coverage-run.txt, n05-focused.txt, n05-export-actual.txt, n05-cache-diagnostic.json and n05-verification.json. N06/mobile usability assessment and N07/measured highlighting performance are the two remaining reviewer items. Existing external release acceptance and optional Tafsir work remain separate.
