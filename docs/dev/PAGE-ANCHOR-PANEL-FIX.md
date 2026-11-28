# Page position restore — keep verse tools closed

Status: **Applied; local verification passed, new browser acceptance pending.** The owner’s preceding release run finished successfully before integration.

## Reported behavior and cause

Switching from Chapter to Page mode carries a valid Surah:verse anchor. PageReader initialized its explicit selectedVerse/tools state from that anchor, so a floating action panel appeared immediately. A plain Page entry without an anchor did not show the panel. The same issue affected a saved Page resume link.

## Corrected behavior

Initialize explicit verse-action selection as closed. The validated route anchor remains independent and still supplies the position for reading scroll, mode links and saved resume. Only clicking a verse number opens its Play/Reflection/Tafsir/Copy actions. Closing those actions leaves position navigation available. There is no CSS hiding workaround, additional toolbar, source/timing/preload or preference change.

Both anchored mode changes and Home/Continue now restore quietly. Legacy unanchored/invalid Page URLs still fall back safely. Same-page anchor navigation closes a previously open panel. Explicit clicks still open and close normal tools and preserve their playback/reflection/copy behavior.

## Verification approach

The main source/build/reports were deliberately left unchanged while the user's release verification was running. A source copy under workspace/page-anchor-panel-fix has the same public assets and locked dependencies. Its only configuration difference redirects the Vite cache; reports and builds remain isolated. Optional canonical/archive inputs are linked without changing them.

Five strengthened anchor regressions failed against the old initializer before the fix. Thirty focused anchor/resume/action tests pass after it. Tests now assert closed-on-restore and clickable/open-on-demand, instead of requiring automatic panels. Existing case identities and coverage thresholds are retained. Lint, strict types and the isolated production build pass. Full coverage and final browser results are recorded below when complete.

On integration, run the full source/build/browser verification from quran-reader:

```powershell
npm run verify:release
```

Browser execution remains required; no visual or device result is inferred from source inspection. The screenshot identifies the unwanted action panel; restoring a position must not be treated as opening tools.

## Final local evidence

The preceding user run completed with 688 unit / 242 browser passes, no skips/flakes, and a verified source/build receipt. Archived as n03-user-688-passed.json, n03-browser-242-passed.json and n03-verified-release.json before applying this follow-up. No files were changed during that running suite. N02 and N03 are accepted.

The corrected isolated full suite passes 688/688 across 82 files, all prior identities retained, with unchanged strict 100% coverage across 77 runtime modules (statements 1800, branches 1441, functions 538, lines 1426). Main-app src and e2e files match the tested copy exactly; all built files match its production artifact by SHA-256. Thirty focused tests also pass directly in the main app. Main lint, strict types/build and docs checks pass. The isolation-only cache setting was not copied into the app.

Evidence outside the app: page-panel-unit-results.json, page-panel-coverage-run.txt, page-panel-before.txt, page-panel-focused.txt and page-panel-verification.json. Browser assertions were updated to require no panel on mode switch/resume and an open panel only after a verse click. The matrix remains 242 cases; fresh browser execution for this follow-up remains pending. Reload the dev page once because hot reload can retain the old open-panel state.
