# R15 historical-data relocation and packaging verification

Historical R15 evidence: the root-only restriction below has since been superseded by the [repository-path candidate](GITHUB-PAGES.md).

Status: verification pending (current full production-browser run). Accepted R14 baseline: 616 unit tests / 210 browser cases with no skips/flakes, matching source hashes and a source/build receipt. R15 does not change reader CSS, playback clocks or timestamps.

## Relocation and retained consumers

The 456 former public/data/timings and timing-sources files matched the existing immutable archive byte-for-byte. Its MANIFEST.json SHA-256 is b2d7a9d98887bf3f7313d7b7f2ece637c1dc3b0cee6c6f556a7eed29b9ee5421. The archive remains ../archive/chapter-metadata-direct-review-2026-11-17. A source receipt anchors that identity; optional diagnostic reads verify both manifest and file hashes.

Three byte-identical regression inputs now live under src/test/fixtures/legacy-chapter with a receipt. Existing assertions are retained. Diagnostic audit/projection consumers read the verified archive; legacy manifest building accepts an explicit chapterDataRoot, and its CLI supplies the archive. New historical downloads write to ../workspace/quran-reader-tools/data/chapter-audio rather than repopulating served public data. Live verse MP3 metadata remains public/data/ayah-audio.

The relocation first verified every archive and source file, rejected unknown/changed inputs, then unlinked only the verified duplicates with real-path bounds checks. Empty directories were removed without recursive deletion. It reverified the archive and every retained public asset afterwards. Receipt r15-relocation.json records 456 removed duplicates / 29,220,890 bytes and 1,110 retained files. The original archive was not modified.

After relocation, both review HTML generators and all 228 original chapter projections / 12,472 reciter-verse records passed their existing checks. Historical audits also run from the archive. Their 13 word flags / 864 structural flags refer to old chapter recordings, not failures in the live paired verse-MP3 catalog. C01/C02 listening/integration remain separate.

## Packaging contract

- bundled: default; verify/copy public/audio/ayah and emit its matching manifest.
- provider: emit an empty manifest and omit audio; even invalid unused local files do not break this mode.
- external: verify READER_AUDIO_LIBRARY, emit its matching manifest, omit MP3s from dist. The real host must mount that library at /audio/ayah/. Development/preview can mount it for local acceptance and verify it against the built manifest.

READER_COPY_AUDIO=false remains a compatibility alias for provider-only packaging. It no longer leaves local URLs pointing at omitted files. Conflicting/unknown modes and unsupported VITE_BASE_PATH values fail explicitly. Root hosting only is supported. Stale generated manifests, old chapter metadata and old chapter audio are excluded from publication. Missing reader JSON/media paths receive errors rather than SPA HTML in development/preview; the actual host must enforce the same policy.

The initial packaging regression reproduced 32 local entries with no copied audio and old timing data copied. The new matrix passes bundled/provider/external plus the legacy no-copy alias, 3,334 real local HTTP assertions, all served-file hashes, JSON/MP3 MIME and byte ranges. Application JS/CSS hashes are identical across modes. These are local preview checks, not real Safari/listening/HTTPS-host acceptance.

## Commands and evidence

```powershell
npm run test:packaging
npm run check:legacy-archive
npm run verify:release
```

The first includes native safety tests and builds/serves isolated variants under workspace artifacts, restoring its own environment and closing its servers. Packaging tests require the documented verified MP3 pilot. check:legacy-archive is read-only; relocation reruns verify the archive and find zero remaining candidates. Runtime/build/Vitest do not need the external historical chapter archive; optional chapter diagnostics do.

Evidence: r15-packaging-before.json, r15-packaging.json, r15-relocation-dry-run.json, r15-relocation.json under workspace/quran-reader-artifacts/reports. Native and full-unit/browser checks will be recorded below. Current browser acceptance is pending.

Clean-source proof: a fresh source copy contained neither old public timing directories nor the external historical archive. It reused the already-verified R14 isolated npm-ci installation with an identical lockfile (not a second fresh install). Build passed and 617/617 tests / 75 files passed at unchanged 100% across 75 runtime modules (1702 statements, 1337 branches, 515 functions, 1372 lines). All prior case identities remain; one redirected-download regression is added. The final development-guard follow-up is covered by dedicated native/real-HTTP checks.

Development follow-up: the new missing-asset guard was initially too broad and blocked Vite package.json?import, causing the reported Firefox disallowed-MIME error. Development now defers root source imports to Vite while keeping public paths strict; preview/production do not permit the source-only bypass. A native regression plus actual Vite dev requests assert JavaScript MIME for package.json?import and App.tsx, normal JSON catalogs/manifests, and missing-public-resource errors. Updated packaging matrix: 3,342 HTTP checks, devModuleImports=true, identical app JS/CSS across all modes. This closes a dev middleware coverage gap; browser execution is still pending.

Final local application check: 617/617 tests / 75 files, unchanged 100% scope across 75 runtime modules. All R14 case identities retained. Lint/types/build pass. Ten native archive/packaging fixtures and five docs/identity fixtures pass, and 3,342 real local HTTP checks include the final dev guard correction. Browser discovery confirms four new cases / 214 total; execution is not claimed. Current source/build identities and exact evidence are saved in r15-verification.json.

## R15 acceptance — 21 November 2026

**R15: Done.** User verification passed 617 unit tests and 214 browser cases with no skips or flakes. Source hashes matched before documentation updates. Reports and receipt are preserved as r15-user-617-passed.json, r15-browser-214-passed.json and r15-verified-release.json in workspace/quran-reader-artifacts/reports. This supersedes earlier pending notes. Four R-items remain: R16 implementation and R07/R10/R18 external acceptance.
