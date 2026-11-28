> Current app version: **v0.4.0** (pre-production beta). [Release status](../RELEASE-STATUS.md) contains the current verification/acceptance state; older dated results below remain historical.

# Verification and remaining acceptance

Current version: v0.4.0, 2026-11-15. See [release status](../RELEASE-STATUS.md).

- **340 tests pass in 52 files.** Strict coverage is 100% statements (1386/1386), branches (1074/1074), functions (405/405), lines (1173/1173), across all 57 included runtime modules. Scope and thresholds were not weakened.
- Production build passes. Canonical page/juz metadata matches its source. All 228 published chapter documents / 12,472 verse-MP3 timing pairs match the verified archive.
- The V1.0 baseline was also checked from a separate source tree without optional tools or the raw timing archive beside it, reusing the existing locked installed dependencies. This is not a fresh `npm ci` check. Production preview passed 13,577 HTTP/data/media assertions, including all 32 verified local verse MP3s.
- Optional reviewer importer tests and DOM controls pass after moving outside the app. Both review HTML and the old design prototype regenerate successfully at their external paths.
- Fresh dev startup and HTTP transformation of the app entry and all four affected registry consumers return successfully, with no public-JSON import warnings. Vite scans only the actual app entry.
- Latest supplied browser execution: **88/88 passed**, no skips/flakes, starting 2026-11-15 14:18:19 UTC. Saved as external reports/user-browser-run-2026-11-15-88-green.json. This is the full suite, including translation verse-identity and narrow mobile page-input checks. The agent did not execute this user-supplied run.

**Automated gates are green; stable production acceptance remains open.** V1.1 has not been created. V1.0 remains the unchanged prior source snapshot, not a production acceptance certificate. Remaining checks are desktop/mobile visual approval, real-device listening/seek/volume/local-provider acceptance, and deployed HTTPS/media checks when a host exists. No deployment host has been supplied. Broader catalog listening is separate from deterministic source/clock checks.

Old whole-Surah audit flags describe retained diagnostic data; the live app uses paired individual-verse MP3s. Do not treat those historical counts as unresolved offsets in the new player.

Run [the current commands](TEST-COMMANDS.md). Generated evidence lives in `../workspace/quran-reader-artifacts` relative to the app. Future local Tafsir has a [concrete handover](LOCAL-TAFSIR-HANDOVER.md); no Tafsir dataset has been imported yet.

Current audit fixes and agreed reader UX are documented in [RECOVERY-AND-DIAGNOSTICS.md](RECOVERY-AND-DIAGNOSTICS.md). The current [deployment guide](AUDIO-DEPLOYMENT.md) starts with verse-MP3 workflows; retired chapter/FLAC instructions are outside the app. The [word index](WORD-INDEX.md) is isolated preparation tooling and is not a shipped teaching feature.

Front-page Finnish names are now derived from all 114 introduction titles and selected using the primary translation. Build, source verification and the full 340-test strict coverage suite pass. The new desktop/mobile cases increase current browser scope to 90 tests; the previous 88/88 pass predates this naming change. See [CHAPTER-NAMES.md](CHAPTER-NAMES.md).


## Inline reflection / reviewer verification — 2026-11-17

343 application tests passed across 53 files; strict statements/branches/functions/lines coverage is 100% across 57 runtime files. Production build and standalone reviewer checks pass. Real local-library checks cover all 30 verses of Surahs 112–114 for both reciters. Individual reflections now expand inline, global reflections hide their actions, and footer Here is removed. Reviewer has sticky continuous/follow controls and opt-in next-two native preload; main-app preloading is not enabled. Browser launch here failed with spawn EPERM, so updated browser tests and real-device listening remain pending.


## Preload and toggle verification — 2026-11-17

348 application tests passed across 54 files; strict coverage is 100% across 58 runtime files (1449 statements, 1123 branches, 420 functions, 1196 lines). Production build passes. Both standalone DOM suites pass including two-verse preload sources/lifecycle and preview follow-scroll/continuous checks. Saved user browser failures were obsolete expectations for hidden global-reflection actions and removed Here; those tests are updated. The attempted full browser launch here returned spawn EPERM; the updated browser suite and audible buffering acceptance remain pending. Source version remains 0.4.0.
