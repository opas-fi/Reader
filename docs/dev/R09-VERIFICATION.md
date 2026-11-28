> Current status: **Done**. The user’s full production-browser run passed 188/188 without failures, skips or flakes; all source/config/test hashes matched r09-verification.json before R10 edits. Evidence: workspace/quran-reader-artifacts/reports/r09-browser-188-passed.json. Earlier pending/failure notes below are historical; release/device gates remain separate.

# R09 — accurate audio hosting labels

20 November 2026. Verification pending browser acceptance.

The old Offline/Online labels implied that same-host media was available without a network. EN/FI/AR settings now say Hosted here / External source, with explanatory tooltips. AudioSourceBadge compares the actual URL origin against the app origin, correctly handling root-relative files, absolute same-origin URLs and external network-path URLs. It omits a badge before a source is known. This is delivery information, not a device-cache/offline guarantee.

Chapter desktop and mobile settings share the component; Page settings use the assigned recording URL. The Chapter indicator uses the same origin classifier. Verified local-first resolution, exact provider URLs, clocks, metadata and timing are unchanged.

Three localized integration cases failed before the label change and now pass. Five focused cases cover EN/FI/AR local-to-provider reciter changes with actual media source assignment, tooltips, same-origin absolute/network-path classification, empty-source omission and mobile Chapter/Page placement. Evidence: workspace/quran-reader-artifacts/reports/r09-before.json and r09-focused.json.

Twelve browser cases cover both modes and both projects in EN/FI/AR, selecting hosted verse 112:2, then changing reciter to an external recording and checking actual audio src, labels and descriptions. Discovery/build pass. Their simulated media verifies application source/state behavior, not real offline availability or audible/network performance.

Related full-run follow-up: the user's 176-case run had 170 passes, no skips/flakes, and six R17/R08 failures. All 12 preference/recovery, 24 frame, 12 language-accessibility and 16 verse-action cases passed. R17 now guarantees 16px even with a mobile 15px root; R08 browser checks measure the painted root background, and mobile theme buttons receive explicit localized names. These follow-ups await fresh browser execution. Firefox manual layout and real Safari/screen-reader acceptance remain separate.

Run from the app directory:

```powershell
npm run verify:release
```

Focused diagnosis:

```powershell
npm run test:e2e -- --workers=1 --grep "Audio hosting labels|Surah info typography|system theme|theme ignores"
```

Full unit verification: **585 tests across 68 files passed**, strict **100% coverage** across 66 runtime modules (1657 statements, 1312 branches, 496 functions, 1336 lines). Report: `workspace/quran-reader-artifacts/reports/r09-unit.json`. Build passes. Source fingerprints: `r09-verification.json` alongside the report. Browser/manual acceptance remains pending.
