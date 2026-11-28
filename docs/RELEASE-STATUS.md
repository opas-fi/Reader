# Release status

**Current V0.48 state:** explicit seek to zero restored; owner confirms unmuted app playback works. Header fix and real-media tests retained. 44 focused checks/types passed after restoration; final broad rerun is pending. New source and Pages backups are V0.48/V0.48-dist. Earlier pending/experimental notes below are historical.

**Latest correction:** owner reports possible mute. Original explicit seek to zero restored for unmuted listening confirmation; the seek optimization was not proven necessary. Header fix retained; 44 focused tests/types pass. V0.47 is the previous experimental snapshot and is on hold; final replacement backup awaits confirmation.

**V0.47 follow-up:** owner confirms audible playback; all 14 focused real-media/header browser cases passed. Todo 40 is resolved for the reported case. 841 unit tests retain strict 100% coverage. Broader browser/Pages rerun after this correction remains outstanding; earlier full green reports predate it. Fresh source and bundled Pages backups are V0.47 and V0.47-dist.


Version **0.4.0 beta**, updated 28 November 2026. [Routing/base-path release notes](RELEASE-NOTES-2026-11-28.md).

Current automated results: **838/838 units**, strict **100% across 85 runtime modules**; **388/388 root browser cases** and **6/6 Pages browser cases**, zero failures/skips/flakes. Types/docs/build, root packaging and repository-prefix HTTP checks passed. Agent lint is blocked by Windows Application Control; no separate lint receipt is captured.

Todo 38 and Todo 39 implementation/browser checks are complete. Actual deployment and manual approvals remain open. [Pages configuration](dev/GITHUB-PAGES.md) uses placeholder /quran-reader/. Source snapshot V0.46 and a separate Pages dist backup are created and hash-verified; no publication performed.

## Previously accepted candidate

- **820/820 unit/component tests across 97 files**, unchanged strict **100% coverage across 83 runtime modules**. Every prior case identity remains.
- **370/370 production-browser cases**, zero failures, skips or flakes.
- **45 Home assessment scenarios**, zero findings, matched to the accepted source/build.
- Source/build identity verified and exact-artifact local rollback passed: damaged copy rejected, all 1,115 files restored by hash.
- Lint, strict types, profiling (15 native cases), packaging, metadata, documentation and other required gates passed in the full release command.

Accepted receipt: 2026-11-26T06:10:18.307Z. Evidence under workspace/quran-reader-artifacts/reports: comparison-accepted-release.json, comparison-final-unit-820-passed.json, comparison-browser-370-passed.json and comparison-completion.json. The completion record links the exact Home and rollback reports. This receipt predates the reader-first entry source changes.

**Todo 37 is Done:** comparison preserves both editions when reordering; readable edition names are visible; localized copy feedback preserves focus; volume closes when focus leaves and handles only internal Escape. Profiling-anchor and copy-status overflow corrections passed the full run. Native clipboard comparisons account for CRLF pairs without changing source content or writeText payloads. All original reader geometry/content assertions remain. [Implementation record](dev/COMPARISON-COPY-VOLUME.md).

N01–N07, Home H01–H05 and Todo 36 remain complete. The preceding 126-scenario mobile audit had zero findings for its named artifact; it is historical evidence, not a new 126-scenario execution for this candidate. Current browser acceptance includes Chapter/Page frame, rotation, comparison/copy and volume regressions on desktop/mobile Chromium.

## Remaining manual and external acceptance

| Item | Remaining evidence |
| --- | --- |
| H06 | Review final Home screenshots, native language menus, contrast/focus, hierarchy and real text zoom. |
| R07 | Actual screen-reader speech for mixed EN/FI/AR text, successful/failed copy feedback and transport/focus behavior. |
| R10 / G03 | Real Safari/device listening: both reciters, local/provider delivery, seek, Basmala, buffering, following and volume. |
| R18 | Manual Firefox presets/rotation and physical-device/browser-chrome confirmation. |
| R16 / G06 | Owner content/attribution/publication/font/provider approval; target fallback-font visuals. |
| G04 / G05 | Supply HTTPS host; test actual media/cache/fallback behavior and host-specific switch/rollback. |
| G01 / G05 | Release-owner scope/version decision and preservation of final accepted artifact/receipt/source backup. |

No known implementation task or local automated execution remains in this queue. Manual findings require new regression tests and fixes. No host has been supplied, so host-dependent acceptance cannot be completed locally. [Final checklist](dev/FINAL-ACCEPTANCE.md) and [verification contract](dev/PRODUCTION-READINESS.md).

**Production is not approved.** Coverage and Chromium emulation do not certify audible/device behavior, editorial correctness or publication permission. No further test run is needed for these documentation-only status updates.

## Deferred work and history

App Tafsir stays disabled and integration remains on hold. Standalone Tafsir previews and original data remain separate. Chapter-audio experiments, learning/glosses and optional languages/reciters are outside this accepted scope. Existing approved Home destinations, separate copy buttons and disabled Tafsir design are retained.

Earlier failures and pending counts are preserved in [the pre-acceptance history](history/RELEASE-STATUS-before-comparison-acceptance-2026-11-26.md). They do not override the green current receipt.
