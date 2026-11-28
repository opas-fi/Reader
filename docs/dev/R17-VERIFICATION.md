> Current status: **Done**. The user’s full production-browser run passed 188/188 without failures, skips or flakes; all source/config/test hashes matched r09-verification.json before R10 edits. Evidence: workspace/quran-reader-artifacts/reports/r09-browser-188-passed.json. Earlier pending/failure notes below are historical; release/device gates remain separate.

# R17 — readable Surah information

Added 20 November 2026 at the user's request before continuing R05 follow-up. Priority P2, normal queue position after R07. **Verification pending:** CSS and regression cases are implemented; unit/build checks pass, but browser execution here returns `spawn EPERM`.

The collapsed introduction preview was 0.82rem and the expanded body 0.875rem, compared with the translation default of 1.25rem. After user review, both now use `max(1rem, 16px, calc(var(--trans-font-size) * 0.9))`: 18px at the normal 20px translation size, with a 16px floor at the default browser root size. The accordion label follows that size; introduction headings use relative scaling, citations use 0.9em, and long text wraps inside narrow panels. A+/A− therefore changes the introduction as well as reader text. Content, HTML sanitization, language selection and accordion behavior are unchanged.

Four cases in `e2e/surah-info-typography.spec.ts` cover English/Finnish on desktop/mobile (320px mobile viewport). They compare computed preview/body size with translation size, check enlarged/restored sizes after actual A+/A− actions, check readable headings/citations and verify no horizontal overflow. These are actual browser-style assertions, not stylesheet text matching. The updated checks expect 90% of translation size with the minimum, and also exercise the smallest setting; no pre-fix browser pass/fail is claimed because browser launch is unavailable here.

Related R05 follow-up: the old mobile Close-click step is absent from the current test. It now requires the reciter sheet to close automatically, retaining all later playback/volume/navigation assertions. Three component tests cover that behavior under read/write/getter denial. The user's pasted failure still referenced the removed click; a fresh browser execution is needed to verify the corrected file.

Test reporting is also protected: `playwright test --list` now uses only the console reporter and cannot overwrite normal JSON/HTML execution evidence. Two unit cases check discovery/execution reporter selection; a real discovery invocation left the existing JSON report SHA-256 unchanged. The old 119/122 run and its failure artifacts remain archived in the R05 evidence directory.

## Verification

- Full suite: **561 tests / 64 files**, strict **100%** coverage across 64 runtime modules (1628 statements, 1282 branches, 487 functions, 1313 lines).
- Build passes; all previous introduction formatting/loading and reader tests remain in the suite.
- Browser suite: 126 cases total, including four typography cases. Actual browser acceptance remains pending; the local targeted attempt failed to spawn.
- Public content/audio, timing metadata and playback logic are unchanged. The new runtime change is introduction CSS; the reporter change affects test infrastructure.

Run from the app directory:

```powershell
npm run verify:release
```

For focused diagnosis:

```powershell
npm run test:e2e -- --workers=1 --grep "Surah info typography|Preference recovery keeps reading"
```

That selects ten desktop/mobile cases (four typography plus six storage-denial cases). The full production verification remains recommended for final acceptance. Source/build hashes and report-preservation evidence: `workspace/quran-reader-artifacts/reports/r05-r17-2026-11-20/verification.json`; full unit JSON: `workspace/quran-reader-artifacts/reports/r05-r17-final-unit.json`.

User feedback adjustment, 20 November 2026: full-size introduction text was too large. Reduced to 90% of translation size with a 1rem minimum while preserving A+/A− scaling. Browser checks now require this relationship at normal/enlarged/restored/minimum settings. The earlier exact equality contract is superseded by this requested behavior. Fresh browser acceptance remains pending.

Full browser follow-up: desktop typography passed 2/2; mobile 2/2 failed at the smallest setting because mobile sets a 15px root, making 1rem only 15px. The minimum is now max(1rem,16px,90% of translation size); existing 16px browser assertions are preserved. Fresh acceptance pending.
