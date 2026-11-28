# 28 November 2026 — reader entry and GitHub Pages

App version remains 0.4.0 beta. V0.46 is the source-backup snapshot label, not a production 1.0 release.

## Changes

- Opening the app root now redirects to Surah 1 without autoplay. Existing Chapter/Page deep links retain their destination. History replacement avoids a redirect loop.
- Localized Home icons in both reader headers open the landing page at #/home. Leaving the reader disposes playback. Landing search, appearance and saved-position controls remain available.
- Configurable VITE_BASE_PATH supports a repository prefix, with / still the local default. JSON, generated manifests and verified local verse MP3s resolve under that prefix; source metadata/cache keys and provider URLs remain unchanged.
- Development/preview audio mounts and missing-resource handling respect the base. Empty audio-library overrides correctly use public/audio/ayah.
- Existing Home fixtures were migrated; Pages tests distinguish catalog-confirmed missing reflections from genuine failed requests and verify disabled unavailable actions.

## Verification

838 unit/component cases across 99 files, strict 100% across 85 runtime modules. Root browser suite 388/388 and repository-prefix suite 6/6; no failures/skips/flakes in the saved runs. Root packaging checked 3,345 HTTP requests; prefix checks cover bundled/provider/external-library preview plus development. Types, docs and builds passed. Lint execution is blocked by Windows Application Control in the agent environment; a passing local lint result is not independently captured.

The final bundled artifact is rebuilt for /quran-reader/ and copied separately from source. It includes verified available local verse MP3s; remaining verses use the configured providers. Never edit compiled JavaScript or timing JSON to change the repository URL: change VITE_BASE_PATH and rebuild.

## Remaining acceptance

Automated routing/base-path work is complete for the tested candidate. Actual GitHub Pages deployment, target-host media/cache checks and existing Safari/device, screen-reader, visual and owner content/publication approvals remain separate. Nothing is published by this backup. Tafsir integration stays on hold.

[GitHub Pages instructions](dev/GITHUB-PAGES.md) · [Release status](RELEASE-STATUS.md).

## V0.47 follow-up — confirmed playback

Owner confirms app-button audio is audible after refresh. The 14 focused browser cases passed with zero failures/skips/flakes: eight real-media playback cases and six Chapter-header text-fit cases. Unit/component suite: 841/841, strict 100% across 85 runtime modules. The full 402-case browser suite and six Pages cases have not been rerun after this follow-up; earlier full runs belong to the preceding candidate.

The candidate avoids setting currentTime=0 when a verse is already at zero and not seeking; genuine seeks/rewinds still wait for completion. The original stopped state was loaded/unmuted with no active seek, and direct play fulfilled. Removing the redundant seek is the leading explanation for the recovery, but the original browser event/rejection trace was not captured, so exact causality is unproven. Dev-only play rejection diagnostics and unmocked clock/progress regressions were added.

Desktop Chapter header now gives the selected Surah more space while keeping the rail on one row. Source and bundled /quran-reader/ artifact are saved separately as V0.47; V0.46 remains unchanged. Package version stays 0.4.0 beta.

## Owner correction — restore explicit seek

The owner reports that audio may have been muted during the original failure. No-op seeking was not established as the cause. At the owner’s request, restored the original explicit currentTime=0 seek, retaining seek completion/cancellation checks, the header fix, real-media tests and dev-only rejection diagnostics. Focused tests: 44/44 pass; types pass. Await an unmuted app-button listening check before final replacement backups. The interrupted V0.47 snapshots contain the prior experimental no-op-seek candidate and must not be published as the newly restored version.
