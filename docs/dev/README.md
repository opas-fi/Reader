> Current app version: **v0.4.0** (pre-production beta). [Release status](../RELEASE-STATUS.md) contains the current verification/acceptance state; older dated results below remain historical.

# Developer guide

Start with [the current release status](../RELEASE-STATUS.md), [run/download/test commands](TEST-COMMANDS.md) and [acceptance contract](PRODUCTION-READINESS.md). Per-item records below preserve evidence for named revisions; their counts do not override the current status.

- [R13 reader decomposition and readiness follow-up](R13-VERIFICATION.md)
- [R14 documentation and reproducibility](R14-VERIFICATION.md)

React/TypeScript/Vite reader with Chapter and 604-page modes, English/Finnish/Arabic UI, verified local/provider verse MP3s, word highlighting, translations and local reflections.

- [Production source and design review, 20 November 2026](PRODUCTION-REVIEW-2026-11-20.md)
- Optional workspace planning records, relative to the app: `../planning/todos/README.md` and `../planning/todos/todo-32-prioritized-production-remediation.md`. They track execution order; the app guides remain usable without those board files.
- [R01 implementation and verification record](R01-VERIFICATION.md): loading/playback deadlines, verified backup and passing browser evidence.
- [R02 implementation and verification record](R02-VERIFICATION.md): Chapter catalog recovery and passing browser acceptance.
- [R03 implementation and verification record](R03-VERIFICATION.md): unusable Page content eviction, retry and passing browser acceptance.
- [R04 implementation and verification record](R04-VERIFICATION.md): runtime contracts, exact audio identity and passing browser acceptance.
- [Resource contract reference](RESOURCE-CONTRACTS.md)
- [R05 implementation and verification record](R05-VERIFICATION.md): storage resilience and render recovery.
- [R06 Page verse playback state](R06-VERIFICATION.md)
- [R07 content language and transport accessibility](R07-VERIFICATION.md)
- [R08 live system-theme changes](R08-VERIFICATION.md)
- [R09 audio hosting labels](R09-VERIFICATION.md)
- [R10 preload handoff and real-media measurement](R10-VERIFICATION.md)
- [R11 long-session cache policy and browser profiling](R11-VERIFICATION.md)
- [R12 strict types, lint and release-gate probes](R12-VERIFICATION.md)
- [Preference storage and boundary contracts](PREFERENCE-RECOVERY.md)
- [R17 Surah-info typography and test-report preservation](R17-VERIFICATION.md)
- [R18 persistent mobile header/footer and content scrolling](R18-VERIFICATION.md)
- [Release/version status](../RELEASE-STATUS.md)
- [Local debugging examples](../examples/README.md)
- [Contextual learning design](CONTEXT-LEARNING.md)
- [Commands to run now](TEST-COMMANDS.md)
- [Front-page Finnish Surah names and regeneration](CHAPTER-NAMES.md)
- [Recovery and development/debug diagnostics](RECOVERY-AND-DIAGNOSTICS.md)
- [Export a teaching word index](WORD-INDEX.md)
- [Workspace boundaries and reproducibility](WORKSPACE.md)
- [Add local Tafsir, availability and disabled actions](ADD-LOCAL-TAFSIR.md)
- [Tafsir session handover](LOCAL-TAFSIR-HANDOVER.md)
- [English Surah 1 Tafsir pilot](TAFSIR-PILOT.md)
- [Add Swedish translation, UI and reflections later](ADD-SWEDISH.md)
- [Timing downloads and retained raw JSON](AYAH-TIMING-DOWNLOAD.md)
- [Add a reciter](ADD-RECITER-AYAH-MP3.md)
- [Download verse MP3s](VERSE-AUDIO-DOWNLOAD.md)
- [Review audio](AUDIO-REVIEW.md)
- [Deploy audio without bundling the entire catalog](AUDIO-DEPLOYMENT.md)
- [Playback architecture](AYAH-PLAYBACK-MIGRATION.md)
- [Current verification and acceptance](PRODUCTION-READINESS.md)
- [User guide](../user/README.md)

The current guides live inside the app so a source backup includes them. Older planning/investigation records remain outside it.

R15: [safe historical-data relocation and packaging evidence](R15-VERIFICATION.md). `npm run test:packaging` checks all audio modes and real local HTTP delivery; it is included in release verification. `npm run check:legacy-archive` verifies the optional historical archive without changing files. See [deployment modes](AUDIO-DEPLOYMENT.md).

R16: [content, font/provider policy, audit and rollback evidence](R16-VERIFICATION.md).

N01: [verse continuity between Chapter and Page modes](N01-VERIFICATION.md).

N02: [saved reading position, mode and manual-scroll progress](N02-VERIFICATION.md).

N03: [persistent Page display, translation and text-size preferences](N03-VERIFICATION.md).

[Quiet Page position restore and explicit verse tools](PAGE-ANCHOR-PANEL-FIX.md).

N04: [localized recovery, partial Page reflections and reflection catalog publishing](N04-VERIFICATION.md).

N05: [optional cache diagnostics and required release-write failures](N05-VERIFICATION.md).

N06: [mobile-controls audit, screenshots and manual assessment](N06-ASSESSMENT.md).

- [Home reading desk — option A implementation](HOME-READING-DESK.md): independent resume, search normalization, Home Appearance, scoped index CSS and remaining visual/browser acceptance.

## Current acceptance queue

Close existing release/Home checks before adding Tafsir. [Final acceptance](FINAL-ACCEPTANCE.md) gives the single release command, new screenshot/restore tooling, current evidence and remaining manual/host checks. Tafsir integration is on hold; the current app has no enabled Tafsir content.

- [Four approved reviewer priorities](REVIEWER-PRIORITIES.md): shared playback recovery, native 44px hit areas, unknown routes and Arabic search. Design alternatives and Tafsir are outside this change.

- [Comparison, copy announcements and volume focus](COMPARISON-COPY-VOLUME.md): approved 26 November follow-up, regression coverage and current verification requirements.
