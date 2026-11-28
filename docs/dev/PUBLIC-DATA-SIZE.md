# Public data and historical chapter archive

R15 removed 456 verified duplicate chapter files (29,220,890 bytes, about 27.87 MiB) from public/data/timings and public/data/timing-sources. Originals remain unchanged under ../archive/chapter-metadata-direct-review-2026-11-17, with manifest and per-file SHA-256 verification.

The live reader retains public/data/ayah-audio, verses, words, translations, reflections, Surah information and navigation metadata. All 1,110 retained public assets, including the verified local MP3 pilot/receipts, matched before and after relocation. Three small source-faithful chapter fixtures keep legacy regressions reproducible without publishing the full historical archive.

Builds exclude old chapter metadata and old recording/inventory manifests. Default bundled mode copies only verse audio; provider/external modes omit audio and emit the appropriate manifest. See [deployment](AUDIO-DEPLOYMENT.md) and [relocation/packaging evidence](R15-VERIFICATION.md). Debug HTML and other historical media remain outside the production artifact. Historical chapter audit counts do not describe live verse-MP3 failures.
