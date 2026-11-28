> Current app version: **v0.4.0** (pre-production beta). [Release status](../RELEASE-STATUS.md) contains the current verification/acceptance state; older dated results below remain historical.

# Local Tafsir: handover for a later content session

An English Surah 1 pilot is supplied outside the app; see [pilot preparation](TAFSIR-PILOT.md). No Tafsir content is currently connected. `VerseActions.tsx` keeps its localized Tafsir button disabled. Do not substitute reflection text or enable an empty panel.

Proposed local schema (agree with the content source before importing):

```json
{
  "schemaVersion": 1,
  "chapter": 1,
  "language": "fi",
  "source": {"id": "edition-id", "title": "Edition title", "attribution": "Publisher / permission"},
  "verses": {"1": {"text": "Local Tafsir text"}}
}
```

1. Preserve the original import outside the app; publish normalized chapter files under `public/data/tafsir/{fi,en}/{surah}.json`. Record edition, language, attribution and import provenance. Use verse identity, not array position.
2. Add a typed cached loader with explicit loading, missing verse/language and error states. Treat whitespace-only text as unavailable. A chapter file alone does not establish verse coverage.
3. Extract/reuse the accessible frame from `VerseReflection.tsx`: inline expansion after Arabic and translation, focus restoration and Escape/close; no modal focus trap or backdrop. Keep Tafsir content, title and saved language preference distinct from Reflection. Opening details must not alter audio position.
4. Enable each verse's Tafsir action only when real local content exists in its selected language. Start with Finnish unless a separate saved English Tafsir preference exists; show localized unavailable feedback when switching to a missing edition. Never silently change language.
5. Display attribution and copy control with tooltip/accessible name in the UI language. Plain text is the initial rendering contract. Introduce sanitization and dedicated tests before supporting imported rich HTML.
6. Test partial files, blank content, missing chapters/languages, errors/retry, language persistence, focus/close/copy behavior and availability in both reading modes, desktop/mobile and all UI locales.

## Reflection policy implemented now

Settings-enabled Chapter reflections appear beneath the Arabic/translation row and above verse actions, only when real nonblank text exists. Missing entries render nothing. The per-verse Reflection button is grey and disabled for a missing/blank entry in the selected reflection language (Finnish by default; English when selected in settings), independently of the inline on/off switch. Page mode uses the same rule. Changing the settings language recomputes availability. There are no grey content boxes.

For the concrete Tafsir implementation steps, use [ADD-LOCAL-TAFSIR.md](ADD-LOCAL-TAFSIR.md): Tafsir must follow the same per-verse disabled/enabled contract. No Tafsir content is connected yet.


## Individual reflection update — 2026-11-17

Individual Reflection now expands inline after Arabic and translation. It uses the remembered reflection language and supplies translated verse context only if that language is not already displayed. Global reflections hide individual buttons; missing content remains disabled and produces no placeholder. Future local Tafsir should follow this inline disclosure pattern, with independent availability and language. There is no overlay, backdrop or modal focus trap.
