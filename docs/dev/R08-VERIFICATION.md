> Current status: **Done**. The user’s full production-browser run passed 188/188 without failures, skips or flakes; all source/config/test hashes matched r09-verification.json before R10 edits. Evidence: workspace/quran-reader-artifacts/reports/r09-browser-188-passed.json. Earlier pending/failure notes below are historical; release/device gates remain separate.

# R08 — live system theme

20 November 2026. Verification pending browser acceptance.

CSS already responded to the OS colour scheme, but React read matchMedia only during unrelated renders. System changes could leave toolbar labels/background notes stale, or retain a light-paper data-bg attribute in dark mode. useEffectiveDark now subscribes through useSyncExternalStore to prefers-color-scheme changes, reads the current OS snapshot and cleans up its listener. Explicit light/dark choices ignore OS values; switching the hook back to system reads the current value.

App synchronizes the saved background preset through an effect on effective darkness and preset choice. Dark mode removes data-bg without changing the saved choice; light mode restores it. Theme toggles and preset selection use the same effect. Forest green/Classic selection and routes are preserved. Existing test mocks without media-query event methods now implement the browser API contract; their assertions are unchanged.

The new App regression failed before implementation. Four focused tests pass: live System changes with open toolbar/notes and saved paper/palette, explicit light/dark independence, returning to System and exact listener cleanup. Evidence: workspace/quran-reader-artifacts/reports/r08-before.json and r08-focused.json.

Eight browser cases check live System behavior in both palettes, computed paper colour, controls/notes, preset restoration, route/palette preservation, Page navigation and explicit overrides. Browser discovery and production build pass; actual browser execution remains pending.

Related follow-ups: R07 mobile Restart is intentionally hidden, so the test now checks its localized DOM label and mobile-hidden/desktop-visible behavior. Latest preserved run: 9 passed/3 failed, all those incorrect hidden-control expectations. The earlier available frame report was 7 passed/1 timeout; the shared report was overwritten by subsequent executions, so an unpreserved intermediate run cannot be certified. Evidence: r07-browser-9-pass-3-fail.json, its copied failure attachments, and r18-before-split-timeout.json under workspace reports.

R17 introduction sizing is now 90% of translation size, minimum 1rem, per user feedback. Its browser tests preserve scaling/no-overflow checks and add the minimum setting.

Run from the app directory:

```powershell
npm run test:e2e -- --workers=1 --grep "system theme|theme ignores|Surah info typography|content language|translation language"
npm run verify:release
```

The focused command selects 24 browser cases; the full production verification is still required for the final candidate. Firefox manual layout and real Safari/screen-reader checks remain separate acceptance items. Audio clocks and timing data are unchanged.

Full unit suite: **580/580 tests across 67 files passed**, strict **100% coverage** across 65 runtime modules (1650 statements, 1304 branches, 494 functions, 1330 lines). Full report: `workspace/quran-reader-artifacts/reports/r08-unit.json`. Build passes. Source fingerprints: `r08-verification.json` alongside the unit report.

Full browser follow-up: four explicit-theme cases passed; four live-System cases failed. Desktop tests measured transparent body, while html paints the background; they now measure html. Mobile theme buttons now have explicit localized aria-labels (previous emoji-prefixed text prevented exact-name lookup). All original control/note/background/preset/route assertions remain. Report and 18 attachments: workspace/quran-reader-artifacts/reports/r08-browser-170-pass-6-fail. Fresh browser acceptance pending.
