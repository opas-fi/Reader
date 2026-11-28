# R04 — runtime data contracts and audio identity

20 November 2026. **Done:** implementation, focused/full unit suite, strict coverage, build and metadata checks pass. The user’s browser run started 20 November 2026 at 12:20:10 UTC and passed all 20 recovery cases, with no skips, failures, flakes or report errors. Before R05 edits, all 155 recorded source/config/test hashes matched. Preserved evidence: `workspace/quran-reader-artifacts/reports/r04-2026-11-20/browser-user-passed.json`. Package version remains 0.4.0.

## Change and acceptance

Current reader resources are validated before entering the shared JSON cache: catalog, verses, translations, optional words/reflections/introductions, verse audio metadata and local audio inventory. Invalid required data uses existing localized Retry without technical errors in the reader. Optional failures preserve Arabic fallback, disabled reflection actions and no empty placeholders. Rejected data is not cached, so corrected server data can be fetched again.

Exact configured reciter folders, canonical verse filenames and local paths are checked, not merely an allowed host. Current provider URLs, grouped/repeated positions and timestamps are retained unchanged. The local inventory builder still verifies MP3 signatures and receipts; runtime validation is not an independent checksum of delivered media. See [resource contracts](RESOURCE-CONTRACTS.md) for the precise scope and limitations.

Existing contracts are preserved: Page Arabic can read without optional embedded English; selecting English or loading Chapter mode with that field absent offers recovery. Explicit positive word positions are retained even when they do not start at one. Complete reordered Chapter verses render canonically without mutating cached arrays. Missing/blank reflection entries remain unavailable. Shared requests retain R01 deadlines, deduplication and stale-response isolation.

Redundant Page row-shape guards were replaced by the shared boundary; contextual Page completeness remains in `pageContentRows`. Chapter-specific English completeness remains in `useVerses`. This avoids repeating deep audio validation on every word tick.

## Regression evidence

Temporarily disabling the validation call reproduced three new regressions: malformed catalog rendering, malformed Chapter verses, and acceptance of wrong-verse audio metadata. The guard was restored immediately after the run. Evidence: `workspace/quran-reader-artifacts/reports/r04-before-guard.json`. The dated original audit probes remain historical evidence outside the acceptance suite.

New tests include 125 contract cases and 16 runtime recovery cases. They cover wrong top-level shapes, duplicate/missing/out-of-range IDs, malformed word/reflection entries, optional fallback/reload, non-finite/reversed intervals, malformed mapped positions, reciter/verse URL mismatches, local path mismatches, corrected-response Retry and canonical rendering. The published-asset test reads every current reader JSON asset and the actual verified local inventory, checks acceptance, and asserts source objects are unchanged. Existing local-first, grouped-word, Basmala, selected-verse, preload and page-boundary cases remain in the full suite.

Older valid-data fixtures were updated to complete published records where required: catalog/verse caching, stale navigation, verse-audio source tests and Page retry. Audio tests now exercise the actual shared loading boundary rather than mocking it away. The introduction formatting fixture uses a valid chapter number. English reflection context uses a complete verse document. A Page test now observes rejection of wrong-typed/blank English at the earlier shared boundary, retaining Retry and correct-language assertions. Existing assertions were retained; no tests were removed/skipped, no thresholds lowered and no coverage scope excluded. The original explicit-word-position and Arabic-without-English tests remain intact.

## Checks

```powershell
npm run test:coverage:100 -- --reporter=dot
npm run build
npm run metadata:pages:check
npm run check:audio:ayah
npm run check:chapter-names:fi
```

Full suite: **531 tests / 59 files**, strict **100% coverage across 62 runtime modules**: statements 1591/1591, branches 1278/1278, functions 476/476, lines 1289/1289. Build passes. Canonical Page/Juz metadata matches; all 228 published audio documents / 12,472 MP3-relative-timing pairs and 114 Finnish chapter names verify. Public assets are unchanged.

Final unit JSON: `workspace/quran-reader-artifacts/reports/r04-final-unit.json`. Source/build fingerprints, current coverage and command outcomes are saved under `workspace/quran-reader-artifacts/reports/r04-2026-11-20/verification.json`.

## Browser acceptance completed

```powershell
npm run test:e2e -- --workers=1 --grep "Resource contracts|Chapter catalog|Page content Retry|Page Retry|stalled audio metadata"
```

This discovers **20 cases**: eight new R04 cases across desktop/mobile, plus the 12 previous recovery regressions. New scenarios cover malformed catalog recovery, malformed Chapter verse recovery, optional words/reflections in both modes, and wrong-verse metadata/local inventory rejection before playback followed by Retry. The full browser suite has 110 cases. The local attempt stopped at `spawn EPERM`; the subsequent user run passed all 20 cases and closed this item-specific gate. Mocked media does not certify audible synchronization, actual buffering or Safari. Final production-browser/device/hosting gates remain open.

Before R04 edits, the user's prior 12-case browser run passed with no failures/skips/flakes; R03 source hashes matched. Reports were preserved in both R02/R03 evidence directories, and both todos are Done. R04 acceptance is complete; **R05: preference storage resilience** follows.
