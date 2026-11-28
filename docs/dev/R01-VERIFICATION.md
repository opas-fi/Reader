# R01 — bounded loading and playback preparation

20 November 2026. Status: **Done**. Implementation, unit coverage, build and data checks pass. The user's browser run passed both desktop and mobile cases with no skips, failures or flakes. This is not a production sign-off; full release/device/hosting gates remain open.

## Backup before editing

Ran `node scripts/backup-source.js v0.2`: 1,792 files, 136,722,861 bytes, each copied file SHA-256 verified. The backup was subsequently moved into `D:/Holy-Reader/zip/V02`: `quran-reader.zip` plus `examples.zip`, with the original manifest and restore README. Re-read both ZIP archives and verified all 1,792 files against that manifest. No archive was overwritten. The requested backup label does not change package version 0.4.0. The app backup includes source, tests, docs, scripts and public data/audio; excludes dependencies, builds and generated results. Adjacent workspace tools/raw archives remain separate dependencies documented in the developer guide.

## Change and regressions

`useJsonResource` now bounds fetch and body decoding at 30 seconds, aborts expired requests and removes them from pending work. Explicit invalidation expires pending requests too. Success and cleanup are guarded by request identity; ignored aborts and late results cannot poison a new cache entry. Shared consumers still deduplicate requests. A consumer leaving does not cancel another consumer's request.

`AyahPlayback` starts its 30-second budget before resolving metadata, covering the main verse, optional Basmala lookup, media metadata, seek and initial play promise. Native metadata readiness no longer clears the deadline prematurely. Stop/selection changes settle pending preparation and generation guards reject late work. A completed Basmala starts a fresh budget for preparing the main clip; ordinary active playback is unlimited. Late play notifications without a current clip cannot resurrect a failed/stopped session. Shared JSON work keeps its independent deadline after playback cancellation.

New cases in resource-lifecycle, ayah-playback and reliability-recovery cover hung fetch/body, same-URL deduplication, timeout/retry, late success/rejection, response-completion invalidation races, multiple consumers, neutral in-route Retry, Basmala lookup/transition, a hung play promise, stop and completion/cancellation microtask boundaries. The pre-fix run reproduced indefinite waits and missing recovery. Existing local-first, selected-verse, native-end, page-boundary, grouped-word and preload checks remain in the full suite. Provider timing files and source selection are unchanged.

Two existing test adjustments preserve their behavior assertions: the Finnish Legacy fetch expectation now also requires an AbortSignal; cross-chapter asynchronous end events are wrapped in React `act` so state updates finish inside the test boundary. No test was skipped/deleted and no persisted threshold or coverage scope was weakened.

## Verification

From `D:/Holy-Reader/quran-reader`:

```powershell
npm run test:coverage:100 -- --reporter=dot
npm run build
npm run metadata:pages:check
npm run check:audio:ayah
npm run check:chapter-names:fi
```

Full suite: **364 passed across 55 files**, **100%** statements (1497), branches (1133), functions (434), lines (1232), across 60 runtime modules. All current tests are retained. Page/Juz metadata matches; all 228 audio metadata documents / 12,472 verse pairs and 114 Finnish names verify against their sources. Build passes. Focused recovery tests also pass after the final assertion typing correction.

## Browser verification completed

The user ran the new recovery case in desktop and mobile projects. Saved report started 20 November 2026 at 11:43:08 UTC: **2 expected, 0 unexpected, 0 skipped, 0 flaky**, no report errors. Before R02 edits, all R01 source/test hashes matched its verification record. Preserved evidence: `workspace/quran-reader-artifacts/reports/r01-2026-11-20/browser-user-passed.json`, with the matching hashes and browser summary in `verification.json`. The original local attempt could not launch Playwright (`spawn EPERM`); the user's successful run closes that item-specific gap. Re-run when related code changes:

```powershell
npm run test:e2e -- --workers=1 --grep "stalled audio metadata"
```

For the final candidate, run the full production-browser gate:

```powershell
npm run verify:release
```

The new browser case holds the audio metadata request, advances the clock past the deadline, requires localized Retry without technical error text, then allows a fresh request and requires audio controls to recover on the same route. Mocked clocks/media and coverage do not certify real Safari playback or audible synchronization; the existing device/listening release gates remain open. R02 catalog recovery is tracked separately.
