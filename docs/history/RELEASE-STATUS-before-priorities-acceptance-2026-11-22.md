# Release status

Version **0.4.0 — pre-production beta**. Updated 22 November 2026. This is the authoritative current status; dated reports and backup names do not certify production acceptance.

## Current candidate — four approved reviewer priorities

The preceding closure run passed 778 units / 298 browser cases and all 45 Home assessment scenarios, with zero Home findings and matching source/build identity. Archived receipt: closure-accepted-release.json. This completes the previously blocked automation for that baseline; manual/host acceptance remains open.

New candidate implements shared localized verse playback recovery (including a real Page Retry target/single-play correction), native 44px Chapter hit areas, localized unknown-route recovery and Arabic search normalization. Focused tests, lint, strict types and build pass. All 803 unit cases pass across 95 files at unchanged strict 100% coverage across 83 runtime modules; all 778 prior case identities remain. The user run passed 334/340 browser cases; six new unknown-route keyboard cases failed because their hash-only navigation retained earlier focus. Their fresh-document setup is corrected, with an additional skip-link focus assertion; browser rerun is pending. The current-artifact mobile assessment passed all 126 scenarios with zero findings. [Details and commands](dev/REVIEWER-PRIORITIES.md). Do not certify this changed artifact from the preceding browser run. Tafsir and the approved design decisions remain unchanged.

The following accepted-application/closure notes describe the preceding checkpoint. Current candidate acceptance takes precedence over their dated local launch/pending statements.
## Accepted application

The user's latest full run passed **778 unit tests / 94 files** at strict **100% coverage across 81 runtime modules**, and **298 production-browser cases**, with zero failures, skips or flakes. Source and build hashes matched before subsequent documentation/tooling changes. Archived evidence: h35-user-778-passed.json, h35-browser-298-passed.json and h35-accepted-release.json under workspace/quran-reader-artifacts/reports.

N01–N07 and Home H01–H05 are implemented and accepted. Hero links open the saved Chapter/verse; the main Resume action preserves the saved reading mode. No autoplay. Chapter/Page continuity, recovery, preferences, translations, reflections, local-first verse MP3s and two-verse preloading remain covered. Verified pre-closure backup: D:/Holy-Reader/V0.44, 1,485 files / 108,298,033 bytes. Package version remains 0.4.0.

## Final automation work

No runtime, CSS, public content, timing or audio behavior changed in this closure step. Added a tested 45-scenario Home assessment and receipt-bound local rollback rehearsal. Release verification runs their native tests, captures Home evidence after the browser suite, verifies source/build identity, rehearses rollback, and only then publishes its final receipt.

Fresh local checks: lint, strict types, production build, packaging (3,345 real HTTP checks), tooling rejection probes, mobile geometry, profiling tests, canonical metadata, reflection catalog and all 12,472 paired verse/audio records pass. A fresh dependency audit reports zero vulnerabilities. The current 1,115-file build is byte-identical to the accepted Home artifact; local rollback rejected a damaged copy and restored every file without modifying dist. See [final acceptance](dev/FINAL-ACCEPTANCE.md) for commands and evidence.

**One automated execution remains blocked here:** Chromium launch returns spawn EPERM. The new Home assessment has not executed its 45 scenarios; its report correctly says blocked. Existing 298-case user browser evidence remains valid for the unchanged application artifact, but does not establish that the new assessment runner passes. Run `npm run verify:release` on the user's machine to finish this automation. This is not a manual pass or production certificate.

## Remaining acceptance

| Item | What remains |
| --- | --- |
| H06 | Execute the new Home assessment, then inspect screenshots and accept typography, hierarchy, contrast, focus, native language menu and responsive presentation. |
| R07 | Real screen-reader pronunciation and announcements in mixed EN/FI/AR content. Automated language/name/focus checks pass. |
| R10 | Audible buffering/handoff acceptance for both reciters and local/provider delivery. Headless measurements do not certify smooth listening. |
| R18 | Manual Firefox preset/rotation and physical-device/browser-chrome behavior. Automated frame/rotation regressions pass. |
| R16 | Owner content/attribution/font/provider approval, fallback-font visuals and actual-host rollback. Local technical checks are complete. |
| Release | Real Safari/iPhone audio, supplied HTTPS host/media/cache checks, final version/artifact/backup decision and actual-host switch/rollback. |

**Production is not approved.** No host has been supplied. External checks cannot be inferred from coverage or Chromium emulation. [The final checklist](dev/FINAL-ACCEPTANCE.md) groups them without duplicating feature work; [the acceptance contract](dev/PRODUCTION-READINESS.md) defines the limits.

## Tafsir and separate experiments

Tafsir remains disabled. The collection and standalone preview are structurally validated; a workspace-only staging tool preserves original bytes/hashes. No Tafsir loader, catalog, UI integration or runtime import has been added. Todo 33 is **on hold while closing existing acceptance**. Chapter-audio/repetition experiments and learning proposals remain optional, outside this verse-MP3 release.

Earlier evidence is retained in [the pre-closure history](history/RELEASE-STATUS-before-closure-2026-11-22.md). Its pending counts describe earlier revisions, not this board.
