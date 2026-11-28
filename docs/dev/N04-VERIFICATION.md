# N04 — localized recovery and partial Page reflections

Status: **Implemented; local verification passed, browser acceptance pending.** This is recovery for the existing reflection feature, not Tafsir integration. No audio timing/source/preload, reading-position policy, font size or viewport/CSS change.

## Home

Home uses common.loading with role=status in English, Finnish and Arabic. A failed chapter catalog has a neutral localized explanation in role=alert and the existing Retry reloads it. Readers never see HTTP status, resource paths or exception messages. Technical diagnostics remain in development/debug Console.

## Reflection availability and publication

Published coverage is declared in public/data/metadata/reflection-catalog.json:

```json
{
  "schemaVersion": 1,
  "languages": { "en": [1, 2, 3, 4], "fi": [1, 2, 3, 4] }
}
```

This declares chapter files, not complete per-verse coverage. Missing verse keys, empty maps and blank strings remain unavailable: actions stay disabled and global display produces no empty box. An undeclared chapter is normal absence and is not requested. A declared file returning 404/500, malformed JSON or invalid content is a recoverable failure. A failed/malformed catalog is also recoverable; it must not be treated as proof that all content is absent.

The catalog is fetched only for enabled global Page reflections and shared through the existing validated bounded JSON cache. Individual verse and Chapter reflection behavior stays unchanged. No public JSON is imported as a JavaScript module.

When adding or removing reflection files:

1. Keep real content at public/data/reflections/{language}/{chapter}.json. Keys are canonical verse numbers and values are strings; partial/blank coverage is supported. Do not invent missing reflections.
2. Regenerate the declared file list from actual filenames, not assumed complete coverage:

```powershell
npm run metadata:reflections
npm run metadata:reflections:check
npm run test:reflection-catalog
```

3. Run the full release suite. npm run build now checks the catalog before compiling; verify:release and test:all also check it and run the four native catalog tests. Keep the generated catalog in the source backup and deploy it alongside the matching reflection files. Validating file presence/shape does not certify editorial correctness.

## Partial loading and Retry

usePageReflections owns catalog/content loading separately from Page route/content/audio. It requests only declared chapters on the page. Successful results become visible without waiting for every sibling. Blank entries are filtered. Failed requests expose a neutral localized recovery message and contextual Retry while the Quran and successful reflections remain readable.

Retry invalidates only failed files, retains held successful results even if their shared cache entries were evicted, and reuses in-flight requests through the shared loader. Retrying the catalog reloads that dependency. Page/language/availability owners and effect cleanup reject stale completions, including after disabling reflections or unmounting. Transport/parse/schema errors are never rendered in the reader. Existing shared timeout/retry and resource validation remain authoritative; no guessed fallback language/text is inserted.

## Regressions and evidence

Three Home cases failed before localization/status recovery. Four Page UI cases fail against the prior Page loader with current message fixtures (n04-page-before.txt in the isolated workspace). After implementation, the focused recovery/resource tests pass. New cases cover EN/FI/AR announcements and retry; mixed successes/failures; held content across cache eviction; pending-request reuse; catalog errors; declared 404 and malformed content; known absence/blank maps; cached data; invalid pages; language/page changes, disabling and unmounting; plus catalog schema and filename validation.

Final local checks: **716/716 tests across 85 files**, all 688 prior case identities retained with multiplicity, 28 new cases. Unchanged strict 100% scope across 78 runtime modules: statements 1832/1832, branches 1481/1481, functions 551/551 and lines 1436/1436. Four native catalog and ten existing packaging tests pass; 3,345 real local HTTP assertions cover bundled/provider/external modes with identical compiled assets. Lint, strict types/build and release tooling probes pass. Documentation checks/results and source/build fingerprints are recorded with the candidate receipt.

Fourteen new browser cases bring discovery to **256**. These include EN/FI/AR Home and mixed Page recovery plus malformed-catalog retry on desktop/mobile; existing quiet restore and audio/recovery cases remain. Browser launch here is blocked by spawn EPERM. Discovery and unit mocks are not a browser or audible-device pass.

Reports outside the app: n04-home-before.txt, n04-page-before.txt, n04-unit-results.json, n04-coverage-run.txt, n04-packaging.txt, n04-tooling.txt, n04-browser-attempt.txt and n04-verification.json.

From quran-reader:

```powershell
npm run verify:release
```

The command includes catalog freshness/native fixtures, all current tests, production build/browser and source/build receipt. N05 (optional diagnostic-report permissions) is the next item after browser acceptance; do not confuse optional report export with required release evidence.
