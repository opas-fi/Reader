> Current R15 status: the reader uses paired individual-verse MP3s. Historical chapter timings now live in the verified external archive; current deployment modes and checks are in AUDIO-DEPLOYMENT.md and R15-VERIFICATION.md. Older migration notes below describe their dated revision.

> Current app version: **v0.4.0** (pre-production beta). [Release status](../RELEASE-STATUS.md) contains the current verification/acceptance state; older dated results below remain historical.

> Maintained copy, updated for the V1.0 cleanup. Optional reviewer/debug tools now live in ../../workspace/quran-reader-tools relative to the app; generated reports are outside the app. See [workspace layout](WORKSPACE.md) and [current checks](TEST-COMMANDS.md). Historical verification counts below describe their named revision.

# Audio cleanup, Basmala and source debugging

## Archived on 2026-11-15

`D:\Holy-Reader\archive\2026-11-15-legacy-audio` contains a verified, deduplicated `objects.zip` plus `manifest.json` mapping each original relative path to its SHA-256 object. It preserves 272 files (802,134,347 source bytes) in 293,400,112 ZIP bytes: approximately 509 MB less disk space.

Included: public/build FLAC files and sidecars, the complete standalone timing lab, old timing/sampling HTML generators and templates, their retired tests, generated timing/sampling pages, downloaded upstream source snapshots, and the old sampling/investigation guides. A separate historical copy of the combined audio-review guide is in `historical-guides/`.

Retained: the working MP3 `audio-review.html` and its separate alias, downloaded raw/compact ayah timing data, current MP3 review sources/tests, all main-app runtime source, existing chapter MP3s/timings, backups, and release/test evidence. Main-app chapter playback still needs its approved migration; runtime code cannot be archived before replacing its callers. FLAC-preparation commands and old review-page generation are removed from active npm scripts. `npm run review:audio` and `npm run review:audio:ayah` both generate the new MP3 page. The general E2E suite no longer generates retired pages; their three browser cases and old template unit tests are archived, with the new workbench checked separately.

To restore into a separate directory:

```powershell
Set-Location D:\Holy-Reader\quran-reader
.\scripts\restore-audio-archive.ps1 -ArchiveDirectory D:\Holy-Reader\archive\2026-11-15-legacy-audio -RestoreDirectory D:\Holy-Reader\restored-audio-investigation
```

The restore script verifies the ZIP hash and every restored file, rejects paths outside the chosen directory, and refuses to overwrite existing files. Originals were removed only after all ZIP objects and unchanged source hashes were checked. Backups were not modified.

## Basmala in the migrated app

Use the selected reciter's matching **verse 1:1 MP3** from the downloaded ayah metadata:

- Alafasy: `https://verses.quran.com/Alafasy/mp3/001001.mp3`
- Sudais: `https://verses.quran.com/Sudais/mp3/001001.mp3`

Read the URL from the reciter's `1:1` record rather than inventing it from a name. Play this complete file and advance on its native `ended` event; do not use old chapter offsets to cut it. If a verified local copy of that exact verse recording exists, it can be used with the same identity. A chapter-1 MP3 is not that copy.

Before verse 1 of Surahs other than 1 and 9, play the prefix. Surah 1 already begins with verse 1:1, so do not play it twice. Surah 9 has no Basmala prefix. A jump into the middle of a Surah does not add a prefix. Pause/resume preserves the current phase; cancellation, reciter/verse changes and Page mode crossing chapter boundaries have regression tests. This is now the shared runtime behavior; see [migration notes](AYAH-PLAYBACK-MIGRATION.md).

## Identify the actual audio source

The new review page shows `External`, `App server (same origin)` or `Local file` with the actual media URL beneath the audio controls. The metadata downloader does not download MP3 files. Use the [verse MP3 downloader](VERSE-AUDIO-DOWNLOAD.md), then regenerate the review page to prefer verified local files; otherwise the exact external verse MP3 is used.

In the app, start audio and open browser DevTools → Console:

```javascript
[...document.querySelectorAll('audio')].map(audio => {
  const source = audio.currentSrc || audio.src;
  if (!source) return { source: 'Not loaded' };
  const url = new URL(source, location.href);
  return {
    source: url.href,
    type: url.protocol === 'file:' ? 'Local file'
      : url.origin === location.origin ? 'App server' : 'External',
    basmala: audio.dataset.basmala === 'true',
    seconds: audio.currentTime,
  };
});
```

`http://localhost:5173/audio/...` is served by your app (normally `public/audio` in development, copied assets in `dist/audio` after a build). `https://verses.quran.com/...` or `https://download.quranicaudio.com/...` is an external origin. Same-origin classification describes the URL, not proof of the physical disk file: a proxy or service worker may serve it. Browser caching also does not change the recording identity or origin.

For request evidence, open DevTools → Network, enable Preserve log, filter by Media or `mp3`, and play/change verses. Inspect **Request URL** and Status; a cached response may show disk/memory cache. For diagnosis you can enable Disable cache while DevTools is open. An inventory or preferred URL alone is not proof of what the media element actually loaded; use `currentSrc` and the network request.

Restart a running Vite session after this cleanup, and use the fresh build rather than an old cached deployment manifest. The MP3 resolver migration and a permanent main-app debug display are later work, not part of this archival change.
