> Current status: **Done for the measured policy scope**. Full production browser 194/194 and unit 599/599 passed; source fingerprints matched. Actual 24-chapter Chromium traversal stayed within 64 entries / 8MiB. Post-GC Page samples were roughly 14.5–18.3MB; return to chapter 1 was 13.7MB. This supports the policy, not an all-device leak guarantee. Evidence: r11-browser-194-passed.json, r11-verification.json and cache-1795192074725.json under workspace reports. Earlier pending notes below are historical.

# R11 — bounded long-session JSON cache

20 November 2026. Verification pending current browser and real-browser heap profile.

## Measurements and decision

A traversal through the actual loadJson reader/validators loaded 921 available resources: all 114 chapters, Arabic/word files, Finnish/Finnish Legacy translations, both reciters' verse timing metadata, available English/Finnish reflections, both introduction languages and the catalogue. The transport was filesystem-backed fetch in the component-test environment. Before the fix, the shared cache retained all 921 resources: 27,843,590 serialized UTF-8 JSON bytes (28,359,947 raw file bytes). This is not a browser heap measurement.

The bounded run of the same traversal retains 64 entries / 216,724 serialized bytes at its end. The small end value reflects the short final Surahs; it is not a universal memory prediction. The largest complete chapter working set in this inventory is chapter 2 at 2,621,027 serialized bytes, including both reciters and language resources.

Policy: at most 64 shared entries and 8MiB of serialized JSON payload, evicting least recently used references. Eight MiB permits several large current working sets; the entry limit bounds accumulation of many small resources. Constants live in src/utils/jsonCache.ts. These are shared-index payload limits, not total JS heap/browser process limits; object/React/DOM overhead, active component references and the browser HTTP/media caches are separate.

Each successful validated resource is weighed using UTF-8 JSON serialization. A resource larger than the byte budget is returned normally to its consumer but not retained in the shared index. Cached null/undefined remain distinguishable from a missing entry through has. Replacements and explicit deletion update byte accounting. Access refreshes recency. Diagnostics return fresh counters only, with no payloads or URLs.

## Safety and regressions

Eviction removes only the cache index reference. It never mutates existing objects or changes mounted content. A later consumer may refetch an evicted resource; active readers keep their data. Pending requests remain in their independent map: pressure does not cancel shared work. Identity/deadline/invalidation guards, retry and stale-response protection are unchanged.

The complete-traversal regression failed before the change (921 retained entries versus the requested bound). Other new tests cover count/byte pressure, recency, replacement/deletion, oversized responses, null/undefined, immutable counter snapshots, preserved mounted data, refetch after remount, pending deduplication under pressure, timeout/invalidation retry and late-response rejection. Existing resource, page failure, local-first and audio suites remain unchanged. Red/current inventories: workspace/quran-reader-artifacts/reports/r11-profile-before.json and r11-profile-current.json; red tests r11-before.json; focused tests r11-focused.json.

Two production-browser cases traverse Chapter content with both Finnish translations, Page Arabic/translation views and a return to an older chapter. They require correct content and an actual refetch after eviction. Browser discovery passes; execution pending. No word/audio metadata, timing logic, source selection or media elements changed.

## Real-browser profile

After release verification finishes, keep the Vite dev server running in terminal A:

```powershell
npm run dev -- --host 127.0.0.1 --port 5173 --strictPort
```

In terminal B:

```powershell
npm run profile:cache -- --chapters 24
```

Use --chapters 114 for the full catalogue. The tool uses real Chromium navigation, alternates English/Finnish UI, selects both reciters, loads both Finnish translations, includes Page visits and returns to chapter 1. It imports the existing Vite source module only to read cache counters; no global/UI diagnostics are introduced into the app. A development server is required; production bundles intentionally do not expose source module URLs.

Samples contain actual cache counters, Chromium post-GC JS heap, DOM counters and JSON request counts. GC is forced at sample points for retention comparison. JS heap includes application/React/current content; it excludes native media and total browser-process memory. Do not infer a flat heap from the cache payload bound. The script does not play audio. Reports: workspace/quran-reader-artifacts/reports/json-cache. CLI syntax/help and production build pass; real execution is pending because this environment cannot launch Chromium (spawn EPERM).

## Verification commands

```powershell
npm run test:e2e -- --workers=1 --grep "Cache eviction"
npm run verify:release
```

Prior R10 candidate: 192/192 browser cases and 592 unit tests passed; both reciters' local 112:2–4 real-media measurements recorded natural transitions. Its source hashes matched before R11 edits. This does not certify the changed R11 candidate. R10 provider/audible/Safari acceptance, R07 screen-reader and R18 Firefox acceptance remain separate pending evidence.

Full unit verification: **599/599 tests across 71 files passed**, strict **100% coverage** across 67 runtime modules (1694 statements, 1335 branches, 504 functions, 1363 lines). Production build passes; profile CLI syntax/help passes; two browser cases discovered. Reports: `workspace/quran-reader-artifacts/reports/r11-unit.json` and `r11-verification.json`. Current browser/profile evidence remains pending.

## Diagnostic export update — N05

The current cache-session inventory includes 922 resources after adding the reflection catalog. Diagnostic export is opt-in via READER_CACHE_REPORT; default test runs no longer rewrite r11-profile-current.json. Existing files remain dated historical evidence until an explicitly requested export succeeds. Cache bounds/identity/refetch assertions still run with export disabled or denied. See [N05 contract and commands](N05-VERIFICATION.md).
