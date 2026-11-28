# Four reviewer priorities — 22 November 2026

**Accepted completion, 22 November 2026:** all four fixes are Done. User run passed 803 units at strict 100%, 340 browser cases and 45 Home / 126 mobile scenarios with zero findings; source/build and rollback match. Archived evidence: priorities-completion.json and priorities-accepted-release.json. Earlier pending/failure notes below record the investigation, not the current status. Only manual/device/owner/host acceptance remains.


The preceding user checkpoint passed 778 unit and 298 browser cases, plus all 45 Home assessment scenarios without findings. Source/build identity matched before these changes. Archived reports are named closure-accepted-release.json, closure-user-unit.json and closure-user-browser.json outside the app.

## Resulting behavior

- PlaybackRecovery supplies the same neutral EN/FI/AR verse message and Retry in Chapter and Page modes. Technical errors remain in debug Console. The controller's explicit retry preserves target verse, reciter and single/continuous intent; ordinary toggling is unchanged. It does nothing without a current failure and remains inert after disposal through the hook. Chapter metadata preparation still uses its existing resource invalidation/reload path.
- Chapter back/theme/language native controls receive the existing 44px minimum hit area at tablet and desktop widths as well as phones. Compact language borders no longer reduce the select's hit area to 42px. Header layout, Surah-width assertions, palette and footer remain unchanged in intent; rendered regressions need a fresh run.
- A localized NotFoundPage provides a main heading, explanation and index link. Exact route matching prevents unknown reader subpaths from receiving the bounded reader frame. Skip-to-content retains the route and focuses main.
- Arabic name search ignores combining marks/tatweel; Arabic-Indic and Eastern Arabic-Indic digits match canonical chapter numbers. Normalization uses search copies only. Finnish accents, transliteration matching, canonical numbers and all displayed source text remain unchanged.

Home hero destination choices, carousel composition, copy-control design and disabled Tafsir are outside this change. No content/timestamp/source files were changed.

## Verification

Focused source tests cover EN/FI/AR, both reciters and both modes, mid-Surah failure/retry, retained single-verse completion, exact source/target, unknown/mistyped-route focus/recovery, both digit sets, marked/unmarked Arabic, unchanged names and negative search queries. Before implementation the focused run exposed missing search and verse-message behavior. An added controller test verifies retry cannot restart healthy/disposed playback. Existing test identities and assertions are retained.

Browser discovery: 340 cases in 26 files, including 42 new cases for recovery, navigation, search and portrait/landscape/tablet hit areas. Media behavior in these cases is mocked; they cannot certify audible synchronization or physical-device playback. Local browser launch is blocked by spawn EPERM; no current-candidate browser pass is claimed.

```powershell
npm run verify:release
npm run assess:mobile
```

Wait for successful full verification before the second command. Inspect the refreshed mobile report to confirm the previous 44px recommendations are resolved without selector truncation, overflow or frame regressions. The accepted baseline audit had 66 warnings and zero errors; that was not full 44px compliance. See [final acceptance](FINAL-ACCEPTANCE.md) for the separate manual/host checks. Tafsir integration stays on hold.

Final local verification: 803 tests / 95 files pass at strict 100% across 83 runtime modules (1,915 statements / 1,533 branches / 577 functions / 1,469 lines). All 778 accepted case identities remain. Lint, strict types, production build, docs checks, six native docs/identity, five acceptance-tool and nine geometry cases pass. Report: priorities-unit-results.json; manifest/evidence: priorities-local-verification.json. Page recovery is layered above the verse-action panel to keep Retry actionable. No public data or timing content changed. Browser execution and mobile audit are pending.

## Latest user run: six keyboard test failures

803 units passed; 334/340 browser cases passed. All six failures were the new unknown-route keyboard tests. Trace: first route passed, second hash navigation retained document focus and the test's Tab/Enter activated Home. Fresh-load checks now navigate through about:blank and explicitly assert skip-link focus before Enter. All existing route/main focus/index assertions remain. This changes test setup only; runtime/public/build identity remains identical. Lint/types and six-case discovery pass. Corrected browser execution is pending.

The fresh 126-scenario mobile assessment has zero findings, including zero under-44 recommendations. Report: mobile-controls/2026-11-22T15-16-25-373Z/report.json. It matches the current artifact. This closes automated target assessment, not physical-device acceptance. New audio/search browser cases passed. Evidence: priorities-keyboard-test-fix.json. Run full verify:release again; the mobile audit need not repeat for this test-only fix.
