> Current app version: **v0.4.0** (pre-production beta). [Release status](../RELEASE-STATUS.md) contains the current verification/acceptance state; older dated results below remain historical.

# Failure recovery and reader-facing diagnostics

Agreed UX: show a neutral localized Retry control where action is needed; do not print technical exception messages, HTTP status codes or stack traces in the reader. Failed selected translations are not silently replaced by a different language.

## Recovery contracts

- R18 mobile layout: Chapter header/player stay outside `.chapter-content`; Page header/footer stay outside `.mushaf-paper`. Only the reading pane scrolls within the bounded mobile viewport. Chapter follow/up actions use the pane on mobile and the document on desktop. Listen for pane scroll events when tracking reading position; do not reintroduce unconditional window scrolling. The site footer is Home-only, not an additional Page-reader row. See [frame verification](R18-VERIFICATION.md).

- R05: [protected preference access](PREFERENCE-RECOVERY.md) keeps settings usable in memory when browser storage is denied or full, including i18n startup. Saved choices are validated. A root render boundary provides neutral localized Retry/Chapters controls and dev/debug-only caught-error diagnostics; it does not replace async recovery. Normal persistence, independent theme/background settings and palette synchronization remain intact.

- R04: [resource-specific contracts](RESOURCE-CONTRACTS.md) reject malformed current reader JSON before shared caching or rendering. Required resources use the existing neutral Retry; optional word data falls back, while invalid/absent reflection data leaves actions disabled and renders no placeholder. Exact configured reciter/verse URLs and local paths are required. R03 retains contextual Page completeness and R01 retains request deadlines/deduplication. This does not certify audible timing or validate all legacy/debug formats.

- R01: shared JSON requests have a 30-second deadline covering both fetch and body parsing. Expiry aborts the request and removes its pending entry so Retry can fetch again. Explicit invalidation also expires pending work. Request identity guards prevent old completion/cleanup from caching over, or deleting, a newer request even if a transport ignores abort.
- Consumers of the same URL share one pending request. Unmounting/stopping one reader does not abort a request still useful to another consumer or speculative preload; that shared request retains its own deadline. A healthy shared request may be reused on retry. Expired/invalidated requests are never reused.
- Playback has a separate 30-second preparation budget beginning before metadata resolution, including Basmala lookup, initial media metadata, seek and the initial play promise. Loading metadata does not reset that budget. After a completed Basmala, preparing the main clip gets a fresh 30-second budget. Active playback itself is not time-limited. Timeout clears busy state and exposes existing localized Retry controls. Stop/navigation cancels preparation without showing an error; late completions cannot restore old playback.
- Chapter catalog loading/error is explicit. While chapter details are unavailable, a compact header keeps the chapter-list link usable; localized Loading/Retry appears as appropriate. Catalog and verse failures share one Retry that rechecks both resources without discarding healthy cached audio/content. Recovery restores the full header/settings and footer for the current route and selected verse, including navigation made during loading. Page catalog retry remains unchanged.
- R03: Page content is indexed by explicit verse number and must contain every verse required for that page. Duplicate/non-positive/non-integer numbers, wrong containers, unusable Arabic/identity, and blank/non-string selected translation text are rejected. Only the unusable dependency is evicted, including embedded English verse data when selected; explicit Retry refetches corrected bytes. Healthy verses, words and other Surah translations remain cached, including on multi-Surah pages. Reordered valid entries render canonically. Selected translation is preserved; there is no language substitution. This validates Page-required content, not all catalog/audio schemas (R04).

- The skip link prevents the default hash change, focuses the `tabIndex=-1` main element and scrolls it into view. It preserves the HashRouter route and selected-verse query.
- `useJsonResource(url, revision)` keeps success caching/request deduplication and reruns a failed resource when revision changes. Failures are not cached as successes.
- Page Retry increments one revision used by both the chapter catalog hook and page-content loading. A catalog failure now recovers without navigation or remounting.
- Chapter/Home catalog and verse loading use the same revision mechanism. Chapter audio Retry discards invalid cached metadata when necessary, or retries playback for the selected verse.
- `useMultiTranslation` exposes `texts`, `failed`, `loading` and `retry`. A failed or unusable selected translation produces a Translation · Retry control. Successful data remains cached; invalid cached data is evicted before retry. No English text is relabeled as Finnish. Requests finishing after a reader/language change do not replace its current state.
- Imported translations are matched by their one-based verse numbers. Reordering is supported. Duplicate/missing/out-of-range/noninteger numbers and blank or invalid text reject that edition until it is corrected and retried, rather than placing text under the wrong verse. Current source files remain unchanged.
- Audio controls remain retryable; technical load/decoder messages are not rendered. Retry is explicit rather than an unbounded automatic loop.

## Developer console

`src/utils/debugDiagnostic.ts` logs in Vite development mode, or in a build explicitly made with `VITE_DEBUG=true`. Ordinary production builds omit these console calls at runtime. Test mode is quiet unless a test enables diagnostics deliberately.

```powershell
npm run dev
```

For a local diagnostic production build:

```powershell
$env:VITE_DEBUG = 'true'
try { npm run build } finally { Remove-Item Env:VITE_DEBUG -ErrorAction SilentlyContinue }
npm run preview
```

Inspect browser DevTools Console and Network. Vite variables are build-time configuration: removing the environment variable does not change an already-built diagnostic bundle. Rebuild normally before publishing the normal production artifact. Browser-generated network/media console entries are independent of the app logger.

For source identity, `document.querySelector('audio')?.currentSrc` still identifies the actual local/provider file. Do not publish test exports, raw listening notes or developer reports as application pages.

## Validation rather than coverage alone

`src/test/reliability-recovery.test.tsx` verifies successful recovery after failed catalog/translation/verse requests, invalid-cache replacement, route-preserving skip focus and quiet production diagnostics. `e2e/reliability.spec.ts` checks real browser navigation/focus, favicon delivery and resource retries with injected HTTP failures. These resource tests do not mock media, but they do not play real audio either.

The complete browser suite still uses Chromium for desktop and iPhone emulation. Audio cases using `e2e/ayah-media.ts` inject media behavior. Those tests cannot certify Safari, actual buffering/decoder timing, user-gesture restrictions or device volume. Use a real iPhone/Safari and desktop listening checklist before production sign-off. Strict 100% code coverage is retained, but recovery assertions and real media acceptance are separate requirements.
