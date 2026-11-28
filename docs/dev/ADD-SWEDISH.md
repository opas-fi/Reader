> Current app version: **v0.4.0** (pre-production beta). [Release status](../RELEASE-STATUS.md) contains the current verification/acceptance state; older dated results below remain historical.

# Add Swedish when content is ready

Swedish is currently absent from the translation dropdown. Translation, interface language and reflection language are independent features; enable each only after its content is ready. No Swedish text was downloaded or fabricated in this change.

## Quran translation

1. Choose an edition with appropriate attribution/permission. The existing downloader documents `sv.bernstrom` as an edition identifier; confirm it against the provider's current edition listing before downloading. `--dry-run` still contacts the provider but does not save files.

```powershell
Set-Location D:\Holy-Reader\quran-reader
node scripts/download-translation.js --lang sv --identifier sv.bernstrom --dry-run
node scripts/download-translation.js --lang sv --identifier sv.bernstrom
```

2. Check `public/data/translations/sv/1.json` through `114.json`. The schema is an array of `{ "number": 1, "text": "..." }`; unique one-based verse numbers/counts must match the chapter catalog, with nonempty real Swedish text. The Chapter loader matches by verse number, so reordered entries are safe; duplicate/missing/invalid numbers are rejected with a neutral Retry control. Page mode also finds text by verse number. Exporting files in ascending order is recommended for review. Verify provider results before registering the edition. Preserve provenance/permission notes with the import.
3. Append an entry to `TRANSLATION_LANGUAGES` in `src/types/index.ts`, after English, for example `{ code: 'sv', label: 'Svenska — Bernström', resourceId: 48, author: 'Knut Bernström' }` **only if those details match the chosen edition**. Resource ID 48 is a historical example from the downloader, not a requirement for an alquran.cloud import.
4. Both Chapter and Page dropdowns use that registry. Update the ordered-options assertion in `e2e/verse-actions.spec.ts`, add Swedish selection/reload/copy tests in both readers, and verify all 6,236 verse translations. Copy controls still use the UI language for their labels.

Removed stored `sv` selections are currently filtered out by `loadActiveTranslations`: a supported secondary is retained, otherwise Finnish is used. Registering `sv` later makes it valid again.

## Swedish interface

1. Create `src/i18n/sv.json` by copying the complete English key structure and translating all user-facing strings, including placeholders, copy labels, unavailable messages, aria-labels and interpolation variables. Keep variable names such as `{{number}}` intact. Get Swedish language review; English fallback is for errors, not incomplete localization.
2. Import that file in `src/i18n/index.ts`, register `sv: { translation: sv }` in `resources`, and add `{ code: 'sv', label: 'Svenska', dir: 'ltr' }` to `SUPPORTED_LANGUAGES`.
3. App/header/settings language selectors derive from that list. Add Swedish tests for persisted language, `lang="sv"`, LTR direction, copy tooltips, disabled-action tooltips, and desktop/mobile layout without moving the physical Arabic/translation columns.

## Swedish reflections

1. Prepare local `public/data/reflections/sv/{surah}.json` maps, keyed by verse number: `{ "1": "Actual Swedish reflection" }`. Missing keys, absent files, empty strings and whitespace-only entries mean unavailable. Do not copy English text and label it Swedish. Partial coverage is supported.
2. Extend `ReflectionControls.tsx`: its enabled-language check and saved-preference validation currently admit only `fi` and `en`; add `sv`, plus a Svenska option. Prefer extracting one shared supported-reflection-language list, then use it everywhere below.
3. Update `ChapterPage.tsx`: add/load the Swedish reflection map, include it in availability detection, and select it when `reflectionLang === 'sv'`. Hooks must stay unconditional. Do not merely add a dropdown option without connecting its data.
4. Update `VerseReflection.tsx`: add the Swedish selector option and accept a saved Swedish preference when initializing the panel language. `useReflections` already builds a language-specific URL; no changes to the verse JSON format are needed.
5. Page mode already constructs `/data/reflections/{language}/{surah}.json`; extend its shared selector/preferences and trim whitespace in loaded strings. Keep missing verse actions grey/disabled and omit empty inline content; tooltips use the **UI** language.
6. Test available/absent/blank Swedish entries, Finnish/English/Swedish switching, separate UI/translation/reflection preferences, copy text, disabled-action behavior, dialog focus/close, and both readers. Run [the full validation commands](TEST-COMMANDS.md).

Local Tafsir is a separate dataset and feature; follow [its handover](LOCAL-TAFSIR-HANDOVER.md) rather than treating reflections as Tafsir.
