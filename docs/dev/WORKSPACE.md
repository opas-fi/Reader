> Current app version: **v0.4.0** (pre-production beta). [Release status](../RELEASE-STATUS.md) contains the current verification/acceptance state; older dated results below remain historical.

# Workspace and cleanup

The app contains runtime source/assets, package lock/configuration, build helpers, supported download/publish scripts, tests and current documentation. Shared `scripts/lib` modules remain because the local-audio build verifier, metadata publisher, downloaders and regression tests consume them. Removing those would break reproducibility.

Outside the app:

```text
D:/Holy-Reader/
  quran-reader/                       app, tests, docs, build/publish/download tools
  workspace/
    quran-reader-tools/               optional review UI, prototypes, legacy audits and their tests
    quran-reader-artifacts/           reports, coverage, browser traces/screenshots
  ayah-timing-data/                   raw/compact API archive, source receipts
  planning/                          historical guides, todos, screenshots and prompts
  archive/                           preserved investigation sources and old FLAC data
```

`npm run review:audio:ayah`, `preview:verse-actions`, legacy audit commands and reviewer tests delegate to the optional tools folder. Their source-relative paths use the adjacent app for data/shared validation and the app's locked test dependencies. They are optional: building and running the reader does not import the external tools. Keep the relative workspace structure when restoring the full backup.

The audio review page is now `../workspace/quran-reader-artifacts/reports/audio-review.html`. Regeneration preserves its filename, but moving its URL changes browser-local storage origin/key behavior: export listening notes from the previously opened page and import them into the new page. Copied HTML is retained as evidence, not a substitute for exporting browser-local notes.

The app still creates ignored `dist` and `node_modules` for normal builds/installations. Generated reports are outside the app. Large local audio, caches, partial downloads and build/test outputs are ignored; published runtime JSON is retained. Source backups include the local audio pilot even though audio is Git-ignored. A fresh source clone can stream provider MP3s or download verified local copies.

## Why the Vite warnings appeared

The four named registries are imported from `src/data/metadata`; their old public copies are absent. Generated HTML from earlier review/coverage/build revisions remained under the app, and Vite's automatic HTML dependency scan could discover those obsolete module paths. Optional HTML/artifacts now live outside the app; `optimizeDeps.entries` explicitly selects the real `index.html`. This fixes the scanned dependency graph, rather than suppressing warnings. Restart the old dev process once so it uses the new config. Never reintroduce JavaScript imports from `public`; use `src` for bundled JSON and fetch `/data/...` for public runtime resources.

## Backups

V0.99 is the pre-cleanup source baseline. V1.0 captures this cleanup/UI/docs revision; its manifest verifies app source, tests, docs, public data/audio, plus a separately verified optional-tools snapshot. Dependencies, build outputs and test results are excluded. A backup version label is not a claim that visual/audio/deployment acceptance is complete.

Restore the directory structure, run `npm ci` inside `quran-reader`, then follow [the test commands](TEST-COMMANDS.md). The downloaded raw archive is external and needed only to regenerate/revalidate the published timing catalog; preserve it separately.

## Requested example copies and version naming

The current application is v0.4.0; see [release status](../RELEASE-STATUS.md). Historical V1.0 backup names remain unchanged. The verse-action prototype and original audio-review timing workbench have intentionally been copied into docs/examples and workspace/examples; its generator refreshes those copies plus the external report. These documentation examples stay outside public/ and the normal dist build. Other debug/generated outputs remain external.

The user-selected current milestone is **v0.4.0**, backed up under **V0.4** after the all-Surah preview update. Historical V0.99/V1.0 copies are retained. The preview contains 12,472 records and now includes mapped word timings; this is a documentation/debug artifact, not part of the production bundle.


## Classic colour palette — 2026-11-20

Colour values originate in workspace/AR-FI/css/w3-theme-light-green.css. Runtime tokens are implemented in src/color-palettes.css; no Bootstrap layout, padding or direction rules from the old site are imported. Forest green (current) is the default. Classic (legacy) uses #f8fbf4 / #e8f3db / #d1e7b7 reading surfaces, #466522 text accents and #52665b header/footer backgrounds. Pale #8bc34a with white small text is avoided for readable contrast. A dark adaptation retains readable surfaces and active-word/button foregrounds. Forest green preserves the preceding reader palette. Custom reading backgrounds retain priority in light mode.

useColorPalette uses a shared localStorage preference (colorPalette: legacy|current), data-palette on html, and external-store subscriptions so all mounted pickers and other tabs agree. Root App applies the saved/default palette even before settings are opened. Pickers live in Home hero, ReaderPreferences and Page Settings; they add no header/footer row. Theme and bgPreset are independent preferences. Unit tests verify persistence, synchronized controls, invalid-value fallback and Finnish/Arabic labels. Browser regression checks palette tokens, alternating cards, route persistence and dark adaptation.


Palette refinement (2026-11-20): current is now the default/fallback ID, presented as Forest green / Metsänvihreä / أخضر الغابة. Existing storage IDs and explicit saved choices are preserved. Classic (legacy) keeps its verse/row colours but uses muted #52665b header/footer backgrounds in light mode and #27332e in dark mode. White navigation/player foregrounds remain unchanged for contrast. No layout or audio changes.

## Historical chapter data after R15

The former public/data/timings and timing-sources directories now live only in the verified ../archive/chapter-metadata-direct-review-2026-11-17 archive. Runtime/build/unit regression inputs do not require that external archive: three hash-receipted examples remain under src/test/fixtures/legacy-chapter. Optional historical audits and chapter review generators read the archive through a manifest/file verifier. Legacy downloads write to ../workspace/quran-reader-tools/data/chapter-audio, preserving the immutable archive. Restore the archive beside the app when using those optional diagnostics. See [R15](R15-VERIFICATION.md) and [deployment](AUDIO-DEPLOYMENT.md).
