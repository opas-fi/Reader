> Current app version: **v0.4.0** (pre-production beta). [Release status](../RELEASE-STATUS.md) contains the current verification/acceptance state; older dated results below remain historical.

> Maintained copy, updated for the V1.0 cleanup. Optional reviewer/debug tools now live in ../../workspace/quran-reader-tools relative to the app; generated reports are outside the app. See [workspace layout](WORKSPACE.md) and [current checks](TEST-COMMANDS.md). Historical verification counts below describe their named revision.

# Download local verse MP3s and verify playback source

The accepted timing files describe individual verse recordings. Existing `public/audio/<reciter>/<surah>.mp3` chapter files are a different audio source and cannot replace verse MP3s using the new relative timestamps. The live reader has been migrated and does not use those chapter files.

## Pilot: Surahs 112–114, both reciters

The local pilot has been downloaded and checked. To reproduce or extend it:

```powershell
Set-Location D:\Holy-Reader\quran-reader
npm run download:audio:ayah -- --reciters 7,3 --from 112 --to 114 --include-basmala --delay-ms 2000
npm run review:audio:ayah
Start-Process .\..\workspace\quran-reader-artifacts\reports\audio-review.html
```

This selects 32 MP3s: 15 verses from 112–114 for each reciter plus each reciter's `1:1`. Each request uses the exact MP3 URL in the verified raw/compact timing archive. One request runs at a time with two-second pacing, backoff and `Retry-After` handling. MP3 signature and SHA-256/source receipts are checked. Re-running verifies and reuses existing files. A mismatched existing file stops the downloader; use `--force` explicitly to replace the selected files. An interrupted download can leave `.part` data or an audio file without its final receipt; a forced retry of that range replaces it.

Output examples:

```text
public/audio/ayah/7/112001.mp3
public/audio/ayah/7/112001.mp3.source.json
public/audio/ayah/3/114001.mp3
public/audio/ayah/7/001001.mp3
```

Preview requests without downloading:

```powershell
npm run download:audio:ayah -- --reciters 7,3 --from 112 --to 114 --include-basmala --dry-run
```

Download selected verses only:

```powershell
npm run download:audio:ayah -- --reciters 7 --verses 112:1,114:1 --delay-ms 2000
```

Both commands require downloaded matching timing metadata. `--data` changes its directory; `--out` changes the MP3 destination. The review generator currently discovers files specifically under `public/audio/ayah`, so keep the default destination for this pilot. No new packages are required. `download:audio:range` remains the old chapter-file downloader; it is not this workflow.

## Source selection in the review page

Rebuild with `npm run review:audio:ayah` after downloading or changing files. The generator checks the local MP3's reciter, verse key, original provider URL, signature and SHA-256 receipt. It then embeds both the verified local URL and provider identity in the HTML. Merely placing an arbitrary MP3 at the expected path is not enough.

The review page selects a verified local copy first, otherwise the exact external verse MP3. A corrupt/unverified copy is ignored with a visible warning. If a selected local file fails during browser playback, the error stays visible; the page does not silently switch recordings. Move/re-download the file and regenerate the page before retrying.

When opened directly as `file:///D:/Holy-Reader/quran-reader/../workspace/quran-reader-artifacts/reports/audio-review.html`, it uses:

```text
file:///D:/Holy-Reader/quran-reader/public/audio/ayah/7/114001.mp3
```

If served over HTTP by the app at its expected asset origin, it uses `/audio/ayah/7/114001.mp3`. That comes from `public/audio/ayah` in Vite development, or a copied asset in `dist/audio/ayah` after a build. A file URL is local even though it does not start with localhost.

## Check the actual media source

Select Alafasy, Surah 114, verse 1 and play. Check the label beneath the audio controls and run in DevTools → Console:

```javascript
document.querySelector('audio')?.currentSrc
```

For the downloaded pilot, expect the local path above. Check Alafasy 1:1 too, downloaded through `--include-basmala`; then check Sudais. As a control, select an undownloaded verse such as Alafasy 2:1: it should still show `https://verses.quran.com/Alafasy/mp3/002001.mp3`.

Use `currentSrc` **after playback starts**; before source selection it can be empty or briefly refer to the previous resource. The page's source-evidence section also shows the original provider URL and verified local receipt. The provider URL in that section does not mean it is currently being played—`currentSrc` identifies the chosen resource. DevTools Network → Media provides the actual Request URL; browser caching does not change its identity.

Export listening notes before replacing/reopening the HTML if needed. The main app now uses the same exact verse-MP3 strategy through its generated local-source manifest; restart Vite or rebuild after changing the library. It does not use the old chapter resolver. See [migration notes](AYAH-PLAYBACK-MIGRATION.md).

## Tests

```powershell
node --test --test-isolation=none scripts/lib/check-ayah-audio.mjs
npm run test:ayah-review
```

These check exact URLs, pacing/retry, resume, invalid MP3 rejection, corruption detection, local metadata discovery and review controls with simulated media. Audible local/remote acceptance remains a listening check.

## Separate per-verse UI preview

```powershell
npm run preview:verse-actions
Start-Process .\..\workspace\quran-reader-artifacts\reports\verse-actions-preview.html
```

Includes Surahs 1 and 112, both reciters, Finnish/English translation/reflection controls, individual play/pause, and a reflection details panel. It uses the same verified local-first MP3 selection when rebuilt. Existing reflection text is used where available. Tafsir is greyed out and disabled until local English/Finnish content is added. Each verse offers Copy Arabic and Copy translation (the displayed language), with inline confirmation and a clipboard fallback for direct-file browsing. Desktop uses a reflection side panel; mobile uses a bottom sheet. Main-app UI is not refactored.
