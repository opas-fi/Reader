# R16 — content, dependencies and operational policy

Updated 22 November 2026. **Local technical work complete; external acceptance remains.** This document does not approve production or publication rights. [Current status](../RELEASE-STATUS.md) and [final checklist](FINAL-ACCEPTANCE.md) own the latest counts and queue.

## Current technical evidence

The fresh locked-tree dependency audit reports zero vulnerabilities (closure-npm-audit.json). Canonical page/Juz data, all paired verse MP3/timing records, packaging/MIME/range checks, strict types/lint and full 778-case unit suite with unchanged 100% coverage pass. The accepted Home production-browser suite passed 298 cases. The closure changes tooling/docs only; dist is byte-identical to that accepted 1,115-file artifact.

Current receipt-bound local rollback evidence: reports/local-rollback/rollback-yFIBuG/report.json. The rehearsal rejected a deliberately damaged candidate, restored every accepted file by hash and left dist unchanged. Five native matrix/geometry/rollback cases pass, including refusal of corrupt/incomplete builds and recursive-copy destinations. Earlier R15-only evidence remains historical, not the command to use for a later build.

From D:/Holy-Reader/quran-reader:

```powershell
npm run test:release-acceptance
npm run rehearse:rollback -- --receipt ../workspace/quran-reader-artifacts/reports/h35-accepted-release.json
```

Use a receipt matching the actual artifact. The full verify:release command automatically rehearses its own freshly verified artifact. A wrong receipt is rejected; do not update expected hashes to bypass that rejection. Reports/copies are placed in new directories outside dist. This verifies file restoration, not a live release pointer or host cache policy.

## Retained candidate policy

Keep version 0.4.0 beta and the current verse-MP3 runtime. Verified local verse audio is preferred; unavailable local files fall back to the matching verses.quran.com MP3. Provider/network availability is external. Local audio and browser preload are not a device-offline guarantee. Chapter audio, FLAC and guessed repetition intervals are excluded.

The existing optional Google Fonts stylesheet loads Noto Naskh Arabic with display=swap. Western text uses system fonts; Arabic falls back to Traditional Arabic, Arial Unicode MS and serif. External font requests expose normal request metadata. Do not describe these fonts as self-hosted/offline. A self-hosted replacement would require an identified version/licence and fresh layout review, as a separate change.

Keep Finnish experimental, Finnish Legacy and English translation labels/order. Experimental Finnish is not independently certified by test coverage. Reflections are separate authored content; absent entries disable actions and render no empty boxes. Tafsir remains disabled and its app integration is on hold. Preserve attribution without inventing edition/translator/publisher/redistribution details.

Technical exceptions belong in dev/debug Console; reader recovery stays neutral and localized. No telemetry was added.

## External acceptance still required

- Owner approval of installed content, experimental labels, attribution and publication details.
- Owner approval of current font/provider dependencies or a separately tested alternative.
- Actual-browser Arabic glyph/diacritic/mixed-script and fallback-font review with Google font requests blocked, including Safari/device acceptance.
- A supplied HTTPS host, concrete release switch/cache policy and exercised rollback, including matching external media library/manifests.

## Host release/rollback procedure

1. Preserve the last accepted artifact/receipt, source backup, lockfile and any matching external media library outside the served directory. Do not overwrite them in place.
2. Verify the candidate, then publish to a versioned directory. Record the host-specific atomic release switch before production.
3. Smoke-test root navigation, JSON/MP3 MIME/ranges, absent-resource recovery, local/provider audio and cache/version behavior. Critical failure triggers rollback.
4. Switch back to the preserved artifact and matching media manifests/library. Invalidate stale HTML/manifest caches as needed; retain hashed assets for active old clients. Compare hashes and repeat smoke checks.
5. Preserve reader preferences. Any future incompatible stored-state change requires migration/rollback tests. Record operator, time, old/new receipts and results.

There is no deployment host yet, so no hosted acceptance is claimed. Technical checks do not replace the external decisions above.
