# 28 November 2026 — V0.48 backup snapshot

Package version remains **0.4.0 beta**. V0.48 labels this source/build snapshot. No publication has been performed.

## Final behavior

- Root entry opens Surah 1 without autoplay. Localized Home icons in Chapter/Page headers open #/home, retaining browsing, appearance and resume features. Existing Chapter/Page deep links and history remain supported.
- VITE_BASE_PATH supports /quran-reader/ for the placeholder Pages repository; local development defaults to /. JSON/manifests/local MP3 delivery uses that base without rewriting timing metadata, cache identities or provider URLs. Empty audio-library overrides select public/audio/ayah correctly.
- Chapter desktop selector has more room for the Surah name, keeping one header row.
- **Original explicit seek to zero is retained.** The owner confirmed audible Play-button playback after restoring it and unmuting. The temporary no-op-seek optimization was removed; it was not established as necessary. Original silence is consistent with the reported mute, without a captured browser trace proving its cause. Timing metadata is unchanged.
- Development-only play/resume failure diagnostics and real-media browser regressions are retained. Browser tests distinguish catalog-confirmed missing optional reflections from failed required resources.

## Validation

The restored seek passed 44 focused unit/playback cases and type checks; owner listening confirmation passed. Last broad unit run: 841 cases with strict 100% coverage, before the explicit-seek restoration. Last focused browser run: 14 real-media/header cases passed, also before restoration. Earlier full browser results: 388 root cases and six Pages cases passed before the header/audio follow-up. **Final complete rerun remains pending**; commands are in [V0.48 verification](dev/V0.48-TEST-COMMANDS.md). Do not present old reports as new executions.

## Backups and deployment

Source: D:/Holy-Reader/V0.48/quran-reader. Separate Pages build: D:/Holy-Reader/V0.48-dist/dist and quran-reader-pages.zip. The build uses /quran-reader/ and bundled verified local verse MP3s, with provider playback for other files. Publish the contents of dist at the Pages branch root. Instructions and SHA-256 manifests are beside the static build. Older experimental snapshots do not supersede V0.48.

Change VITE_BASE_PATH in the source and rebuild if the repository name changes. Changing the GitHub username alone needs no rebuild. No compiled JS/JSON edit is needed. [Pages guide](dev/GITHUB-PAGES.md). Actual-host and existing manual/Safari/owner acceptance remain separate. Tafsir integration stays on hold.
