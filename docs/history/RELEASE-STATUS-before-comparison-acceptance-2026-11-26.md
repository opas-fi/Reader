# Release status

Version **0.4.0 — pre-production beta**. Updated 22 November 2026. The accepted 22 November baseline completed automated acceptance. The current 26 November follow-up requires fresh browser acceptance; production acceptance remains open.

## Current candidate — comparison, copy and volume focus

User approved the four source-and-UX findings on 26 November. Comparison order now stays enabled when swapping editions; readable metadata labels replace internal codes; successful copies announce localized polite feedback; volume closes on focus leaving and handles only internal Escape. ChapterVerse remains memoized with clearer rendering code. No audio/data/timing/reader-frame/Tafsir changes. Focused tests, lint/types/build pass. Current correction: all 820 tests pass across 97 files at unchanged strict 100% coverage across 83 modules; every previous case identity remains. There are 370 browser cases discovered; current-candidate browser execution remains pending. The profiling anchor correction passed its native gate. A subsequent user run passed 816 units and 352 browser cases; 18 failures exposed copy live-region overflow and native Windows newline comparisons. Both corrections are implemented and locally verified, preserving existing geometry/content assertions; corrected browser and final combined verification are pending. Local Chromium launch still returns spawn EPERM. [Implementation and commands](dev/COMPARISON-COPY-VOLUME.md).

## Previously accepted candidate — 22 November

- **803/803 unit/component tests across 95 files**, strict **100% statements/branches/functions/lines across 83 runtime modules**. All 778 previous case identities remain.
- **340/340 production-browser cases**, zero failures, skips or flakes.
- **45 Home assessment scenarios**, zero findings.
- **126 mobile assessment scenarios**, zero findings, including no remaining under-44 recommendations. This audit's built files match the accepted candidate.
- Source and built files match the final release receipt. The local rollback rehearsal rejected a damaged copy and restored every accepted file by hash. Lint, types, packaging, metadata and native tooling gates passed through full release verification.

Archived evidence under workspace/quran-reader-artifacts/reports: priorities-accepted-release.json, priorities-final-unit-803-passed.json, priorities-browser-340-passed.json and priorities-completion.json. The completion record links exact assessment and rollback reports. The accepted receipt was created 2026-11-22T15:39:00.780Z. Subsequent changes here are documentation only.

Todo 36's four approved priorities are **Done**: shared localized playback recovery preserving failed verse/reciter/playback intent; 44px native Chapter controls; unknown-link recovery; Arabic search marks/digits. The corrected keyboard test passed in the full browser run. N01–N07 and Home H01–H05 are also complete. Existing hero destinations, copy-control design and greyed unavailable Tafsir remain unchanged. [Implementation record](dev/REVIEWER-PRIORITIES.md).

## Remaining manual and external acceptance

| Item | Remaining evidence |
| --- | --- |
| H06 | Inspect final Home screenshots and approve typography, hierarchy, contrast/focus, native menu behavior and real text zoom. Automated evidence is complete. |
| R07 | Actual screen-reader pronunciation/announcements with mixed EN/FI/AR content. |
| R10 / G03 | Real Safari/device listening for both reciters, local/provider delivery, seek, Basmala, buffering, continuous following and volume. |
| R18 | Manual Firefox presets/rotation and physical-device/browser-chrome confirmation. |
| R16 / G06 | Owner content/attribution/publication/font/provider approval and target fallback-font visuals. |
| G04 / G05 | Supply HTTPS host; test real media/cache/fallback behavior and host-specific release switch/rollback. |
| G01 / G05 | Release-owner scope/version decision and preservation of the final accepted artifact/receipt/source backup. |

The preceding accepted baseline had no remaining implementation work. The new Todo 37 follow-up requires fresh combined verification before acceptance. New failures found during acceptance require regression tests and fixes. No deployment host has been supplied, so host-dependent checks cannot yet be executed. [The final checklist](dev/FINAL-ACCEPTANCE.md) describes the remaining work; [the verification contract](dev/PRODUCTION-READINESS.md) defines the limits.

**Production is not approved.** Chromium emulation and coverage cannot certify audible synchronization, physical-device behavior, editorial accuracy or publication permission. Package version remains 0.4.0 beta; backup labels do not change that.

## Deferred features and preserved history

Tafsir stays disabled; its integration is on hold. The supplied collection/standalone preview and workspace-only staging do not import content into the app. Chapter-audio repetition experiments, learning/glosses and other optional additions are outside this release.

Verified pre-fix backup V0.44 remains preserved. [Earlier evidence and failed-test diagnosis](history/RELEASE-STATUS-before-priorities-acceptance-2026-11-22.md) is historical; its pending counts and local browser-launch restrictions do not override the completed user run above.
