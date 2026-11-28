# Prepared local Tafsir pilot

The English Maarif-ul-Quran Surah 1 input has been structurally validated outside the app. The main reader's Tafsir action is still disabled. Integration is a separate planned feature; R16 policy work is tracked separately. The owner will supply the full collection in a dedicated folder under workspace; inventory and validate it before import.

The optional workspace pilot is at ../workspace/maariful-surah-001-pilot relative to the app. Open preview.html there for a standalone seven-verse reading preview and validation.json for hashes/coverage. The workspace plan is ../planning/todos/todo-33-local-tafsir-maariful-pilot.md. Those external planning/pilot files are not required by normal app builds.

The proposed pilot contract is:

```json
{
  "schemaVersion": 1,
  "chapter": 1,
  "language": "en",
  "source": {
    "id": "maariful-en",
    "title": "Maarif-ul-Quran (English)",
    "attribution": "Retain the supplied attribution; verify missing edition details."
  },
  "verses": {
    "1": { "text": "Actual supplied plain text, with paragraphs separated by newline pairs." }
  }
}
```

Use verse keys rather than array position; support partial coverage. The pilot covers all seven entries, but some commentary is much longer than reflection text. Verse 7 exceeds 31,000 characters. Preserve plain-text paragraphs and Arabic quotes; do not rewrite passages or infer verse boundaries from authorial prose numbering.

Original referenced HTML is not supplied beside the pilot. The provenance hash's input is unspecified, so original extraction fidelity is not verified. Preserve it separately from the computed pilot checksum. Treat passage IDs as opaque until the source convention is confirmed. No editorial or publication acceptance is implied by format validation.

See [the local Tafsir contract](ADD-LOCAL-TAFSIR.md) and [handover](LOCAL-TAFSIR-HANDOVER.md) for the later importer/loader/inline UI/availability tests. English-only pilot selection must remain independent of reflection language, with no silent fallback for unavailable Finnish content.

## Workspace staging (22 November 2026)

The accepted Home release is backed up in V0.44. A preparation-only importer now copies the unchanged English Surah 1 pilot into a new workspace directory and creates a checksum/coverage receipt. It never imports into public or enables Tafsir. Edition-specific paths are used in staging to avoid collisions between the three English collections; runtime catalog integration is still pending.

From D:/Holy-Reader:

```powershell
node --test --test-isolation=none workspace/quran-reader-tools/scripts/lib/check-tafsir-stage.mjs
node workspace/quran-reader-tools/scripts/stage-tafsir-pilot.mjs workspace/maariful-surah-001-pilot/maariful-en-surah-001.json workspace/tafsir-pilot-staged-next
```

Choose a new destination each time; existing directories are deliberately rejected. The first prepared output is workspace/tafsir-pilot-staged-2026-11-22. Source fidelity and publication acceptance remain distinct from structural validation. No action is needed from readers during this preparation step.
