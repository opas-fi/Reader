> Current app version: **v0.4.0** (pre-production beta). [Release status](../RELEASE-STATUS.md) contains the current verification/acceptance state; older dated results below remain historical.

> Maintained copy, updated for the V1.0 cleanup. Optional reviewer/debug tools now live in ../../workspace/quran-reader-tools relative to the app; generated reports are outside the app. See [workspace layout](WORKSPACE.md) and [current checks](TEST-COMMANDS.md). Historical verification counts below describe their named revision.

# Main-app verse MP3 migration — 2026-11-15

The approved verse-MP3/timing source now drives both Chapter and Page readers. This replaces the old chapter-clock seek/overlap resolver in live playback. The independently accepted reviewer remains available. A verified `D:\Holy-Reader\v0.98` checkpoint contains 1,517 pre-migration app files (46,096,772 bytes); the earlier v0.97 archive is also retained.

## Runtime data and source identity

`npm run prepare:audio:ayah` verifies the raw page hashes and exact compact records in `../ayah-timing-data`, then publishes 228 chapter documents under `public/data/ayah-audio/{reciter}/{chapter}.json`. Each verse keeps its exact MP3 URL, written words, relative intervals, mapped written-position groups and mapping notices. Untouched raw/compact input remains the source of truth. The publisher does not invent per-word times or change provider timestamps.

`npm run check:audio:ayah` compares published bytes with that verified derivation, without writing. It requires the local raw/compact archive. Deployment builds can use the already-published assets without copying the raw archive to the website.

Vite's `ayah-audio-manifest.json` contains only verified local **verse** MP3s. It is generated for development/build using the source URL, reciter, verse key, MP3 signature and SHA-256 receipt. `resolveAyah` requires a matching provider identity before preferring `/audio/ayah/...`; otherwise the exact provider MP3 is used. No chapter MP3 or FLAC fallback is eligible. Missing manifest/metadata or invalid local identity fails visibly. A failed chosen MP3 does not silently switch recordings.

The current manifest has 32 local verse MP3s: `1:1`, plus all verses in 112–114, for both reciters. Local pilot verification does not establish whole-catalog offline availability.

Restart Vite after the config/plugin migration. Adding/removing verse MP3s invalidates the development manifest; build again for production. App source inspection remains `document.querySelector('audio')?.currentSrc` after Play.

## Shared playback and transitions

- `src/utils/ayahAudio.ts`: typed chapter/verse data, schema identity, local/provider pairing, group-aware positions.
- `src/utils/ayahPlayback.ts`: shared playback session, cancellation generation, metadata/seek completion, single-verse/continuous policies, native-ended transition and error handling.
- `src/components/AyahAudio.tsx`: one audio element per reader, media-clock updates, volume, ref commands and state callbacks.
- Chapter keeps its toolbar/footer and selected verse. Footer Play continues through the remaining Surah; per-verse Play/Pause is scoped to one verse. Rapid selections cancel stale preparation.
- Page supplies its ordered boundary verse list. It stops after the page's last verse and crosses Surahs only within that list. Tap a verse number for its actions, without inserting another footer row. Reciter changes cancel old sessions.

Every new verse source starts at file clock zero. Word intervals never choose another verse and never trigger a file transition: native `ended` does. Grouped words highlight together. Untimed gaps clear word highlighting while retaining the current verse; follow-scroll does not return to its beginning at those gaps. Missing/unmappable ranges remain unhighlighted, not interpolated. These structural guarantees are not proof of every provider interval's audible accuracy.

## Basmala

Before verse 1 outside Surahs 1/9, queue the selected reciter's complete verse `1:1` MP3, then the requested verse. The same element/volume is retained; prefix `ended` advances to the requested verse at zero. Pause/resume stays in its current phase. Surah 1 has no duplicate prefix, Surah 9 has none, and direct jumps to later verses have none. Generation guards reject stale prefix preparations when navigation/reciter/verse changes.

