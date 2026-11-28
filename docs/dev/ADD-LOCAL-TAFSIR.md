> Current app version: **v0.4.0** (pre-production beta). [Release status](../RELEASE-STATUS.md) contains the current verification/acceptance state; older dated results below remain historical.

# Add local Tafsir and enable its verse actions

Tafsir is currently disabled because no local Tafsir data is connected. Follow this guide when actual English/Finnish content is supplied. Reflection and Tafsir must remain distinct datasets, labels and preferences.

## Local content contract

Preserve original imports and provenance outside the app. Agree the edition and attribution, then publish normalized files at `public/data/tafsir/{fi,en}/{surah}.json`. Proposed format:

```json
{
  "schemaVersion": 1,
  "chapter": 1,
  "language": "fi",
  "source": {"id": "edition-id", "title": "Edition title", "attribution": "Publisher / permission"},
  "verses": {"1": {"text": "Actual Tafsir for this verse"}}
}
```

Keys are verse numbers within that Surah. Missing chapter files, missing verse keys, empty strings and whitespace-only text are unavailable. Do not infer availability from a file existing, another verse, another language, or the presence of a reflection. Validate verse ranges, source/language identity and text types during import. Start with plain text; rich HTML needs deliberate sanitization and security tests before rendering.

## Availability and button behavior

Implement a typed, cached loader analogous to `useReflections`, returning content plus loading/error state. Determine availability from the **selected verse and Tafsir language**:

```ts
const text = chapter?.verses[String(verseNumber)]?.text;
const available = typeof text === 'string' && text.trim().length > 0;
```

- With content: enable Tafsir; clicking displays that verse's real text.
- Without content, while loading, or on a failed request: keep the button grey and natively `disabled`, like the current Reflection action. No empty panel opens.
- Missing inline content: render nothing—no placeholder, grey rectangle, empty heading, copy control or reserved content row.
- Keep the button's localized accessible name; use a localized unavailable/loading tooltip. A disabled click must never call the open handler.

Current reference implementation:

- `VerseActions.tsx` receives `reflectionAvailable` and applies native `disabled`. Add analogous `tafsirAvailable` and `onTafsir` props when real Tafsir is wired up; do not remove the present disabled state first.
- `ChapterPage.tsx` computes Reflection availability from its cached chapter map independently of the inline on/off switch. Pass Tafsir availability through `ChapterVerse.tsx` in the same way. Preserve memoization: use stable callbacks and simple per-verse props rather than fetching in every card or rerendering the whole Surah on word ticks.
- Page mode's `ReflectionVerseActions` loads availability only for the selected verse's chapter/language through the shared cache. Extend/extract this selected-verse wrapper for Tafsir; do not fetch every Surah simply to decide one button's state.

## Display and language selection

Reuse/extract `VerseReflection.tsx`'s details frame: inline expansion after the verse and translation, focus restoration, Escape/close, matching translated verse context and readable adjustable body text. Use Tafsir-specific heading, copy label, attribution and saved language state. Opening/closing Tafsir must not stop, seek or replace the current audio.

Finnish can be the initial language, with a separate saved English Tafsir preference. Offer language selection in settings so a user can choose another language even when the current verse's button is disabled. Recompute availability when that language changes. Never show another language's text under the selected language label. If the panel language changes to an unavailable entry, clear old text/copy controls; do not retain the previous verse/language text.

If an inline Tafsir view is added later, place it after Arabic/translation and render it only for nonblank content, following the Reflection row pattern. Do not introduce permanent extra header/footer rows.

## Required verification

Cover available, absent, empty and whitespace-only entries; loading/failure; partial chapters; language switches; independent Reflection/Tafsir availability; disabled-click prevention; no empty inline rows; correct selected-verse text/source; copy labels in English/Finnish/Arabic UI; focus/close behavior; unchanged playback; both reading modes on desktop/mobile. Keep strict application coverage and run the browser suite using [TEST-COMMANDS.md](TEST-COMMANDS.md).

Do not enable Tafsir globally merely because one pilot verse has content. Its per-verse grey/active state must continue to follow local JSON coverage as content is added.

## Supplied English pilot

See [pilot preparation](TAFSIR-PILOT.md) for the validated sample and pending source verification. Preserve originals and provenance outside the app. Start this pilot explicitly in English; Finnish remains unavailable until supplied. Integration is a separate planned task.
