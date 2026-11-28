# Final manual and external acceptance

Updated 26 November 2026. Current implementation and automated release acceptance are complete. Version remains 0.4.0 beta; production is not approved. Tafsir integration stays on hold. [Current release status](../RELEASE-STATUS.md).

## Accepted automated evidence

820/820 unit/component cases, unchanged strict 100% coverage across 83 runtime modules; 370/370 production-browser cases with no failures/skips/flakes; 45 Home scenarios with zero findings. Source/build identity and exact-artifact local rollback passed. All four Todo 37 comparison/copy/volume findings and their profiling/overflow/clipboard follow-ups are Done.

Archived receipt: comparison-accepted-release.json, created 2026-11-26T06:10:18.307Z. comparison-completion.json links the exact Home and rollback evidence. Reports are under ../workspace/quran-reader-artifacts/reports. The preceding 126-scenario reader audit is historical for its named artifact; no new 126-scenario run is claimed. Current browser coverage includes bounded reader frames/rotation and the new copy/volume/edition regressions.

No further automated run is needed for these documentation-only updates. Future code changes require fresh verification and affected assessments. Earlier EPERM/failed-run notes are investigation history, not the current user-machine result.

Open the Home screenshot links in the accepted assessment report, then complete the checks below. Screen-reader review must include localized copy-success speech and volume Tab/Shift+Tab behavior. Chromium assertions do not establish real speech, actual text zoom or audible synchronization.

## Manual and external checklist

Record browser/device/version, date, candidate receipt and result. Untested rows remain open. If testing reveals a defect, add a regression and fix it before acceptance.

| Check | Required observations | Closes |
| --- | --- | --- |
| Home visuals | Review generated screenshots for readable names, hierarchy, contrast/focus, overlap/truncation. Check native language option hover, Arabic copy/art placement, ordinary phone first screen and real text zoom. | H06 |
| Screen reader | Mixed Finnish/English verses with Arabic UI; Arabic verses; localized transport/copy names; Settings/volume close restores focus. Confirm actual speech. | R07 |
| Firefox/layout | Galaxy/iPad presets at fit-to-window, portrait to landscape and back. Both reading modes keep header/footer visible while text scrolls. Distinguish a preview cropped by developer tools from viewport clipping. Check Surah names. | R18 |
| Safari/device listening | Both reciters: middle of Surah 1; 2:17; 37:130; 60:11–13; first/last of 112–114. Seek, pause, Basmala except Surah 9, final completion, word gaps/repetitions, continuous following, volume and interrupted buffering. Verify local/provider MP3s with audio.currentSrc. No guessed timings or FLAC. | R10 / G03 |
| Content/dependencies | Approve installed editions/experimental labels, reflections/attribution and publication details; Google Fonts and verses.quran.com policy. Inspect Arabic glyphs/diacritics with fonts blocked on actual targets. | R16 / G06 |
| Deployment/operator | Supply HTTPS host. Test MIME, ranges, missing resources, fallback, cache/version behavior and actual playback. Record and exercise release switch/rollback with matching media manifests/library. Retain active old hashed assets. | R16 / G04 / G05 |
| Release owner | Freeze scope, choose release version, preserve accepted artifact/receipt and verified source backup; record approvals or explicit deferrals. | G01 / G05 |

Tafsir import is outside this checklist. Its source/edition/licence review remains separate from the current installed content.