## Verse UI

The approved actions are integrated: Play/Pause one verse, one-verse Reflection, disabled Tafsir, Copy Arabic and Copy displayed translation(s). Tooltips and accessible copy names use i18next and update with UI language (Finnish/English/Arabic). Copied content remains in its own displayed language. Reflection defaults to Finnish unless English was saved; the panel is separate from whole-Surah inline reflection visibility. Tafsir stays disabled until actual local English/Finnish sources are added.

The old `AudioPlayer.tsx` and its dedicated tests were retired after replacement; copies are in `archive/2026-11-15-legacy-audio/migration-retired-src`. Legacy chapter timing/source utilities remain for retained diagnostic tests/data, but neither live reading mode calls them. Their flags and the old correction registry do not modify the new verse data.

## Checks and current limits

```powershell
Set-Location D:\Holy-Reader\quran-reader
npm run check:audio:ayah
npm run test:coverage:100 -- --maxWorkers=2
npm run build
npm run test:e2e -- --workers=1
```

The updated browser suite has 72 desktop/mobile cases across three files, including metadata/seek readiness, Surah 60/37 regressions, Basmala, reciter persistence, single-verse controls and localized copy tooltips. It uses simulated media clocks for deterministic UI/transition checks; real listening remains separate. In this agent environment Playwright worker launch fails with `spawn EPERM` and the native desktop pipe is unavailable; this is an execution limitation, not a browser pass. User-run browser results for the new runtime are pending.

First user run: 65/72 passed. Five selector failures were corrected (mobile reciter selection already closes its sheet; Settings selectors must target the direct summary rather than a nested source-details summary). Two cases encountered server interruption/blank navigation while live configuration was changing. A production-preview rerun is requested to isolate tests from HMR. The first report is preserved at `../workspace/quran-reader-artifacts/reports/user-browser-run-2026-11-15-migration-first.json`. All 303 unit/component tests pass at strict 100% measured coverage after these corrections. Inactive Chapter cards are memoized to avoid full-Surah renders on word ticks; copy controls use SVG for reliable mobile rendering.

Local production HTTP checks:

```powershell
# Terminal 1, after build
npm run preview -- --host 127.0.0.1 --port 4175 --strictPort
# Terminal 2
node scripts/check-ayah-preview.js http://127.0.0.1:4175/
```

The recorded run passed 13,577 checks across all 12,472 verse pairs and 32 local verse MP3s, including exact metadata bytes, MP3 pairing, MIME, byte ranges and served media prefix bytes. These checks do not certify rendering, audio speech alignment, HTTPS/subpath hosting or cache/service-worker behavior on a deployed site.

Listen in the actual app to 37:129–131, 60:11–13, direct Al-Fatihah verse 3/4 starts, both reciters, and Page mode including page 604. Check cancellation, pause/resume, local 112–114 and an external verse, and mobile word follow. No deployment or broad full-catalog audible acceptance is implied.


## Two-verse preloading — 2026-11-17

Continuous playback in Chapter and Page modes requests up to two upcoming MP3s within the current reading range. Single-verse Play does not preload unrelated verses. Source resolution uses the same verified-local-first rule as foreground playback. The foreground element, volume and relative word clock remain unchanged. Source changes, stop, failure and unmount release speculative elements; late metadata resolutions cannot resurrect them. Preload failures do not interrupt the current verse. Native preload/cache reuse is controlled by the browser, so this reduces waiting where supported but does not promise gapless playback or complete offline availability.

Both standalone HTML pages now provide Continuous play within Surah, Follow words / scroll, and opt-in Preload next 2 verses in the fixed player dock. Their prefetch pools retain overlap, stop at the Surah boundary, prefer exact local sources and release old requests on changes, disable or page exit. The verse-actions preview keeps its historical reflection dialog; the live app uses inline toggled reflections.
